"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Cabecera, Nota, type Aviso } from "@/components/piezas";
import { aFecha, esFecha, sumaMeses } from "@/lib/fechas";
import { porId } from "@/lib/reglas";
import { diaTx, grupoTx, txt } from "@/lib/textos";
import type { Clase } from "@/lib/tipos";

export default function ClasesPage() {
  const { l, tx, locale } = useIdioma();
  const { datos: d, guardar, version } = useDatos();
  const t = tx.clases;
  const [nota, setNota] = useState<{ aviso: Aviso; version: number } | null>(null);
  const avisar = (tipo: Aviso["tipo"], texto: Aviso["texto"]) => setNota({ version, aviso: { tipo, texto } });

  const param = useSearchParams().get("mes") ?? "";
  const mes = esFecha(`${param}-01`) ? param : d.hoy.slice(0, 7);
  const otroMes = (n: number) => `/clases?mes=${sumaMeses(`${mes}-01`, n).slice(0, 7)}`;

  const clases = d.clases
    .filter((c) => c.fecha.startsWith(mes))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  const conProfesor = d.grupos.filter((g) => g.profesorId !== null);
  const resumen = d.usuarios
    .map((u) => {
      const suyas = clases.filter((c) => c.profesorId === u.id);
      const impartidas = suyas.filter((c) => c.estado === "IMPARTIDA").length;
      return { id: u.id, nombre: u.nombre, total: suyas.length, impartidas };
    })
    .filter((r) => r.total > 0)
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  function registrar(form: HTMLFormElement) {
    const f = new FormData(form);
    const grupo = porId(d.grupos, Number(f.get("grupo")));
    const fecha = String(f.get("fecha"));
    if (!esFecha(fecha) || grupo.profesorId === null) return avisar("error", (x) => x.clases.errores.fecha);
    if (fecha > d.hoy) return avisar("error", (x) => x.clases.errores.futura);
    if (d.clases.some((c) => c.grupoId === grupo.id && c.fecha === fecha))
      return avisar("error", (x) => x.clases.errores.repetida);
    const nueva: Clase = {
      id: Math.max(0, ...d.clases.map((c) => c.id)) + 1,
      grupoId: grupo.id,
      profesorId: grupo.profesorId,
      fecha,
      estado: "IMPARTIDA",
      observaciones: String(f.get("observaciones")).trim() || null,
      porAdmin: true,
    };
    guardar((x) => ({ clases: [...x.clases, nueva] }));
    form.reset();
    avisar("ok", (x) => x.clases.registradaOk);
  }

  function cambiarEstado(c: Clase) {
    const estado = c.estado === "ANULADA" ? "IMPARTIDA" : "ANULADA";
    guardar((x) => ({ clases: x.clases.map((y) => (y.id === c.id ? { ...y, estado } : y)) }));
    avisar("ok", (x) => (estado === "ANULADA" ? x.clases.anuladaOk : x.clases.restauradaOk));
  }

  return (
    <div className="max-w-6xl space-y-14">
      <Cabecera etiqueta={tx.nav.escuela} titulo={t.titulo} intro={t.intro}>
        <div className="flex items-center gap-2 text-sm">
          <Link aria-label={t.mesAnterior} href={otroMes(-1)} scroll={false} className="adm-btn adm-btn-sm">
            ←
          </Link>
          <span className="w-40 text-center first-letter:uppercase inline-block adm-strong">
            {aFecha(`${mes}-01`).toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" })}
          </span>
          <Link aria-label={t.mesSiguiente} href={otroMes(1)} scroll={false} className="adm-btn adm-btn-sm">
            →
          </Link>
        </div>
      </Cabecera>
      <Nota aviso={nota?.version === version ? nota.aviso : null} />

      <section className="adm-panel">
        <h2 className="adm-subtitle mb-4">{t.resumen}</h2>
        {resumen.length === 0 ? (
          <p className="adm-dim">{t.vacio}</p>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>{tx.comun.profesor}</th>
                <th className="text-right">{t.impartidas}</th>
                <th className="text-right">{t.anuladas}</th>
              </tr>
            </thead>
            <tbody>
              {resumen.map((r) => (
                <tr key={r.id}>
                  <td>{r.nombre}</td>
                  <td className="text-right adm-strong">{r.impartidas}</td>
                  <td className="text-right adm-dim">{r.total - r.impartidas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="adm-panel">
        <h2 className="adm-subtitle mb-1">{t.registrarTitulo}</h2>
        <p className="adm-small mb-6">{t.registrarNota}</p>
        {conProfesor.length === 0 ? (
          <p className="adm-dim">{t.sinProfesor}</p>
        ) : (
          <form
            key={version}
            className="flex flex-wrap gap-x-7 gap-y-5 items-end"
            onSubmit={(e) => {
              e.preventDefault();
              registrar(e.currentTarget);
            }}
          >
            <label className="w-full sm:w-auto">
              <span className="adm-label">{tx.comun.grupo}</span>
              <select name="grupo" className="adm-input block w-full sm:w-80">
                {conProfesor.map((g) => (
                  <option key={g.id} value={g.id}>
                    {txt(porId(d.cursos, g.cursoId).titulo, l)} · {grupoTx(g.nombre, l)} ({diaTx(g.dia, l)}) —{" "}
                    {porId(d.usuarios, g.profesorId ?? 0).nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="w-full sm:w-auto">
              <span className="adm-label">{tx.comun.fecha}</span>
              <input type="date" name="fecha" max={d.hoy} defaultValue={d.hoy} required className="adm-input block" />
            </label>
            <label className="flex-1 min-w-[14rem]">
              <span className="adm-label">{t.observaciones}</span>
              <input name="observaciones" maxLength={2000} autoComplete="off" className="adm-input block w-full" />
            </label>
            <button type="submit" className="adm-btn adm-btn-primary">
              {t.registrar}
            </button>
          </form>
        )}
      </section>

      {clases.length > 0 && (
        <section className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>{tx.comun.fecha}</th>
                <th>{tx.comun.grupo}</th>
                <th>{tx.comun.profesor}</th>
                <th>{t.observaciones}</th>
                <th>{t.registradaPor}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {clases.map((c) => {
                const anulada = c.estado === "ANULADA";
                const g = porId(d.grupos, c.grupoId);
                const curso = porId(d.cursos, g.cursoId);
                return (
                  <tr key={c.id} className={`align-top ${anulada ? "opacity-60" : ""}`}>
                    <td className={`whitespace-nowrap ${anulada ? "line-through" : ""}`}>
                      {aFecha(c.fecha).toLocaleDateString(locale, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </td>
                    <td>
                      <span className="adm-emoji">{curso.emoji}</span> {txt(curso.titulo, l)} · {grupoTx(g.nombre, l)}
                    </td>
                    <td>{porId(d.usuarios, c.profesorId).nombre}</td>
                    <td className="adm-dim max-w-xs">{c.observaciones ? txt(c.observaciones, l) : "—"}</td>
                    <td className="adm-dim">{c.porAdmin ? t.admin : tx.comun.profesor}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => cambiarEstado(c)}
                        className={`adm-link ${anulada ? "" : "adm-link-danger"}`}
                      >
                        {anulada ? t.restaurar : t.anular}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
