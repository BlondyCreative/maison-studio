import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maison Studio · Shoteby State",
  description: "El espacio editorial donde el equipo crea, edita, traduce y publica el contenido de cada propiedad.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
