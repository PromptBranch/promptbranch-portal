import "@testing-library/jest-dom/vitest";
// vitest runs with globals: false, so RTL's auto-cleanup never registers —
// without this, rendered DOM leaks between tests in the same file.
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom replaces Node's global Blob with its own, which lacks Blob#stream().
// Shiki >= 4.6 inflates its inlined Wasm engine via
// `new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))`, so
// without this every highlight in a jsdom test fails and silently falls back
// to plain output. Production SSR runs on Node's Blob and is unaffected; this
// only restores the standard method in the test DOM. No-op under `node`.
if (typeof Blob !== "undefined" && typeof Blob.prototype.stream !== "function") {
  Object.defineProperty(Blob.prototype, "stream", {
    configurable: true,
    writable: true,
    value: function stream(this: Blob): ReadableStream<Uint8Array> {
      return new ReadableStream<Uint8Array>({
        start: async (controller) => {
          controller.enqueue(new Uint8Array(await this.arrayBuffer()));
          controller.close();
        },
      });
    },
  });
}
