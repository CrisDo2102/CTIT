import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { getCourses, getInventory } from "@/lib/sheet-data";
import { withSlugs } from "@/lib/inventory";
import { detailExists, resetDetailIndexes } from "@/lib/detail-route";
import { proxy } from "@/proxy";

vi.mock("@/lib/sheet-data", () => ({ getCourses: vi.fn(), getInventory: vi.fn() }));

beforeEach(() => {
  resetDetailIndexes();
  vi.clearAllMocks();
  vi.mocked(getCourses).mockResolvedValue([{ slug: "mcu" }] as Awaited<ReturnType<typeof getCourses>>);
  vi.mocked(getInventory).mockResolvedValue([{ id: "board.png", title: "Board A" }] as Awaited<ReturnType<typeof getInventory>>);
});

describe("detail existence check before streaming", () => {
  it("uses the exact same slug mapping for valid pages", async () => {
    const slug = withSlugs(await getInventory())[0].slug;
    expect(await detailExists("inventory", slug)).toBe(true);
    expect(await detailExists("courses", "mcu")).toBe(true);
    expect((await proxy(new NextRequest("http://localhost/resources/courses/mcu"))).headers.get("x-middleware-rewrite")).toBeNull();
  });
  it("rewrites missing details to the normal HTML 404 without redirecting or echoing query strings", async () => {
    const result = await proxy(new NextRequest("http://localhost/resources/inventory/missing?token=private"));
    expect(result.status).toBe(404);
    expect(result.headers.get("x-middleware-rewrite")).toBe("http://localhost/__ctit_missing__");
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect(result.headers.get("location")).toBeNull();
  });
  it("rejects malformed encoded segments", async () => {
    expect(await detailExists("courses", "%zz")).toBe(false);
    expect(await detailExists("courses", "mcu%2Fanything")).toBe(false);
  });
  it("coalesces lookups and refreshes the slug list after 60 seconds", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      await Promise.all([detailExists("courses", "mcu"), detailExists("courses", "missing")]);
      expect(getCourses).toHaveBeenCalledTimes(1);
      vi.mocked(getCourses).mockResolvedValue([{ slug: "new-course" }] as Awaited<ReturnType<typeof getCourses>>);
      vi.advanceTimersByTime(60_001);
      expect(await detailExists("courses", "new-course")).toBe(true);
      expect(getCourses).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });
});
