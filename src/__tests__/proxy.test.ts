import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";

// next-intl's ESM build does not resolve under Vitest; the locale handling
// is not what these tests cover.
vi.mock("next-intl/middleware", () => ({
  default: () => () => NextResponse.next(),
}));
vi.mock("@/i18n/routing", () => ({ routing: {} }));

import { config, proxy } from "@/proxy";

const BLOG_HOST = "blog.perebarcelopsicologo.com";

function blogRequest(path: string): NextRequest {
  return new NextRequest(`https://${BLOG_HOST}${path}`, {
    headers: { host: BLOG_HOST },
  });
}

describe("retired blog subdomain", () => {
  it.each(["/", "/2021/03/ansiedad-y-estres/", "/category/psicologia", "/feed"])(
    "answers 410 Gone for %s",
    async (path) => {
      const response = await proxy(blogRequest(path));

      expect(response.status).toBe(410);
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    },
  );

  it("points visitors to the main website", async () => {
    const response = await proxy(blogRequest("/some-old-post/"));
    const body = await response.text();

    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(body).toContain('href="https://perebarcelopsicologo.com/"');
  });

  it.each(["/robots.txt", "/sitemap.xml", "/wp-content/uploads/2020/05/foto.jpg"])(
    "runs the proxy for %s on the blog host",
    (url) => {
      expect(unstable_doesMiddlewareMatch({ config, url, headers: { host: BLOG_HOST } })).toBe(
        true,
      );
    },
  );

  it("keeps skipping static files on the main host", () => {
    expect(
      unstable_doesMiddlewareMatch({
        config,
        url: "/robots.txt",
        headers: { host: "perebarcelopsicologo.com" },
      }),
    ).toBe(false);
  });

  it("does not touch the main website", async () => {
    const response = await proxy(
      new NextRequest("https://perebarcelopsicologo.com/servicios", {
        headers: { host: "perebarcelopsicologo.com" },
      }),
    );

    expect(response.status).not.toBe(410);
  });
});
