import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const LOGIN_PATH = "/admin/login";
const RESET_PASSWORD_PATH = "/admin/reset-password";

function redirectTo(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  search = ""
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = search;
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

/**
 * Melindungi seluruh /admin/*: tanpa sesi login valid -> diarahkan ke /admin/login.
 * (Lapisan kedua tetap RLS di database, jadi data aman walau UI di-bypass.)
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const isLoginPage = request.nextUrl.pathname === LOGIN_PATH;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return isLoginPage ? response : redirectTo(request, response, LOGIN_PATH);
  }

  const supabase = createServerClient(url, key, {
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isResetPasswordPage = request.nextUrl.pathname === RESET_PASSWORD_PATH;

  if (!user && !isLoginPage) {
    if (isResetPasswordPage) {
      return redirectTo(request, response, LOGIN_PATH, "?error=reset_link_invalid");
    }
    const next = request.nextUrl.pathname + request.nextUrl.search;
    return redirectTo(request, response, LOGIN_PATH, `?next=${encodeURIComponent(next)}`);
  }

  if (user && isLoginPage) {
    return redirectTo(request, response, "/admin");
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
