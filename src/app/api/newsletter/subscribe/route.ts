import { readBoundedJson } from "@/lib/newsletter/request-body";
import { NextResponse } from "next/server";
import { isNewsletterJsonRequest, readNewsletterRequest, requestNewsletter } from "@/lib/newsletter/server";

export async function POST(request: Request) {
  if (!isNewsletterJsonRequest(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const body = await readBoundedJson(request, 2048);
  if (body.status !== 200) return NextResponse.json({ ok: false }, { status: body.status });
  const parsed = readNewsletterRequest(body.data, Date.now());
  if (!parsed) return NextResponse.json({ ok: false }, { status: 400 });
  const ip = (process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for") : request.headers.get("x-forwarded-for"))?.split(",")[0]?.trim().slice(0, 80) || "unknown";
  try {
    await requestNewsletter(parsed, ip);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
