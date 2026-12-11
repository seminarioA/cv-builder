import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { tinos } from "./fuente-tinos";
import { Inicio } from "@/components/inicio/inicio";
import { ConstructorCV } from "@/components/cv/constructor-cv";
import { cuentaActual, leerDatos } from "@/lib/servidor/cuentas-cv";

export const metadata: Metadata = {
  title: "Leaf",
  description: "Arma tu CV en formato Harvard y descárgalo en Word o PDF.",
};

export const dynamic = "force-dynamic";

export default async function PaginaCVBuilder() {
  const cuenta = await cuentaActual();
  // Quien no tiene sesión ve el home; el editor sin cuenta vive en /crear.
  if (!cuenta)
    return (
      <div className={tinos.variable}>
        <Inicio />
      </div>
    );
  const { datos, paso, plantilla } = await leerDatos(cuenta.id);
  // Quien todavía no empezó a cargar sus datos va primero al formulario por pasos.
  if (paso === 0) redirect("/mis-datos");
  return (
    <div className={tinos.variable}>
      <ConstructorCV cuenta={{ nombre: cuenta.nombre, correo: cuenta.correo }} datos={datos} plantillaInicial={plantilla} />
    </div>
  );
}
