import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let proxy: (request: NextRequest) => Promise<Response>;
let n = 0;
const basic = (password: string) => ({ authorization: `Basic ${Buffer.from(`admin:${password}`).toString("base64")}` });
const call = (headers: Record<string, string> = {}) => proxy(new NextRequest("http://localhost/admin", { headers: { "x-forwarded-for": `192.0.2.${++n}`, ...headers } }));

beforeEach(async () => {
  vi.resetModules();
  ({ proxy } = await import("@/proxy"));
});
afterEach(() => vi.unstubAllEnvs());

describe("proxy /verify", () => {
  const verify = (query = "?code=TEST", ip = "192.0.2.81") => proxy(new NextRequest(`http://localhost/verify${query}`, { headers: { "x-forwarded-for": ip } }));
  it("allows the empty form; limits lookups to 10/minute with a real 429 and no cached personal data", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      for (let i = 0; i < 12; i++) expect((await verify("")).status).toBe(200);
      for (let i = 0; i < 10; i++) expect((await verify()).status).toBe(200);
      const blocked = await verify();
      expect(blocked.status).toBe(429);
      expect(blocked.headers.get("retry-after")).toBe("60");
      expect(blocked.headers.get("cache-control")).toBe("no-store");
      expect(await blocked.text()).toContain('lang="vi"');
      expect((await verify("?code=TEST", "192.0.2.82")).status).toBe(200);
      vi.advanceTimersByTime(60_001);
      expect((await verify()).status).toBe(200);
    } finally { vi.useRealTimers(); }
  });
  it("on Vercel ignores spoofed generic forwarding headers", async () => {
    vi.stubEnv("VERCEL", "1");
    for (let i = 0; i < 10; i++) await verify("?code=TEST", `192.0.2.${i}`);
    expect((await verify("?code=TEST", "192.0.2.99")).status).toBe(429);
  });
});

describe("proxy /admin: cấu hình mật khẩu ở production", () => {
  it("chưa đặt mật khẩu: tắt hẳn (503)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect((await call()).status).toBe(503);
  });
  it("mật khẩu quá ngắn: tắt (503)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PASSWORD", "ngan123");
    expect((await call()).status).toBe(503);
  });
  it.each(["change-this-to-a-long-password", "Password123456789", "admin-admin-admin-1", "your-password-here-please", "12345678901234567890", "Example-Example-1234"])("mật khẩu mẫu hoặc dễ đoán %s: tắt (503)", async (password) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PASSWORD", password);
    const response = await call(basic(password));
    expect(response.status).toBe(503);
    expect(await response.text()).toContain("giá trị mẫu");
  });
  it("mật khẩu ngẫu nhiên đủ dài: 401 khi chưa đăng nhập, vào được khi đúng, 401 khi sai", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PASSWORD", "k7Qm2xVp9LrT4wZb8NcY");
    expect((await call()).status).toBe(401);
    expect((await call(basic("k7Qm2xVp9LrT4wZb8NcY"))).status).toBe(200);
    expect((await call(basic("sai-mat-khau-day"))).status).toBe(401);
  });
  it("khi chạy thử (dev) chưa đặt mật khẩu thì cho vào để tiện sửa", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect((await call()).status).toBe(200);
  });
  it("không chấp nhận username sai (mặc định admin)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PASSWORD", "k7Qm2xVp9LrT4wZb8NcY");
    vi.stubEnv("ADMIN_USERNAME", "owner-ctit");
    expect((await call(basic("k7Qm2xVp9LrT4wZb8NcY"))).status).toBe(401);
    const auth = `Basic ${Buffer.from("owner-ctit:k7Qm2xVp9LrT4wZb8NcY").toString("base64")}`;
    expect((await call({ authorization: auth })).status).toBe(200);
    expect((await call({ authorization: "Basic " + "A".repeat(5000) })).status).toBe(401);
  });
  it("dev không mật khẩu chỉ mở tại máy chủ local", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect((await proxy(new NextRequest("http://ctit.example/admin"))).status).toBe(503);
  });
  it("sai 5 lần liên tiếp thì khóa IP đó (429), IP khác không bị ảnh hưởng", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PASSWORD", "k7Qm2xVp9LrT4wZb8NcY");
    const ip = { "x-forwarded-for": "198.51.100.77" };
    for (let i = 0; i < 5; i++) expect((await call({ ...ip, ...basic(`sai-${i}`) })).status).toBe(401);
    expect((await call({ ...ip, ...basic("sai-6") })).status).toBe(429);
    expect((await call({ ...ip, ...basic("k7Qm2xVp9LrT4wZb8NcY") })).status).toBe(429);
    expect((await call(basic("k7Qm2xVp9LrT4wZb8NcY"))).status).toBe(200);
  });
});
