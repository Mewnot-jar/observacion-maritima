import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/lib/auth-context";
import { Bricolage_Grotesque, Figtree, Literata } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-bricolage", // debe coincidir con globals.css
  display: "swap",
});

// Texto general
const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

// Nombres científicos: solo la cursiva
const literata = Literata({
  subsets: ["latin"],
  style: ["italic"],
  variable: "--font-literata",
  display: "swap",
});

export const metadata: Metadata = {
  // Base para armar las direcciones absolutas (imagen al compartir el enlace, etapa 10)
  metadataBase: new URL("https://observacion-maritima.vercel.app"),
  title: "Ike-Mar",
  description: "Avistamientos de fauna marina y costera en Iquique",
  applicationName: "Ike-Mar",
  // Al compartir el enlace en un chat o red social
  openGraph: {
    title: "Ike-Mar",
    description: "Mira qué se ha visto en la costa y reporta lo que tú veas.",
    siteName: "Ike-Mar",
    locale: "es_CL",
    type: "website",
  },
};

// Color de la barra del navegador en el celular (el azul oscuro de la marca)
export const viewport: Viewport = {
  themeColor: "#19344F",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${bricolage.variable} ${figtree.variable} ${literata.variable} antialiased`}>
        <AuthProvider>
          <div className="lg:flex">
            <Sidebar />
            <div className="min-w-0 flex-1">{children}</div>
          </div>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}

