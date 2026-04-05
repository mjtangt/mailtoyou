import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function pickLang(pathname: string, accept: string | null): "en" | "zh" {
  if (pathname.startsWith("/zh")) return "zh";
  if (pathname.startsWith("/en")) return "en";
  return accept && accept.toLowerCase().includes("zh") ? "zh" : "en";
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/_next") || pathname.startsWith("/favicon")) {
    return NextResponse.next();
  }

  const lang = pickLang(pathname, request.headers.get("accept-language"));
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-lang", lang);

  // Rewrite root "/" to the appropriate language page (preserves URL)
  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}`;
    return NextResponse.rewrite(url, {
      request: { headers: requestHeaders }
    });
  }

  return NextResponse.next({
    request: { headers: requestHeaders }
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
