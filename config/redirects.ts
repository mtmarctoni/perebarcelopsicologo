import type { Redirect } from "next/dist/lib/load-custom-routes";

export function buildRedirects(): Redirect[] {
  return [
    // The old WordPress blog subdomain is retired; send every URL to the home page.
    {
      source: "/:path*",
      has: [{ type: "host", value: "blog.perebarcelopsicologo.com" }],
      destination: "https://perebarcelopsicologo.com/",
      permanent: true,
    },
    {
      source: "/blog",
      destination: "/",
      permanent: true,
    },
    {
      source: "/blog/:path*",
      destination: "/",
      permanent: true,
    },
    {
      source: "/methodology",
      destination: "/",
      permanent: true,
    },
    {
      source: "/methodology/:path*",
      destination: "/",
      permanent: true,
    },
    {
      source: "/performance",
      destination: "/",
      permanent: true,
    },
    {
      source: "/performance/:path*",
      destination: "/",
      permanent: true,
    },
    {
      source: "/mental",
      destination: "/",
      permanent: true,
    },
    {
      source: "/mental/:path*",
      destination: "/",
      permanent: true,
    },
  ];
}
