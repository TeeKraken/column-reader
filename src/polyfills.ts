// Small fill-ins for browsers a year or two old (and Safari), which pdf.js
// expects. Loaded on the page and inside the pdf.js worker.

// Its own shape, not ReadableStream's: newer TypeScript libs already declare the
// iterator there, and we only add it where the browser lacks it.
type IterableStream = { [Symbol.asyncIterator]?: (this: ReadableStream) => AsyncIterator<unknown> };

const proto = (globalThis.ReadableStream?.prototype ?? null) as unknown as IterableStream | null;
if (proto && !proto[Symbol.asyncIterator]) {
  proto[Symbol.asyncIterator] = async function* (this: ReadableStream) {
    const reader = this.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) return;
        yield value;
      }
    } finally {
      reader.releaseLock();
    }
  };
}

const url = URL as unknown as { parse?: (u: string | URL, base?: string | URL) => URL | null };
if (typeof url.parse !== "function") {
  url.parse = (u, base) => {
    try {
      return new URL(u, base);
    } catch {
      return null;
    }
  };
}

export {};
