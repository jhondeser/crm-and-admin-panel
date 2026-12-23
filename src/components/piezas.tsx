"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { AdminIdioma, adminTextos } from "@/lib/textos";
import { useIdioma } from "./Idioma";

/** Función y no texto: así el aviso se traduce si cambian de idioma con él en pantalla. */
export type Aviso = { tipo: "ok" | "error"; texto: (tx: ReturnType<typeof adminTextos>, l: AdminIdioma) => string };

export function Cabecera({
  etiqueta,
  titulo,
  intro,
  children,
}: {
  etiqueta: string;
  titulo: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="adm-eyebrow">{etiqueta}</p>
        <h1 className="adm-title">{titulo}</h1>
        <p className="adm-lead">{intro}</p>
      </div>
      {children}
    </header>
  );
}

export function Nota({ aviso }: { aviso: Aviso | null }) {
  const { l, tx } = useIdioma();
  return (
    <div role="status" className={aviso ? `adm-note ${aviso.tipo === "error" ? "adm-note-error" : ""}` : "hidden"}>
      {aviso?.texto(tx, l)}
    </div>
  );
}

/** Filtros en la URL: se pueden compartir y el botón Atrás funciona. */
export function Filtros({ children, boton }: { children: React.ReactNode; boton: string }) {
  const { tx } = useIdioma();
  const ruta = usePathname();
  const params = useSearchParams();
  return (
    <Form key={params.toString()} action={ruta} scroll={false} className="adm-filters">
      {children}
      <button type="submit" className="adm-btn adm-btn-primary">
        {boton}
      </button>
      <Link href={ruta} scroll={false} className="adm-link self-center">
        {tx.comun.limpiar}
      </Link>
    </Form>
  );
}

export function Buscador({ placeholder }: { placeholder: string }) {
  const params = useSearchParams();
  return (
    <input
      name="q"
      defaultValue={params.get("q") ?? ""}
      placeholder={placeholder}
      aria-label={placeholder}
      className="adm-input w-full sm:w-60"
    />
  );
}

export function Selector({
  name,
  todos,
  opciones,
}: {
  name: string;
  todos: string;
  opciones: { valor: string | number; texto: string }[];
}) {
  const params = useSearchParams();
  return (
    <select name={name} aria-label={todos} defaultValue={params.get(name) ?? ""} className="adm-input w-full sm:w-44">
      <option value="">{todos}</option>
      {opciones.map((o) => (
        <option key={o.valor} value={o.valor}>
          {o.texto}
        </option>
      ))}
    </select>
  );
}

export type Tono = "ok" | "espera" | "mal" | "fin";
export function Estado({ tono, children }: { tono: Tono; children: React.ReactNode }) {
  return (
    <span className="adm-badge" data-tono={tono}>
      {children}
    </span>
  );
}

const POR_PAGINA = 12;

/** Página actual (de la URL) de una lista ya filtrada. */
export function usePagina<T>(filas: T[]) {
  const params = useSearchParams();
  const ultima = Math.max(1, Math.ceil(filas.length / POR_PAGINA));
  const pagina = Math.min(ultima, Math.max(1, Math.floor(Number(params.get("page"))) || 1));
  return { visibles: filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA), pagina, ultima };
}

export function Paginacion({ pagina, ultima }: { pagina: number; ultima: number }) {
  const { tx } = useIdioma();
  const params = useSearchParams();
  if (ultima <= 1) return null;
  const enlace = (n: number) => {
    const p = new URLSearchParams(params);
    p.set("page", String(n));
    return `?${p.toString()}`;
  };
  return (
    <div className="flex flex-wrap justify-between items-center gap-4 mt-6 text-sm">
      <div className="adm-dim">{tx.comun.pagina(pagina, ultima)}</div>
      <div className="flex gap-3">
        {pagina > 1 && (
          <Link href={enlace(pagina - 1)} scroll={false} className="adm-btn adm-btn-sm">
            {tx.comun.anterior}
          </Link>
        )}
        {pagina < ultima && (
          <Link href={enlace(pagina + 1)} scroll={false} className="adm-btn adm-btn-sm">
            {tx.comun.siguiente}
          </Link>
        )}
      </div>
    </div>
  );
}

export function Vacia({ columnas, children }: { columnas: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={columnas} className="adm-empty">
        {children}
      </td>
    </tr>
  );
}
