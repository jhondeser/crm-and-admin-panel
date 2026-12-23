"use client";

import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Cabecera, Estado, Paginacion, usePagina, Vacia } from "@/components/piezas";
import { porId } from "@/lib/reglas";
import type { TipoCorreo } from "@/lib/tipos";

const CORREOS: TipoCorreo[] = ["BIENVENIDA", "PAGO", "CLASE"];

export default function AutomatizacionesPage() {
  const { tx, locale } = useIdioma();
  const { datos: d } = useDatos();
  const t = tx.automatizaciones;
  const { visibles, pagina, ultima } = usePagina(d.envios);

  return (
    <div className="max-w-6xl space-y-14">
      <Cabecera etiqueta={tx.nav.escuela} titulo={tx.nav.automatizaciones} intro={t.intro} />
      <p className="adm-note">{t.aviso}</p>

      <section className="adm-panel">
        <h2 className="adm-subtitle mb-3">{t.correos}</h2>
        <ul className="divide-y divide-[var(--line-soft)]">
          {CORREOS.map((c) => (
            <li key={c} className="flex items-center justify-between gap-6 py-4">
              <div>
                <div className="adm-strong">{tx.correo[c].nombre}</div>
                <div className="adm-small">{tx.correo[c].cuando}</div>
              </div>
              <Estado tono="ok">{t.activo}</Estado>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="adm-subtitle mb-1">{t.ultimos}</h2>
        <p className="adm-small mb-6">{t.ultimosNota}</p>
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>{tx.comun.fecha}</th>
                <th>{t.destinatario}</th>
                <th>{t.tipo}</th>
                <th>{tx.comun.estado}</th>
              </tr>
            </thead>
            <tbody>
              {visibles.length === 0 && <Vacia columnas={4}>{t.vacio}</Vacia>}
              {visibles.map((e) => {
                const u = porId(d.usuarios, e.usuarioId);
                return (
                  <tr key={e.id}>
                    <td className="adm-dim whitespace-nowrap">
                      {new Date(`${e.fecha}T${e.hora}:00Z`).toLocaleString(locale, {
                        dateStyle: "short",
                        timeStyle: "short",
                        timeZone: "UTC",
                      })}
                    </td>
                    <td>
                      <div>{u.correo}</div>
                      <div className="adm-small">{u.nombre}</div>
                    </td>
                    <td>{tx.correo[e.tipo].nombre}</td>
                    <td>
                      <Estado tono={e.estado === "ENVIADO" ? "ok" : "mal"}>{tx.estadoEnvio[e.estado]}</Estado>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Paginacion pagina={pagina} ultima={ultima} />
      </section>
    </div>
  );
}
