import type { Metadata } from "next";
import "@fontsource-variable/figtree"; // incluida en el proyecto: la pagina no le pide nada a internet
import "@fontsource-variable/gabarito";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chat Seguro",
  description: "Mira qué revela tu mensaje antes de enviarlo a una IA.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL">
      <body>{children}</body>
    </html>
  );
}
