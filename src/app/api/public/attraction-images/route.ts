import { NextResponse } from "next/server";
import { readPublicAttractionPhotos } from "@/lib/public-attractions/read";
import { heritageAttractionMapping } from "@/data/heritage-attraction-mapping";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("ids");
  const ids = raw === null ? [...new Set(Object.values(heritageAttractionMapping).flatMap(d => [...d.attractionIds]))] : raw.split(",");
  if (ids.length > 40 || ids.some(id => !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))) {
    return NextResponse.json({ error: "Invalid attraction IDs" }, { status: 400 });
  }
  return NextResponse.json({ photos: await readPublicAttractionPhotos(ids) }, {
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
