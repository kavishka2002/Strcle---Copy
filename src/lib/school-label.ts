export const decorations = ["circle", "square", "diamond", "star", "stripe", "dots", "triangle"] as const;
export type Ornament = {
  kind: typeof decorations[number]; x: number; y: number; width: number; height: number;
  angle: number; color: string;
};
export const styles = [
  { frame: "classic", primary: "#075764", accent: "#751d43", gold: "#c7a365", paper: "#ffffff" },
  { frame: "stripes", primary: "#182e58", accent: "#d89835", gold: "#d89835", paper: "#fffcf5" },
  { frame: "dots", primary: "#6b3987", accent: "#bd4676", gold: "#b187ba", paper: "#fffaff" },
  { frame: "rounded", primary: "#096454", accent: "#21798f", gold: "#65aba0", paper: "#f7fffc" },
  { frame: "minimal", primary: "#171717", accent: "#171717", gold: "#555555", paper: "#ffffff" },
  { frame: "none", primary: "#213b65", accent: "#843948", gold: "#b69b65", paper: "#ffffff" }
];
export type SchoolLabel = typeof styles[number] & {
  medium?: "si" | "en" | "ta"; typing?: "direct" | "sinhala" | "english";
  borderWidth?: number; radius?: number; borderStyle?: "solid" | "dash" | "dots"; borderColor?: string;
  subjectRow?: number; batch?: { id: string; copies: number; custom?: string }[];
  subjectColors?: boolean;
  school: string; subtitle: string; logo: string; showLogo: boolean; logoX: number; logoY: number;
  logoWidth: number; logoRight: boolean; ink: string; captions: string[]; values: string[];
  titleSize: number; fontSize: number; ruling: string; shapes: Ornament[];
};
export type SchoolTemplate = { id: string; name: string; updated: number; design: SchoolLabel; thumbnail?: string; copies?: number };

export function schoolLabel(language: "en" | "si" | "ta"): SchoolLabel {
  const [school, subtitle, ...captions] = {
    en: ["SCHOOL NAME", "TOWN", "Name", "Grade / Class", "Subject"],
    si: ["පාසලේ නම", "නගරය", "නම", "ශ්‍රේණිය / පන්තිය", "විෂය"],
    ta: ["பாடசாலையின் பெயர்", "ஊர்", "பெயர்", "தரம் / வகுப்பு", "பாடம்"]
  }[language];
  return { ...styles[0], medium:language, subjectRow:2, school, subtitle, captions, values: ["", "", ""], logo: "", showLogo: true,
    logoX: 231, logoY: 292, logoWidth: 320, logoRight: false, ink: "#17212a",
    titleSize: 39, fontSize: 29, ruling: "solid", shapes: [] };
}

function ornament(c: CanvasRenderingContext2D, shape: Ornament) {
  c.save();
  c.translate(shape.x, shape.y); c.rotate(shape.angle * Math.PI / 180);
  c.fillStyle = shape.color;
  const w = shape.width / 2, h = shape.height / 2;
  c.beginPath();
  if (shape.kind === "dots") {
    const r = Math.min(h, w / 3);
    for (let x = -w + r; x <= w - r; x += r * 3) { c.moveTo(x + r, 0); c.arc(x, 0, r, 0, 2 * Math.PI); }
  } else if (shape.kind === "circle") c.ellipse(0, 0, w, h, 0, 0, 2 * Math.PI);
  else if (shape.kind === "stripe" || shape.kind === "square") c.rect(-w, -h, 2 * w, 2 * h);
  else {
    const n = shape.kind === "diamond" ? 4 : shape.kind === "triangle" ? 3 : 10;
    for (let i = 0; i < n; i++) {
      const angle = Math.PI * 2 * i / n;
      const r = n === 10 && i % 2 ? 0.46 : 1;
      c.lineTo(Math.sin(angle) * w * r, -Math.cos(angle) * h * r);
    }
  }
  c.fill(); c.restore();
}

function crest(c: CanvasRenderingContext2D, d: SchoolLabel) {
  c.save(); c.translate(d.logoX, d.logoY); c.scale(d.logoWidth / 320, d.logoWidth / 320);
  c.fillStyle = d.primary;
  c.fill(new Path2D("M-125 -131 Q0 -108 125 -131 L125 30 Q123 105 0 153 Q-123 105 -125 30Z"));
  c.fillStyle = d.paper;
  c.fill(new Path2D("M-112 -116 Q0 -95 112 -116 L112 27 Q110 93 0 138 Q-110 93 -112 27Z"));
  c.fillStyle = d.gold;
  c.fill(new Path2D("M-120 -149 L-132 -192 L-76 -164 L-48 -205 L0 -169 L48 -205 L76 -164 L132 -192 L120 -149Z"));
  c.fillStyle = d.accent;
  c.fill(new Path2D("M0 -92 C35 -61 28 -37 0 -20 C-28 -37 -30 -59 0 -92Z"));
  c.fillStyle = d.primary;
  c.fill(new Path2D("M-91 -25 Q-40 -29 -6 -4 L-6 68 Q-40 45 -91 48Z M91 -25 Q40 -29 6 -4 L6 68 Q40 45 91 48Z"));
  c.strokeStyle = d.gold; c.lineWidth = 6;
  c.stroke(new Path2D("M-98 64 Q-50 56 0 85 Q50 56 98 64"));
  c.strokeStyle = d.accent; c.lineWidth = 28;
  c.stroke(new Path2D("M-145 127 Q0 229 145 127"));
  c.restore();
}

export function drawSchoolLabel(canvas: HTMLCanvasElement, d: SchoolLabel, logo?: HTMLImageElement, width = 1500) {
  canvas.width = width; canvas.height = Math.round(width * 0.58);
  const c = canvas.getContext("2d")!;
  c.scale(width / 1000, width / 1000);
  c.fillStyle = d.paper; c.fillRect(0, 0, 1000, 580);
  const line = (x: number, y: number, end: number, color: string, thickness = 2) => {
    c.strokeStyle = color; c.lineWidth = thickness; c.beginPath(); c.moveTo(x, y); c.lineTo(end, y); c.stroke();
  };
  const frame = (inset: number, radius: number, color: string, weight: number) => {
    c.strokeStyle = color; c.lineWidth = weight;
    c.beginPath(); c.roundRect(inset, inset, 1000 - inset * 2, 580 - inset * 2, radius); c.stroke();
  };
  if (d.frame !== "none") {
    c.save();
    const weight = d.borderWidth ?? (d.frame === "rounded" ? 8 : 3);
    if (d.borderStyle === "dots") { c.lineCap = "round"; c.setLineDash([1, weight + 10]); }
    if (d.borderStyle === "dash") c.setLineDash([24, 12]);
    frame(9, d.radius ?? (d.frame === "rounded" ? 54 : 0), d.borderColor || d.primary, weight);
    c.restore();
  }
  if (d.frame === "classic") {
    frame(23, d.radius ?? 0, d.accent, 2);
    for (const x of [0, 1000]) for (const y of [0, 580]) {
      c.save(); c.translate(x, y); c.scale(x ? -1 : 1, y ? -1 : 1);
      c.fillStyle = d.primary; c.fillRect(4, 4, 26, 26);
      c.fillStyle = d.gold; c.fillRect(26, 26, 12, 12);
      c.strokeStyle = d.accent; c.lineWidth = 5; c.stroke(new Path2D("M45 16 H162 M16 45 V126"));
      c.strokeStyle = d.gold; c.lineWidth = 2; c.stroke(new Path2D("M23 89 L89 23 H175 M38 89 L89 38"));
      c.restore();
    }
  } else if (d.frame === "stripes") {
    for (const y of [24, 556]) { line(10, y, 990, d.primary, 20); line(10, y < 50 ? 41 : 539, 990, d.accent, 6); }
  } else if (d.frame === "dots" || d.frame === "rounded") {
    c.setLineDash(d.frame === "dots" ? [1, 18] : [12, 9]); c.lineCap = "round";
    frame(26, d.radius ?? 36, d.accent, d.frame === "dots" ? 6 : 3); c.setLineDash([]); c.lineCap = "butt";
  }
  if (d.showLogo) {
    if (logo) {
      const scale = Math.min(d.logoWidth / logo.naturalWidth, 482 / logo.naturalHeight);
      const w = logo.naturalWidth * scale, h = logo.naturalHeight * scale;
      c.drawImage(logo, d.logoX - w / 2, d.logoY - h / 2, w, h);
    } else if (!d.logo) crest(c, d);
  }
  const left = d.showLogo && !d.logoRight ? 444 : 68;
  const span = d.showLogo ? 488 : 864;
  const mid = left + span / 2;
  c.textBaseline = "middle"; c.textAlign = "center";
  c.font = 'bold ' + d.titleSize + 'px Georgia, "Noto Sans Sinhala", "Noto Sans Tamil", serif';
  c.fillStyle = d.primary; c.fillText(d.school, mid, d.subtitle ? 112 : 139, span);
  c.fillStyle = d.accent; c.fillText(d.subtitle, mid, 163, span);
  if (d.frame !== "minimal" && d.frame !== "none") {
    line(mid - 175, 213, mid - 32, d.gold); line(mid + 32, 213, mid + 175, d.gold);
    for (const offset of [-18, 0, 18]) ornament(c, {kind:"diamond", x:mid+offset, y:213, width:14, height:offset ? 11 : 22, angle:0, color:d.gold});
  }
  c.textAlign = "left"; c.fillStyle = d.ink;
  c.font = '500 ' + d.fontSize + 'px "Nunito", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';
  const rows = d.captions.map((caption, i) => ({caption, value:d.values[i]})).filter(row => row.caption.trim() || row.value.trim());
  rows.forEach(({caption, value}, i) => {
    const y = 390 + (i - (rows.length - 1) / 2) * (rows.length === 4 ? 65 : 86);
    const text = caption ? caption + ":" : "";
    const offset = text ? Math.min(span * .48, c.measureText(text).width) + 14 : 0;
    c.fillText(text, left, y, span * .48);
    if (value) c.fillText(value, left + offset, y, span - offset);
    else if (d.ruling !== "none") {
      c.setLineDash(d.ruling === "dots" ? [3, 6] : d.ruling === "dash" ? [13, 7] : []);
      line(left + offset, y + 13, left + span, d.ink, 1.8); c.setLineDash([]);
    }
  });
  for (const shape of d.shapes) ornament(c, shape);
}

export function schoolSheet(labels: SchoolLabel[], logo?: HTMLImageElement) {
  const sheet = document.createElement("canvas");
  sheet.width = 2280; sheet.height = 3324;
  const ctx = sheet.getContext("2d")!;
  ctx.fillStyle = "white"; ctx.fillRect(0, 0, sheet.width, sheet.height);
  const card = document.createElement("canvas");
  labels.slice(0, 10).forEach((label,i) => {
    if (labels[i-1] !== label) drawSchoolLabel(card, label, logo, 1128);
    ctx.drawImage(card, (i % 2) * 1152, Math.floor(i / 2) * 667, 1128, 654);
  });
  return sheet;
}
