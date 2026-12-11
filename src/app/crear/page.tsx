import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConstructorCV } from "@/components/cv/constructor-cv";
import { descargasRestantes } from "@/lib/servidor/descargas";
import { CV_VACIO } from "@/lib/cv/tipos";
import { cuentaActual } from "@/lib/servidor/cuentas-cv";
import { tinos } from "../fuente-tinos";

export const metadata: Metadata = {
  title: "Crear mi CV",
  description: "Arma tu CV en formato Harvard y descárgalo en Word o PDF.",
};

export const dynamic = "force-dynamic";

// El editor sin cuenta. Con sesión, el editor está en la página principal.
export default async function PaginaCrear() {
  if (await cuentaActual()) redirect("/");
  return (
    <div className={tinos.variable}>
      <ConstructorCV cuenta={null} datos={CV_VACIO} plantillaInicial="harvard" restantes={await descargasRestantes()} />
    </div>
  );
}
