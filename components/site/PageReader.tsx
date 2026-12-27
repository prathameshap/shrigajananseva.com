"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon, socialIcon } from "@/components/icons";
import { useLayoutTest } from "./useLayoutTest";
import type { Locale } from "@/lib/i18n";

type Page = { top: number; height: number };

// Prefer breaks between cards or paragraphs. Leave some overlap when a
// single block is taller than a screen so no line is lost between pages.
function paginate(content: HTMLElement, height: number) {
  const rect = content.getBoundingClientRect();
  const bottom = Math.ceil(rect.height);
  const blocks = Array.from(
    content.querySelectorAll("h1,h2,h3,p,li,figure,.rounded-card,form,label,input,select,textarea,button,a,summary,tr,iframe"),
    (node) => {
      const box = node.getBoundingClientRect();
      return { top: Math.round(box.top - rect.top), end: Math.round(box.bottom - rect.top) };
    },
  ).filter((box) => box.end > box.top);

  const pages: Page[] = [];
  for (let top = 0; top < bottom;) {
    let end = Math.min(top + height, bottom);
    if (bottom - end <= 1) end = bottom;
    else {
      for (const block of blocks) {
        if (block.end - block.top <= height && block.top > top + height * 0.55 && block.top < end && block.end > end) {
          end = block.top;
        }
      }
    }
    pages.push({ top, height: end - top });
    const split = end < bottom && blocks.some((b) => b.top < end && b.end > end);
    top = split ? end - Math.min(44, Math.floor(height / 5)) : end;
  }
  return pages;
}

export function PageReader({ children, footer, locale, social }: {
  children: ReactNode;
  footer: ReactNode;
  locale: Locale;
  social: { id: string; label: string; url: string }[];
}) {
  const layout = useLayoutTest(locale);
  const pathname = usePathname();
  const frame = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const pages = useRef<Page[]>([]);
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(1);
  const mr = locale === "mr";

  function show(index: number) {
    const view = viewport.current;
    const target = pages.current[index];
    if (!view || !target) return;
    view.style.height = `${target.height}px`;
    view.scrollTop = target.top;
    setPage(index);
  }

  function reveal(node: Element) {
    if (!content.current?.contains(node)) return;
    const rect = node.getBoundingClientRect();
    const top = Math.round(rect.top - content.current.getBoundingClientRect().top);
    const index = pages.current.findIndex((p) => top >= p.top && top + rect.height <= p.top + p.height + 1);
    if (index >= 0) show(index);
    else show(pages.current.findIndex((p) => top < p.top + p.height));
  }

  // Keep forms, filters, and the Zoom poller mounted across page turns.
  useLayoutEffect(() => {
    if (layout !== "pages") return;
    const area = frame.current!;
    const body = content.current!;
    const view = viewport.current!;
    function measure() {
      const height = area.clientHeight;
      if (!height) return;
      const top = view.scrollTop;
      pages.current = paginate(body, height);
      setCount(pages.current.length);
      const focused = document.activeElement;
      if (focused?.matches("summary, input, textarea, select") && body.contains(focused)) {
        reveal(focused);
      } else {
        show(pages.current.findIndex((p, i, all) => !all[i + 1] || all[i + 1].top > top));
      }
    }
    function followAnchor() {
      const target = document.getElementById(location.hash.slice(1));
      if (target) reveal(target);
    }
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          document.getElementById("mobile-nav") ||
          (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable]"))) return;
      if (event.key !== "PageDown" && event.key !== "PageUp") return;
      event.preventDefault();
      const current = pages.current.findIndex((p) => p.top === Math.round(view.scrollTop));
      show(current + (event.key === "PageDown" ? 1 : -1));
    }
    view.scrollTop = 0;
    measure();
    followAnchor();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(body);
    window.addEventListener("hashchange", followAnchor);
    document.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      view.style.removeProperty("height");
      pages.current = [];
      window.removeEventListener("hashchange", followAnchor);
      document.removeEventListener("keydown", onKey);
    };
  }, [pathname, layout]);

  return (
    <>
      <div className="reader-frame" ref={frame} data-layout={layout}>
        <div className="reader-view" ref={viewport} onFocusCapture={(e) => reveal(e.target)}>
          <div className="reader-content" ref={content}>
            <main id="main" tabIndex={-1}>{children}</main>
            {footer}
          </div>
        </div>
      </div>
      {layout === "pages" && (
        <div className="reader-bar">
          <div className="reader-social">
            {social.map(({ id, label, url }) => {
              const Glyph = socialIcon(id);
              return (
                <a key={id} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Glyph className="size-5" />
                </a>
              );
            })}
          </div>
          <nav aria-label={mr ? "पृष्ठे" : "Pages"} className="reader-controls">
            <button type="button" disabled={!page} onClick={() => show(page - 1)}>
              <Icon.ChevronRight className="size-4 rotate-180" />
              {mr ? "मागील" : "Previous"}
            </button>
            <span aria-live="polite" aria-atomic="true">{page + 1} / {count}</span>
            <button type="button" disabled={page + 1 >= count} onClick={() => show(page + 1)}>
              {mr ? "पुढील" : "Next"}
              <Icon.ChevronRight className="size-4" />
            </button>
          </nav>
          <div className="reader-links">
            <Link href={`/${locale}/connect/newsletter`}>{mr ? "वार्तापत्र" : "Newsletter"}</Link>
            <Link href={`/${locale}/contact`}>{mr ? "संपर्क" : "Contact"}</Link>
          </div>
        </div>
      )}
    </>
  );
}
