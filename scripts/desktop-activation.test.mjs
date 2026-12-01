import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { expect, it } from "vitest";
import { verifyDesktopLicense } from "../electron/verify-license.mjs";

it("accepts a signed annual LittlePaper license only for its device and validity window", () => {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  const { crv, kty, x, y } = jwk;
  const kid = createHash("sha256").update(JSON.stringify({ crv, kty, x, y })).digest("base64url");
  const device = "LP-1234567890abcdef1234567890abcdef";
  const issued = Date.UTC(2026, 11, 1);
  const expires = issued + 365 * 86_400_000;
  const issueLicense = (overrides = {}) => {
    const payload = { v: 1, id: "A".repeat(22), customer: "LittlePaper", phone: "", device, product: "LittlePaper", issued, expires, kid, ...overrides };
    const message = `BC1.${Buffer.from(JSON.stringify(payload)).toString("base64url")}`;
    const signature = sign("sha256", Buffer.from(message), { key: privateKey, dsaEncoding: "ieee-p1363" });
    return `${message}.${signature.toString("base64url")}`;
  };

  const code = issueLicense();
  expect(verifyDesktopLicense(code, jwk, device, issued)).toMatchObject({ product: "LittlePaper", expires });
  expect(() => verifyDesktopLicense(code, jwk, "another-device", issued)).toThrow("another device");
  expect(() => verifyDesktopLicense(code, jwk, device, issued - 1)).toThrow("not active yet");
  expect(() => verifyDesktopLicense(code, jwk, device, expires)).toThrow("expired");
  expect(() => verifyDesktopLicense(issueLicense({ product: "BloomConnect" }), jwk, device, issued)).toThrow();
  expect(() => verifyDesktopLicense(issueLicense({ expires: expires + 1 }), jwk, device, issued)).toThrow();
  const [prefix, body, signature] = code.split(".");
  const alteredBody = `${body[0] === "A" ? "B" : "A"}${body.slice(1)}`;
  expect(() => verifyDesktopLicense(`${prefix}.${alteredBody}.${signature}`, jwk, device, issued)).toThrow("signature");
});
