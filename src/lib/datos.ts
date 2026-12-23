// Genera los datos ficticios de la demo. Siempre salen los mismos para un mismo
// día, y las fechas son relativas a hoy: la demo nunca se ve antigua.
// Ningún nombre, correo ni pago es real (example.com no pertenece a nadie).

import { DEMO } from "@config/demo";
import type {
  Clase,
  Datos,
  EnrollmentStatus,
  Envio,
  Inscripcion,
  Interesado,
  OrderStatus,
  OrigenInteresado,
  Pedido,
  SubscriptionStatus,
  Suscripcion,
  Txt,
  Usuario,
} from "./tipos";
import { diaSemana, sumaDias, sumaMeses } from "./fechas";

const NOMBRES = "Nora,Hugo,Vera,Bruno,Alma,Leo,Carla,Iker,Julia,Marc,Inés,Dario,Lola,Pau,Elsa,Nil,Aitana,Saúl,Olivia,Gael,Emma,Biel,Irene,Izan,Clara,Teo,Abril,Joel,Noa,Unai,Marina,Rafa,Celia,Adrián,Laia,Óscar,Sara,Diego,Candela,Enzo,Lucas,Paula,Rocío,Víctor".split(",");
const APELLIDOS = "Roldán,Campos,Vidal,Serra,Molina,Prieto,Lozano,Ferrer,Santos,Ibáñez,Cano,Marín,Bravo,Soler,Pastor,Rey,Nieto,Vega,Luna,Mora,Crespo,Gallego,Peña".split(",");
const PROFES = ["Lucía Ferrer", "Marcos Vidal", "Andrea Solís", "Tomás Rey"];

const FRANJAS: Record<string, { semana: [string, string]; sabado: [string, string] }> = {
  A: { semana: ["16:30", "18:00"], sabado: ["10:00", "11:30"] },
  B: { semana: ["18:00", "19:30"], sabado: ["11:30", "13:00"] },
  C: { semana: ["19:30", "21:00"], sabado: ["13:00", "14:30"] },
};

/** Curso → grupos: [día, franja, profesor, tiene Meet, activo] */
type G = [string, string, number | null, boolean, boolean];
const GRUPOS: G[][] = [
  [["Lunes", "A", 0, true, true], ["Miércoles", "A", 0, true, true]],
  [["Martes", "B", 1, true, true], ["Jueves", "B", 1, true, true]],
  [["Viernes", "A", 2, true, true], ["Sábado", "A", 2, true, false]],
  [["Lunes", "B", 3, true, true], ["Miércoles", "B", 3, false, true]],
  [["Viernes", "B", null, false, true]],
  [["Jueves", "C", 0, true, true]],
];

const NOTAS: Txt[] = [
  { es: "Grupo muy participativo. Queda repasar la última parte.", en: "Very engaged group. The last part needs a review." },
  { es: "Terminaron el ejercicio antes de tiempo.", en: "They finished the exercise early." },
  { es: "Faltaron dos alumnos. Les envío el resumen.", en: "Two students were absent. I'll send them the summary." },
  { es: "Dedicamos la clase a dudas del proyecto.", en: "We spent the class on project questions." },
];

const ORIGENES: OrigenInteresado[] = ["WEB", "INSTAGRAM", "WEB", "GOOGLE", "RECOMENDACION", "WEB", "GOOGLE", "INSTAGRAM", "EVENTO"];

/** Notas según el estado; las vacías dejan la fila sin nota. */
const NOTAS_INTERESADO: Record<Interesado["estado"], Txt[]> = {
  NUEVO: ["", { es: "Pregunta por los horarios.", en: "Asking about the timetable." }, ""],
  CONTACTADO: [
    { es: "Le envié horarios y precios.", en: "Sent the timetable and prices." },
    { es: "Prefiere el grupo de la tarde. Volver a escribir.", en: "Prefers the afternoon group. Follow up." },
    "",
    { es: "Lo está pensando.", en: "Thinking it over." },
  ],
  INSCRITO: ["", { es: "Vino por un amigo.", en: "Came through a friend." }, "", ""],
  PERDIDO: [
    { es: "No le encaja el horario.", en: "The timetable doesn't suit them." },
    { es: "No respondió.", en: "No reply." },
    { es: "Eligió otra academia.", en: "Chose another academy." },
  ],
};

const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Azar con semilla: siempre la misma secuencia. */
function azar(semilla: number) {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generarDatos(hoy: string): Datos {
  const r = azar(2027);
  const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));

  const cursos = DEMO.cursos.map((c, i) => ({
    id: i + 1,
    titulo: c.titulo,
    emoji: c.emoji,
    precio: c.precio,
    precioMes: c.precioMes,
    modulos: c.modulos.map((titulo, j) => ({
      id: (i + 1) * 100 + j + 1,
      titulo,
      semanas: `Semanas ${j * 3 + 1}-${j * 3 + 3}`,
      videoUrl:
        j < c.modulos.length - 1 ? `https://www.youtube.com/watch?v=demoVideo${i + 1}${j + 1}` : null,
    })),
  }));

  const profesores: Usuario[] = PROFES.map((nombre, i) => ({
    id: i + 1,
    nombre,
    correo: `${sinTildes(nombre).replace(" ", ".")}@example.com`,
    rol: "TEACHER",
    alta: sumaDias(hoy, -260 + i * 12),
    stripe: null,
  }));

  const grupos = cursos.flatMap((c, i) =>
    GRUPOS[i % GRUPOS.length].map(([dia, franja, profe, meet, activo], j) => {
      const [horaInicio, horaFin] = FRANJAS[franja][dia === "Sábado" ? "sabado" : "semana"];
      return {
        id: c.id * 10 + j + 1,
        cursoId: c.id,
        nombre: `Grupo ${j + 1}`,
        dia,
        franja,
        horaInicio,
        horaFin,
        activo,
        profesorId: profe === null ? null : profe + 1,
        enlace: meet ? "https://meet.google.com/abc-defg-hij" : null,
      };
    }),
  );

  // Cada grupo va a su ritmo: el primero, un módulo por delante.
  const liberados = cursos.flatMap((c) =>
    grupos
      .filter((g) => g.cursoId === c.id && g.activo)
      .flatMap((g, j) => c.modulos.slice(0, 2 - j).map((m) => `${m.id}-${g.id}`)),
  );

  const alumnos: Usuario[] = NOMBRES.map((n, i) => {
    const a1 = APELLIDOS[(i * 7) % APELLIDOS.length];
    const a2 = APELLIDOS[(i * 5 + 3) % APELLIDOS.length];
    return {
      id: 100 + i,
      nombre: `${n} ${a1}${a1 === a2 ? "" : ` ${a2}`}`,
      correo: `${sinTildes(n)}.${sinTildes(a1)}@example.com`,
      rol: "STUDENT",
      alta: sumaDias(hoy, -Math.floor(i * 4.6) - 1),
      stripe: `cus_demo${String(1000 + i * 37)}`,
    };
  });

  const pedidos: Pedido[] = [];
  const suscripciones: Suscripcion[] = [];
  const inscripciones: Inscripcion[] = [];
  const PEDIDO: OrderStatus[] = ["PAID", "PAID", "PENDING", "PAID", "PAID", "FAILED", "PAID", "PAID", "REFUNDED", "PAID", "PAID", "PAID"];
  const SUSC: SubscriptionStatus[] = ["TRIALING", "ACTIVE", "ACTIVE", "PAST_DUE", "ACTIVE", "ACTIVE", "CANCELED", "ACTIVE", "ACTIVE", "ACTIVE", "UNPAID", "ACTIVE", "INCOMPLETE", "ACTIVE", "ACTIVE", "INCOMPLETE_EXPIRED"];

  alumnos.forEach((u, i) => {
    const primero = entre(0, cursos.length - 1);
    const elegidos = r() < 0.25 ? [primero, (primero + 1) % cursos.length] : [primero];
    for (const ci of elegidos) {
      const curso = cursos[ci];
      const abiertos = grupos.filter((g) => g.cursoId === curso.id && g.activo);
      const inscribir = (
        origen: Inscripcion["origen"],
        estado: EnrollmentStatus,
        caduca: string | null,
      ) =>
        inscripciones.push({
          id: inscripciones.length + 1,
          usuarioId: u.id,
          cursoId: curso.id,
          grupoId: abiertos.length && r() > 0.05 ? abiertos[entre(0, abiertos.length - 1)].id : null,
          fecha: u.alta,
          origen,
          estado,
          caduca,
        });

      const tipo = r();
      if (i > 5 && tipo < 0.05) {
        inscribir("MANUAL", "ACTIVE", null);
      } else if (tipo < 0.5) {
        const estado = PEDIDO[pedidos.length % PEDIDO.length];
        pedidos.push({
          id: pedidos.length + 1,
          usuarioId: u.id,
          cursoId: curso.id,
          fecha: u.alta,
          hora: `${String(entre(9, 21)).padStart(2, "0")}:${String(entre(0, 59)).padStart(2, "0")}`,
          importe: curso.precio * 100,
          estado,
        });
        if (estado === "PAID") inscribir("ONE_TIME", "ACTIVE", sumaMeses(u.alta, 12));
        if (estado === "REFUNDED") inscribir("ONE_TIME", "REFUNDED", sumaDias(u.alta, 10));
      } else {
        let estado = SUSC[suscripciones.length % SUSC.length];
        if (estado === "TRIALING" && u.alta < sumaDias(hoy, -13)) estado = "ACTIVE";
        // Mes de facturación en el que cae hoy.
        let k = 0;
        while (sumaMeses(u.alta, k + 1) <= hoy) k++;
        if (estado === "CANCELED") k = Math.max(0, k - 1);
        const enPrueba = estado === "TRIALING";
        const desde = enPrueba ? u.alta : sumaMeses(u.alta, k);
        const hasta = enPrueba ? sumaDias(u.alta, 14) : sumaMeses(u.alta, k + 1);
        suscripciones.push({
          id: suscripciones.length + 1,
          usuarioId: u.id,
          cursoId: curso.id,
          alta: u.alta,
          desde,
          hasta,
          estado,
          cancelada: estado === "CANCELED" ? desde : null,
          programada: estado === "ACTIVE" && suscripciones.length % 9 === 4 ? hasta : null,
        });
        if (estado === "ACTIVE" || estado === "TRIALING" || estado === "PAST_DUE") inscribir("SUBSCRIPTION", "ACTIVE", hasta);
        if (estado === "UNPAID") inscribir("SUBSCRIPTION", "EXPIRED", desde);
        if (estado === "CANCELED") inscribir("SUBSCRIPTION", "CANCELED", desde);
      }
    }
  });

  // Clases de los últimos 90 días. Hoy se deja libre para poder registrarla.
  const clases: Clase[] = [];
  for (let d = 90; d >= 1; d--) {
    const fecha = sumaDias(hoy, -d);
    for (const g of grupos) {
      if (!g.activo || g.profesorId === null || g.dia !== diaSemana(fecha)) continue;
      const n = clases.length;
      clases.push({
        id: n + 1,
        grupoId: g.id,
        profesorId: g.profesorId,
        fecha,
        estado: n % 13 === 8 ? "ANULADA" : "IMPARTIDA",
        observaciones: n % 3 === 0 ? NOTAS[(n / 3) % NOTAS.length] : null,
        porAdmin: n % 11 === 5,
      });
    }
  }

  return {
    hoy,
    interesados: generarInteresados(),
    envios: generarEnvios(),
    cursos,
    grupos,
    usuarios: [...profesores, ...alumnos],
    pedidos,
    suscripciones,
    inscripciones,
    clases,
    liberados,
  };

  // Con su propio azar, para no alterar el resto de los datos.

  /** Todos los alumnos fueron antes interesados; el resto no llegó a crear cuenta. */
  function generarInteresados(): Interesado[] {
    const z = azar(97);
    const lista: Omit<Interesado, "id">[] = [];
    const cuenta = { NUEVO: 0, CONTACTADO: 0, INSCRITO: 0, PERDIDO: 0 };
    const nota = (e: Interesado["estado"]) => NOTAS_INTERESADO[e][cuenta[e]++ % NOTAS_INTERESADO[e].length];
    const origen = () => ORIGENES[Math.floor(z() * ORIGENES.length)];

    for (const u of alumnos) {
      const suyo = (x: { usuarioId: number }) => x.usuarioId === u.id;
      const inscrito = inscripciones.find(suyo);
      const compra = inscrito ?? pedidos.find(suyo) ?? suscripciones.find(suyo);
      // Con cuenta pero sin inscripción: el pago no llegó a completarse.
      const estado = inscrito ? "INSCRITO" : "CONTACTADO";
      lista.push({
        fecha: sumaDias(u.alta, -Math.floor(z() * 4)),
        nombre: u.nombre,
        correo: u.correo,
        cursoId: compra?.cursoId ?? cursos[0].id,
        origen: origen(),
        estado,
        notas: inscrito
          ? nota(estado)
          : { es: "No completó el pago. Escribirle.", en: "Didn't complete the payment. Follow up." },
      });
    }

    const total = alumnos.length * 2 + 9;
    const usados = new Set([...profesores, ...alumnos].map((u) => u.correo));
    for (let i = 0; lista.length < total; i++) {
      const n = NOMBRES[(i * 13 + 5) % NOMBRES.length];
      const a = APELLIDOS[(i * 3 + 9) % APELLIDOS.length];
      const correo = `${sinTildes(n)}.${sinTildes(a)}@example.com`;
      if (usados.has(correo)) continue;
      usados.add(correo);
      const dias = Math.floor((lista.length - alumnos.length) * 3.7);
      const estado = dias < 12 ? "NUEVO" : z() < (dias < 60 ? 0.75 : 0.2) ? "CONTACTADO" : "PERDIDO";
      lista.push({
        fecha: sumaDias(hoy, -dias),
        nombre: `${n} ${a}`,
        correo,
        cursoId: cursos[Math.floor(z() * cursos.length)].id,
        origen: origen(),
        estado,
        notas: nota(estado),
      });
    }
    return lista.sort((a, b) => b.fecha.localeCompare(a.fecha)).map((x, i) => ({ id: i + 1, ...x }));
  }

  /** Correos de los últimos 30 días, hasta ayer: salen de las inscripciones, los pagos y las clases. */
  function generarEnvios(): Envio[] {
    const z = azar(30);
    const lista: Omit<Envio, "id" | "estado">[] = [];
    const hora = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

    // Bienvenida: al inscribirse (si hubo pedido, a la hora del pago).
    for (const i of inscripciones) {
      const pedido =
        i.origen === "ONE_TIME" && pedidos.find((p) => p.usuarioId === i.usuarioId && p.cursoId === i.cursoId);
      const cuando = pedido ? pedido.hora : hora(9 + Math.floor(z() * 12), Math.floor(z() * 60));
      lista.push({ fecha: i.fecha, hora: cuando, usuarioId: i.usuarioId, tipo: "BIENVENIDA" });
    }
    // Pago atrasado: al día siguiente del cobro que falló.
    for (const s of suscripciones)
      if (s.estado === "PAST_DUE" || s.estado === "UNPAID")
        lista.push({ fecha: sumaDias(s.desde, 1), hora: "09:00", usuarioId: s.usuarioId, tipo: "PAGO" });
    // Recordatorio: 24 horas antes, a quien tenía acceso ese día. Incluye las clases de hoy.
    for (let d = 30; d >= 0; d--) {
      const fecha = sumaDias(hoy, -d);
      const vispera = sumaDias(fecha, -1);
      for (const g of grupos) {
        if (!g.activo || g.profesorId === null || g.dia !== diaSemana(fecha)) continue;
        if (clases.some((c) => c.grupoId === g.id && c.fecha === fecha && c.estado === "ANULADA")) continue;
        for (const i of inscripciones)
          if (i.grupoId === g.id && i.fecha < vispera && (i.caduca === null || i.caduca > fecha))
            lista.push({ fecha: vispera, hora: g.horaInicio, usuarioId: i.usuarioId, tipo: "CLASE" });
      }
    }

    const desde = sumaDias(hoy, -30);
    return lista
      .filter((e) => e.fecha >= desde && e.fecha < hoy)
      .sort((a, b) => `${b.fecha}${b.hora}`.localeCompare(`${a.fecha}${a.hora}`))
      .map((e, i) => ({ id: i + 1, ...e, estado: i % 23 === 7 ? "FALLIDO" : "ENVIADO" }));
  }
}
