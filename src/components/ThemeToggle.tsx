"use client";

import { Moon, Sun } from "lucide-react";
import { useIdioma } from "./Idioma";

/** Alterna noche/día en el panel y lo recuerda en una cookie. */
export default function ThemeToggle() {
  const { tx } = useIdioma();

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const root = e.currentTarget.closest<HTMLElement>(".adm");
    if (!root) return;
    const next = root.dataset.theme === "dia" ? "noche" : "dia";
    root.dataset.theme = next;
    document.cookie = `adm_theme=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <button type="button" onClick={toggle} className="adm-theme" title={tx.tema.cambiar}>
      <span data-de="noche">
        <Moon size={14} strokeWidth={1.25} aria-hidden /> {tx.tema.noche}
      </span>
      <span data-de="dia">
        <Sun size={14} strokeWidth={1.25} aria-hidden /> {tx.tema.dia}
      </span>
    </button>
  );
}
