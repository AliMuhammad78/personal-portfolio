import { createServerClient } from "@supabase/ssr";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

// ============================================================
// AUTHENTICATION RESPONSE HEADERS
// ============================================================

function protectResponse(
  response: NextResponse
): NextResponse {

  response.headers.set(
    "Cache-Control",
    "private, no-store, max-age=0"
  );

  response.headers.set(
    "X-Robots-Tag",
    "noindex, nofollow"
  );

  return response;
}

// ============================================================
// GENERIC 404 RESPONSE
// ============================================================

function notFoundResponse(
  request: NextRequest,
  previousResponse: NextResponse
): NextResponse {

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  >
  <meta name="robots" content="noindex, nofollow">
  <title>404: This page could not be found.</title>

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #101C17;
      color: #F4F5EF;
      font-family: system-ui, sans-serif;
      padding: 24px;
    }

    main {
      text-align: center;
    }

    h1 {
      margin: 0;
      font-size: 80px;
      letter-spacing: -5px;
      color: #B7F34A;
    }

    h2 {
      font-size: 24px;
      font-weight: 600;
    }

    p {
      color: #A6ADA7;
      line-height: 1.7;
    }

    a {
      display: inline-block;
      margin-top: 18px;
      padding: 13px 24px;
      border: 1px solid #304238;
      border-radius: 10px;
      background: #1D3328;
      color: #F4F5EF;
      text-decoration: none;
    }

    a:hover, a:focus-visible {
      border-color: #B7F34A;
      color: #B7F34A;
    }
  </style>
</head>

<body>
  <main>
    <h1>404</h1>
    <h2>Page Not Found</h2>
    <p>The requested page could not be found.</p>
    <a href="/">Return Home</a>
  </main>
</body>
</html>`;

  const response = new NextResponse(
    request.method === "HEAD" ? null : html,
    {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );

  // Preserve authentication cookie updates.

  previousResponse.cookies.getAll().forEach(
    (cookie) => {
      response.cookies.set(cookie);
    }
  );

  return protectResponse(response);
}

// ============================================================
// AUTHENTICATION AND ADMINISTRATOR PROXY
// ============================================================

export async function proxy(
  request: NextRequest
) {

  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;

  const isLoginPage =
    pathname === "/admin/login" ||
    pathname === "/admin/login/";

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // ----------------------------------------------------------
  // Fail Closed If Configuration Is Missing
  // ----------------------------------------------------------

  if (!supabaseUrl || !supabasePublishableKey) {
    console.error(
      "Administrator authentication configuration is missing."
    );

    return notFoundResponse(
      request,
      supabaseResponse
    );
  }

  // ----------------------------------------------------------
  // Request-Specific Supabase Client
  // ----------------------------------------------------------

  const supabase = createServerClient(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {

          cookiesToSet.forEach(
            ({ name, value }) => {
              request.cookies.set(name, value);
            }
          );

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(
            ({ name, value, options }) => {

              supabaseResponse.cookies.set(
                name,
                value,
                options
              );

            }
          );

          Object.entries(headers ?? {}).forEach(
            ([key, value]) => {

              supabaseResponse.headers.set(
                key,
                value
              );

            }
          );
        },
      },
    }
  );

  // ----------------------------------------------------------
  // Verify Authentication and Refresh Cookies
  // ----------------------------------------------------------

  try {

    const { data, error } =
      await supabase.auth.getClaims();

    const isAuthenticated =
      !error &&
      Boolean(data?.claims?.sub);

    // Keep the direct login route accessible.

    if (isLoginPage) {
      return protectResponse(
        supabaseResponse
      );
    }

    // --------------------------------------------------------
    // Unauthenticated Visitors Receive an Actual 404
    // --------------------------------------------------------

    if (!isAuthenticated) {
      return notFoundResponse(
        request,
        supabaseResponse
      );
    }

    // --------------------------------------------------------
    // Verify Administrator Membership
    // --------------------------------------------------------

    const {
      data: isAdministrator,
      error: authorizationError,
    } = await supabase.rpc(
      "is_portfolio_admin"
    );

    // Authentication alone is not enough.
    // The user must be an authorized portfolio administrator.

    if (
      authorizationError ||
      isAdministrator !== true
    ) {
      return notFoundResponse(
        request,
        supabaseResponse
      );
    }

    // --------------------------------------------------------
    // Authorized Administrator
    // --------------------------------------------------------

    return protectResponse(
      supabaseResponse
    );

  } catch {

    // Do not expose internal authentication errors
    // to public visitors.

    if (isLoginPage) {
      return protectResponse(
        supabaseResponse
      );
    }

    return notFoundResponse(
      request,
      supabaseResponse
    );
  }
}

// ============================================================
// PROTECT ADMIN ROUTES ONLY
// ============================================================

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
