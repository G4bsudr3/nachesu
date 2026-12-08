import { describe, expect, it } from "vitest";
import { claimChunkReload, isChunkLoadError } from "./lazyWithReload";

function fakeStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe("recarregar depois de publicação nova", () => {
  it("reconhece falha de import dinâmico", () => {
    expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: https://x/assets/Modulo-abc.js"))).toBe(true);
    expect(isChunkLoadError(new Error("Cannot read properties of null (reading 'titulo')"))).toBe(false);
  });

  it("recarrega uma única vez e trava a segunda tentativa", () => {
    const s = fakeStorage();
    expect(claimChunkReload(s, 1_000)).toBe(true);
    expect(claimChunkReload(s, 2_000)).toBe(false);
    expect(claimChunkReload(s, 1_000 + 5 * 60 * 1000)).toBe(false);
  });

  it("libera de novo numa publicação bem depois", () => {
    const s = fakeStorage();
    expect(claimChunkReload(s, 1_000)).toBe(true);
    expect(claimChunkReload(s, 1_000 + 11 * 60 * 1000)).toBe(true);
  });
});
