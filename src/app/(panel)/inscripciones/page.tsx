"use client";

import { useSearchParams } from "next/navigation";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Buscador, Cabecera, Estado, Filtros, Paginacion, Selector, usePagina, Vacia } from "@/components/piezas";
import { fechaCorta } from "@/lib/fechas";
import { contiene, porId, tieneAcceso } from "@/lib/reglas";
import { diaTx, grupoTx, txt } from "@/lib/textos";
import type { EnrollmentSource, EnrollmentStatus } from "@/lib/tipos";

const ESTADOS: EnrollmentStatus[] = ["ACTIVE", "EXPIRED", "REFUNDED", "CANCELED"];
const ORIGENES: EnrollmentSource[] = ["ONE_TIME", "SUBSCRIPTION", "MANUAL"];

export default function InscripcionesPage() {
  const { l, tx, locale } = useIdioma();
  const { datos: d } = useDatos();
  const t = tx.inscripciones;
  const p = useSearchParams();
  const [q, estado, origen, curso] = [p.get("q") ?? "", p.get("estado"), p.get("origen"), p.get("curso")];
  const grupos = curso ? d.grupos.filter((g) => g.cursoId === Number(curso)) : [];
  // Un grupo de otro curso (al cambiar de curso) no filtra.
  const grupo = grupos.find((g) => g.id === Number(p.get("grupo")));

  const filas = d.inscripciones.filter(
    (i) =>
      (!estado || i.estado === estado) &&
      (!origen || i.origen === origen) &&
      (!curso || i.cursoId === Number(curso)) &&
      (!grupo || i.grupoId === grupo.id) &&
      contiene(porId(d.usuarios, i.usuarioId).correo, q),
  );
  const { visibles, pagina, ultima } = usePagina(filas);

  return (
    <div className="max-w-6xl">
      <Cabecera
        etiqueta={tx.nav.alumnos}
        titulo={tx.nav.inscripciones}
        intro={`${t.intro} ${tx.comun.totales(filas.length.toLocaleString(locale))}`}
      />
      <Filtros boton={tx.comun.filtrar}>
        <Buscador placeholder={tx.comun.buscarCorreo} />
        <Selector
          name="estado"
          todos={tx.comun.todosEstados}
          opciones={ESTADOS.map((s) => ({ valor: s, texto: tx.estadoInscripcion[s] }))}
        />
        <Selector name="origen" todos={t.todosOrigenes} opciones={ORIGENES.map((s) => ({ valor: s, texto: tx.origen[s] }))} />
        <Selector
          name="curso"
          todos={tx.comun.todosCursos}
          opciones={d.cursos.map((c) => ({ valor: c.id, texto: txt(c.titulo, l) }))}
        />
        {grupos.length > 0 && (
          <Selector
            name="grupo"
            todos={t.todosGrupos}
            opciones={grupos.map((g) => ({
              valor: g.id,
              texto: `${grupoTx(g.nombre, l)} · ${diaTx(g.dia, l)} (${tx.comun.franja(g.franja)})`,
            }))}
          />
        )}
      </Filtros>

      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>{t.inscrito}</th>
              <th>{t.usuario}</th>
              <th>{tx.comun.curso}</th>
              <th>{tx.comun.grupo}</th>
              <th>{t.origen}</th>
              <th>{tx.comun.estado}</th>
              <th>{t.caduca}</th>
              <th>{t.acceso}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && <Vacia columnas={8}>{tx.comun.sinResultados}</Vacia>}
            {visibles.map((i) => {
              const u = porId(d.usuarios, i.usuarioId);
              const g = i.grupoId === null ? null : porId(d.grupos, i.grupoId);
              const activo = tieneAcceso(i, d.hoy);
              return (
                <tr key={i.id}>
                  <td className="adm-dim whitespace-nowrap">{fechaCorta(i.fecha, locale)}</td>
                  <td>
                    <div>{u.correo}</div>
                    <div className="adm-small">{u.nombre}</div>
                  </td>
                  <td>{txt(porId(d.cursos, i.cursoId).titulo, l)}</td>
                  <td>
                    {g ? (
                      <>
                        <div className="adm-strong">
                          {diaTx(g.dia, l)} · {tx.comun.franja(g.franja)}
                        </div>
                        <div className="adm-dim">
                          {g.horaInicio}–{g.horaFin}
                        </div>
                      </>
                    ) : (
                      <span className="adm-dim">{t.sinGrupo}</span>
                    )}
                  </td>
                  <td className="adm-dim">{tx.origen[i.origen]}</td>
                  <td className="adm-dim">{tx.estadoInscripcion[i.estado]}</td>
                  <td className="adm-dim whitespace-nowrap">
                    {i.caduca === null ? t.vitalicio : fechaCorta(i.caduca, locale)}
                  </td>
                  <td>
                    <Estado tono={activo ? "ok" : "fin"}>{activo ? t.activo : t.sinAcceso}</Estado>
                  </td>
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
