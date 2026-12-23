"use client";

import { useSearchParams } from "next/navigation";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Buscador, Cabecera, Estado, Filtros, Paginacion, Selector, usePagina, Vacia, type Tono } from "@/components/piezas";
import { fechaCorta } from "@/lib/fechas";
import { contiene, porId } from "@/lib/reglas";
import { txt } from "@/lib/textos";
import type { SubscriptionStatus } from "@/lib/tipos";

const TONOS: Record<SubscriptionStatus, Tono> = {
  ACTIVE: "ok",
  TRIALING: "espera",
  PAST_DUE: "mal",
  UNPAID: "mal",
  CANCELED: "fin",
  INCOMPLETE: "espera",
  INCOMPLETE_EXPIRED: "fin",
};

export default function SuscripcionesPage() {
  const { l, tx, locale } = useIdioma();
  const { datos: d } = useDatos();
  const p = useSearchParams();
  const [q, estado, curso] = [p.get("q") ?? "", p.get("estado"), p.get("curso")];

  const filas = d.suscripciones.filter(
    (s) =>
      (!estado || s.estado === estado) &&
      (!curso || s.cursoId === Number(curso)) &&
      contiene(porId(d.usuarios, s.usuarioId).correo, q),
  );
  const { visibles, pagina, ultima } = usePagina(filas);

  return (
    <div className="max-w-6xl">
      <Cabecera
        etiqueta={tx.nav.pagos}
        titulo={tx.nav.suscripciones}
        intro={`${tx.suscripciones.intro} ${tx.comun.totales(filas.length.toLocaleString(locale))}`}
      />
      <Filtros boton={tx.comun.filtrar}>
        <Buscador placeholder={tx.comun.buscarCorreo} />
        <Selector
          name="estado"
          todos={tx.comun.todosEstados}
          opciones={(Object.keys(TONOS) as SubscriptionStatus[]).map((s) => ({ valor: s, texto: tx.estadoSuscripcion[s] }))}
        />
        <Selector
          name="curso"
          todos={tx.comun.todosCursos}
          opciones={d.cursos.map((c) => ({ valor: c.id, texto: txt(c.titulo, l) }))}
        />
      </Filtros>

      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>{tx.suscripciones.inicio}</th>
              <th>{tx.comun.correo}</th>
              <th>{tx.comun.curso}</th>
              <th>{tx.comun.estado}</th>
              <th>{tx.suscripciones.periodo}</th>
              <th>{tx.suscripciones.cancelacion}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && <Vacia columnas={6}>{tx.comun.sinResultados}</Vacia>}
            {visibles.map((s) => (
              <tr key={s.id}>
                <td className="adm-dim whitespace-nowrap">{fechaCorta(s.alta, locale)}</td>
                <td>{porId(d.usuarios, s.usuarioId).correo}</td>
                <td>{txt(porId(d.cursos, s.cursoId).titulo, l)}</td>
                <td>
                  <Estado tono={TONOS[s.estado]}>{tx.estadoSuscripcion[s.estado]}</Estado>
                </td>
                <td className="adm-dim whitespace-nowrap">
                  {fechaCorta(s.desde, locale)} → {fechaCorta(s.hasta, locale)}
                </td>
                <td className="adm-dim whitespace-nowrap">
                  {s.cancelada
                    ? tx.suscripciones.cancelada(fechaCorta(s.cancelada, locale))
                    : s.programada
                      ? tx.suscripciones.programada(fechaCorta(s.programada, locale))
                      : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion pagina={pagina} ultima={ultima} />
    </div>
  );
}
