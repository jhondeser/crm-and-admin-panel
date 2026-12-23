"use client";

import { ADMIN_IDIOMAS, adminTextos } from "@/lib/textos";
import { useIdioma } from "./Idioma";

export default function SelectorIdioma({ className = "" }: { className?: string }) {
  const { l, tx, cambiar } = useIdioma();
  return (
    <div role="group" aria-label={tx.idioma} className={`adm-lang ${className}`}>
      {ADMIN_IDIOMAS.map((d) => (
        <button
          key={d}
          type="button"
          lang={d}
          aria-label={adminTextos(d).verEn}
          aria-pressed={d === l}
          onClick={() => cambiar(d)}
        >
          {d.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
