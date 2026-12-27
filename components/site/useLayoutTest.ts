"use client";

import { track } from "@vercel/analytics";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

type Layout = "scroll" | "pages";
type Assignment = { layout: Layout; preview: boolean };
const key = "sgs-layout-v1";

function assign(): Assignment {
  const requested = new URLSearchParams(location.search).get("layout");
  try {
    if (requested === "auto") sessionStorage.removeItem(key);
    if (requested === "pages" || requested === "scroll") sessionStorage.setItem(key, requested);
    const preview = sessionStorage.getItem(key);
    if (preview === "pages" || preview === "scroll") return { layout: preview, preview: true };

    const saved = localStorage.getItem(key);
    if (saved === "pages" || saved === "scroll") return { layout: saved, preview: false };
    const layout = Math.random() < 0.5 ? "scroll" : "pages";
    localStorage.setItem(key, layout);
    return { layout, preview: false };
  } catch {
    // Do not re-randomise or count browsers that block persistence.
    return { layout: requested === "pages" ? "pages" : "scroll", preview: true };
  }
}

export function useLayoutTest(locale: Locale) {
  const pathname = usePathname();
  const [assignment, setAssignment] = useState<Assignment>();
  const exposed = useRef(false);
  const converted = useRef(false);
  useLayoutEffect(() => setAssignment(assign()), []);

  useEffect(() => {
    if (pathname !== `/${locale}`) {
      exposed.current = converted.current = false;
      return;
    }
    if (!assignment || assignment.preview) return;
    const properties = { layout: assignment.layout, locale };
    if (!exposed.current) {
      exposed.current = true;
      track("Home layout viewed", properties);
    }
    // One conversion per home view. Never send a full URL, Zoom invite or form data.
    function onClick(event: MouseEvent) {
      if (converted.current || !(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link) return;
      const action = link.dataset.zoom === "join" ? "zoom" : link.pathname.split("/")[2];
      if (!["visit", "daily-seva", "occasions", "get-involved", "donate", "contact", "zoom"].includes(action)) return;
      converted.current = true;
      track("Home layout action", { ...properties, action });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [assignment, pathname, locale]);

  return assignment?.layout ?? "scroll";
}
