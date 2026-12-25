import { test, expect } from "@playwright/test";

for (const section of ["courses", "inventory"]) {
  test(`${section}: unknown detail URL returns HTTP 404`, async ({ request }) => {
    const response = await request.get(`/resources/${section}/__ctit_missing_slug__`);
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain("noindex");
    // Inspect actual HTML, not RSC/script text that only appears after hydration.
    const initial = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    expect(initial).toMatch(/<html[^>]*lang="vi"/);
    expect(initial).toMatch(/<h1[^>]*>Không tìm thấy trang này<\/h1>/);
  });
}
