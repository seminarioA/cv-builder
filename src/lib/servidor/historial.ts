import "server-only";
import { consultar, primera } from "./db";
import { JUNTAR_MS, queCambio, TOPE_HISTORIAL, type Version } from "@/lib/cv/cambios";
import type { DatosCV } from "@/lib/cv/tipos";

const insertar = (cuentaId: number, que: string, datos: DatosCV) =>
  consultar("insert into historial_cv (cuenta_id, que, datos) values ($1, $2, $3)", [cuentaId, que, JSON.stringify(datos)]);

export async function anotarCambio(cuentaId: number, antes: DatosCV, despues: DatosCV, origen = "") {
  const cambio = queCambio(antes, despues);
  if (!cambio) return;
  // Lo hecho desde la consola no se junta con lo escrito en el navegador.
  const que = origen ? `${cambio} (${origen})` : cambio;
  const previo = await primera<{ id: number; que: string; creado: Date }>(
    "select id, que, creado from historial_cv where cuenta_id = $1 order by id desc limit 1",
    [cuentaId],
  );
  // La primera vez se guarda también cómo estaba, para poder volver.
  if (!previo) await insertar(cuentaId, "Versión inicial", antes);
  if (previo && previo.que === que && Date.now() - new Date(previo.creado).getTime() < JUNTAR_MS) {
    await consultar("update historial_cv set datos = $2, creado = now() where id = $1", [previo.id, JSON.stringify(despues)]);
  } else {
    await insertar(cuentaId, que, despues);
  }
  await consultar(
    "delete from historial_cv where cuenta_id = $1 and id not in (select id from historial_cv where cuenta_id = $1 order by id desc limit $2)",
    [cuentaId, TOPE_HISTORIAL],
  );
}

export async function leerHistorial(cuentaId: number): Promise<Version[]> {
  const filas = await consultar<{ que: string; creado: Date; datos: DatosCV }>(
    "select que, creado, datos from historial_cv where cuenta_id = $1 order by id desc limit $2",
    [cuentaId, TOPE_HISTORIAL],
  );
  return filas.map((f) => ({ que: f.que, cuando: new Date(f.creado).toISOString(), datos: f.datos }));
}
