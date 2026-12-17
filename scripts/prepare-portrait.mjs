import { cp, mkdir, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const source = dirname(createRequire(import.meta.url).resolve("@mediapipe/selfie_segmentation"));
const target = "public/portrait-model";
await mkdir(target, { recursive: true });
for (const file of await readdir(source)) {
  if (file.startsWith("selfie_segmentation")) await cp(join(source, file), join(target, file));
}
