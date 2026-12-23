// Mismos estados que el panel real, sin depender de ninguna base de datos.

/** Texto en los dos idiomas, o tal cual si lo escribe quien prueba la demo. */
export type Txt = string | { es: string; en: string };

export interface CursoConfig {
  titulo: Txt;
  emoji: string;
  precio: number;
  precioMes: number;
  modulos: Txt[];
}

export type Role = "STUDENT" | "TEACHER" | "ADMIN";
export type OrderStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type SubscriptionStatus =
  | "TRIALING"
  | "ACTIVE"
  | "PAST_DUE"
  | "CANCELED"
  | "UNPAID"
  | "INCOMPLETE"
  | "INCOMPLETE_EXPIRED";
export type EnrollmentSource = "ONE_TIME" | "SUBSCRIPTION" | "MANUAL";
export type EnrollmentStatus = "ACTIVE" | "EXPIRED" | "REFUNDED" | "CANCELED";
export type EstadoInteresado = "NUEVO" | "CONTACTADO" | "INSCRITO" | "PERDIDO";
export type OrigenInteresado = "WEB" | "GOOGLE" | "INSTAGRAM" | "RECOMENDACION" | "EVENTO";
export type TipoCorreo = "BIENVENIDA" | "PAGO" | "CLASE";

/** Las fechas son "YYYY-MM-DD": sin zonas horarias, igual en servidor y navegador. */
export interface Modulo {
  id: number;
  titulo: Txt;
  semanas: string;
  videoUrl: string | null;
}
export interface Curso {
  id: number;
  titulo: Txt;
  emoji: string;
  precio: number;
  precioMes: number;
  modulos: Modulo[];
}
export interface Grupo {
  id: number;
  cursoId: number;
  nombre: string;
  dia: string;
  franja: string;
  horaInicio: string;
  horaFin: string;
  activo: boolean;
  profesorId: number | null;
  enlace: string | null;
}
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Role;
  alta: string;
  stripe: string | null;
}
export interface Pedido {
  id: number;
  usuarioId: number;
  cursoId: number;
  fecha: string;
  hora: string;
  importe: number;
  estado: OrderStatus;
}
export interface Suscripcion {
  id: number;
  usuarioId: number;
  cursoId: number;
  alta: string;
  desde: string;
  hasta: string;
  estado: SubscriptionStatus;
  cancelada: string | null;
  programada: string | null;
}
export interface Inscripcion {
  id: number;
  usuarioId: number;
  cursoId: number;
  grupoId: number | null;
  fecha: string;
  origen: EnrollmentSource;
  estado: EnrollmentStatus;
  caduca: string | null;
}
export interface Clase {
  id: number;
  grupoId: number;
  profesorId: number;
  fecha: string;
  estado: "IMPARTIDA" | "ANULADA";
  observaciones: Txt | null;
  porAdmin: boolean;
}
export interface Interesado {
  id: number;
  fecha: string;
  nombre: string;
  correo: string;
  cursoId: number;
  origen: OrigenInteresado;
  estado: EstadoInteresado;
  notas: Txt;
}
/** Correo automático ya enviado (o fallido). */
export interface Envio {
  id: number;
  fecha: string;
  hora: string;
  usuarioId: number;
  tipo: TipoCorreo;
  estado: "ENVIADO" | "FALLIDO";
}
export interface Datos {
  hoy: string;
  interesados: Interesado[];
  envios: Envio[];
  cursos: Curso[];
  grupos: Grupo[];
  usuarios: Usuario[];
  pedidos: Pedido[];
  suscripciones: Suscripcion[];
  inscripciones: Inscripcion[];
  clases: Clase[];
  /** Vídeos liberados: "moduloId-grupoId" */
  liberados: string[];
}
