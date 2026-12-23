import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Shell } from "../components/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Visão geral | Eixo", template: "%s | Eixo" },
  description: "Portal de regulação de sinistros automotivos",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
