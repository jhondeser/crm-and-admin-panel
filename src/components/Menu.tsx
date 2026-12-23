"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useIdioma } from "./Idioma";
import { DEMO } from "@config/demo";
import { txt } from "@/lib/textos";
import SelectorIdioma from "./SelectorIdioma";
import ThemeToggle from "./ThemeToggle";

const GROUPS = [
  { label: null, items: [{ href: "/", label: "resumen" }] },
  {
    label: "escuela",
    items: [
      { href: "/contenido", label: "contenido" },
      { href: "/profesores", label: "profesores" },
      { href: "/clases", label: "clases" },
      { href: "/automatizaciones", label: "automatizaciones" },
    ],
  },
  {
    label: "pagos",
    items: [
      { href: "/pedidos", label: "pedidos" },
      { href: "/suscripciones", label: "suscripciones" },
    ],
  },
  {
    label: "alumnos",
    items: [
      { href: "/interesados", label: "interesados" },
      { href: "/inscripciones", label: "inscripciones" },
      { href: "/usuarios", label: "usuarios" },
    ],
  },
] as const;

/** Lateral fijo en escritorio; barra superior con menú desplegable en móvil. */
export default function Menu() {
  const pathname = usePathname();
  const { l, tx } = useIdioma();
  const [open, setOpen] = useState(false);

  return (
    <aside className="adm-side">
      <div className="adm-bar">
        <Link href="/" className="adm-brand" onClick={() => setOpen(false)}>
          {txt(DEMO.nombre, l)}
        </Link>
        <SelectorIdioma className="adm-lang-movil" />
        <button
          type="button"
          className="adm-burger"
          aria-expanded={open}
          aria-controls="adm-menu"
          aria-label={open ? tx.nav.cerrar : tx.nav.abrir}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>

      <div id="adm-menu" className="adm-menu" data-open={open}>
        <nav aria-label={tx.nav.panel}>
          {GROUPS.map((g) => (
            <div key={g.label ?? "inicio"} className="adm-group">
              {g.label && <p className="adm-group-label">{tx.nav[g.label]}</p>}
              {g.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="adm-nav-link"
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {tx.nav[item.label]}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="adm-side-foot">
          <SelectorIdioma className="adm-lang-escritorio" />
          <ThemeToggle />
          <Link href="/acceso" className="adm-nav-link">
            {tx.nav.salir}
          </Link>
        </div>
      </div>
    </aside>
  );
}
