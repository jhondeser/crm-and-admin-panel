"use client";

import { txt } from "@/lib/textos";
import type { Txt } from "@/lib/tipos";
import { useDatos } from "./Datos";
import { useIdioma } from "./Idioma";

/** Sin `contacto` (visitas de Upwork) no se pinta el botón. */
export default function BarraDemo({ contacto }: { contacto: { whatsapp: string; mensaje: Txt } | null }) {
  const { l, tx } = useIdioma();
  const { restablecer } = useDatos();
  return (
    <div className="adm-demo">
      <p>{tx.demo.aviso}</p>
      <div>
        <button type="button" onClick={restablecer} className="adm-link">
          {tx.demo.restablecer}
        </button>
        {contacto && (
          <a
            href={`https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(txt(contacto.mensaje, l))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-sm"
          >
            {tx.demo.contacto}
          </a>
        )}
      </div>
    </div>
  );
}
