import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Inter_Tight } from "next/font/google";
import "./globals.css";

// Las mismas familias del sitio de Los Andes Labs.
const didona = Bodoni_Moda({ subsets: ["latin", "latin-ext"], variable: "--f-titulos", display: "swap" });
const grotesca = Inter_Tight({ subsets: ["latin", "latin-ext"], variable: "--f-grotesca", display: "swap" });

export const metadata: Metadata = {
  // Origen para las imágenes de vista previa de los enlaces (opengraph-image.png).
  metadataBase: new URL("https://losandeslabs.com"),
  openGraph: { type: "website", siteName: "Leaf", locale: "es_PE" },
  twitter: { card: "summary_large_image" },
  title: { default: "Leaf", template: "%s · Los Andes Labs" },
  description: "Leaf arma tu currículum en formato Harvard y lo descarga en Word o PDF.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className={`${didona.variable} ${grotesca.variable}`}>
      {/* suppressHydrationWarning: extensiones del navegador agregan atributos al body. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
