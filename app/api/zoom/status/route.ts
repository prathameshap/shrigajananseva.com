import { liveZoomUrl } from "@/lib/zoom";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const live = Boolean(await liveZoomUrl());
  return Response.json(
    { live },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "CDN-Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
      },
    },
  );
}
