// Fechas "YYYY-MM-DD" siempre en UTC, para que servidor y navegador pinten lo mismo.

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const DIAS_ORDEN = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export const aFecha = (ymd: string) => new Date(`${ymd}T00:00:00Z`);

export function hoyMadrid(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function sumaDias(ymd: string, n: number): string {
  const d = aFecha(ymd);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Suma meses sin saltarse ninguno: 31 ene + 1 = 28 feb. */
export function sumaMeses(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const ultimo = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, ultimo))).toISOString().slice(0, 10);
}

export const diaSemana = (ymd: string) => DIAS[aFecha(ymd).getUTCDay()];

export const esFecha = (v: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(aFecha(v).getTime());

export const fechaCorta = (ymd: string, locale: string) =>
  aFecha(ymd).toLocaleDateString(locale, { timeZone: "UTC" });
