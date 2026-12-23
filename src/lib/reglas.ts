import type { Datos, Inscripcion } from "./tipos";

export const euros = (centimos: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(centimos / 100);

/** Tiene acceso si la inscripción está activa y no ha caducado. */
export const tieneAcceso = (i: Inscripcion, hoy: string) =>
  i.estado === "ACTIVE" && (i.caduca === null || i.caduca > hoy);

/** Ingresos por pagos únicos, en céntimos: pedidos pagados. */
export const ingresosUnicos = (d: Datos) =>
  d.pedidos.filter((p) => p.estado === "PAID").reduce((s, p) => s + p.importe, 0);

/** Ingresos mensuales recurrentes, en céntimos: suscripciones activas, sin las que están en prueba. */
export const ingresosMensuales = (d: Datos) =>
  d.suscripciones
    .filter((s) => s.estado === "ACTIVE")
    .reduce((s, x) => s + porId(d.cursos, x.cursoId).precioMes * 100, 0);

export const contiene = (texto: string, busqueda: string) =>
  texto.toLowerCase().includes(busqueda.trim().toLowerCase());

/** Busca por id en una lista que siempre lo contiene. */
export function porId<T extends { id: number }>(lista: T[], id: number): T {
  const x = lista.find((e) => e.id === id);
  if (!x) throw new Error(`No existe el id ${id}`);
  return x;
}
