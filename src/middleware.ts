import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { Role } from "@prisma/client";

const PORTAL_ROLES: Record<string, Role[]> = {
  "/client": ["CLIENT"],
  "/developer": ["DEVELOPER"],
  "/mentor": ["HEAD_MENTOR", "SUB_MENTOR"],
  "/admin": ["ADMIN"],
};

export default auth(function middleware(req: NextRequest & { auth: { user?: { role?: Role } } | null }) {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Find if this path is a protected portal
  const portalPrefix = Object.keys(PORTAL_ROLES).find((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!portalPrefix) return NextResponse.next();

  // Not logged in → redirect to login
  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const allowedRoles = PORTAL_ROLES[portalPrefix];
  const userRole = session.user.role;

  // Wrong role → redirect to correct portal
  if (!allowedRoles.includes(userRole as Role)) {
    const correctPortal = getPortalForRole(userRole as Role);
    return NextResponse.redirect(new URL(correctPortal, req.url));
  }

  return NextResponse.next();
});

function getPortalForRole(role: Role): string {
  switch (role) {
    case "CLIENT":
      return "/client/dashboard";
    case "DEVELOPER":
      return "/developer/dashboard";
    case "HEAD_MENTOR":
    case "SUB_MENTOR":
      return "/mentor/dashboard";
    case "ADMIN":
      return "/admin/dashboard";
    default:
      return "/";
  }
}

export const config = {
  matcher: ["/client/:path*", "/developer/:path*", "/mentor/:path*", "/admin/:path*"],
};
