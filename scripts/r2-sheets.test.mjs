import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { verify } from "./r2-sheets.mjs";

test("verification, local fallback, download and offline reuse", async t => {
  const { GET } = await import("../app/api/picture-sheet/route.ts");
  const dir = await mkdtemp(join(tmpdir(), "sheet-test-"));
  t.onTestFinished(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    return rm(dir, { recursive: true, force: true });
  });
  const file = "environment-sheets/1/1.webp";
  const key = createHash("sha256").update("original").digest("hex") + ".webp";
  const url = "https://example.org";
  const files = { [file]: key };
  const request = new Request(url + "/api/picture-sheet?file=" + file);
  assert.equal((await GET(new Request(url + "/?file=../a"))).status, 400);
  const good = async () => new Response("original");
  const bad = async () => new Response("incorrect");
  await assert.rejects(verify(url, files, bad));
  await verify(url, files, good);
  await assert.rejects(verify(url, files, good, {}));
  const drive = async target => {
    assert.equal(target, "https://drive.google.com/uc?export=download&id=test-id");
    return good();
  };
  const settings = await verify(url, files, drive, { [key]: "test-id" });
  vi.stubEnv("SHEET_CONFIG_PATH", join(dir, "settings.json"));
  vi.stubEnv("SHEET_CACHE_DIR", dir);
  await writeFile(process.env.SHEET_CONFIG_PATH, JSON.stringify(settings));
  vi.stubGlobal("fetch", bad);
  assert.equal((await GET(request)).status, 503);
  vi.stubGlobal("fetch", drive);
  assert.equal(await (await GET(request)).text(), "original");
  vi.stubGlobal("fetch", async () => { throw new Error("offline"); });
  assert.equal(await (await GET(request)).text(), "original");
  await writeFile(join(dir, key), "corrupt");
  assert.equal((await GET(request)).status, 503);
});
