import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const inventoryUrl = "https://docs.google.com/spreadsheets/d/e/inventory/pub?output=csv";
const resourcesUrl = "https://docs.google.com/spreadsheets/d/e/resources/pub?output=csv";
const header = "category ,id,title,manufacturer ,model ,description ,unit ,quantity,datasheet ,purchase_url,location ,status,current_user";
const inventory = [header,
  "Microcontrollers,board-a.png,Board A,Maker,MCU,,pcs,1,,,,Trống,",
  ",board-b.png,Board B,Maker,MCU,,pcs,2,,,,Có người sử dụng,Member A",
  "USB / UART,board-c.png,Board C,Maker,UART,,pcs,1,,,,Mất,Member B"
].join("\n");

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("INVENTORY_SHEET_CSV_URL", inventoryUrl);
  vi.stubEnv("RESOURCES_SHEET_CSV_URL", resourcesUrl);
  vi.stubEnv("SHEET_FIXTURES_DIR", "");
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL) => new Response(
    String(url) === inventoryUrl ? inventory : "title,url\nDocument,https://example.com/doc", { status: 200 }
  )));
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("standalone Inventory CSV", () => {
  it("reads Inventory and Documents from separate URLs", async () => {
    const { getInventory, getResources } = await import("@/lib/sheet-data");
    const items = await getInventory();
    expect(items).toHaveLength(3);
    expect((await getResources()).map(item => item.title)).toEqual(["Document"]);
    expect(vi.mocked(fetch).mock.calls.map(([url]) => String(url))).toEqual([inventoryUrl, resourcesUrl]);
    expect(items[0].image).toContain("board-a.png");
  });
  it("trims headers, carries merged categories and keeps status/user separate", async () => {
    const { getInventory } = await import("@/lib/sheet-data");
    const items = await getInventory();
    expect(items.map(item => item.category)).toEqual(["Microcontrollers", "Microcontrollers", "USB / UART"]);
    expect(items.map(item => item.currentUser)).toEqual(["", "Member A", "Member B"]);
    expect(items.map(item => item.status)).toEqual(["Trống", "Có người sử dụng", "Mất"]);
    expect(items[1].quantity).toBe(2);
  });
  it("accepts reordered columns and leaves an absent current_user empty", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("status,title,id,category\nCó người sử dụng,Board,board.png,MCU")));
    const { getInventory } = await import("@/lib/sheet-data");
    expect((await getInventory())[0]).toMatchObject({ title: "Board", category: "MCU", currentUser: "", status: "Có người sử dụng" });
  });
  it("does not fall back to Resources when Inventory is unconfigured", async () => {
    vi.stubEnv("INVENTORY_SHEET_CSV_URL", "");
    const { getInventory } = await import("@/lib/sheet-data");
    expect(await getInventory()).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("registers the separate source for health checks", async () => {
    const { SHEET_ENV } = await import("@/lib/sheet-source");
    expect(SHEET_ENV.inventory).toBe("INVENTORY_SHEET_CSV_URL");
    expect(SHEET_ENV.resources).toBe("RESOURCES_SHEET_CSV_URL");
  });
});
