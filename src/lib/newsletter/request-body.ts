import "server-only";

export async function readBoundedJson(request: Request, limit: number) {
  if (Number(request.headers.get("content-length")) > limit) return { status: 413 } as const;
  const reader = request.body?.getReader();
  if (!reader) return { status: 400 } as const;

  const body = new Uint8Array(limit);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > limit) {
        void reader.cancel().catch(() => {});
        return { status: 413 } as const;
      }
      body.set(value, length);
      length += value.byteLength;
    }
    const data: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body.subarray(0, length)));
    return { status: 200, data } as const;
  } catch {
    return { status: 400 } as const;
  } finally {
    reader.releaseLock();
  }
}
