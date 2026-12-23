"use client";

import Link from "next/link";
import { useDatos } from "@/components/Datos";
import { useIdioma } from "@/components/Idioma";
import { Cabecera } from "@/components/piezas";
import { euros, ingresosMensuales, ingresosUnicos, tieneAcceso } from "@/lib/reglas";

export default function ResumenPage() {
  const { tx, locale } = useIdioma();
  const { datos: d } = useDatos();
  const r = tx.resumen;
  const n = (x: number) => x.toLocaleString(locale);

  const cifras: { titulo: string; valor: string; nota: string; href?: string }[] = [
    { titulo: r.interesados, valor: n(d.interesados.length), nota: r.interesadosNota, href: "/interesados" },
    { titulo: r.usuarios, valor: n(d.usuarios.length), nota: tx.usuarios.intro },
    {
      titulo: r.inscripciones,
      valor: n(d.inscripciones.filter((i) => tieneAcceso(i, d.hoy)).length),
      nota: r.inscripcionesNota,
    },
    { titulo: r.pedidos, valor: n(d.pedidos.filter((p) => p.estado === "PAID").length), nota: r.pedidosNota },
    {
      titulo: r.suscripciones,
      valor: n(d.suscripciones.filter((s) => s.estado === "ACTIVE" || s.estado === "TRIALING").length),
      nota: r.suscripcionesNota,
    },
    { titulo: r.ingresos, valor: euros(ingresosUnicos(d), locale), nota: r.ingresosNota },
    { titulo: r.mensuales, valor: euros(ingresosMensuales(d), locale), nota: r.mensualesNota },
  ];

  return (
    <div className="max-w-6xl">
      <Cabecera etiqueta={r.etiqueta} titulo={tx.nav.resumen} intro={r.intro} />
      <div className="adm-stats">
        {cifras.map((c) => {
          const contenido = (
            <>
              <div className="adm-stat-label">{c.titulo}</div>
              <div className="adm-stat-value">{c.valor}</div>
              <div className="adm-small">{c.nota}</div>
            </>
          );
          return c.href ? (
            <Link key={c.titulo} href={c.href} className="adm-stat adm-stat-link">
              {contenido}
            </Link>
          ) : (
            <div key={c.titulo} className="adm-stat">
              {contenido}
            </div>
          );
        })}
      </div>
    </div>
  );
}
