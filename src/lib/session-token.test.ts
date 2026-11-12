import { test } from "node:test";
import { strictEqual, match, throws } from "node:assert/strict";
import { createSessionToken } from "./session-token";

test("cart tokens prefer native cryptographic UUIDs", () => {
  const token = "f65e0e6f-32ab-48ea-a94d-6aa9361d4518";
  strictEqual(createSessionToken({ randomUUID: () => token } as unknown as Crypto), token);
});

test("fallback draws all 16 bytes from Web Crypto and sets UUID version/variant", () => {
  let calls = 0;
  const source = { getRandomValues: (bytes: Uint8Array) => {
    calls++;
    strictEqual(bytes.length, 16);
    bytes.fill(255);
    return bytes;
  } } as unknown as Crypto;
  strictEqual(createSessionToken(source), "ffffffff-ffff-4fff-bfff-ffffffffffff");
  strictEqual(calls, 1);
});

test("fallback never uses Math.random", () => {
  const original = Math.random;
  Math.random = () => { throw new Error("Insecure randomness used"); };
  try {
    const source = { getRandomValues: (bytes: Uint8Array<ArrayBuffer>) => globalThis.crypto.getRandomValues(bytes) } as unknown as Crypto;
    match(createSessionToken(source), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  } finally {
    Math.random = original;
  }
});

test("without a secure random source token creation fails closed", () => {
  throws(() => createSessionToken({} as Crypto), /Secure random source unavailable/);
});