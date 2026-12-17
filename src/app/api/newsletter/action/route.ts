import { readBoundedJson } from "@/lib/newsletter/request-body";
import { NextResponse } from "next/server";
import { changeNewsletter, isNewsletterJsonRequest, isNewsletterToken } from "@/lib/newsletter/server";

export async function POST(request: Request) {
  if (!isNewsletterJsonRequest(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const body = await readBoundedJson(request, 512);
  if (body.status !== 200) return NextResponse.json({ ok: false }, { status: body.status });
  const data = body.data && typeof body.data === "object" ? body.data as Record<string, unknown> : {};
  if (!isNewsletterToken(data.token) || (data.action !== "confirm" && data.action !== "unsubscribe")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const changed = await changeNewsletter(data.action, data.token);
    return NextResponse.json({ ok: true, changed });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
