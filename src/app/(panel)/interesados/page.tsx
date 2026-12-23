"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import {
  Buscador,
  Cabecera,
  Filtros,
  Nota,
  Paginacion,
  Selector,
  usePagina,
  Vacia,
  type Aviso,
} from "@/components/piezas";
import { fechaCorta } from "@/lib/fechas";
import { contiene, porId } from "@/lib/reglas";
import { txt } from "@/lib/textos";
import type { EstadoInteresado, Interesado } from "@/lib/tipos";

const ESTADOS: EstadoInteresado[] = ["NUEVO", "CONTACTADO", "INSCRITO", "PERDIDO"];

export default function InteresadosPage() {
  const { l, tx, locale } = useIdioma();
  const { datos: d, guardar, version } = useDatos();
  const t = tx.interesados;
  const [nota, setNota] = useState<{ aviso: Aviso; version: number } | null>(null);
  const avisar = (texto: Aviso["texto"]) => setNota({ version, aviso: { tipo: "ok", texto } });

  const p = useSearchParams();
  const [q, estado, curso] = [p.get("q") ?? "", p.get("estado"), p.get("curso")];
  const filas = d.interesados.filter(
    (i) =>
      (!estado || i.estado === estado) &&
      (!curso || i.cursoId === Number(curso)) &&
      (contiene(i.correo, q) || contiene(i.nombre, q)),
  );
  const { visibles, pagina, ultima } = usePagina(filas);

  // Solo puede figurar como inscrito quien tiene una inscripción en el panel.
  const conInscripcion = new Set(d.inscripciones.map((i) => porId(d.usuarios, i.usuarioId).correo));

  const cambiar = (id: number, cambio: Partial<Interesado>) =>
    guardar((x) => ({ interesados: x.interesados.map((i) => (i.id === id ? { ...i, ...cambio } : i)) }));

  function guardarNota(i: Interesado, valor: string) {
    const notas = valor.trim();
    // Sin cambios, conserva la nota en los dos idiomas.
    if (notas === txt(i.notas, l)) return;
    cambiar(i.id, { notas });
    avisar((x) => x.interesados.notaOk(i.nombre));
  }

  return (
    <div className="max-w-6xl">
      <Cabecera
        etiqueta={tx.nav.alumnos}
        titulo={tx.nav.interesados}
        intro={`${t.intro} ${tx.comun.totales(filas.length.toLocaleString(locale))}`}
      />
      <Filtros boton={tx.comun.filtrar}>
        <Buscador placeholder={tx.usuarios.buscar} />
        <Selector
          name="estado"
          todos={tx.comun.todosEstados}
          opciones={ESTADOS.map((s) => ({ valor: s, texto: tx.estadoInteresado[s] }))}
        />
        <Selector
          name="curso"
          todos={tx.comun.todosCursos}
          opciones={d.cursos.map((c) => ({ valor: c.id, texto: txt(c.titulo, l) }))}
        />
      </Filtros>
      <div className="adm-aviso-fijo">
        <Nota aviso={nota?.version === version ? nota.aviso : null} />
      </div>

      <div className="adm-tablewrap">
        <table className="adm-table adm-table-densa min-w-[58rem]">
          <thead>
            <tr>
              <th>{tx.comun.fecha}</th>
              <th>{tx.comun.nombre}</th>
              <th>{tx.comun.correo}</th>
              <th>{tx.comun.curso}</th>
              <th>{t.origen}</th>
              <th>{tx.comun.estado}</th>
              <th>{t.notas}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && <Vacia columnas={7}>{tx.comun.sinResultados}</Vacia>}
            {visibles.map((i) => (
              <tr key={i.id}>
                <td className="adm-dim whitespace-nowrap">{fechaCorta(i.fecha, locale)}</td>
                <td>{i.nombre}</td>
                <td>{i.correo}</td>
                <td>{txt(porId(d.cursos, i.cursoId).titulo, l)}</td>
                <td className="adm-dim">{tx.origenInteresado[i.origen]}</td>
                <td>
                  <select
                    value={i.estado}
                    aria-label={t.estadoDe(i.nombre)}
                    onChange={(e) => {
                      const nuevo = e.target.value as EstadoInteresado;
                      cambiar(i.id, { estado: nuevo });
                      avisar((x) => x.interesados.estadoOk(i.nombre, x.estadoInteresado[nuevo]));
                    }}
                    className="adm-input w-28"
                  >
                    {ESTADOS.map((s) => {
                      const bloqueado = s === "INSCRITO" && !conInscripcion.has(i.correo);
                      return (
                        <option key={s} value={s} disabled={bloqueado}>
                          {tx.estadoInteresado[s]}
                          {bloqueado && ` ${t.sinInscripcion}`}
                        </option>
                      );
                    })}
                  </select>
                </td>
                <td>
                  {/* Se guarda con Intro o al salir del campo */}
                  <input
                    key={`${l}-${version}`}
                    defaultValue={txt(i.notas, l)}
                    maxLength={500}
                    autoComplete="off"
                    placeholder={t.anadirNota}
                    aria-label={t.notaDe(i.nombre)}
                    onBlur={(e) => guardarNota(i, e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    className="adm-input w-full min-w-[11rem] text-ellipsis"
                  />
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
