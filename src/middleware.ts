import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role?.toLowerCase();
  const accountStatus = (req.auth?.user as any)?.accountStatus;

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
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".");

    // Always allow public paths
  if (isPublicPath) {
    // Redirect logged-in active users away from signin/signup
    const effectiveStatus = accountStatus || "ACTIVE";
    if (
      isLoggedIn &&
      role &&
      effectiveStatus === "ACTIVE" &&
      (pathname.startsWith("/auth/signin") || pathname.startsWith("/auth/signup"))
    ) {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, req.nextUrl));
    }
    return NextResponse.next();
  }

  // Pending approval page
  if (pathname.startsWith("/pending-approval")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
    if (accountStatus === "ACTIVE" && role) {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, req.nextUrl));
    }
    return NextResponse.next();
  }

  // Scout/coach registration details page
  if (pathname.startsWith("/auth/professional-details")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
    return NextResponse.next();
  }

  // Setup page
  if (pathname.startsWith("/auth/setup")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
    if (role && accountStatus === "ACTIVE") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, req.nextUrl));
    }
    if (role && (accountStatus === "PENDING_APPROVAL" || accountStatus === "PENDING_DETAILS")) {
      return NextResponse.redirect(new URL("/pending-approval", req.nextUrl));
    }
    return NextResponse.next();
  }

  // Admin paths
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
    }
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

    const effectiveStatus = accountStatus || "ACTIVE";

    // Scouts and coaches MUST be explicitly ACTIVE — no defaulting
    if ((role === "scout" || role === "coach") && effectiveStatus !== "ACTIVE") {
      return NextResponse.redirect(new URL("/pending-approval", req.nextUrl));
    }

    // For other roles, only block if explicitly pending/rejected
    if (effectiveStatus === "PENDING_APPROVAL" || effectiveStatus === "PENDING_DETAILS") {
      return NextResponse.redirect(new URL("/pending-approval", req.nextUrl));
    }
    if (effectiveStatus === "REJECTED") {
      return NextResponse.redirect(new URL("/pending-approval", req.nextUrl));
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/settings")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", req.nextUrl));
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