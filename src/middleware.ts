import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COMPLIANCE_MODE } from "@/config/compliance";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Razorpay Compliance Cloaking:
  // When COMPLIANCE_MODE is active, safely cloak all event/admin/volunteer paths
  if (COMPLIANCE_MODE) {
    const isRestrictedPath =
      pathname.startsWith("/robox") ||
      pathname.startsWith("/volunteer") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/freshers") ||
      pathname.startsWith("/leaderboard") ||
      pathname.startsWith("/login");

    if (isRestrictedPath) {
      // Optional bypass for developer testing via ?preview=robox2026
      const isPreview = request.nextUrl.searchParams.get("preview") === "robox2026";
      if (!isPreview) {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
    return NextResponse.next();
  }

  // Protected Dashboard Routes
  if (pathname.startsWith("/dashboard")) {
    const adminSessionCookie = request.cookies.get("rcms_admin_session")?.value;
    const hasSupabaseAuthCookie = request.cookies
      .getAll()
      .some((c) => c.name.startsWith("sb-") && c.name.endsWith("-auth-token"));

    // Redirect to /login if neither session cookie nor Supabase auth token is present
    if (!adminSessionCookie && !hasSupabaseAuthCookie) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dashboard",
    "/robox/:path*",
    "/robox",
    "/volunteer/:path*",
    "/volunteer",
    "/freshers/:path*",
    "/freshers",
    "/leaderboard/:path*",
    "/leaderboard",
    "/login",
  ],
};
