import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "./providers";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "SAC Digital",
  description: "Assistente Virtual de Serviços do Governo do Estado da Bahia",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

