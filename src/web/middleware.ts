import { NextResponse, type NextRequest } from "next/server";

const publicPrefixes = ["/sign-in", "/api/auth", "/design-system"];

const isPublic = (pathname: string): boolean =>
  publicPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();
  const token = request.cookies.get("better-auth.session_token");
  if (token !== undefined) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/sign-in";
  if (pathname !== "/") url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
