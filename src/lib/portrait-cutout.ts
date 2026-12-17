import type { SelfieSegmentation } from "@mediapipe/selfie_segmentation";

const base = "/portrait-model/";
let loading: Promise<typeof SelfieSegmentation> | undefined;
function loadModel() {
  return loading ??= new Promise<typeof SelfieSegmentation>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = base + "selfie_segmentation.js";
    script.onload = () => {
      const model = (window as Window & { SelfieSegmentation?: typeof SelfieSegmentation }).SelfieSegmentation;
      if (model) resolve(model);
      else { loading = undefined; reject(new Error("Model unavailable")); }
    };
    script.onerror = () => { loading = undefined; reject(new Error("Model unavailable")); };
    document.head.append(script);
  });
}

export async function readPortrait(file: File) {
  const bitmap = await createImageBitmap(file);
  const photo = document.createElement("canvas");
  const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
  photo.width = Math.max(1, Math.round(bitmap.width * scale));
  photo.height = Math.max(1, Math.round(bitmap.height * scale));
  photo.getContext("2d")!.drawImage(bitmap, 0, 0, photo.width, photo.height);
  bitmap.close();
  return photo;
}

export async function cutout(photo: HTMLCanvasElement) {
  const Model = await loadModel();
  const model = new Model({ locateFile: file => base + file });
  const result = document.createElement("canvas");
  const w = result.width = photo.width;
  const h = result.height = photo.height;
  const ctx = result.getContext("2d")!;
  try {
    model.setOptions({ modelSelection: 0, selfieMode: false });
    model.onResults(({ segmentationMask }) => {
      ctx.drawImage(segmentationMask, 0, 0, w, h);
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(photo, 0, 0);
    });
    await model.send({ image: photo });
    const pixels = ctx.getImageData(0, 0, w, h).data;
    let left = w, right = 0, top = h, bottom = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      if (pixels[(y * w + x) * 4 + 3] < 100) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    if (right <= left || bottom <= top) throw new Error("No portrait");
    const cropped = document.createElement("canvas");
    cropped.width = right - left + 12;
    cropped.height = bottom - top + 12;
    cropped.getContext("2d")!.drawImage(result, 5 - left, 5 - top);
    return cropped;
  } finally {
    await model.close();
  }
}
