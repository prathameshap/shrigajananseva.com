import "server-only";

type ZoomMeeting = {
  status?: string;
  join_url?: string;
  settings?: { join_before_host?: boolean };
};

let tokenCache: { value: string; expiresAt: number; key: string } | null = null;

function safeZoomUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const zoomHost = ["zoom.us", "zoom.com", "zoomgov.com"].some(
      (domain) => host === domain || host.endsWith(`.${domain}`),
    );
    if (url.protocol !== "https:" || !zoomHost || url.username || url.password) return null;
    // Only participant links may be sent to visitors.
    if (url.pathname.startsWith("/s/")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

async function accessToken(account: string, client: string, secret: string): Promise<string> {
  const key = `${account}:${client}:${secret}`;
  if (tokenCache && tokenCache.key === key && tokenCache.expiresAt > Date.now() + 5000) {
    return tokenCache.value;
  }
  const response = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(account)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${client}:${secret}`).toString("base64")}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!response.ok) throw new Error(`Zoom token request failed (${response.status}).`);
  const body = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error("Zoom token response had no access token.");
  tokenCache = {
    value: body.access_token,
    expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000,
    key,
  };
  return body.access_token;
}

/** Ask Zoom directly. Any missing configuration or error keeps joining closed. */
export async function liveZoomUrl(): Promise<string | null> {
  const account = process.env.ZOOM_ACCOUNT_ID?.trim();
  const client = process.env.ZOOM_CLIENT_ID?.trim();
  const secret = process.env.ZOOM_CLIENT_SECRET?.trim();
  const configuredUrl = safeZoomUrl(process.env.ZOOM_JOIN_URL?.trim());
  let id = process.env.ZOOM_MEETING_ID?.replace(/\s/g, "");
  if (!id && configuredUrl) {
    id = new URL(configuredUrl).pathname.match(/^\/j\/(\d+)\/?$/)?.[1];
  }
  if (!account || !client || !secret || !id || !/^\d+$/.test(id)) return null;

  try {
    const lookup = async () =>
      fetch(`https://api.zoom.us/v2/meetings/${encodeURIComponent(id!)}`, {
        headers: { Authorization: `Bearer ${await accessToken(account, client, secret)}` },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });

    let response = await lookup();
    if (response.status === 401) {
      tokenCache = null;
      response = await lookup();
    }
    if (!response.ok) return null;
    const meeting = (await response.json()) as ZoomMeeting;
    if (meeting.status !== "started") return null;
    return safeZoomUrl(meeting.join_url) ?? configuredUrl;
  } catch {
    return null;
  }
}
