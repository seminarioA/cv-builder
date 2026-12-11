"use client";
// Guardado automático en la cuenta. Nada depende de que el pedido llegue: cada cambio queda
// primero en este navegador y se borra de ahí cuando el servidor confirma. Si falla (sin red,
// servidor reiniciándose, página recargada a medias) se reintenta, y al volver a abrir se recupera.
import { useEffect, useRef, useState } from "react";
import { guardarDatos } from "./servidor";
import { normalizarCV, type DatosCV } from "@/lib/cv/tipos";

export type EstadoGuardado = "" | "guardando" | "guardado" | "error";

const REINTENTO = 5000;
type Pendiente = { base: string; datos: DatosCV };

export function useAutoguardado(
  cv: DatosCV,
  extra: { paso?: number; plantilla?: string },
  // Sin cuenta (null) no se guarda en el servidor.
  cuenta: { correo: string; recuperar: (v: DatosCV) => void } | null,
) {
  const [estado, setEstado] = useState<EstadoGuardado>("");
  const [intento, setIntento] = useState(0);
  // Lo que ya está en la cuenta: si no cambió nada, no se guarda.
  const guardado = useRef(JSON.stringify({ cv, ...extra }));
  const enServidor = useRef(JSON.stringify(cv));
  const ultimo = useRef<{ datos: DatosCV; paso?: number; plantilla?: string } | null>(null);
  const clave = cuenta ? `leaf-pendiente:${cuenta.correo}` : null;
  const extraAhora = useRef(extra);
  extraAhora.current = extra;
  const recuperar = useRef(cuenta?.recuperar);
  recuperar.current = cuenta?.recuperar;

  // Lo que cambia la consola llega en vivo: se muestra tal cual y no se vuelve a guardar.
  useEffect(() => {
    if (!clave) return;
    let version: number | null = null;
    const fuente = new EventSource("/leaf/api/vivo");
    const aplicar = (d: unknown) => {
      const n = normalizarCV(d);
      enServidor.current = JSON.stringify(n);
      guardado.current = JSON.stringify({ cv: n, ...extraAhora.current });
      try {
        localStorage.removeItem(clave);
      } catch {}
      recuperar.current?.(n);
      setEstado("guardado");
    };
    fuente.onmessage = (m) => {
      const x = JSON.parse(m.data) as { hola?: boolean; consola?: boolean; version?: number; datos?: unknown };
      // Estado de la consola para el indicador del encabezado: conectada, o escribiendo (llegó un cambio).
      if (typeof x.consola === "boolean") window.dispatchEvent(new CustomEvent("leaf-consola", { detail: x.consola ? "conectada" : "" }));
      if (x.datos && !x.hola) window.dispatchEvent(new CustomEvent("leaf-consola", { detail: "escribiendo" }));
      // Tras un corte, «hola» trae lo que se perdió; la primera vez solo anota la versión.
      if (x.datos && (!x.hola || (version !== null && x.version !== version))) aplicar(x.datos);
      if (x.version !== undefined) version = x.version;
    };
    return () => fuente.close();
  }, [clave]);

  // Al abrir: si quedó algo sin guardar y nadie cambió la cuenta desde entonces, se recupera.
  useEffect(() => {
    if (!clave || !cuenta) return;
    try {
      const p = JSON.parse(localStorage.getItem(clave) ?? "null") as Pendiente | null;
      if (p && p.base === enServidor.current) cuenta.recuperar(normalizarCV(p.datos));
      else if (p) localStorage.removeItem(clave);
    } catch {}
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!clave) return;
    const ahora = JSON.stringify({ cv, ...extra });
    if (ahora === guardado.current) return;
    guardado.current = ahora;
    try {
      localStorage.setItem(clave, JSON.stringify({ base: enServidor.current, datos: cv } satisfies Pendiente));
    } catch {}
    setEstado("guardando");
    ultimo.current = { datos: cv, ...extra };
    let reintento: ReturnType<typeof setTimeout> | undefined;
    let vigente = true;
    const t = setTimeout(async () => {
      const r = await guardarDatos({ datos: cv, ...extra }).catch(() => ({ ok: false }));
      if (r.ok) {
        enServidor.current = JSON.stringify(cv);
        try {
          // Si mientras tanto se escribió más, lo pendiente sigue ahí, ahora sobre esta base.
          if (vigente) localStorage.removeItem(clave);
          else {
            const p = JSON.parse(localStorage.getItem(clave) ?? "null") as Pendiente | null;
            if (p) localStorage.setItem(clave, JSON.stringify({ ...p, base: enServidor.current }));
          }
        } catch {}
      }
      if (!vigente) return;
      setEstado(r.ok ? "guardado" : "error");
      if (r.ok) ultimo.current = null;
      else
        reintento = setTimeout(() => {
          guardado.current = "";
          setIntento((n) => n + 1);
        }, REINTENTO);
    }, 700);
    return () => {
      vigente = false;
      clearTimeout(t);
      clearTimeout(reintento);
    };
    // extra se compara por valor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cv, extra.paso, extra.plantilla, clave, intento]);

  // Si cierra la pestaña antes de que se guarde, se intenta igual.
  useEffect(() => {
    const salir = () => {
      if (ultimo.current) void guardarDatos(ultimo.current, true).catch(() => {});
    };
    window.addEventListener("pagehide", salir);
    return () => window.removeEventListener("pagehide", salir);
  }, []);
  return estado;
}
