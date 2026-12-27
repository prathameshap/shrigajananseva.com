"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon, socialIcon } from "@/components/icons";
import { useLayoutTest } from "./useLayoutTest";
import type { Locale } from "@/lib/i18n";

type Page = { top: number; height: number };

const homeDetails = ".home .explore > details";

function isHidden(node: Element) {
  if (node.getClientRects().length === 0) return true;
  let current: Element = node;
  while (current.parentElement) {
    const parent: Element = current.parentElement;
    if (parent instanceof HTMLDetailsElement && !parent.open) {
      const summary = Array.from(parent.children).find((child) => child.tagName === "SUMMARY");
      if (current !== summary) return true;
    }
    current = parent;
  }
  return false;
}

type Block = { top: number; end: number; weight: number };

// Choose page breaks between visible cards, paragraphs, and lines of text.
function paginate(content: HTMLElement, height: number) {
  const rect = content.getBoundingClientRect();
  const bottom = Math.ceil(rect.height);
  const blocks: Block[] = [];
  const add = (box: DOMRect, weight: number, extra = 0) => {
    if (box.height <= 0 || box.width <= 0) return;
    blocks.push({
      top: Math.floor(box.top - rect.top),
      end: Math.ceil(box.bottom - rect.top) + extra,
      weight,
    });
  };

  content.querySelectorAll("h1,h2,h3,h4,p,li,figure,img,article,.rounded-card,form,label,input,select,textarea,button,a,summary,tr,iframe,.home .explore > details:not([open])").forEach((node) => {
    if (isHidden(node)) return;
    const box = node.getBoundingClientRect();
    const container = node.matches("li,figure,article,.rounded-card,form,a,tr") &&
      node.querySelector("h1,h2,h3,p,li,img,input,article,.rounded-card");
    if (box.height > height) return;
    if (container || node.matches("article,.rounded-card")) add(box, 12);
    else add(box, 100, node.matches("h1,h2,h3,h4") ? 32 : 0);
  });

  // Individual text lines also protect long paragraphs that span several screens.
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!parent || !node.textContent?.trim() || isHidden(parent)) continue;
    range.selectNodeContents(node);
    for (const line of Array.from(range.getClientRects())) add(line, 100);
  }

  const forced: number[] = [];
  const home = content.querySelector(".home");
  if (home && !home.querySelector(".explore > details[open]")) {
    for (const node of [home.querySelector(".explore"), content.querySelector(":scope > footer")]) {
      if (node && !isHidden(node)) forced.push(Math.round(node.getBoundingClientRect().top - rect.top));
    }
  }
  forced.sort((x, y) => x - y);

  const pages: Page[] = [];
  for (let top = 0; top < bottom;) {
    let limit = Math.min(top + height, bottom);
    const boundary = forced.find((point) => point > top + 1);
    if (boundary !== undefined && boundary <= limit) limit = boundary;

    let end = limit;
    if (limit < bottom && limit !== boundary && bottom - limit > 1) {
      const minimum = top + Math.max(1, Math.floor(height * 0.35));
      const candidates = new Set<number>([limit]);
      for (const block of blocks) {
        for (const point of [block.top, block.end]) {
          if (point >= minimum && point <= limit) candidates.add(point);
        }
      }
      let best = Infinity;
      for (const cut of Array.from(candidates).sort((x, y) => y - x)) {
        let cost = 0;
        for (const block of blocks) {
          if (block.top < cut - 1 && block.end > cut + 1) cost += block.weight;
        }
        // Prefer using the available screen when several breaks are equally clean.
        cost += ((limit - cut) / height) * 30;
        if (cost < best) {
          best = cost;
          end = cut;
        }
        if (cost === 0) break;
      }
    } else if (limit < bottom && limit !== boundary) {
      end = bottom;
    }
    end = Math.max(top + 1, end);
    pages.push({ top, height: end - top });
    top = end;
  }
  // Omit a final screen that contains only the padding after the last element.
  while (pages.length > 1 && home?.querySelector(".explore > details[open]")) {
    const last = pages[pages.length - 1];
    const largeContent = Array.from(content.querySelectorAll("img,iframe,video,canvas,svg")).some((node) => {
      if (isHidden(node)) return false;
      return node.getBoundingClientRect().bottom - rect.top > last.top + 1;
    });
    if (largeContent) break;
    if (blocks.some((block) => block.end > last.top + 1 && block.top < bottom)) break;
    pages.pop();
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
  const [sectionTitle, setSectionTitle] = useState<string | null>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const mr = locale === "mr";

  useLayoutEffect(() => {
    if (layout === "pages" && sectionTitle !== null) {
      backButton.current?.focus({ preventScroll: true });
    }
  }, [layout, sectionTitle]);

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
    let active: HTMLDetailsElement | null = null;
    function measure() {
      const height = area.clientHeight;
      if (!height) return;
      const top = view.scrollTop;
      const opened = body.querySelector<HTMLDetailsElement>(`${homeDetails}[open]`);
      const previous = active;
      active = opened;
      pages.current = paginate(body, height);
      setCount(pages.current.length);
      if (opened !== previous) {
        setSectionTitle(opened ? opened.querySelector(":scope > summary")?.textContent?.trim() ?? "" : null);
        if (opened) show(0);
        else if (previous) {
          const summary = previous.querySelector<HTMLElement>(":scope > summary");
          if (summary) {
            reveal(summary);
            summary.focus({ preventScroll: true });
          }
        }
        return;
      }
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
      if (event.key === "Escape" && active) {
        event.preventDefault();
        active.open = false;
        measure();
        return;
      }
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
    body.addEventListener("toggle", measure, true);
    window.addEventListener("hashchange", followAnchor);
    document.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      body.removeEventListener("toggle", measure, true);
      setSectionTitle(null);
      view.style.removeProperty("height");
      pages.current = [];
      window.removeEventListener("hashchange", followAnchor);
      document.removeEventListener("keydown", onKey);
    };
  }, [pathname, layout]);

  return (
    <>
      {layout === "pages" && sectionTitle !== null && (
        <div className="reader-section-bar">
          <div>
            <button
              ref={backButton}
              type="button"
              onClick={() => {
                const opened = content.current?.querySelector<HTMLDetailsElement>(`${homeDetails}[open]`);
                if (opened) opened.open = false;
              }}
            >
              <Icon.ChevronRight className="size-4 rotate-180" />
              {mr ? "सर्व विभाग" : "All sections"}
            </button>
            <span>{sectionTitle}</span>
          </div>
        </div>
      )}
      <div className="reader-frame" ref={frame} data-layout={layout}>
        <div
          className="reader-view"
          ref={viewport}
          onFocusCapture={(e) => {
            if (layout === "pages") reveal(e.target);
          }}
        >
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
