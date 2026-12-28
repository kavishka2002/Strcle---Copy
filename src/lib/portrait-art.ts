export const themes = [
  ["#e60088", "#ffe3f3", "#ffaf18", "custom-size-apple-pencil", "♥"],
  ["#2365c5", "#dcf5ff", "#74ddff", "kawaii-school-astronaut", "✦"],
  ["#00846f", "#d7fae8", "#a2ec67", "kawaii-school-dinosaur", "★"],
  ["#9550cb", "#f6eaff", "#f9a4d7", "unicorn-rainbow-mane", "✦"],
  ["#e26414", "#fff1ce", "#ffce60", "kawaii-school-fox", "✿"],
  ["#0677a7", "#dafaff", "#6ee7e2", "dolphin-study-buddy", "●"],
  ["#c24267", "#ffe8ed", "#ffbb96", "kawaii-school-bunny", "♥"],
  ["#6745b8", "#e6e6ff", "#b5baff", "kawaii-school-penguin", "★"],
  ["#bd6500", "#fff5cc", "#ffd448", "honey-bee", "✿"],
  ["#168456", "#e7fbd6", "#c7ef75", "panda-study-buddy", "✦"],
  ["#d23945", "#ffeae6", "#ffae83", "tiger-skateboard", "★"],
  ["#a1328b", "#fce6ff", "#e8acff", "kawaii-school-kitten", "♥"],
  ["#087f89", "#d6fcf2", "#95ebd7", "turtle-study-buddy", "●"],
  ["#3159b3", "#e2f0ff", "#fbd775", "bluebird-buddy", "✿"],
  ["#cf4d77", "#fff0f6", "#ffacc6", "fairy-star-wand", "✦"],
  ["#8d572c", "#fff0d9", "#ffcb80", "teddy-friend", "♥"],
  ["#ed567e", "#ffe1ef", "#ffe891", "bear-besties", "♥"],
  ["#167eac", "#e2f9ff", "#86dcff", "sailor-duck", "✦"],
  ["#583797", "#e7ddff", "#b7abff", "midnight-cat", "★"],
  ["#af671b", "#fff0bc", "#ffcc60", "lion", "✦"],
  ["#cb4285", "#ffdaee", "#ffc8f9", "fairy-crown-wings", "✿"],
  ["#188776", "#d2ffed", "#88f2dd", "parrot-rainbow", "✿"],
  ["#256ac1", "#d8edff", "#9be6ff", "winter-snowpal", "❄"],
  ["#8b52ad", "#f1e7ff", "#efbcff", "unicorn-kawaii", "★"],
  ["#bb5538", "#ffe8ca", "#ffc591", "storybook-bunny", "♥"],
  ["#288654", "#e2ffe0", "#bbe788", "garden-birds", "✿"],
  ["#2747a8", "#e3edff", "#a5c4ff", "turquoise-monster", "★"],
  ["#bd7423", "#fff5cd", "#ffe087", "chick-sunshine", "✦"]
] as const;

export const badgeTemplates = [
  { id: "classic", name: "Classic" },
  { id: "navy", name: "Navy" },
  { id: "mint", name: "Mint" },
  { id: "rose", name: "Rose" },
  { id: "gold", name: "Gold" },
  { id: "sinhala", name: "Sinhala emblem" }
] as const;

export type BadgeTemplate = typeof badgeTemplates[number]["id"];

export type LabelSettings = {
  plain: boolean; background: string; ink: string; font: string; size: number;
  sizes?: number[]; captionSize?: number; headingSize?: number; showCaptions?: boolean;
  bold: boolean; title: string; border: boolean;
  gradeOnTop: boolean; omitSubject?: boolean; color?: string;
  theme: number; grade: string; fullGradeRow?: boolean; labels: string[]; values: string[];
  photo?: HTMLCanvasElement; zoom: number; x: number; y: number; mirror: boolean;
  badgeTemplate?: BadgeTemplate; badgeArt?: HTMLImageElement; widthIn?: number; heightIn?: number;
};

const badgePalettes: Record<BadgeTemplate, { paper: string; accent: string; ink: string; photoFill: string; frame: string }> = {
  classic: { paper: "#ffffff", accent: "#111111", ink: "#111111", photoFill: "#f4f4f4", frame: "#111111" },
  navy: { paper: "#f4f8ff", accent: "#1d3c68", ink: "#183252", photoFill: "#dce8f7", frame: "#1d3c68" },
  mint: { paper: "#f1fbf5", accent: "#2c805d", ink: "#194c3c", photoFill: "#d8f0e3", frame: "#328261" },
  rose: { paper: "#fff5f7", accent: "#bd526d", ink: "#703145", photoFill: "#f8dce3", frame: "#bd526d" },
  gold: { paper: "#fffaf0", accent: "#b38736", ink: "#28374b", photoFill: "#eee6d2", frame: "#b38736" },
  sinhala: { paper: "#fff8df", accent: "#edbd28", ink: "#163f8b", photoFill: "#dbe6ff", frame: "#1d56b7" }
};

function paintBadgeLabel(canvas: HTMLCanvasElement, settings: LabelSettings, widthPx: number) {
  const template = settings.badgeTemplate ?? "classic";
  const palette = badgePalettes[template];
  const widthIn = settings.widthIn ?? 2.5;
  const heightIn = settings.heightIn ?? 1.5;
  const heightPx = Math.round(widthPx * heightIn / widthIn);
  canvas.width = widthPx;
  canvas.height = heightPx;
  const c = canvas.getContext("2d")!;
  c.scale(widthPx / 1000, heightPx / 600);
  c.fillStyle = palette.paper;
  c.fillRect(0, 0, 1000, 600);

  if (template === "sinhala") {
    if (settings.badgeArt) c.drawImage(settings.badgeArt, 0, 0, 1000, 600);
    const heading = settings.values[1]?.trim() || "සිංහල";
    const font = (size: number) => (settings.bold ? "700 " : "400 ") + size + 'px "' + settings.font + '", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = font(settings.headingSize ?? 65);
    c.lineWidth = 7;
    c.lineJoin = "round";
    c.strokeStyle = "#123b83";
    c.strokeText(heading, 515, 320, 660);
    c.fillStyle = "#ffce25";
    c.fillText(heading, 515, 320, 660);
    const rows: Array<[string, string, number]> = [
      [settings.labels[0] ?? "Name", settings.values[0] ?? "", settings.sizes?.[0] ?? settings.size],
      [settings.labels[3] ?? "Grade", settings.grade, settings.sizes?.[3] ?? settings.size],
      [settings.labels[2] ?? "School", settings.values[2] ?? "", settings.sizes?.[2] ?? settings.size]
    ];
    rows.forEach(([label, value, size], index) => {
      const y = 422 + index * 57;
      c.textAlign = "left";
      c.fillStyle = "#173d82";
      c.font = font(settings.captionSize ?? 35);
      c.fillText(label, 218, y, 150);
      c.fillText(":", 370, y);
      if (value.trim()) {
        c.font = font(size);
        c.fillText(value, 405, y, 390);
      } else {
        c.strokeStyle = "#173d82";
        c.lineWidth = 4;
        c.lineCap = "round";
        c.setLineDash([1, 11]);
        c.beginPath(); c.moveTo(405, y + 12); c.lineTo(805, y + 12); c.stroke();
        c.setLineDash([]);
      }
    });
    return;
  }

  if (template === "navy") {
    c.fillStyle = palette.accent;
    c.fillRect(0, 0, 1000, 34);
    c.fillRect(0, 566, 1000, 34);
    c.fillStyle = "#d7b96a";
    c.fillRect(0, 34, 1000, 8);
    c.fillRect(0, 558, 1000, 8);
  } else if (template === "mint") {
    c.fillStyle = "#d6eee0";
    c.fillRect(0, 0, 1000, 600);
  } else if (template === "rose") {
    c.fillStyle = "#f7dbe2";
    c.fillRect(0, 0, 1000, 600);
    c.fillStyle = palette.accent;
    c.fillRect(0, 0, 1000, 34);
  } else if (template === "gold") {
    c.fillStyle = "#fffdf8";
    c.fillRect(0, 0, 1000, 600);
    c.strokeStyle = "#273c58";
    c.lineWidth = 9;
    c.beginPath(); c.roundRect(18, 18, 964, 564, 18); c.stroke();
    c.strokeStyle = palette.accent;
    c.lineWidth = 3;
    c.beginPath(); c.roundRect(34, 34, 932, 532, 14); c.stroke();
  } else {
    c.strokeStyle = palette.frame;
    c.lineWidth = 16;
    c.strokeRect(22, 22, 956, 556);
  }

  const photoLeft = settings.mirror ? 615 : 42;
  const photoTop = 80;
  const photoWidth = 340;
  const photoHeight = 440;
  const radius = template === "classic" || template === "gold" ? 4 : 34;
  c.save();
  c.fillStyle = palette.photoFill;
  c.beginPath(); c.roundRect(photoLeft, photoTop, photoWidth, photoHeight, radius); c.fill();
  c.beginPath(); c.roundRect(photoLeft, photoTop, photoWidth, photoHeight, radius); c.clip();
  if (settings.photo) {
    const scaleX = widthPx / 1000;
    const scaleY = heightPx / 600;
    const scale = Math.min(photoWidth * scaleX / settings.photo.width, photoHeight * scaleY / settings.photo.height) * settings.zoom;
    const drawWidth = settings.photo.width * scale / scaleX;
    const drawHeight = settings.photo.height * scale / scaleY;
    c.drawImage(settings.photo, photoLeft + photoWidth / 2 - drawWidth / 2 + settings.x,
      photoTop + photoHeight / 2 - drawHeight / 2 + settings.y, drawWidth, drawHeight);
  }
  c.restore();
  c.strokeStyle = palette.frame;
  c.lineWidth = template === "classic" ? 7 : 9;
  c.beginPath(); c.roundRect(photoLeft, photoTop, photoWidth, photoHeight, radius); c.stroke();

  const detailsLeft = settings.mirror ? 55 : 405;
  const detailsWidth = 540;
  const centerX = detailsLeft + detailsWidth / 2;
  const heading = settings.title.trim() || settings.grade;
  const name = settings.values[0]?.trim() ?? "";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const font = (size: number) => (settings.bold ? "700 " : "400 ") + size + 'px "' + settings.font + '", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';

  if (template === "navy") {
    c.fillStyle = palette.accent;
    c.beginPath(); c.roundRect(detailsLeft + 22, 100, detailsWidth - 44, 145, 24); c.fill();
    c.fillStyle = "#ffffff";
    c.font = font(settings.headingSize ?? 65);
    c.fillText(heading, centerX, 172, detailsWidth - 84);
    c.fillStyle = palette.ink;
    c.font = font(settings.sizes?.[0] ?? settings.size);
    c.fillText(name, centerX, 390, detailsWidth - 42);
  } else if (template === "mint") {
    c.fillStyle = palette.accent;
    c.beginPath(); c.roundRect(detailsLeft + 24, 104, detailsWidth - 48, 132, 66); c.fill();
    c.fillStyle = "#ffffff";
    c.font = font(settings.headingSize ?? 65);
    c.fillText(heading, centerX, 170, detailsWidth - 84);
    c.fillStyle = palette.ink;
    c.font = font(settings.sizes?.[0] ?? settings.size);
    c.fillText(name, centerX, 382, detailsWidth - 42);
    c.fillStyle = palette.accent;
    c.fillRect(detailsLeft + 70, 464, detailsWidth - 140, 8);
  } else if (template === "rose") {
    c.fillStyle = "#ffffff";
    c.beginPath(); c.roundRect(detailsLeft + 22, 92, detailsWidth - 44, 420, 32); c.fill();
    c.fillStyle = palette.accent;
    c.font = font(settings.headingSize ?? 65);
    c.fillText(heading, centerX, 190, detailsWidth - 80);
    c.strokeStyle = "#e9b5c2";
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(detailsLeft + 68, 286); c.lineTo(detailsLeft + detailsWidth - 68, 286); c.stroke();
    c.fillStyle = palette.ink;
    c.font = font(settings.sizes?.[0] ?? settings.size);
    c.fillText(name, centerX, 390, detailsWidth - 78);
  } else if (template === "gold") {
    c.fillStyle = palette.ink;
    c.font = font(settings.headingSize ?? 65);
    c.fillText(heading, centerX, 190, detailsWidth - 68);
    c.fillStyle = palette.accent;
    c.fillRect(detailsLeft + 88, 273, detailsWidth - 176, 7);
    c.fillStyle = palette.ink;
    c.font = font(settings.sizes?.[0] ?? settings.size);
    c.fillText(name, centerX, 390, detailsWidth - 42);
  } else {
    c.fillStyle = palette.ink;
    c.font = font(settings.headingSize ?? 65);
    c.fillText(heading, centerX, 184, detailsWidth - 48);
    c.font = font(settings.sizes?.[0] ?? settings.size);
    c.fillText(name, centerX, 384, detailsWidth - 48);
  }
}

export function paintLabel(canvas: HTMLCanvasElement, settings: LabelSettings, art?: HTMLImageElement, widthPx = 1500) {
  if (settings.badgeTemplate) {
    paintBadgeLabel(canvas, settings, widthPx);
    return;
  }
  const { theme, grade, labels, values, photo, zoom, x, y, mirror } = settings;
  const [base, pastel, ribbon, , symbol] = themes[theme];
  const { plain, ink } = settings;
  const accent = settings.color || (plain ? "#111111" : base);
  const c = canvas.getContext("2d")!;
  canvas.width = widthPx;
  canvas.height = widthPx * 0.54;
  c.scale(widthPx / 1000, widthPx / 1000);
  c.save();
  c.beginPath(); c.roundRect(5, 5, 990, 530, 48); c.clip();
  c.fillStyle = plain ? settings.background : "#fff"; c.fillRect(0, 0, 1000, 540);
  if (mirror) { c.translate(1000, 0); c.scale(-1, 1); }
  if (!plain && theme >= 16) {
    c.fillStyle = pastel;
    c.fillRect(0, 0, 1000, 540);
    c.fillStyle = "#fff";
    c.beginPath(); c.roundRect(376, 158, 470, 353, 34); c.fill();
    c.strokeStyle = accent + "55"; c.lineWidth = 3;
    c.setLineDash([6, 9]); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? "#ffffff" : accent + "28";
      c.beginPath(); c.arc(862 + i * 21, 285 - (i % 3) * 19, 9 + i, 0, 2 * Math.PI); c.fill();
    }
  }
  if (!plain) {
    const fill = c.createLinearGradient(0, 0, 350, 540);
    fill.addColorStop(0, "#fff"); fill.addColorStop(0.55, pastel); fill.addColorStop(1, accent + "66");
    c.fillStyle = fill;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(300, 0);
    c.bezierCurveTo(470, 145, 320, 345, 413, 540); c.lineTo(0, 540); c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 6;
    c.beginPath(); c.ellipse(193, 260, 175, 216, 0, 0, Math.PI * 2); c.stroke();
    if (theme >= 16) {
      c.save();
      if (theme % 3 === 0) {
        c.fillStyle = "#23204d"; c.beginPath(); c.roundRect(14, 14, 364, 510, 170); c.fill();
        c.fillStyle = "#fff";
        for (let i = 1; i < 60; i++) {
          c.beginPath(); c.arc(36 + (i * 113) % 319, 50 + (i * 67) % 422, 1 + i % 4, 0, 2 * Math.PI); c.fill();
        }
      } else if (theme % 3 === 1) {
        ["#ff8b9f", "#ffd581", "#89d8bb", "#90c8ff", "#c9adff"].forEach((color, i) => {
          c.lineWidth = 18; c.strokeStyle = color;
          c.beginPath(); c.arc(188, 242, 219 - i * 18, Math.PI, 2 * Math.PI); c.stroke();
        });
      } else {
        c.fillStyle = "#ffffffbf";
        for (let i = 0; i < 9; i++) {
          c.beginPath(); c.arc(44 * i, 36 + (i % 3) * 27, 52, 0, 2 * Math.PI); c.fill();
        }
      }
      c.restore();
    }
  }
  c.save();
  c.beginPath(); c.roundRect(8, 9, 389, 527, 37); c.clip();
  if (photo) {
    const scale = Math.min(405 / photo.width, 512 / photo.height) * zoom;
    const w = photo.width * scale, h = photo.height * scale;
    // Keep the portrait facing its original direction on right-hand layouts.
    if (mirror) { c.translate(400, 0); c.scale(-1, 1); }
    c.drawImage(photo, 200 - w / 2 + x, Math.max(20, 538 - h) + y, w, h);
  } else if (!plain) {
    c.fillStyle = accent + "32";
    c.beginPath(); c.arc(195, 201, 79, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(195, 460, 153, 157, 0, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.textAlign = "center"; c.textBaseline = "middle";
  if (!plain) {
    for (const [px, py, size] of [[54, 65, 54], [92, 103, 30], [45, 449, 62], [92, 493, 49], [938, 194, 39], [971, 249, 22]]) {
      c.font = "bold " + size + "px Arial"; c.fillStyle = accent; c.fillText(symbol, px, py);
    }
    if (settings.title) {
      const banner = c.createLinearGradient(0, 26, 0, 145);
      banner.addColorStop(0, ribbon); banner.addColorStop(0.48, "#fff7d2"); banner.addColorStop(1, ribbon);
      c.fillStyle = banner; c.strokeStyle = accent; c.lineWidth = 5;
      c.beginPath(); c.roundRect(401, 28, 442, 116, theme % 2 ? 56 : 23); c.fill(); c.stroke();
      c.lineWidth = 2; c.setLineDash([7, 6]); c.strokeStyle = "#fff";
      c.beginPath(); c.roundRect(411, 38, 422, 96, theme % 2 ? 48 : 16); c.stroke(); c.setLineDash([]);
    }
    if (art) {
      const k = Math.min(177 / art.naturalWidth, 195 / art.naturalHeight);
      const aw = art.naturalWidth * k, ah = art.naturalHeight * k;
      c.drawImage(art, 907 - aw / 2, 531 - ah, aw, ah);
    }
    c.save(); c.translate(910, 91); c.rotate(0.31);
    c.fillStyle = "#ffcc36"; c.strokeStyle = "#583624"; c.lineWidth = 3;
    c.beginPath(); c.roundRect(-22, -66, 44, 108, 7); c.fill(); c.stroke();
    c.fillStyle = "#fa7299"; c.fillRect(-20, -64, 40, 20);
    c.fillStyle = "#ffdfab"; c.beginPath(); c.moveTo(-22, 42); c.lineTo(0, 81); c.lineTo(22, 42); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#20213c"; c.beginPath(); c.moveTo(-7, 69); c.lineTo(0, 81); c.lineTo(7, 69); c.fill();
    for (const eye of [-9, 9]) { c.beginPath(); c.arc(eye, -14, 5, 0, Math.PI * 2); c.fill(); }
    c.beginPath(); c.arc(0, 1, 12, 0, Math.PI); c.stroke(); c.restore();
  }
  if (mirror) { c.translate(1000, 0); c.scale(-1, 1); }
  const start = plain ? (photo && !mirror ? 426 : 52) : mirror ? (art ? 176 : 56) : 411;
  const span = plain ? (photo ? 524 : 896) : art ? 412 : 532;
  const font = (size: number) => (settings.bold ? "700 " : "400 ") + size + 'px "' + settings.font + '", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';
  const title = settings.title.trim();
  const center = plain ? start + span / 2 : mirror ? 378 : 622;
  const maxWidth = plain ? span : 386;
  const headingSize = settings.headingSize ?? 65;
  c.font = font(headingSize);
  const words = title.split(/\s+/);
  let lines = title ? [title] : [];
  if (words.length > 1 && c.measureText(title).width > maxWidth * 1.75) {
    let best = Infinity;
    for (let split = 1; split < words.length; split++) {
      const pair = [words.slice(0, split).join(" "), words.slice(split).join(" ")];
      const width = Math.max(...pair.map(line => c.measureText(line).width));
      if (width < best) { best = width; lines = pair; }
    }
  }
  c.font = font(lines.length === 2 ? Math.min(34, headingSize) : headingSize);
  c.lineWidth = lines.length === 2 ? 5 : 9; c.strokeStyle = "white"; c.lineJoin = "round";
  c.fillStyle = ink;
  lines.forEach((line, i) => {
    const y = lines.length === 2 ? 66 + i * 43 : 89;
    if (!plain) c.strokeText(line, center, y, maxWidth);
    c.fillText(line, center, y, maxWidth);
  });
  c.font = font(settings.captionSize ?? 35); c.textAlign = "left";
  const labelWidth = Math.min(153, Math.max(...labels.map(label => c.measureText(label).width)) + 6);
  const gradeIsHeading = settings.gradeOnTop && title === grade.trim();
  const rows = gradeIsHeading ? (settings.omitSubject ? [0, 2] : [0, 2, 1])
    : settings.omitSubject ? [0, 2, 3] : [0, 1, 2, 3];
  rows.forEach((i, index) => {
    const label = i === 3 && settings.fullGradeRow ? "" : labels[i];
    const valueX = settings.showCaptions === false || !label.trim() ? start : start + labelWidth + 23;
    const width = start + span - valueX;
    const top = title ? (rows.length === 2 ? 264 : rows.length === 3 ? 227 : 211) : 102;
    const row = top + index * ((rows.length === 2 ? 392 : 454) - top) / (rows.length - 1);
    const badge = i === 3 || (i === 1 && settings.gradeOnTop && values[1].trim());
    const value = i === 3 ? grade : values[i];
    c.fillStyle = ink; c.font = font(settings.captionSize ?? 35); c.textAlign = "left";
    if (settings.showCaptions !== false && label.trim()) {
      c.fillText(label, start, row, labelWidth); c.fillText(":", start + labelWidth, row);
    }
    const available = badge && !plain ? width - 26 : width;
    const size = settings.sizes?.[i] ?? settings.size;
    c.font = font(size);
    const measured = c.measureText(value).width;
    if (measured > available) c.font = font(Math.max(Math.min(14, size), size * available / measured));
    if (badge && !plain) {
      c.fillStyle = accent; c.beginPath(); c.roundRect(valueX, row - 32, width, 67, 32); c.fill();
      c.fillStyle = "white"; c.textAlign = "center"; c.fillText(value, valueX + width / 2, row, width - 26);
    } else if (value.trim()) {
      c.fillText(value, valueX, row, width);
    } else {
      c.strokeStyle = ink; c.lineWidth = 4; c.lineCap = "round"; c.setLineDash([1, 10]);
      c.beginPath(); c.moveTo(valueX, row + 14); c.lineTo(valueX + width, row + 14); c.stroke(); c.setLineDash([]);
    }
  });
  c.restore();
  if (!settings.border) return;
  c.strokeStyle = accent; c.lineWidth = plain ? 4 : 8; c.beginPath(); c.roundRect(5, 5, 990, 530, 48); c.stroke();
}

export const labelsPerPage = 10;

export function labelsPerPageFor(widthIn: number, heightIn: number) {
  const widthPx = Math.max(1, widthIn) * 25.4 * 12;
  const heightPx = Math.max(1, heightIn) * 25.4 * 12;
  const columns = Math.max(1, Math.floor((2280 + 24) / (widthPx + 24)));
  const rows = Math.max(1, Math.floor((3324 + 51) / (heightPx + 51)));
  return columns * rows;
}

export function portraitPage<T extends { copies: number }>(groups: readonly T[], page: number, pageSize = labelsPerPage) {
  let skip = page * pageSize;
  let remaining = pageSize;
  const result: T[] = [];
  for (const group of groups) {
    if (skip >= group.copies) { skip -= group.copies; continue; }
    const copies = Math.min(remaining, group.copies - skip);
    result.push({ ...group, copies });
    skip = 0;
    remaining -= copies;
    if (!remaining) break;
  }
  return result;
}

export function paintSheet(paper: HTMLCanvasElement, groups: { label: HTMLCanvasElement; copies: number }[], widthIn = 3.7, heightIn = 2) {
  // The printable area is 190 × 277 mm at 12 pixels per millimetre.
  paper.width = 2280; paper.height = 3324;
  const ctx = paper.getContext("2d")!;
  ctx.fillStyle = "white"; ctx.fillRect(0, 0, paper.width, paper.height);
  const width = widthIn * 25.4 * 12;
  const height = heightIn * 25.4 * 12;
  const columns = Math.max(1, Math.floor((paper.width + 24) / (width + 24)));
  const rows = Math.max(1, Math.floor((paper.height + 51) / (height + 51)));
  const perPage = columns * rows;
  const left = (paper.width - columns * width - (columns - 1) * 24) / 2;
  const top = (paper.height - rows * height - (rows - 1) * 51) / 2;
  let i = 0;
  for (const { label, copies } of groups) {
    for (let copy = 0; copy < copies && i < perPage; copy++, i++) {
      ctx.drawImage(label, left + (i % columns) * (width + 24), top + Math.floor(i / columns) * (height + 51), width, height);
    }
  }
}
