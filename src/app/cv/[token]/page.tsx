// Vista pública de un CV compartido: solo lectura, sin cuenta.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VistaPublica } from "@/components/cv/vista-publica";
import { cvCompartido } from "@/lib/servidor/compartir";
import { nombreCompleto } from "@/lib/cv/tipos";
import { tinos } from "../../fuente-tinos";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

// Un enlace privado: no se indexa ni manda la dirección a otros sitios.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cv = await cvCompartido((await params).token);
  return {
    title: cv ? `CV de ${nombreCompleto(cv) || "Leaf"}` : "Leaf",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function PaginaCompartida({ params }: Props) {
  const cv = await cvCompartido((await params).token);
  if (!cv) notFound();
  return (
    <div className={tinos.variable}>
      <VistaPublica cv={cv} />
    </div>
  );
}
