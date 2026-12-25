"use client";

import Link from "next/link";
import { NoDataMessage } from "@/components/NoData";
import { useEffect, useState } from "react";
import type { AdmissionsData, AdmissionsTrack } from "@/lib/dashboard-types";
import { contact, socials } from "@/lib/site-config";
import "./admissions.css";
import { Reveal } from "@/components/motion";
import { useStickyNavOffset } from "@/components/useStickyNavOffset";
import { PeekImage } from "@/components/PeekImage";
import { ArrowIcon } from "@/components/icons";
import { padIndex } from "@/lib/format";

/* ---------- tiện ích ---------- */
function Check() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.500" />
    </svg>
  );
}

function SectionHead({ n, title, sub, light = false }: { n: string; title: string; sub?: string; light?: boolean }) {
  return (
    <Reveal>
      <div className={`adm-head${light ? " is-light" : ""}`}>
        <span className="adm-head-n">{n}</span>
        <h2>{title}</h2>
        {sub ? <p>{sub}</p> : null}
      </div>
    </Reveal>
  );
}

/* ---------- thẻ hướng hoạt động ---------- */

function TrackCard({ track, i }: { track: AdmissionsTrack; i: number }) {
  const inner = (
    <>
      <div className="adm-track-media">
        {track.image ? <PeekImage src={track.image} alt={track.title} wrapperClass="adm-peek" bgClass="adm-peek-bg" imgClass="adm-peek-img" /> : <span className="adm-track-mono" aria-hidden="true">{track.title.slice(0, 2).toUpperCase()}</span>}
        <span className="adm-track-n">{padIndex(i)}</span>
      </div>
      <div className="adm-track-body">
        <h3>{track.title}</h3>
        {track.content ? <p>{track.content}</p> : null}
        {track.url ? <span className="adm-go"><ArrowIcon /></span> : null}
      </div>
    </>
  );
  return track.url
    ? <a className="adm-track" href={track.url} target="_blank" rel="noreferrer">{inner}</a>
    : <article className="adm-track">{inner}</article>;
}

/* ---------- trang ---------- */

export function AdmissionsView({ data }: { data: AdmissionsData }) {
  const stickyNavRef = useStickyNavOffset<HTMLDivElement>(12);
  const { status, steps, requirements, tracks, timeline, faqs } = data;
  const isEmpty = !status && !steps.length && !requirements.length && !tracks.length && !timeline.length && !faqs.length;

  const sections = [
    { id: "adm-tracks", label: "Hướng hoạt động", on: tracks.length > 0 },
    { id: "adm-steps", label: "Quy trình", on: steps.length > 0 },
    { id: "adm-req", label: "Điều kiện", on: requirements.length > 0 },
    { id: "adm-timeline", label: "Mốc thời gian", on: timeline.length > 0 },
    { id: "adm-faq", label: "Hỏi đáp", on: faqs.length > 0 }
  ].filter((s) => s.on);
  const num = (id: string) => padIndex(sections.findIndex((s) => s.id === id));

  // scroll-spy cho thanh điều hướng
  const [active, setActive] = useState(sections[0]?.id ?? "");
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections.map((s) => s.id).join()]);

  const facebook = socials.find((s) => s.name === "Facebook")?.href;
  const hasFacebook = facebook && facebook !== "#";
  const firstAnchor = sections[0] ? `#${sections[0].id}` : undefined;

  const heroImage = tracks.find((track) => track.image)?.image || "/images/Campus/mot_vai_thanh_vien_cua_ctit.jpg";

  const facts = [
    { v: tracks.length, l: "hướng hoạt động" },
    { v: steps.length, l: "bước tham gia" },
    { v: requirements.length, l: "điều kiện" },
    { v: timeline.length, l: "mốc thời gian" }
  ].filter((f) => f.v > 0);

  return (
    <>
      <section className="adm-hero">
        <img className="adm-hero-image" src={heroImage} alt="" fetchPriority="high" decoding="async" />
        <div className="adm-wrap adm-hero-grid">
          <div className="adm-hero-copy">
            <span className="adm-eyebrow">CTIT / TUYỂN SINH</span>
            <h1>Cùng học hỏi.<br />Cùng tạo nên<br /><em>điều tiếp theo.</em></h1>
            <p className="adm-lead">Khám phá các hướng hoạt động, quy trình tham gia và cơ hội phát triển năng lực cùng CTIT.</p>
            <div className="adm-cta">
              {status?.url ? <a className="adm-btn primary" href={status.url} target="_blank" rel="noreferrer">Đăng ký tham gia <ArrowIcon /></a> : <a className="adm-btn primary" href={`mailto:${contact.email}`}>Liên hệ tuyển sinh <ArrowIcon /></a>}
              {firstAnchor ? <a className="adm-btn ghost" href={firstAnchor}>Khám phá các hướng <ArrowIcon /></a> : null}
            </div>
          </div>
        </div>
        <div className="adm-hero-label" aria-hidden="true">CLOSED THINKING<br />INSTITUTE OF TECHNOLOGY</div>
      </section>

      <section className="adm-status-band" aria-label="Thông tin tuyển sinh">
        <div className="adm-wrap adm-status-inner">
          <span className="adm-status-kicker">THÔNG TIN TUYỂN SINH</span>
          <div><h2>{status?.title || "Tìm hướng đi phù hợp với bạn"}</h2><p>{status?.content || "Liên hệ CTIT để tìm hiểu thông tin và thời gian tuyển sinh."}</p></div>
          <a href={status?.url || `mailto:${contact.email}`} {...(status?.url ? { target: "_blank", rel: "noreferrer" } : {})}> {status?.url ? "Xem thông tin" : "Liên hệ CTIT"} <ArrowIcon /></a>
        </div>
      </section>

      {/* ===== thanh điều hướng nội trang (dính khi cuộn) ===== */}
      {sections.length > 1 ? (
        <div className="adm-nav-wrap" ref={stickyNavRef}>
          <nav className="adm-nav" aria-label="Các phần trong trang tuyển sinh">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={active === s.id ? "is-active" : ""}>{s.label}</a>
            ))}
          </nav>
        </div>
      ) : null}

      {/* ===== 01 hướng hoạt động ===== */}
      {tracks.length > 0 ? (
        <section className="adm-sec" id="adm-tracks">
          <div className="adm-wrap">
            <SectionHead n={num("adm-tracks")} title="Các hướng hoạt động" sub="Chọn hướng phù hợp với sở thích và mục tiêu kỹ thuật của bạn." />
            <div className="adm-tracks">
              {tracks.map((t, i) => (
                <Reveal i={i % 3} key={`${t.title}-${i}`}><TrackCard track={t} i={i} /></Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== 02 quy trình: hành trình cuộn ngang ===== */}
      {steps.length > 0 ? (
        <section className="adm-sec adm-soft" id="adm-steps">
          <div className="adm-wrap">
            <SectionHead n={num("adm-steps")} title="Quy trình tham gia" sub="Từ bước tìm hiểu đến khi trở thành thành viên CTIT." />
          </div>
          <div className="adm-wrap adm-rail-wrap">
            <ol className="adm-rail">
              {steps.map((s, i) => (
                <li key={`${s.title}-${i}`}>
                  <Reveal i={i % 4}>
                    <div className="adm-step">
                      <span className="adm-step-n">{padIndex(i)}</span>
                      <h3>{s.title}</h3>
                      {s.content ? <p>{s.content}</p> : null}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ===== 03 điều kiện: cột trái dính + checklist ===== */}
      {requirements.length > 0 ? (
        <section className="adm-sec" id="adm-req">
          <div className="adm-wrap adm-split">
            <div className="adm-split-side">
              <SectionHead n={num("adm-req")} title="Ai có thể tham gia?" sub="Những điều kiện và đối tượng CTIT đang tìm kiếm." />
            </div>
            <ul className="adm-checks">
              {requirements.map((r, i) => (
                <li key={`${r.title}-${i}`}>
                  <Reveal i={i % 4}>
                    <div className="adm-check"><span><Check /></span><strong>{r.title}</strong></div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ===== 04 mốc thời gian: dải tối ===== */}
      {timeline.length > 0 ? (
        <section className="adm-sec adm-dark" id="adm-timeline">
          <div className="adm-wrap">
            <SectionHead n={num("adm-timeline")} title="Mốc thời gian" sub="Theo dõi các mốc quan trọng của đợt tuyển sinh." light />
          </div>
          <div className="adm-wrap adm-rail-wrap">
            <ol className="adm-rail adm-rail-time">
              {timeline.map((t, i) => (
                <li key={`${t.title}-${t.date}-${i}`}>
                  <Reveal i={i % 4}>
                    <div className="adm-time">
                      {t.date ? <time>{t.date}</time> : <time>{padIndex(i)}</time>}
                      {t.title ? <h3>{t.title}</h3> : null}
                      {t.content ? <p>{t.content}</p> : null}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ===== 05 hỏi đáp: tiêu đề dính + accordion ===== */}
      {faqs.length > 0 ? (
        <section className="adm-sec" id="adm-faq">
          <div className="adm-wrap adm-split">
            <div className="adm-split-side">
              <SectionHead n={num("adm-faq")} title="Câu hỏi thường gặp" sub="Một số câu hỏi trước khi bạn đăng ký." />
              <Reveal i={1}>
                <div className="adm-ask">
                  <strong>Chưa thấy câu trả lời?</strong>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  {hasFacebook ? <a href={facebook} target="_blank" rel="noreferrer">Nhắn qua Facebook</a> : null}
                </div>
              </Reveal>
            </div>
            <div className="adm-faq">
              {faqs.map((f, i) => (
                <Reveal i={i % 3} key={`${f.title}-${i}`}>
                  <details className="adm-faq-item">
                    <summary><span>{padIndex(i)}</span>{f.title}</summary>
                    {f.content ? <p>{f.content}</p> : null}
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {!isEmpty ? <section className="adm-resources">
        <div className="adm-wrap">
          <div className="adm-resource-heading"><p className="adm-kicker">CHUẨN BỊ CHO HÀNH TRÌNH MỚI</p><h2>Bắt đầu từ sự tò mò.</h2><p>Tìm hiểu CTIT và khám phá những nguồn học tập trước khi tham gia.</p></div>
          <div className="adm-resource-grid">
            <Link href="/about"><span>01 / TÌM HIỂU</span><h3>Về CTIT</h3><p>Khám phá cộng đồng và các hoạt động của CTIT.</p><b>Tìm hiểu thêm <ArrowIcon /></b></Link>
            <Link href="/resources/courses"><span>02 / HỌC TẬP</span><h3>Khám phá khóa học</h3><p>Tìm môn học và lộ trình phù hợp với mối quan tâm của bạn.</p><b>Xem khóa học <ArrowIcon /></b></Link>
            <Link href="/research"><span>03 / KHÁM PHÁ</span><h3>Nghiên cứu & dự án</h3><p>Tìm hiểu những hướng nghiên cứu và dự án tại CTIT.</p><b>Xem nghiên cứu <ArrowIcon /></b></Link>
          </div>
        </div>
      </section> : null}
      {facts.length > 0 ? <section className="adm-summary" aria-label="Tổng quan tuyển sinh"><div className="adm-wrap"><h2>Hành trình tham gia CTIT</h2><div className="adm-facts">{facts.map(f => <div key={f.l}><strong>{f.v}</strong><span>{f.l}</span></div>)}</div></div></section> : null}

      {/* ===== CTA cuối trang ===== */}
      {!isEmpty ? (
        <section className="adm-wrap adm-final-wrap">
          <Reveal>
            <div className="adm-final">
              <h2>Sẵn sàng tham gia CTIT?</h2>
              <p>Tìm hiểu thông tin tuyển sinh hoặc liên hệ CTIT để trao đổi thêm.</p>
              <div className="adm-cta">
                {status?.url ? <a className="adm-btn light" href={status.url} target="_blank" rel="noreferrer">Đăng ký ngay <ArrowIcon /></a> : null}
                <a className="adm-btn outline" href={`mailto:${contact.email}`}>Gửi email</a>
                {hasFacebook ? <a className="adm-btn outline" href={facebook} target="_blank" rel="noreferrer">Facebook</a> : null}
              </div>
            </div>
          </Reveal>
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-wrap adm-empty">
            <NoDataMessage
              what="tuyển sinh"
              env="ADMISSIONS_SHEET_CSV_URL"
              note={<>và tab Admissions (cột <code>section</code>: status / step / requirement / track / timeline / faq)</>}
            />
          </div>
        </section>
      )}
    </>
  );
}
