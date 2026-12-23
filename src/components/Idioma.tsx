"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { DEMO } from "@config/demo";
import { ADMIN_LANG_COOKIE, ADMIN_LOCALE, adminTextos, txt, type AdminIdioma } from "@/lib/textos";

const Contexto = createContext<{ l: AdminIdioma; cambiar: (l: AdminIdioma) => void }>({
  l: "es",
  cambiar: () => {},
});

export default function IdiomaProvider({ inicial, children }: { inicial: AdminIdioma; children: React.ReactNode }) {
  const [l, setL] = useState(inicial);
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = l;
    document.title = txt(DEMO.titulo, l);
  }, [l]);

  function cambiar(destino: AdminIdioma) {
    document.cookie = `${ADMIN_LANG_COOKIE}=${destino}; path=/; max-age=31536000; samesite=lax`;
    setL(destino);
    // Descarta las páginas precargadas con el título en el otro idioma.
    router.refresh();
  }

  return <Contexto.Provider value={{ l, cambiar }}>{children}</Contexto.Provider>;
}

export function useIdioma() {
  const { l, cambiar } = useContext(Contexto);
  return { l, cambiar, tx: adminTextos(l), locale: ADMIN_LOCALE[l] };
}
