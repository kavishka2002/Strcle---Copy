import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const json = async file => JSON.parse(await readFile(file, "utf8"));
const receipt = "src/data/verified-picture-sheets.json";

async function catalogue(stage = false) {
  const previous = await json(receipt).catch(error => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  const files = {};
  const paths = [
    ...(await json("src/data/environment-sheets.json")).flatMap(group =>
      group.sheets.map(sheet => "environment-sheets/" + group.grade + "/" + sheet.page)),
    ...(await json("src/data/additional-picture-sheets.json")).flatMap(group =>
      group.pages.map(page => "additional-picture-sheets/" + page.key))
  ];
  let total = 0;
  if (stage) await mkdir("r2-upload", { recursive: true });
  for (const name of paths) {
    await access("public/" + name + "-preview.webp");
    const bytes = await readFile("public/" + name + ".webp").catch(error => {
      const key = previous?.files[name + ".webp"];
      if (error.code !== "ENOENT" || !key || !previous.driveIds?.[key]) throw error;
      files[name + ".webp"] = key;
      return null;
    });
    if (!bytes) continue;
    const key = hash(bytes) + ".webp";
    files[name + ".webp"] = key;
    if (stage) await writeFile("r2-upload/" + key, bytes);
    total += bytes.length;
  }
  console.log(paths.length, "sheets,", new Set(Object.values(files)).size, "objects,", (total/1e6).toFixed(1), "MB of originals");
  return files;
}

export async function verifiedSheets() {
  let manifest;
  try { manifest = await json(receipt); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
  if (JSON.stringify(manifest.files) !== JSON.stringify(await catalogue())) {
    throw new Error("Sheets changed. Stage, upload and verify again before packaging.");
  }
  return manifest;
}

export async function verify(origin, files, request = fetch, driveIds) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.href !== url.origin + "/") throw new Error("Use the HTTPS public bucket origin only.");
  const queue = [...new Set(Object.values(files))];
  let completed = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const key = queue.pop();
      const id = driveIds?.[key];
      if (driveIds && (typeof id !== "string" || !/^[\w-]+$/.test(id))) throw new Error("Missing Drive ID for " + key);
      const target = driveIds ? "https://drive.google.com/uc?export=download&id=" + id : url.origin + "/" + key;
      for (let attempt = 0; ; attempt++) {
        try {
          const response = await request(target, { redirect: driveIds ? "follow" : "error", signal: AbortSignal.timeout(30000) });
          if (!response.ok || hash(Buffer.from(await response.arrayBuffer())) !== key.split(".")[0]) {
            throw new Error("Missing or incorrect object: " + key + " (HTTP " + response.status + ")");
          }
          break;
        } catch (error) {
          if (request !== fetch || attempt >= 3) throw error;
          await new Promise(resolve => setTimeout(resolve, 1500 * 2 ** attempt));
        }
      }
      if (++completed % 100 === 0) console.log("Verified", completed);
    }
  }));
  return { origin: url.origin, files, driveIds };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === "stage") await catalogue(true);
  else if (["verify", "drive"].includes(process.argv[2])) {
    const drive = process.argv[2] === "drive";
    const manifest = await verify(drive ? "https://drive.google.com" : process.argv[3], await catalogue(), fetch,
      drive ? await json("sheet-drive.json") : undefined);
    await writeFile(receipt, JSON.stringify(manifest));
    console.log("Verified. Cloud mode enabled for the next desktop build.");
  }
}
