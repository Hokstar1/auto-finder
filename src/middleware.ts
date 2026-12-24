import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes Supabase auth cookies and enforces allowlist access on /admin routes.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options: CookieOptions }[]
      ) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/admin/login";

  // Refresh session for all matched routes
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isAdminRoute || isLoginRoute) {
    return response;
  }

  // Unauthenticated users cannot access any /admin route
  if (!user?.email) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.delete("error");
    return NextResponse.redirect(loginUrl);
  }

  // Verify user's email against the admins allowlist
  const normalizedEmail = user.email.trim().toLowerCase();
  const { data: admin } = await supabase
    .from("admins")
    .select("role")
    .eq("email", normalizedEmail)
    .maybeSingle<{ role: "super_admin" | "staff" }>();

  if (!admin) {
    await supabase.auth.signOut();
    const unauthorizedUrl = request.nextUrl.clone();
    unauthorizedUrl.pathname = "/admin/login";
    unauthorizedUrl.searchParams.set("error", "unauthorized");
    const redirectRes = NextResponse.redirect(unauthorizedUrl);
    // Propagate cleared auth cookies on redirect
    response.cookies.getAll().forEach((cookie) => {
      redirectRes.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectRes;
  }

  // Staff cannot open Team Access (/admin/team)
  if (pathname.startsWith("/admin/team") && admin.role !== "super_admin") {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/admin";
    dashboardUrl.searchParams.set("denied", "team");
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|google[0-9a-f]+\\.html|placeholders/|hero/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
