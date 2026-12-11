import { Tinos } from "next/font/google";

// Tinos: mismas métricas que Times New Roman, para equipos que no la tienen instalada.
export const tinos = Tinos({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--fuente-tinos", display: "block" });
