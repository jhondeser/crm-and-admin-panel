"use client";

import { useSearchParams } from "next/navigation";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Buscador, Cabecera, Filtros, Paginacion, usePagina, Vacia } from "@/components/piezas";
import { fechaCorta } from "@/lib/fechas";
import { contiene, porId } from "@/lib/reglas";
import { diaTx, txt } from "@/lib/textos";

export default function UsuariosPage() {
  const { l, tx, locale } = useIdioma();
  const { datos: d } = useDatos();
  const t = tx.usuarios;
  const q = useSearchParams().get("q") ?? "";

  const filas = d.usuarios
    .filter((u) => contiene(u.correo, q) || contiene(u.nombre, q))
    .sort((a, b) => b.alta.localeCompare(a.alta));
  const { visibles, pagina, ultima } = usePagina(filas);

  return (
    <div className="max-w-6xl">
      <Cabecera
        etiqueta={tx.nav.alumnos}
        titulo={tx.nav.usuarios}
        intro={`${t.intro} ${tx.comun.totales(filas.length.toLocaleString(locale))}`}
      />
      <Filtros boton={tx.comun.buscar}>
        <Buscador placeholder={t.buscar} />
      </Filtros>

      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>{t.alta}</th>
              <th>{tx.comun.nombre}</th>
              <th>{tx.comun.correo}</th>
              <th>{t.rol}</th>
              <th className="text-right">{tx.nav.pedidos}</th>
              <th className="text-right">{tx.nav.suscripciones}</th>
              <th>{t.cursosActivos}</th>
              <th>{t.stripe}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && <Vacia columnas={8}>{t.vacio}</Vacia>}
            {visibles.map((u) => {
              const activas = d.inscripciones.filter((i) => i.usuarioId === u.id && i.estado === "ACTIVE");
              return (
                <tr key={u.id}>
                  <td className="adm-dim whitespace-nowrap">{fechaCorta(u.alta, locale)}</td>
                  <td>{u.nombre}</td>
                  <td>{u.correo}</td>
                  <td className="adm-dim">{tx.rol[u.rol]}</td>
                  <td className="text-right">{d.pedidos.filter((o) => o.usuarioId === u.id).length}</td>
                  <td className="text-right">{d.suscripciones.filter((s) => s.usuarioId === u.id).length}</td>
                  <td>
                    {activas.length === 0 && <span className="adm-dim">—</span>}
                    {activas.map((i) => {
                      const g = i.grupoId === null ? null : porId(d.grupos, i.grupoId);
                      return (
                        <div key={i.id} className="adm-strong">
                          {txt(porId(d.cursos, i.cursoId).titulo, l)}
                          {g && (
                            <span className="adm-dim ml-1">
                              ({diaTx(g.dia, l)} {g.franja})
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </td>
                  <td className="adm-dim">{u.stripe ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Paginacion pagina={pagina} ultima={ultima} />
    </div>
  );
}
