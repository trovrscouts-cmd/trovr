import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role?.toLowerCase();

  // Academy subscribe page
  // This page requires the user to be logged in.
  if (pathname.startsWith("/auth/academy-subscribe")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL("/auth/signin", req.nextUrl)
      );
    }

    return NextResponse.next();
  }

  const isPublicPath =
    pathname === "/" ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/for-") ||
    pathname.startsWith("/player/") ||
    pathname.startsWith("/community") ||
    pathname.startsWith("/leaderboard") ||
    pathname.startsWith("/about") ||
    pathname.startsWith("/contact") ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/guidelines") ||
    pathname.startsWith("/careers") ||
    pathname.startsWith("/press") ||
    pathname.startsWith("/scout-public") ||
    pathname.startsWith("/coach-public") ||
    pathname.startsWith("/academy-public") ||
    pathname.startsWith("/pending-approval") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".");

  if (isPublicPath) {
    return NextResponse.next();
  }

  // Dashboard — just check login, let the page itself handle status checks
  if (pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL(
          `/auth/signin?callbackUrl=${encodeURIComponent(pathname)}`,
          req.nextUrl
        )
      );
    }

    if (!role) {
      return NextResponse.redirect(
        new URL("/auth/setup", req.nextUrl)
      );
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL("/auth/signin", req.nextUrl)
      );
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/settings")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL("/auth/signin", req.nextUrl)
      );
    }

    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api/upload|_next/static|_next/image|favicon.ico|public).*)",
  ],
};