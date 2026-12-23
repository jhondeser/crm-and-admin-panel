"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Cabecera } from "@/components/piezas";
import { diaTx, grupoTx, semanasTx, txt } from "@/lib/textos";
import { extractYoutubeId } from "@/lib/video";

export default function ContenidoPage() {
  const { l, tx } = useIdioma();
  const { datos: d, guardar, version } = useDatos();
  const t = tx.contenido;
  const elegido = Number(useSearchParams().get("curso"));
  const curso = d.cursos.find((c) => c.id === elegido) ?? d.cursos[0];
  const grupos = d.grupos.filter((g) => g.cursoId === curso.id);
  const [aviso, setAviso] = useState<{ modulo: number; tipo: "guardado" | "quitado" | "invalido"; version: number } | null>(null);

  function guardarVideo(moduloId: number, valor: string) {
    const url = valor.trim();
    if (url !== "" && !extractYoutubeId(url)) {
      setAviso({ modulo: moduloId, tipo: "invalido", version });
      return;
    }
    guardar((x) => ({
      cursos: x.cursos.map((c) => ({
        ...c,
        modulos: c.modulos.map((m) => (m.id === moduloId ? { ...m, videoUrl: url || null } : m)),
      })),
    }));
    setAviso({ modulo: moduloId, tipo: url ? "guardado" : "quitado", version });
  }

  function alternar(clave: string) {
    guardar((x) => ({
      liberados: x.liberados.includes(clave) ? x.liberados.filter((k) => k !== clave) : [...x.liberados, clave],
    }));
  }

  return (
    <div className="max-w-6xl">
      <Cabecera etiqueta={tx.nav.escuela} titulo={tx.nav.contenido} intro={t.intro} />

      <div className="flex gap-2 mb-10 flex-wrap">
        {d.cursos.map((c) => (
          <Link
            key={c.id}
            href={`/contenido?curso=${c.id}`}
            scroll={false}
            aria-current={c.id === curso.id ? "true" : undefined}
            className="adm-chip"
          >
            <span className="adm-emoji">{c.emoji}</span> {txt(c.titulo, l)}
          </Link>
        ))}
      </div>

      <div className="adm-tablewrap">
        <table className="adm-table min-w-0 sm:min-w-[48rem]">
          <thead>
            <tr>
              <th className="w-[14rem] sm:w-auto sm:min-w-[20rem]">{t.columna}</th>
              {grupos.map((g) => {
                const alumnos = d.inscripciones.filter((i) => i.grupoId === g.id && i.estado === "ACTIVE").length;
                const n = curso.modulos.filter((m) => d.liberados.includes(`${m.id}-${g.id}`)).length;
                return (
                  <th key={g.id} className="text-center align-bottom min-w-[9rem]">
                    <div className="adm-strong">
                      {grupoTx(g.nombre, l)}
                      {!g.activo && <span className="ml-1 adm-dim">{tx.comun.cerrado}</span>}
                    </div>
                    <div className="adm-small">
                      {diaTx(g.dia, l)} · {tx.comun.franja(g.franja)} · {g.horaInicio}
                    </div>
                    <div className="adm-small">
                      {t.alumnos(alumnos)} · {t.liberados(n, curso.modulos.length)}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {curso.modulos.map((m, idx) => {
              const titulo = txt(m.titulo, l);
              const id = m.videoUrl ? extractYoutubeId(m.videoUrl) : null;
              const a = aviso?.modulo === m.id && aviso.version === version ? aviso.tipo : null;
              return (
                <tr key={m.id} className="align-top">
                  <td>
                    <div className="adm-small mb-0.5">
                      {t.modulo(idx + 1)} · {semanasTx(m.semanas, l)}
                    </div>
                    <div className="adm-strong text-base mb-1">{titulo}</div>
                    <form
                      key={version}
                      className="flex gap-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        guardarVideo(m.id, String(new FormData(e.currentTarget).get("video")));
                      }}
                    >
                      <input
                        name="video"
                        defaultValue={m.videoUrl ?? ""}
                        placeholder={t.placeholder}
                        aria-label={t.enlaceVideo(titulo)}
                        aria-invalid={a === "invalido" || undefined}
                        aria-describedby={a ? `aviso-${m.id}` : undefined}
                        className="adm-input flex-1 w-0 min-w-0"
                      />
                      <button type="submit" className="adm-btn adm-btn-sm shrink-0">
                        {tx.comun.guardar}
                      </button>
                    </form>
                    {a && (
                      <p
                        id={`aviso-${m.id}`}
                        role={a === "invalido" ? "alert" : "status"}
                        className={`mt-2 max-w-md ${a === "invalido" ? "adm-alert-text" : "adm-small adm-strong"}`}
                      >
                        {t.avisos[a]}
                      </p>
                    )}
                    <div className="mt-2 adm-small">
                      {id ? (
                        <>
                          {t.idDetectado} <span className="adm-strong">{id}</span>
                        </>
                      ) : (
                        t.sinVideo
                      )}
                    </div>
                  </td>
                  {grupos.map((g) => {
                    const clave = `${m.id}-${g.id}`;
                    const on = d.liberados.includes(clave);
                    const sinVideo = !m.videoUrl && !on;
                    const grupo = grupoTx(g.nombre, l);
                    return (
                      <td key={g.id} className="text-center align-middle">
                        <button
                          type="button"
                          disabled={sinVideo}
                          onClick={() => alternar(clave)}
                          aria-label={t[on ? "ocultar" : "liberar"](titulo, grupo)}
                          title={sinVideo ? t.primeroEnlace : on ? t.estaLiberado(grupo) : t.estaOculto(grupo)}
                          data-on={on}
                          className="adm-switch"
                        >
                          <span />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
