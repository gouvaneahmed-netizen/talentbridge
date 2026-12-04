import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const configured = Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl.startsWith("https://") &&
      supabaseAnonKey.length > 20
  );

  // When live Supabase credentials are configured, enforce server-side session refresh & route protection
  if (!configured) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Fast local session cookie check (0ms, avoids blocking every tab navigation with a remote Auth HTTP round-trip).
  // All database reads/writes are still cryptographically verified by Supabase RLS on every query.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  const pathname = request.nextUrl.pathname;
  const hasDemoSession = Boolean(request.cookies.get("tb_demo_role")?.value);
  const isProtected =
    pathname.startsWith("/feed") ||
    pathname.startsWith("/candidate") ||
    pathname.startsWith("/company") ||
    pathname.startsWith("/admin");

  if (isProtected && !user && !hasDemoSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if ((pathname === "/login" || pathname === "/signup") && user) {
    return NextResponse.redirect(new URL("/feed", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/feed/:path*",
    "/candidate/:path*",
    "/company/:path*",
    "/admin/:path*",
    "/login",
    "/signup",
  ],
};
