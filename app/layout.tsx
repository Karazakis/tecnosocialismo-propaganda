import type { Metadata } from "next";
import "./globals.css";

export const metadata:Metadata={
  title:"Propaganda | Tecnosocialismo",
  description:"Contenuti, campagne, eventi e comunicazione politica organizzata del progetto Tecnosocialismo.",
  metadataBase:new URL("https://propaganda.tecnosocialismo.com"),
  openGraph:{title:"Propaganda · Tecnosocialismo",description:"Le idee circolano quando diventano condivisibili.",type:"website",locale:"it_IT",images:["/og.png"]},
  twitter:{card:"summary_large_image",title:"Propaganda · Tecnosocialismo",description:"Contenuti, campagne ed eventi della rete."},
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="it"><body>{children}</body></html>}
