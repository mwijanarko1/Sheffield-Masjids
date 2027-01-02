import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

test("legacy Sheffield comparison redirects directly and keeps the original query", () => {
  for (const host of ["sheffieldmasjids.com", "www.sheffieldmasjids.com"]) {
    for (const path of ["/compare", "/compare/"]) {
      for (const query of ["", "?date=2026-12-20&utm_source=old%20guide"]) {
        const response = proxy(new NextRequest(`https://${host}${path}${query}`));
        assert.equal(response.status, 308);
        assert.equal(response.headers.get("location"), `https://masjidly.com/compare/gb/sheffield${query}`);
      }
    }
  }
});

test("Masjidly's public and web-app comparison routes stay on their own paths", () => {
  for (const host of ["masjidly.com", "www.masjidly.com"]) {
    const response = proxy(new NextRequest(`https://${host}/compare?date=2026-12-20`));
    assert.equal(response.headers.get("location"), null);
    assert.equal(response.headers.get("x-middleware-rewrite"), `https://${host}/compare/cities?date=2026-12-20`);
  }
  const response = proxy(new NextRequest("https://web.masjidly.com/compare"));
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("the Sheffield exception does not affect other legacy paths", () => {
  for (const path of ["/faq", "/compare/gb/manchester", "/llms.txt", "/compare-more"]) {
    const response = proxy(new NextRequest(`https://www.sheffieldmasjids.com${path}`));
    assert.equal(response.headers.get("x-middleware-next"), "1");
  }
});
