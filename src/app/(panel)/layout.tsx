import { cookies } from "next/headers";
import { CONTACTO } from "@config/demo";
import BarraDemo from "@/components/BarraDemo";
import Menu from "@/components/Menu";
import { SIN_CONTACTO_COOKIE } from "@/lib/ref";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const contacto = (await cookies()).has(SIN_CONTACTO_COOKIE) ? null : CONTACTO;
  return (
    <div className="adm-shell">
      <Menu />
      <main className="adm-main">
        <BarraDemo contacto={contacto} />
        {children}
      </main>
    </div>
  );
}
