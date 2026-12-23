import { NextResponse, type NextRequest } from "next/server";
import { SIN_CONTACTO_COOKIE } from "@/lib/ref";

/** Con ?ref=upwork, oculta el contacto desde el primer HTML y durante toda la sesión. */
export function proxy(request: NextRequest) {
  const upwork = request.nextUrl.searchParams.getAll("ref").some((v) => v.toLowerCase() === "upwork");
  if (!upwork) return NextResponse.next();

  // En la petición, para esta misma página; en la respuesta, para las siguientes.
  request.cookies.set(SIN_CONTACTO_COOKIE, "1");
  const respuesta = NextResponse.next({ request: { headers: request.headers } });
  respuesta.cookies.set(SIN_CONTACTO_COOKIE, "1", { path: "/", sameSite: "lax", httpOnly: true });
  return respuesta;
}

export const config = { matcher: "/((?!_next/static|_next/image|icon.svg).*)" };
