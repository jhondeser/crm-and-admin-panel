"use client";

import Link from "next/link";
import { useState } from "react";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Cabecera, Nota, type Aviso } from "@/components/piezas";
import { DIAS_ORDEN } from "@/lib/fechas";
import { porId } from "@/lib/reglas";
import { diaTx, grupoTx, txt, type AdminIdioma } from "@/lib/textos";
import type { Grupo } from "@/lib/tipos";

const MEET = "https://meet.google.com/";
const orden = (a: Grupo, b: Grupo) =>
  DIAS_ORDEN.indexOf(a.dia) - DIAS_ORDEN.indexOf(b.dia) || a.horaInicio.localeCompare(b.horaInicio);

export default function ProfesoresPage() {
  const { l, tx } = useIdioma();
  const { datos: d, guardar, version } = useDatos();
  const t = tx.profesores;
  const [nota, setNota] = useState<{ aviso: Aviso; version: number } | null>(null);
  const profesores = d.usuarios.filter((u) => u.rol === "TEACHER").sort((a, b) => a.nombre.localeCompare(b.nombre));
  const mes = d.hoy.slice(0, 7);

  type Textos = typeof tx;
  function avisar(tipo: Aviso["tipo"], texto: (av: Textos["profesores"]["avisos"], l: AdminIdioma) => string) {
    setNota({ version, aviso: { tipo, texto: (x, i) => texto(x.profesores.avisos, i) } });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const nombreGrupo = (g: Grupo, idioma: AdminIdioma) =>
    `${txt(porId(d.cursos, g.cursoId).titulo, idioma)} · ${grupoTx(g.nombre, idioma)}`;

  function alta(form: HTMLFormElement) {
    const f = new FormData(form);
    const nombre = String(f.get("nombre")).trim();
    const correo = String(f.get("correo")).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return avisar("error", (av) => av.correoInvalido);
    const existe = d.usuarios.find((u) => u.correo === correo);
    if (existe?.rol === "TEACHER") return avisar("error", (av) => av.yaProfesor);
    if (existe && d.inscripciones.some((i) => i.usuarioId === existe.id)) return avisar("error", (av) => av.esAlumno);
    if (existe) {
      const final = nombre || existe.nombre;
      guardar((x) => ({
        usuarios: x.usuarios.map((u) => (u.id === existe.id ? { ...u, nombre: final, rol: "TEACHER" } : u)),
      }));
      form.reset();
      return avisar("ok", (av) => av.ahoraProfesor(final));
    }
    if (!nombre) return avisar("error", (av) => av.faltaNombre);
    guardar((x) => ({
      usuarios: [
        ...x.usuarios,
        { id: Math.max(...x.usuarios.map((u) => u.id)) + 1, nombre, correo, rol: "TEACHER", alta: x.hoy, stripe: null },
      ],
    }));
    form.reset();
    avisar("ok", (av) => av.altaOk(nombre));
  }

  function asignar(g: Grupo, valor: string) {
    const profesorId = valor ? Number(valor) : null;
    guardar((x) => ({ grupos: x.grupos.map((y) => (y.id === g.id ? { ...y, profesorId } : y)) }));
    avisar("ok", (av, i) => (profesorId ? av.asignado(nombreGrupo(g, i)) : av.desasignado(nombreGrupo(g, i))));
  }

  function guardarMeet(g: Grupo, valor: string) {
    const enlace = valor.trim() || null;
    if (enlace && (!enlace.startsWith(MEET) || enlace.length === MEET.length || /\s/.test(enlace)))
      return avisar("error", (av) => av.meetInvalido(MEET));
    guardar((x) => ({ grupos: x.grupos.map((y) => (y.id === g.id ? { ...y, enlace } : y)) }));
    avisar("ok", (av, i) => (enlace ? av.meetOk(nombreGrupo(g, i)) : av.meetQuitado(nombreGrupo(g, i))));
  }

  function quitarRol(id: number, nombre: string) {
    guardar((x) => ({ usuarios: x.usuarios.map((u) => (u.id === id ? { ...u, rol: "STUDENT" } : u)) }));
    avisar("ok", (av) => av.yaNoProfesor(nombre));
  }

  return (
    <div className="max-w-6xl space-y-14">
      <Cabecera etiqueta={tx.nav.escuela} titulo={tx.nav.profesores} intro={t.intro} />
      <Nota aviso={nota?.version === version ? nota.aviso : null} />

      <section className="adm-panel">
        <h2 className="adm-subtitle mb-6">{t.nuevo}</h2>
        <form
          key={version}
          className="flex flex-wrap gap-x-7 gap-y-5 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            alta(e.currentTarget);
          }}
        >
          <label className="w-full sm:w-auto">
            <span className="adm-label">{tx.comun.nombre}</span>
            <input name="nombre" autoComplete="off" className="adm-input block w-full sm:w-60" />
          </label>
          <label className="w-full sm:w-auto">
            <span className="adm-label">{t.correoGoogle}</span>
            <input name="correo" type="email" required autoComplete="off" className="adm-input block w-full sm:w-72" />
          </label>
          <button type="submit" className="adm-btn adm-btn-primary">
            {t.alta}
          </button>
        </form>
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
          <h2 className="adm-subtitle">{t.equipo(profesores.length)}</h2>
          <Link href="/clases" className="adm-link">
            {t.verClases}
          </Link>
        </div>
        {profesores.length === 0 ? (
          <p className="adm-dim">{t.vacio}</p>
        ) : (
          <div className="adm-tablewrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>{tx.comun.profesor}</th>
                  <th>{t.grupos}</th>
                  <th className="text-right">{t.clasesMes}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {profesores.map((p) => {
                  const suyos = d.grupos.filter((g) => g.profesorId === p.id).sort(orden);
                  return (
                    <tr key={p.id} className="align-top">
                      <td>
                        <div className="adm-strong">{p.nombre}</div>
                        <div className="adm-small">{p.correo}</div>
                      </td>
                      <td>
                        {suyos.length === 0 && <span className="adm-dim">{t.sinGrupos}</span>}
                        {suyos.map((g) => (
                          <div key={g.id}>
                            <span className="adm-emoji">{porId(d.cursos, g.cursoId).emoji}</span> {nombreGrupo(g, l)} (
                            {diaTx(g.dia, l)})
                          </div>
                        ))}
                      </td>
                      <td className="text-right adm-strong">
                        {
                          d.clases.filter(
                            (c) => c.profesorId === p.id && c.estado === "IMPARTIDA" && c.fecha.startsWith(mes),
                          ).length
                        }
                      </td>
                      <td className="text-right">
                        {suyos.length === 0 && (
                          <button
                            type="button"
                            onClick={() => quitarRol(p.id, p.nombre)}
                            className="adm-link adm-link-danger"
                          >
                            {t.quitarRol}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="adm-subtitle mb-6">{t.asignacion}</h2>
        <div className="space-y-6">
          {d.cursos.map((c) => (
            <div key={c.id} className="adm-panel">
              <div className="adm-strong text-base mb-4">
                <span className="adm-emoji">{c.emoji}</span> {txt(c.titulo, l)}
              </div>
              <div className="divide-y divide-[var(--line-soft)]">
                {d.grupos
                  .filter((g) => g.cursoId === c.id)
                  .sort(orden)
                  .map((g) => (
                    <div
                      key={`${g.id}-${version}`}
                      className="flex flex-wrap items-center gap-x-8 gap-y-3 py-4 text-sm"
                    >
                      <form
                        className="w-full sm:w-auto flex flex-wrap items-center gap-x-4 gap-y-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          asignar(g, String(new FormData(e.currentTarget).get("profesor")));
                        }}
                      >
                        <div className="w-full sm:w-60">
                          {grupoTx(g.nombre, l)} · {diaTx(g.dia, l)} · {g.horaInicio}
                          {!g.activo && <span className="ml-1 adm-dim">{tx.comun.cerrado}</span>}
                        </div>
                        <select
                          name="profesor"
                          defaultValue={g.profesorId ?? ""}
                          aria-label={tx.comun.profesor}
                          className="adm-input flex-1 min-w-0 sm:flex-none sm:w-52"
                        >
                          <option value="">{t.sinProfesor}</option>
                          {profesores.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre}
                            </option>
                          ))}
                        </select>
                        <button type="submit" className="adm-btn adm-btn-sm">
                          {tx.comun.guardar}
                        </button>
                      </form>
                      <form
                        noValidate
                        className="w-full sm:w-auto flex flex-wrap items-center gap-x-4 gap-y-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          guardarMeet(g, String(new FormData(e.currentTarget).get("enlace")));
                        }}
                      >
                        <input
                          name="enlace"
                          type="url"
                          defaultValue={g.enlace ?? ""}
                          placeholder={`${MEET}abc-defg-hij`}
                          title={t.meetFormato}
                          aria-label={t.meet}
                          className="adm-input flex-1 min-w-0 sm:flex-none sm:w-72"
                        />
                        <button type="submit" className="adm-btn adm-btn-sm">
                          {t.guardarMeet}
                        </button>
                        {!g.enlace && <span className="adm-alert-text w-full sm:w-auto">{t.sinEnlace}</span>}
                      </form>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
