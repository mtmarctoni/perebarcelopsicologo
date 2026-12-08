import {
  getRedirectUrl,
  unstable_getResponseFromNextConfig,
} from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";
import { buildRedirects } from "../../../config/redirects";

const nextConfig = { redirects: async () => buildRedirects() };

// Follows redirects the way a crawler would. Paths ending in "/" first get
// Next.js's built-in trailing-slash redirect, so some URLs take two hops.
async function followRedirects(url: string) {
  const statuses: number[] = [];
  let current = url;

  for (let hop = 0; hop < 5; hop++) {
    const { host } = new URL(current);
    const response = await unstable_getResponseFromNextConfig({
      url: current,
      headers: { host },
      nextConfig,
    });
    const next = getRedirectUrl(response);
    if (!next) break;

    statuses.push(response.status);
    current = next;
  }

  return { finalUrl: current, statuses };
}

describe("retired blog subdomain", () => {
  it.each(["/", "/2021/03/ansiedad-y-estres/", "/blog/old-post", "/robots.txt", "/sitemap.xml"])(
    "permanently redirects %s to the home page",
    async (path) => {
      const { finalUrl, statuses } = await followRedirects(
        `https://blog.perebarcelopsicologo.com${path}`,
      );

      expect(finalUrl).toBe("https://perebarcelopsicologo.com/");
      expect(statuses.length).toBeGreaterThan(0);
      expect(statuses.every((status) => status === 308)).toBe(true);
    },
  );

  it("does not redirect pages on the main website", async () => {
    const { statuses } = await followRedirects("https://perebarcelopsicologo.com/servicios");

    expect(statuses).toEqual([]);
  });
});
