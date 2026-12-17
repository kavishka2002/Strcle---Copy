import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import documents from "../../../src/data/verified-documents.json";
import pictures from "../../../src/data/verified-picture-sheets.json";

type StorageConfig = { origin: string; files: Record<string, string>; driveIds?: Record<string, string> };
let config: StorageConfig | null | undefined;

export async function GET(request: Request) {
  const file = new URL(request.url).searchParams.get("file") ?? "";
  const documentId = /^[a-f0-9]{64}\.(pdf|png|docx)$/.test(file) && (documents.driveIds as Record<string, string>)[file];
  if (!documentId && !/^(environment-sheets\/\d+\/\d+|additional-picture-sheets\/[\w-]+)\.webp$/.test(file)) {
    return new Response(null, { status: 400 });
  }
  const dir = process.env.SHEET_CACHE_DIR || join(/* turbopackIgnore: true */ process.cwd(), ".next", "picture-cache");
  const settings = process.env.SHEET_CONFIG_PATH;
  if (settings && config === undefined) config = JSON.parse(await readFile(settings, "utf8"));
  if (!settings) config = pictures;
  if (!config && !documentId) return new Response(null, { status: 307, headers: { Location: "/" + file } });
  const key = documentId ? file : config?.files[file];
  if (!key || !/^[a-f0-9]{64}\.(webp|pdf|png|docx)$/.test(key)) return new Response(null, { status: 404 });
  const destination = join(/* turbopackIgnore: true */ dir, key);
  const valid = (data: Uint8Array) => createHash("sha256").update(data).digest("hex") === key.split(".")[0];
  let bytes = await readFile(/* turbopackIgnore: true */ destination).catch(() => null);
  if (!bytes || !valid(bytes)) {
    try {
      const id = documentId || config?.driveIds?.[key];
      const target = id ? "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(id) : config?.origin + "/" + key;
      const response = await fetch(target, {
        cache: "no-store", redirect: id ? "follow" : "error", signal: AbortSignal.timeout(30000)
      });
      if (!response.ok) throw new Error("Sheet unavailable");
      bytes = Buffer.from(await response.arrayBuffer());
      if (!valid(bytes)) throw new Error("Invalid sheet");
    } catch {
      return new Response(null, { status: 503 });
    }
    try {
      await mkdir(/* turbopackIgnore: true */ dir, { recursive: true });
      await writeFile(/* turbopackIgnore: true */ destination, bytes);
    } catch (error) { console.warn("Could not cache picture sheet", error); }
  }
  const type = key.endsWith(".pdf") ? "application/pdf" : key.endsWith(".png") ? "image/png" :
    key.endsWith(".docx") ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "image/webp";
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
}
