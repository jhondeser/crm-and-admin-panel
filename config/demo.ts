import type { CursoConfig, Txt } from "../src/lib/tipos";

/**
 * Lo único que hay que tocar para enseñar la demo a un cliente concreto:
 * su nombre, sus cursos y tu contacto. Todo lo demás se genera solo.
 */
export const DEMO: {
  nombre: Txt;
  titulo: Txt;
  descripcion: Txt;
  cursos: CursoConfig[];
} = {
  /** Nombre del negocio en el menú y en el acceso */
  nombre: { es: "Tu Academia", en: "Your Academy" },

  /** Título y descripción al compartir el enlace */
  titulo: {
    es: "Panel de administración para academias · Demo",
    en: "Admin panel for academies · Demo",
  },
  descripcion: {
    es: "Alumnos, pagos, profesores y clases en un solo panel. Demo interactiva con datos ficticios.",
    en: "Students, payments, teachers and classes in one panel. Interactive demo with fictional data.",
  },

  /** De 3 a 6 cursos. Precios en euros: pago único y suscripción mensual. */
  cursos: [
    {
      titulo: { es: "Robótica inicial", en: "Intro to Robotics" },
      emoji: "🤖",
      precio: 390,
      precioMes: 39,
      modulos: [
        { es: "Primer robot: motores y sensores", en: "First robot: motors and sensors" },
        { es: "Seguir una línea", en: "Following a line" },
        { es: "Evitar obstáculos", en: "Avoiding obstacles" },
        { es: "Reto final por equipos", en: "Final team challenge" },
      ],
    },
    {
      titulo: { es: "Programación web", en: "Web Development" },
      emoji: "💻",
      precio: 450,
      precioMes: 45,
      modulos: [
        { es: "Tu primera página", en: "Your first page" },
        { es: "Diseño que se adapta al móvil", en: "Mobile-friendly design" },
        { es: "Páginas interactivas", en: "Interactive pages" },
        { es: "Publicar tu proyecto", en: "Publishing your project" },
      ],
    },
    {
      titulo: { es: "Diseño 3D", en: "3D Design" },
      emoji: "🧊",
      precio: 420,
      precioMes: 42,
      modulos: [
        { es: "Formas básicas", en: "Basic shapes" },
        { es: "Materiales y luz", en: "Materials and light" },
        { es: "Modelar un personaje", en: "Modelling a character" },
        { es: "Imprimir en 3D", en: "3D printing" },
      ],
    },
    {
      titulo: { es: "Inglés B1", en: "English B1" },
      emoji: "💬",
      precio: 360,
      precioMes: 36,
      modulos: [
        { es: "Hablar de tu día", en: "Talking about your day" },
        { es: "Viajes y planes", en: "Travel and plans" },
        { es: "Contar una historia", en: "Telling a story" },
        { es: "Simulacro de examen", en: "Mock exam" },
      ],
    },
    {
      titulo: { es: "Guitarra", en: "Guitar" },
      emoji: "🎸",
      precio: 340,
      precioMes: 34,
      modulos: [
        { es: "Acordes abiertos", en: "Open chords" },
        { es: "Ritmo y rasgueo", en: "Rhythm and strumming" },
        { es: "Tu primera canción", en: "Your first song" },
        { es: "Concierto de fin de curso", en: "End-of-course concert" },
      ],
    },
  ],
};

/**
 * Botón "Quiero un panel así" (número con prefijo, sin + ni espacios).
 * Va aparte de DEMO y solo lo lee el servidor: así el teléfono no llega al
 * navegador cuando se entra con ?ref=upwork. No lo importes en un "use client".
 */
export const CONTACTO: { whatsapp: string; mensaje: Txt } = {
  whatsapp: "34661409658",
  mensaje: {
    es: "Hola, he visto la demo del panel de administración y quiero uno para mi negocio.",
    en: "Hi, I've seen the admin panel demo and I'd like one for my business.",
  },
};
