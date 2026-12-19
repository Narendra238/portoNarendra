import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

const LOGIN_PATH = "/admin/login";
const DEFAULT_NEXT = "/admin/reset-password";

function getSafeNext(raw: string | null, origin: string): string {
  if (!raw || !raw.startsWith("/admin") || raw.startsWith("//") || raw.includes("\\")) {
    return DEFAULT_NEXT;
  }
  try {
    const parsed = new URL(raw, origin);
    if (parsed.origin !== origin || !parsed.pathname.startsWith("/admin")) {
      return DEFAULT_NEXT;
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return DEFAULT_NEXT;
  }
}

function redirectWithError(request: NextRequest, errorCode: string) {
  const url = request.nextUrl.clone();
  url.pathname = LOGIN_PATH;
  url.search = `?error=${encodeURIComponent(errorCode)}`;
  return NextResponse.redirect(url);
}

/**
 * Callback autentikasi Supabase (di luar /admin/* agar tidak terblokir middleware).
 * Mendukung alur PKCE (?code=...) dan template token_hash (?token_hash=...&type=recovery).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const safeNext = getSafeNext(searchParams.get("next"), origin);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return redirectWithError(request, "supabase_not_configured");
  }

  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          pendingCookies.push({ name, value, options });
        });
      },
    },
  });

  let verified = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("Supabase recovery code exchange error:", error.message);
    } else {
      verified = true;
    }
  } else if (tokenHash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) {
      console.error("Supabase recovery OTP verify error:", error.message);
    } else {
      verified = true;
    }
  }

  if (!verified) {
    return redirectWithError(request, "reset_link_invalid");
  }

  const redirectUrl = new URL(safeNext, origin);
  const response = NextResponse.redirect(redirectUrl);
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}
