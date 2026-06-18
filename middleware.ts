import { type NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessionToken = req.cookies.get("admin_session")?.value;

  // 1. Protección de rutas administrativas
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/login-admin", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
