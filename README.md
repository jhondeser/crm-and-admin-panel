# Demo del panel de administración

El panel de Xhiggs con el mismo diseño y datos ficticios, para enseñarlo a clientes.
No tiene base de datos, claves ni conexión con Xhiggs.

## Arrancar

```bash
npm install
npm run dev
```

Abre http://localhost:3006

## Adaptarla a un cliente

Todo está en `config/demo.ts`: nombre del negocio, cursos y precios (pago único y mensual), y el
WhatsApp del botón "Quiero un panel así".

## Enlace para Upwork

Añade `?ref=upwork` al enlace. Oculta el botón y el teléfono hasta que se cierre el navegador
(`src/proxy.ts` guarda una cookie de sesión). Para volver a verlo, usa una ventana de incógnito.

## Cómo funciona

- Los datos se inventan en `src/lib/datos.ts`, con fechas relativas a hoy.
- Los cambios del visitante viven en su navegador y se borran al recargar o con "Restablecer".
- Los colores y el diseño están en `src/app/globals.css`; los textos ES/EN, en `src/lib/textos.ts`.
