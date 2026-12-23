"use client";

import { useSearchParams } from "next/navigation";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Buscador, Cabecera, Estado, Filtros, Paginacion, Selector, usePagina, Vacia, type Tono } from "@/components/piezas";
import { contiene, euros, porId } from "@/lib/reglas";
import { txt } from "@/lib/textos";
import type { OrderStatus } from "@/lib/tipos";

const TONOS: Record<OrderStatus, Tono> = { PAID: "ok", PENDING: "espera", FAILED: "mal", REFUNDED: "fin" };

export default function PedidosPage() {
  const { l, tx, locale } = useIdioma();
  const { datos: d } = useDatos();
  const p = useSearchParams();
  const [q, estado, curso] = [p.get("q") ?? "", p.get("estado"), p.get("curso")];

  const filas = d.pedidos.filter(
    (o) =>
      (!estado || o.estado === estado) &&
      (!curso || o.cursoId === Number(curso)) &&
      contiene(porId(d.usuarios, o.usuarioId).correo, q),
  );
  const { visibles, pagina, ultima } = usePagina(filas);

  return (
    <div className="max-w-6xl">
      <Cabecera
        etiqueta={tx.nav.pagos}
        titulo={tx.nav.pedidos}
        intro={`${tx.pedidos.intro} ${tx.comun.totales(filas.length.toLocaleString(locale))}`}
      />
      <Filtros boton={tx.comun.filtrar}>
        <Buscador placeholder={tx.comun.buscarCorreo} />
        <Selector
          name="estado"
          todos={tx.comun.todosEstados}
          opciones={(Object.keys(TONOS) as OrderStatus[]).map((s) => ({ valor: s, texto: tx.estadoPedido[s] }))}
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
              <th>{tx.comun.fecha}</th>
              <th>{tx.comun.correo}</th>
              <th>{tx.comun.curso}</th>
              <th className="text-right">{tx.pedidos.importe}</th>
              <th>{tx.comun.estado}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && <Vacia columnas={5}>{tx.comun.sinResultados}</Vacia>}
            {visibles.map((o) => (
              <tr key={o.id}>
                <td className="adm-dim whitespace-nowrap">
                  {new Date(`${o.fecha}T${o.hora}:00Z`).toLocaleString(locale, {
                    dateStyle: "short",
                    timeStyle: "short",
                    timeZone: "UTC",
                  })}
                </td>
                <td>{porId(d.usuarios, o.usuarioId).correo}</td>
                <td>{txt(porId(d.cursos, o.cursoId).titulo, l)}</td>
                <td className="text-right whitespace-nowrap adm-strong">{euros(o.importe, locale)}</td>
                <td>
                  <Estado tono={TONOS[o.estado]}>{tx.estadoPedido[o.estado]}</Estado>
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
