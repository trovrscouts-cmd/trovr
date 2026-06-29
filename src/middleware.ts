import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!token?.id;
  const role = (token?.role as string)?.toLowerCase();

  // Public paths — always allow
  const isPublicPath =
    pathname === "/" ||
    pathname.startsWith("/auth/signin") ||
    pathname.startsWith("/auth/signup") ||
    pathname.startsWith("/auth/forgot-password") ||
    pathname.startsWith("/auth/reset-password") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/for-") ||
    pathname.startsWith("/player/") ||
    pathname.startsWith("/community") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".");

  if (isPublicPath) {
    // If logged-in user visits signin/signup, redirect to their dashboard
    if (
      isLoggedIn &&
      role &&
      (pathname.startsWith("/auth/signin") || pathname.startsWith("/auth/signup"))
    ) {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, req.nextUrl));
    }
    return NextResponse.next();
  }

  // Setup page — only allow if logged in
  if (pathname.startsWith("/auth/setup")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
    // If they already have a role, redirect to dashboard
    if (role) {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, req.nextUrl));
    }
    return NextResponse.next();
  }

  // Admin paths
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
    // Admin check happens in the layout — just allow through here
    return NextResponse.next();
  }

  // Dashboard paths
  if (pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL(`/auth/signin?callbackUrl=${encodeURIComponent(pathname)}`, req.nextUrl)
      );
    }
    if (!role) {
      return NextResponse.redirect(new URL("/auth/setup", req.nextUrl));
    }
    // Allow access — role-specific content is handled by each page
    return NextResponse.next();
  }

  // Settings
  if (pathname.startsWith("/settings")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/upload|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
