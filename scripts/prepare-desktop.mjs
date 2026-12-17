import { access, cp, mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { shouldCopyPublicAsset } from "./public-asset-copy.mjs";
import { verifiedSheets } from "./r2-sheets.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const desktopOutputDirectory = path.join(
  projectRoot,
  process.env.LITTLEPAPER_DESKTOP_DIST_DIR || ".next-desktop"
);
const desktopDistPath = path.relative(projectRoot, desktopOutputDirectory);
const standaloneDirectory = path.join(desktopOutputDirectory, "standalone");
const serverPath = path.join(standaloneDirectory, "server.js");
const publicDirectory = path.join(projectRoot, "public");
const staticDirectory = path.join(desktopOutputDirectory, "static");
const iconSourcePath = path.join(publicDirectory, "bookshop-icon.svg");
const iconOutputPath = path.join(desktopOutputDirectory, "littlepaper.ico");
const iconSizes = [16, 32, 48, 64, 128, 256];

try {
  await access(serverPath);
  await access(staticDirectory);
} catch (cause) {
  throw new Error("Run `npm run build` successfully before preparing the desktop app.", { cause });
}

const cloud = await verifiedSheets();
const documents = JSON.parse(await readFile(path.join(projectRoot, "src/data/verified-documents.json"), "utf8"));
await writeFile(path.join(standaloneDirectory, "sheet-storage.json"), JSON.stringify(cloud));
await Promise.all([
  cp(publicDirectory, path.join(standaloneDirectory, "public"), {
    recursive: true,
    force: true,
    filter: assetPath => shouldCopyPublicAsset(publicDirectory, assetPath)
      && !cloud?.files[path.relative(publicDirectory, assetPath).split(path.sep).join("/")]
      && !documents.files[path.relative(publicDirectory, assetPath).split(path.sep).join("/")]
  }),
  mkdir(path.join(standaloneDirectory, desktopDistPath), { recursive: true })
]);
// Next can trace public assets into standalone before the filtered copy runs.
for (const file of [...Object.keys(cloud?.files ?? {}), ...Object.keys(documents.files)]) {
  const generated = path.join(standaloneDirectory, "public", file);
  if (!generated.startsWith(path.join(standaloneDirectory, "public") + path.sep)) throw new Error("Invalid asset path");
  await unlink(generated).catch(error => { if (error.code !== "ENOENT") throw error; });
}
await cp(staticDirectory, path.join(standaloneDirectory, desktopDistPath, "static"), { recursive: true, force: true });

const iconSvg = await readFile(iconSourcePath);
const iconPngs = await Promise.all(iconSizes.map(size =>
  sharp(iconSvg).resize(size, size).png().toBuffer()
));
const directorySize = 6 + iconSizes.length * 16;
const iconSize = directorySize + iconPngs.reduce((total, png) => total + png.length, 0);
const icon = Buffer.alloc(iconSize);
icon.writeUInt16LE(0, 0);
icon.writeUInt16LE(1, 2);
icon.writeUInt16LE(iconSizes.length, 4);

let imageOffset = directorySize;
iconPngs.forEach((png, index) => {
  const entryOffset = 6 + index * 16;
  const size = iconSizes[index];
  icon.writeUInt8(size === 256 ? 0 : size, entryOffset);
  icon.writeUInt8(size === 256 ? 0 : size, entryOffset + 1);
  icon.writeUInt16LE(1, entryOffset + 4);
  icon.writeUInt16LE(32, entryOffset + 6);
  icon.writeUInt32LE(png.length, entryOffset + 8);
  icon.writeUInt32LE(imageOffset, entryOffset + 12);
  png.copy(icon, imageOffset);
  imageOffset += png.length;
});

await writeFile(iconOutputPath, icon);
console.log("Prepared the standalone Next.js server, public assets, and LittlePaper Windows icon.");
