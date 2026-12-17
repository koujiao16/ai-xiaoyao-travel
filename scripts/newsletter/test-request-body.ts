import assert from "node:assert/strict";
import { test } from "node:test";
import { readBoundedJson } from "../../src/lib/newsletter/request-body";

const url = "https://example.invalid/newsletter";

test("Newsletter body accepts JSON up to the byte limit", async () => {
  const body = '{"name":"爱"}';
  const limit = new TextEncoder().encode(body).length;
  assert.deepEqual(await readBoundedJson(new Request(url, { method: "POST", body }), limit), {
    status: 200, data: { name: "爱" },
  });
  assert.deepEqual(await readBoundedJson(new Request(url, { method: "POST", body }), limit - 1), { status: 413 });
});

test("Newsletter rejects oversized streamed bodies, malformed UTF-8 and missing bodies", async () => {
  const streamed = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(512));
      controller.enqueue(new Uint8Array(1));
      controller.close();
    },
  });
  const request = new Request(url, { method: "POST", body: streamed, duplex: "half" } as RequestInit);
  assert.deepEqual(await readBoundedJson(request, 512), { status: 413 });
  assert.deepEqual(await readBoundedJson(new Request(url, { method: "POST", body: new Uint8Array([0xb7]) }), 512), { status: 400 });
  assert.deepEqual(await readBoundedJson(new Request(url, { method: "POST" }), 512), { status: 400 });
});
