import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DEMO } from "@config/demo";
import DatosProvider from "@/components/Datos";
import IdiomaProvider from "@/components/Idioma";
import { hoyMadrid } from "@/lib/fechas";
import { ADMIN_LANG_COOKIE, esAdminIdioma, txt } from "@/lib/textos";
import "./globals.css";

async function idioma() {
  const v = (await cookies()).get(ADMIN_LANG_COOKIE)?.value;
  return esAdminIdioma(v) ? v : "es";
}

export async function generateMetadata(): Promise<Metadata> {
  const l = await idioma();
  const title = txt(DEMO.titulo, l);
  const description = txt(DEMO.descripcion, l);
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await cookies();
  const l = await idioma();
  const tema = c.get("adm_theme")?.value === "dia" ? "dia" : "noche";

  return (
    <html lang={l}>
      <body>
        <div className="adm" data-theme={tema}>
          <IdiomaProvider inicial={l}>
            <DatosProvider hoy={hoyMadrid()}>{children}</DatosProvider>
          </IdiomaProvider>
        </div>
      </body>
    </html>
  );
}
