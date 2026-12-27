import { liveZoomUrl } from "@/lib/zoom";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET(request: Request) {
  const url = await liveZoomUrl();
  if (url) {
    return new Response(null, { status: 303, headers: { ...headers, Location: url } });
  }

  const mr = new URL(request.url).searchParams.get("locale") === "mr";
  const title = mr ? "Zoom बैठक सध्या सुरू नाही" : "The Zoom meeting is not live";
  const body = mr
    ? "यजमानाने बैठक सुरू केल्यानंतर तुम्ही सहभागी होऊ शकता."
    : "You can join after the host starts the meeting. Please return to the daily seva page and try again later.";
  const back = mr ? "दैनंदिन सेवेकडे परत जा" : "Back to Daily Seva";

  return new Response(
    `<!doctype html><html lang="${mr ? "mr" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title}</title><style>body{font-family:system-ui,sans-serif;background:#fff9ed;color:#37222c;margin:0;padding:2rem;line-height:1.6}main{max-width:32rem;margin:15vh auto}h1{color:#83102c}a{color:#bd3600}</style></head><body><main><h1>${title}</h1><p>${body}</p><p><a href="/${mr ? "mr" : "en"}/daily-seva">${back}</a></p></main></body></html>`,
    { status: 403, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } },
  );
}
