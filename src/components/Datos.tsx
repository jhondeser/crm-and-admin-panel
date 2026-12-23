"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { generarDatos } from "@/lib/datos";
import type { Datos } from "@/lib/tipos";

/**
 * "Base de datos" de la demo: vive en la memoria del navegador de cada visitante.
 * Los cambios se ven en todo el panel y desaparecen al recargar.
 */
interface Almacen {
  datos: Datos;
  /** Cambia solo las listas indicadas. */
  guardar: (cambio: (d: Datos) => Partial<Datos>) => void;
  restablecer: () => void;
  /** Sube al restablecer: sirve de key para vaciar los formularios. */
  version: number;
}
const Contexto = createContext<Almacen | null>(null);

export default function DatosProvider({ hoy, children }: { hoy: string; children: React.ReactNode }) {
  const [datos, setDatos] = useState(() => generarDatos(hoy));
  const [version, setVersion] = useState(0);
  const valor = useMemo<Almacen>(
    () => ({
      datos,
      version,
      guardar: (cambio) => setDatos((d) => ({ ...d, ...cambio(d) })),
      restablecer: () => {
        setDatos(generarDatos(hoy));
        setVersion((v) => v + 1);
      },
    }),
    [datos, version, hoy],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useDatos fuera de DatosProvider");
  return c;
}
