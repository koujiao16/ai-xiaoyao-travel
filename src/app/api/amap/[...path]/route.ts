import "server-only";

const upstreams = new Map([
  ["v3/log/init", "https://restapi.amap.com/v3/log/init"],
  ["v4/map/styles", "https://webapi.amap.com/v4/map/styles"],
]);
const maxResponseBytes = 4 * 1024 * 1024;

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = upstreams.get(path.join("/"));
  if (!target) return new Response(null, { status: 404 });

  const key = process.env.NEXT_PUBLIC_AMAP_KEY;
  const securityCode = process.env.AMAP_SECURITY_CODE;
  if (!key || !securityCode) return new Response(null, { status: 503 });

  const incoming = new URL(request.url).searchParams;
  if (incoming.getAll("key").some((value) => value !== key)) {
    return new Response(null, { status: 400 });
  }
  const callback = incoming.get("callback");
  if (callback && !/^[\w$.]{1,100}$/.test(callback)) return new Response(null, { status: 400 });

  const upstream = new URL(target);
  upstream.search = incoming.toString();
  upstream.searchParams.set("key", key);
  upstream.searchParams.set("jscode", securityCode);

  try {
    const response = await fetch(upstream, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000) });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !/^(application\/(json|javascript|x-javascript)|text\/(plain|javascript)|application\/octet-stream)(;|$)/i.test(contentType)) {
      return new Response(null, { status: 502 });
    }
    const reader = response.body?.getReader();
    if (!reader) return new Response(null, { status: 502 });
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxResponseBytes) {
          await reader.cancel();
          return new Response(null, { status: 502 });
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const body = Buffer.concat(chunks, size);
    if (body.includes(securityCode)) return new Response(null, { status: 502 });
    return new Response(new Uint8Array(body), {
      headers: { "Content-Type": contentType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
