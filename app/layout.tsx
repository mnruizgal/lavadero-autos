// Layout raíz: importa fuentes Google y define metadata global
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lavadero - Sistema de Gestión",
  description: "Gestión de trabajos, caja y clientes para lavadero de autos",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-slate-50 text-slate-950 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
