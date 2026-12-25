import Link from "next/link";
import { appVersion } from "@/data/changelog";
import { contact, nav, socials } from "@/lib/site-config";
import { safeHttpUrl } from "@/lib/safe-url";

const icons: Record<string, React.ReactNode> = {
  TikTok: <path d="M14 4v10.5a3 3 0 1 1-3-3M14 4c.3 2.3 1.9 3.8 4.5 4" />,
  Instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17" cy="7" r=".6" />
    </>
  ),
  Facebook: <path d="M14 20v-7h2.5l.5-3h-3V8.5c0-.8.4-1.5 1.5-1.5H17V4.2C16.600 4.100 15.700 4 14.800 4 12.500 4 11 5.400 11 8v2H8.500v3H11v7z" />,
  YouTube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3.500" />
      <path d="m10.500 9.500 4 2.500-4 2.500z" />
    </>
  )
};

const supportLinks = [
  { href: "/saved", label: "★ Đã lưu" },
  { href: "/resources/documents", label: "Tìm tài liệu" },
  { href: "/resources/inventory", label: "Tra cứu vật tư" },
  { href: "/sitemap.xml", label: "Sơ đồ trang" }
];

const resourceLinks = [
  { href: "/resources/documents", label: "Tài liệu" },
  { href: "/resources/inventory", label: "Inventory" },
  { href: "/resources/courses", label: "Khóa học" },
  { href: "/imagery", label: "Imagery · Hình ảnh" }
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="foot-cta">
          <div>
            <h3>Muốn cùng làm với CTIT?</h3>
            <p>Xem cách tham gia, các hướng hoạt động và lịch sắp tới.</p>
          </div>
          <div className="foot-cta-actions">
            <Link href="/admissions" className="foot-cta-btn">Tham gia CTIT <span aria-hidden="true">→</span></Link>
            <Link href="/events" className="foot-cta-btn is-ghost">Lịch sự kiện</Link>
          </div>
        </div>

        <div className="foot-grid">
          <div className="foot-about">
            <Link href="/" className="brand footer-brand" aria-label="CTIT - Trang chủ">
              <span className="footer-logo-wrap">
                <img src="/images/About/logo.png" alt="" className="footer-logo" width={30} height={30} loading="lazy" decoding="async" />
              </span>
              <span className="footer-brand-copy">
                <strong>CTIT</strong>
                <small>Closed Thinking Institute of Technology</small>
              </span>
            </Link>
            <div className="socials">
              {socials.filter((s) => safeHttpUrl(s.href)).map((s) => (
                <a key={s.name} className="social" href={s.href} aria-label={s.name} target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {icons[s.name]}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="foot-col is-wide">
            <h4>Khám phá</h4>
            <ul>
              {nav.filter((n) => n.href !== "/resources").map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="foot-col">
            <h4>Tài nguyên</h4>
            <ul>
              {resourceLinks.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="foot-col">
            <h4>Hỗ trợ</h4>
            <ul>
              {supportLinks.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="foot-col">
            <h4>Liên hệ</h4>
            <ul>
              <li><a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a></li>
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="foot-bottom">
          <span>
            ©{new Date().getFullYear()} CTIT. All Rights Reserved
            <Link href="/changelog" className="foot-version" title="Xem các cập nhật gần đây">
              v{appVersion}{process.env.NEXT_PUBLIC_BUILD_STAMP ? ` · dựng ${process.env.NEXT_PUBLIC_BUILD_STAMP}` : ""} · Có gì mới
            </Link>
          </span>
          <nav className="foot-legal" aria-label="Liên kết cuối trang">
            <Link href="/about">Giới thiệu</Link>
            <Link href="/saved">Đã lưu</Link>
            <a href="#main">Lên đầu trang ↑</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
