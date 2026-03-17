import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { JotaiProvider } from "@/components/common/JotaiProvider";
import WhatsAppButton from "@/components/common/WhatsAppButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'Killa Motors | Repuestos de Alto Rendimiento',
  description: 'La tienda de repuestos más completa de Barranquilla.',
  keywords: "POS, repuestos, motos, sistema de ventas, inventario, killa, moto, motors,",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <JotaiProvider>
          {children}
          <WhatsAppButton />
        </JotaiProvider>
      </body>
    </html>
  );
}
