import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const STAGING_HOST = process.env.STAGING_HOST || "app.perebarcelopsicologo.com";

// The old WordPress blog lived on this subdomain. Its posts have no
// equivalent on the new site, so every URL answers 410 Gone: Google drops
// them faster than with a 404 or a redirect to the home page.
const RETIRED_BLOG_HOST = "blog.perebarcelopsicologo.com";

const RETIRED_BLOG_PAGE = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>El blog ya no está disponible | Pere Barceló Psicólogo</title>
</head>
<body>
<main>
<h1>El blog ya no está disponible</h1>
<p>Este contenido se ha retirado. Puedes conocer la consulta y pedir cita en la web principal.</p>
<p lang="ca">Aquest contingut s'ha retirat. Pots conèixer la consulta i demanar cita al web principal.</p>
<p><a href="https://perebarcelopsicologo.com/">Ir a perebarcelopsicologo.com</a></p>
</main>
</body>
</html>
`;

function normalizeHost(value: string): string {
  return value.split(":")[0].toLowerCase();
}

function isStaging(request: NextRequest): boolean {
  const hostHeader = request.headers.get("host") || request.nextUrl.host;
  const host = normalizeHost(hostHeader);
  const stagingHost = normalizeHost(STAGING_HOST);

  return host === stagingHost || host.endsWith(`.${stagingHost}`);
}

function isRetiredBlog(host: string): boolean {
  return normalizeHost(host) === RETIRED_BLOG_HOST;
}

function getRetiredBlogResponse(): NextResponse {
  return new NextResponse(RETIRED_BLOG_PAGE, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}

function getUnauthorizedResponse(): NextResponse {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Staging Environment"',
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") || request.nextUrl.host;
  const url = request.nextUrl;
  const pathname = url.pathname;

  // === RETIRED BLOG SUBDOMAIN ===
  if (isRetiredBlog(host)) {
    return getRetiredBlogResponse();
  }

  // === STAGING PROTECTION ===
  if (isStaging(request)) {
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Basic ")) {
      return getUnauthorizedResponse();
    }

    try {
      const credentials = atob(authHeader.split(" ")[1]);
      const [username, password] = credentials.split(":");

      const expectedUsername = process.env.STAGING_USERNAME;
      const expectedPassword = process.env.STAGING_PASSWORD;

      if (
        expectedUsername &&
        expectedPassword &&
        username === expectedUsername &&
        password === expectedPassword
      ) {
        const response = intlMiddleware(request);
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
        return response;
      }
    } catch {
      // Malformed auth header
    }

    return getUnauthorizedResponse();
  }

  // === PRODUCTION REDIRECTS ===
  const isSkippedPath =
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next/static") ||
    pathname.startsWith("/_next/image") ||
    pathname === "/favicon.ico" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt";

  if (!isSkippedPath) {
    // www -> non-www redirect
    if (host.startsWith("www.")) {
      const newHostname = host.replace("www.", "");
      return NextResponse.redirect(
        new URL(`${url.pathname}${url.search}`, `https://${newHostname}`),
      );
    }

    // HTTP -> HTTPS redirect only on Vercel production
    if (process.env.VERCEL_ENV === "production") {
      const proto = request.headers.get("x-forwarded-proto");
      if (proto === "http") {
        return NextResponse.redirect(new URL(url.toString().replace("http://", "https://")));
      }
    }
  }

  // === INTL MIDDLEWARE ===
  const response = intlMiddleware(request);
  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next|_vercel|.*\\..*).*)",
    // On the retired blog host, also catch files such as robots.txt,
    // sitemap.xml and old uploads so they answer 410 too.
    {
      source: "/:path*",
      has: [{ type: "host", value: "blog.perebarcelopsicologo.com" }],
    },
  ],
};
