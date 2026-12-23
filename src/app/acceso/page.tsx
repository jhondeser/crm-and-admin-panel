"use client";

import { useRouter } from "next/navigation";
import { DEMO } from "@config/demo";
import { useIdioma } from "@/components/Idioma";
import SelectorIdioma from "@/components/SelectorIdioma";
import ThemeToggle from "@/components/ThemeToggle";
import { txt } from "@/lib/textos";

/** Pantalla de acceso de muestra: no comprueba ni envía nada. */
export default function AccesoPage() {
  const router = useRouter();
  const { l, tx } = useIdioma();
  return (
    <div className="adm-login">
      <div className="adm-login-bar">
        <SelectorIdioma />
        <ThemeToggle />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/");
        }}
      >
        <p className="adm-eyebrow">{tx.login.etiqueta}</p>
        <h1 className="adm-title">{txt(DEMO.nombre, l)}</h1>
        <p className="adm-lead mb-10">{tx.demo.acceso}</p>
        <label className="block mb-8">
          <span className="block adm-label">{tx.login.password}</span>
          <input value="••••••••" readOnly tabIndex={-1} className="adm-input w-full" />
        </label>
        <button type="submit" className="adm-btn adm-btn-primary w-full">
          {tx.login.entrar}
        </button>
      </form>
    </div>
  );
}
