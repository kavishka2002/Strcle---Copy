import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { relative, sep } from "node:path";
import { verify } from "./r2-sheets.mjs";

const output = "Google-Drive-Documents";
const stage = process.argv[2] === "stage";
if (stage) await mkdir(output, { recursive: true });
const previous = JSON.parse(await readFile("src/data/verified-documents.json", "utf8"));
const files = { ...previous.files }, sizes = { ...previous.sizes };
for (const folder of ["පින්තුර", "Grade 1", "grade 2", "grade 3", "grade 4"]) {
  const entries = await readdir("public/" + folder, { recursive: true, withFileTypes: true }).catch(error => {
    if (error.code === "ENOENT" && Object.keys(files).some(name => name.startsWith(folder + "/"))) return [];
    throw error;
  });
  for (const entry of entries) {
    if (!entry.isFile() || !/\.(pdf|png|docx)$/i.test(entry.name)) continue;
    const file = relative("public", entry.parentPath + "/" + entry.name).split(sep).join("/");
    const data = await readFile("public/" + file);
    const key = createHash("sha256").update(data).digest("hex") + "." + file.split(".").pop().toLowerCase();
    files[file] = key;
    sizes[file] = data.length;
    if (stage) await writeFile(output + "/" + key, data);
  }
}
console.log(Object.keys(files).length, "documents,", new Set(Object.values(files)).size, "unique files,", Object.values(sizes).reduce((a,b)=>a+b,0), "bytes");
if (!stage) {
  const folder = process.argv[2]?.match(/\/folders\/([\w-]+)/)?.[1];
  if (!folder) throw new Error("Provide the shared Drive folder URL.");
  const response = await fetch("https://drive.google.com/embeddedfolderview?id=" + folder);
  if (!response.ok) throw new Error("Cannot read shared folder");
  const ids = { ...previous.driveIds };
  for (const item of (await response.text()).split(/https:\/\/(?:drive\.google\.com\/file|docs\.google\.com\/document)\/d\//).slice(1)) {
    const key = item.match(/[a-f0-9]{64}\.(pdf|png|docx)/)?.[0];
    if (key) ids[key] = item.split("/")[0];
  }
  const manifest = await verify("https://drive.google.com", files, fetch, ids);
  await writeFile("src/data/verified-documents.json", JSON.stringify({ ...manifest, sizes }));
}
