import {
  COVER_THEMES,
  type CoverTheme,
  type LetterContext,
  type TemplateSpec,
  buildManuscriptId,
  buildSimulatedDoi,
  deriveJournalSlug,
  pickCoverTheme,
} from "./templates";
import { findJournalByName, type JournalEntry } from "./journals";

export interface RenderRecord {
  title: string;
  abstract: string;
  author: string;
  affiliation: string;
  field: string;
  venue: string;
  date: string;
  manuscriptId?: string;
  editor?: string;
  articleType?: string;
  coverSeed?: number;
  seed: number;
  id: string;
  edition: number;
  templateId?: string;
  stats: string;
  created: string;
  tags: string;
}

const CN = '"Noto Sans SC Variable",sans-serif';
const MONO = `"IBM Plex Mono",${CN}`;
const SANS = `"IBM Plex Sans",${CN}`;
const SERIF = `"Source Serif 4",Georgia,"Times New Roman","Songti SC","SimSun",${CN}`;
const BOLD = `"Archivo Black",Arial,${CN}`;

export const FONT_STACKS = { CN, MONO, SANS, SERIF, BOLD };

export interface ResolvedMeta {
  tpl: TemplateSpec;
  journal?: JournalEntry;
  venue: string;
  enName: string;
  issn: string;
  brandColor: string;
  author: string;
  authors: string[];
  affiliation: string;
  affiliations: string[];
  field: string;
  keywords: string[];
  msId: string;
  doi: string;
  articleType: string;
  editor: string;
  dateDisplay: string;
  receivedDate: string;
  revisedDate: string;
  cnDate: string;
  vol: number;
  issue: number;
  articleNo: string;
  year: string;
  monthName: string;
  monthShort: string;
  theme: CoverTheme;
  ctx: LetterContext;
}

function formatEnglishDate(iso: string): {
  full: string;
  short: string;
  year: string;
  monthName: string;
  monthShort: string;
} {
  const parts = (iso || "2026-12-20").split("-");
  const yyyy = parts[0] || "2026";
  const mm = Math.max(1, Math.min(12, parseInt(parts[1] || "12", 10)));
  const dd = Math.max(1, Math.min(31, parseInt(parts[2] || "20", 10)));
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const mShort = [
    "Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.",
    "Jul.", "Aug.", "Sep.", "Oct.", "Nov.", "Dec.",
  ];
  return {
    full: `${dd} ${months[mm - 1]} ${yyyy}`,
    short: `${dd} ${mShort[mm - 1]} ${yyyy}`,
    year: yyyy,
    monthName: months[mm - 1],
    monthShort: mShort[mm - 1],
  };
}

function subtractDays(iso: string, days: number): string {
  const dt = new Date((iso || "2026-12-20") + "T12:00:00Z");
  dt.setUTCDate(dt.getUTCDate() - days);
  return dt.toISOString().slice(0, 10);
}

export function resolveMeta(r: RenderRecord, tpl: TemplateSpec): ResolvedMeta {
  const venue = r.venue.trim() || tpl.defaultVenue;
  const rawAuthor =
    r.author.trim() || (tpl.lang === "zh" ? "林知行, 陈思远" : "Author Name");
  const authors = rawAuthor
    .split(/[,，;；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const rawAff =
    r.affiliation.trim() ||
    (tpl.lang === "zh"
      ? "清华大学建筑与信息联合实验室, 北京 100084"
      : "Department of Research, University Institute");
  const affiliations = rawAff
    .split(/[;；\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const field =
    r.field.trim() ||
    (r.tags ? r.tags.split(" / ")[0] : tpl.lang === "zh" ? "交叉学科研究" : "Interdisciplinary Research");
  const fieldLower = (r.field.trim() || "").toLowerCase();
  const kwFromTags = r.tags
    ? r.tags
        .split(" / ")
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((s) => !fieldLower || !fieldLower.includes(s.toLowerCase()))
        .map((s) => (/[a-zA-Z]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s))
    : [];
  const keywords = Array.from(
    new Set(
      [
        ...(r.field.trim() ? [r.field.trim()] : []),
        ...kwFromTags,
        ...(tpl.lang === "zh"
          ? ["学术前沿", "自适应对齐", "多模态学习"]
          : ["Accepted manuscript", "Peer reviewed"]),
      ].filter(Boolean),
    ),
  ).slice(0, 6);

  const journal = findJournalByName(venue);
  const articleType = r.articleType?.trim() || tpl.defaultArticleType;
  const editor = r.editor?.trim() || tpl.defaultEditor;
  const msId = buildManuscriptId(tpl, r.seed, r.date, venue, r.manuscriptId);
  const doi = buildSimulatedDoi(tpl, r.seed, r.date, venue);
  const theme =
    journal?.coverThemeIndex !== undefined
      ? COVER_THEMES[journal.coverThemeIndex % COVER_THEMES.length]
      : pickCoverTheme(r.coverSeed ?? r.seed);
  const brandColor = journal?.brandColor || tpl.palette.accent;
  const issn = journal?.issn || `${String(1000 + (r.seed % 8999))}-${String(1000 + ((r.seed * 7) % 8999))}`;
  const enName = journal?.enName || "CHINESE ACADEMIC JOURNAL";
  const ed = formatEnglishDate(r.date);
  const rec = formatEnglishDate(subtractDays(r.date, 68 + (r.seed % 70)));
  const rev = formatEnglishDate(subtractDays(r.date, 16 + (r.seed % 21)));
  const parts = (r.date || "2026-12-20").split("-");
  const cnDate = `${parts[0] || "2026"}年${parseInt(parts[1] || "12", 10)}月${parseInt(parts[2] || "20", 10)}日`;
  const vol = 18 + (r.seed % 320);
  const issue = 1 + (r.seed % 12);
  const articleNo = String(110000 + (r.seed % 8999));

  const ctx: LetterContext = {
    author: authors[0] || rawAuthor,
    affiliation: affiliations[0] || rawAff,
    title: r.title.replace(/\s+/g, " ").trim(),
    venue,
    msId,
    date: tpl.lang === "zh" ? cnDate : ed.full,
    articleType,
    editor,
    decisionLabel: tpl.id === "openreview" ? articleType : tpl.decisionBadge,
  };
  return {
    tpl,
    journal,
    venue,
    enName,
    issn,
    brandColor,
    author: authors.join(", "),
    authors,
    affiliation: affiliations[0] || rawAff,
    affiliations,
    field,
    keywords,
    msId,
    doi,
    articleType,
    editor,
    dateDisplay: tpl.lang === "zh" ? cnDate : ed.full,
    receivedDate: rec.short,
    revisedDate: rev.short,
    cnDate,
    vol,
    issue,
    articleNo,
    year: ed.year,
    monthName: ed.monthName,
    monthShort: ed.monthShort,
    theme,
    ctx,
  };
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrapText(
  c: CanvasRenderingContext2D,
  str: string,
  fontCss: string,
  maxWidth: number,
): string[] {
  c.font = fontCss;
  const rows: string[] = [];
  let row = "";
  const tokens = str.match(/[a-zA-Z0-9'’\-/.:+()]+|[^a-zA-Z0-9'’\-/.:+()]/gu) || [];
  for (const token of tokens) {
    if (token === "\n") {
      rows.push(row.trimEnd());
      row = "";
      continue;
    }
    if (c.measureText(row + token).width > maxWidth && row) {
      rows.push(row.trimEnd());
      row = "";
    }
    for (const ch of token) {
      if (c.measureText(row + ch).width > maxWidth && row) {
        rows.push(row.trimEnd());
        row = "";
      }
      if (row || ch !== " ") row += ch;
    }
  }
  if (row) rows.push(row.trimEnd());
  return rows;
}

function fitLines(
  c: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: string,
  startSize: number,
  minSize: number,
  maxWidth: number,
  maxHeight: number,
  lineHeightRatio = 1.18,
) {
  let size = startSize;
  let lines = wrapText(c, text, `${weight} ${size}px ${family}`, maxWidth);
  while (lines.length * size * lineHeightRatio > maxHeight && size > minSize) {
    size -= 0.4;
    lines = wrapText(c, text, `${weight} ${size}px ${family}`, maxWidth);
  }
  return { size, lines };
}

function drawText(
  c: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  fontCss: string,
  color: string,
  align: CanvasTextAlign = "left",
  maxWidth = 390,
) {
  c.font = fontCss;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(s, x, y, maxWidth);
}

function drawRule(
  c: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number,
  color: string,
  thickness = 0.7,
) {
  c.fillStyle = color;
  c.fillRect(x1, y, x2 - x1, thickness);
}

function roundRectPath(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/**
 * Draws a real justified paragraph (ends left-aligned), supporting both English word spacing
 * and CJK character spacing, returning the next Y position.
 */
function drawJustifiedParagraph(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  fontCss: string,
  color: string,
  maxLines = 40,
  firstIndent = 0,
  leadInBold?: { text: string; fontCss: string; color?: string },
  indentLines = 1,
): number {
  c.font = fontCss;
  c.fillStyle = color;
  c.textAlign = "left";
  const hasCjk = /[\u3400-\u9fff]/.test(text);
  let leadW = 0;
  if (leadInBold) {
    c.font = leadInBold.fontCss;
    leadW = c.measureText(leadInBold.text).width;
  }

  const lines: { text: string; indent: number; hasLead: boolean }[] = [];
  if (hasCjk) {
    const clean = text.replace(/\s+/g, " ").trim();
    c.font = fontCss;
    let cur = "";
    let lineIdx = 0;
    const indentFor = (idx: number) => (idx < indentLines ? firstIndent : 0);
    const lineLimit = () =>
      maxWidth - indentFor(lineIdx) - (lineIdx === 0 ? leadW : 0);
    for (const ch of clean) {
      if (c.measureText(cur + ch).width > lineLimit() && cur) {
        lines.push({
          text: cur.trim(),
          indent: indentFor(lineIdx),
          hasLead: lineIdx === 0 && !!leadInBold,
        });
        cur = ch === " " ? "" : ch;
        lineIdx++;
        if (lines.length >= maxLines) break;
      } else {
        cur += ch;
      }
    }
    if (cur.trim() && lines.length < maxLines) {
      lines.push({
        text: cur.trim(),
        indent: indentFor(lineIdx),
        hasLead: lineIdx === 0 && !!leadInBold,
      });
    }
  } else {
    const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    c.font = fontCss;
    let cur = "";
    let lineIdx = 0;
    const indentFor = (idx: number) => (idx < indentLines ? firstIndent : 0);
    const lineLimit = () =>
      maxWidth - indentFor(lineIdx) - (lineIdx === 0 ? leadW : 0);
    for (const w of words) {
      const next = cur ? cur + " " + w : w;
      if (c.measureText(next).width > lineLimit() && cur) {
        lines.push({
          text: cur,
          indent: indentFor(lineIdx),
          hasLead: lineIdx === 0 && !!leadInBold,
        });
        cur = w;
        lineIdx++;
        if (lines.length >= maxLines) break;
      } else {
        cur = next;
      }
    }
    if (cur && lines.length < maxLines) {
      lines.push({
        text: cur,
        indent: indentFor(lineIdx),
        hasLead: lineIdx === 0 && !!leadInBold,
      });
    }
  }

  let cy = y;
  lines.forEach((ln, idx) => {
    const isLast = idx === lines.length - 1;
    let startX = x + ln.indent;
    let availW = maxWidth - ln.indent;
    if (ln.hasLead && leadInBold) {
      c.font = leadInBold.fontCss;
      c.fillStyle = leadInBold.color || color;
      c.fillText(leadInBold.text, startX, cy);
      startX += leadW;
      availW -= leadW;
    }
    c.font = fontCss;
    c.fillStyle = color;
    if (isLast) {
      c.fillText(ln.text, startX, cy, availW);
    } else if (hasCjk) {
      const chars = Array.from(ln.text);
      if (chars.length <= 1) {
        c.fillText(ln.text, startX, cy);
      } else {
        const textW = chars.reduce((acc, ch) => acc + c.measureText(ch).width, 0);
        const gap = Math.min(3.5, Math.max(0, (availW - textW) / (chars.length - 1)));
        let cx = startX;
        for (const ch of chars) {
          c.fillText(ch, cx, cy);
          cx += c.measureText(ch).width + gap;
        }
      }
    } else {
      const words = ln.text.split(" ");
      if (words.length <= 1) {
        c.fillText(ln.text, startX, cy);
      } else {
        const wordW = words.reduce((acc, w) => acc + c.measureText(w).width, 0);
        const gap = Math.min(9, (availW - wordW) / (words.length - 1));
        let cx = startX;
        for (const w of words) {
          c.fillText(w, cx, cy);
          cx += c.measureText(w).width + gap;
        }
      }
    }
    cy += lineHeight;
  });
  return cy;
}

/**
 * Draws an inline author list with crisp colored superscript affiliation letters/numbers.
 */
function drawAuthorsLine(
  c: CanvasRenderingContext2D,
  authors: string[],
  x: number,
  y: number,
  maxWidth: number,
  fontCss: string,
  supFontCss: string,
  color: string,
  supColor: string,
  supMode: "letter" | "number" = "letter",
  centered = false,
  lineHeight = 14,
): number {
  const items = authors.map((name, idx) => {
    const isLast = idx === authors.length - 1;
    const sup =
      supMode === "letter"
        ? String.fromCharCode(97 + (idx % 6)) + (isLast ? ",*" : "")
        : String(idx + 1) + (isLast ? ",*" : "");
    return { name, sup, comma: isLast ? "" : ", " };
  });

  const measureItem = (it: { name: string; sup: string; comma: string }) => {
    c.font = fontCss;
    const nw = c.measureText(it.name).width;
    const cw = c.measureText(it.comma).width;
    c.font = supFontCss;
    const sw = c.measureText(it.sup).width + 1;
    return nw + sw + cw;
  };

  const rows: typeof items[] = [[]];
  let rw = 0;
  for (const it of items) {
    const iw = measureItem(it);
    if (rw + iw > maxWidth && rows[rows.length - 1].length > 0) {
      rows.push([it]);
      rw = iw;
    } else {
      rows[rows.length - 1].push(it);
      rw += iw;
    }
  }

  let cy = y;
  c.textAlign = "left";
  for (const row of rows) {
    const totalW = row.reduce((a, b) => a + measureItem(b), 0);
    let cx = centered ? x + (maxWidth - totalW) / 2 : x;
    for (const it of row) {
      c.font = fontCss;
      c.fillStyle = color;
      c.fillText(it.name, cx, cy);
      cx += c.measureText(it.name).width + 0.5;
      c.font = supFontCss;
      c.fillStyle = supColor;
      c.fillText(it.sup, cx, cy - 3.6);
      cx += c.measureText(it.sup).width + 0.5;
      if (it.comma) {
        c.font = fontCss;
        c.fillStyle = color;
        c.fillText(it.comma, cx, cy);
        cx += c.measureText(it.comma).width;
      }
    }
    cy += lineHeight;
  }
  return cy;
}

/**
 * Original fine woodcut-style academic crest (classical knowledge tree plate) for Elsevier masthead.
 */
function drawClassicalTreeCrest(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  c.save();
  // Subtle woodcut background border
  c.strokeStyle = "#8a8a8a";
  c.lineWidth = 0.45;
  c.strokeRect(x, y, w, h);
  // Horizontal engraving sky lines
  c.strokeStyle = "#d8d8d8";
  c.lineWidth = 0.35;
  for (let ly = y + 3; ly < y + h - 8; ly += 2.2) {
    c.beginPath();
    c.moveTo(x + 2, ly);
    c.lineTo(x + w - 2, ly);
    c.stroke();
  }
  const cx = x + w * 0.5;
  const baseY = y + h - 6;
  // Ground mound
  c.fillStyle = "#5c5c5c";
  c.fillRect(x + 3, baseY, w - 6, 3.2);
  c.fillStyle = "#828282";
  c.fillRect(x + 5, baseY + 3.2, w - 10, 1.5);
  // Trunk & roots
  c.strokeStyle = "#3a3a3a";
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(cx, baseY);
  c.quadraticCurveTo(cx - 2, baseY - 12, cx - 1, baseY - 22);
  c.stroke();
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(cx - 1, baseY - 21);
  c.quadraticCurveTo(cx - 8, baseY - 28, cx - 14, baseY - 32);
  c.moveTo(cx - 1, baseY - 22);
  c.quadraticCurveTo(cx + 8, baseY - 29, cx + 15, baseY - 31);
  c.moveTo(cx, baseY - 17);
  c.quadraticCurveTo(cx + 5, baseY - 23, cx + 12, baseY - 24);
  c.stroke();
  // Classical canopy clusters (fine engraved leaf stipples)
  const clusters = [
    [cx - 11, y + 19, 8.5],
    [cx + 11, y + 19, 8.5],
    [cx, y + 13, 10],
    [cx - 15, y + 25, 6.5],
    [cx + 15, y + 25, 6.5],
    [cx - 5, y + 23, 7.5],
    [cx + 6, y + 23, 7.5],
    [cx, y + 19, 8],
  ];
  for (const [px, py, rad] of clusters) {
    c.beginPath();
    c.arc(px, py, rad, 0, Math.PI * 2);
    c.fillStyle = "#5b5b5b";
    c.fill();
    c.beginPath();
    c.arc(px - 1.5, py - 1.5, rad * 0.65, 0, Math.PI * 2);
    c.fillStyle = "#8a8a8a";
    c.fill();
    c.beginPath();
    c.arc(px - 2.2, py - 2, rad * 0.35, 0, Math.PI * 2);
    c.fillStyle = "#c9c9c9";
    c.fill();
  }
  // Tiny scholar silhouette & vine curve beside trunk
  c.fillStyle = "#484848";
  c.beginPath();
  c.arc(cx + 12, baseY - 10, 2.1, 0, Math.PI * 2);
  c.fill();
  c.fillRect(cx + 10.5, baseY - 8, 3, 7.5);
  c.restore();
}

/**
 * Procedural mini journal cover supporting 6 geometric styles & 10 scholarly color themes!
 */
function drawMiniJournalCover(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  venue: string,
  theme: CoverTheme,
  rand: () => number,
) {
  c.save();
  const grad = c.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, theme.primary);
  grad.addColorStop(0.58, theme.secondary);
  grad.addColorStop(1, theme.highlight);
  c.fillStyle = grad;
  c.fillRect(x, y, w, h);

  if (theme.pattern === "glass") {
    c.strokeStyle = "#ffffff58";
    c.lineWidth = 0.5;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(x + w * 0.08 + i * 4.8, y + h);
      c.lineTo(x + w * (0.34 + i * 0.08), y + h * 0.34);
      c.stroke();
    }
    c.fillStyle = "#00000038";
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x + w * 0.56, y + h * 0.44);
    c.lineTo(x + w * 0.72, y + h);
    c.closePath();
    c.fill();
  } else if (theme.pattern === "contours") {
    c.strokeStyle = "#ffffff70";
    c.lineWidth = 0.65;
    const phase = rand() * 4;
    for (let row = 0; row < 7; row++) {
      c.beginPath();
      const base = y + h * 0.38 + row * 7;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const py = base + Math.sin(t * Math.PI * 2 + phase + row * 0.65) * 4.5;
        if (i === 0) c.moveTo(x + t * w, py);
        else c.lineTo(x + t * w, py);
      }
      c.stroke();
    }
  } else if (theme.pattern === "blocks") {
    c.fillStyle = "#ffffff22";
    c.fillRect(x + 4, y + h * 0.36, w * 0.52, h * 0.38);
    c.fillStyle = "#0000002c";
    c.fillRect(x + w * 0.38, y + h * 0.52, w * 0.56, h * 0.44);
    c.fillStyle = theme.highlight + "aa";
    c.fillRect(x + w * 0.24, y + h * 0.68, w * 0.42, h * 0.24);
  } else if (theme.pattern === "rings") {
    c.strokeStyle = "#ffffff66";
    c.lineWidth = 0.6;
    const cx = x + w * (0.4 + rand() * 0.25);
    const cy = y + h * 0.66;
    for (let r = 5; r <= 34; r += 5.5) {
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = "#ffffff45";
    c.beginPath();
    c.arc(cx, cy, 3.5, 0, Math.PI * 2);
    c.fill();
  } else if (theme.pattern === "mesh") {
    const pts = Array.from({ length: 8 }, () => [
      x + 4 + rand() * (w - 8),
      y + h * 0.35 + rand() * (h * 0.6),
    ]);
    c.strokeStyle = "#ffffff55";
    c.lineWidth = 0.5;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if ((i + j) % 2 === 0) {
          c.beginPath();
          c.moveTo(pts[i][0], pts[i][1]);
          c.lineTo(pts[j][0], pts[j][1]);
          c.stroke();
        }
      }
    }
    c.fillStyle = "#ffffffcc";
    for (const [px, py] of pts) {
      c.beginPath();
      c.arc(px, py, 1.5, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    // strata
    for (let s = 0; s < 5; s++) {
      c.fillStyle = s % 2 === 0 ? "#ffffff24" : "#00000024";
      c.beginPath();
      c.moveTo(x, y + h);
      const sy = y + h * (0.34 + s * 0.13);
      c.lineTo(x, sy + rand() * 5);
      c.quadraticCurveTo(x + w * 0.5, sy - 6 + rand() * 8, x + w, sy + rand() * 5);
      c.lineTo(x + w, y + h);
      c.closePath();
      c.fill();
    }
  }

  // Mini dark cover title header band
  c.fillStyle = theme.primary + "e6";
  c.fillRect(x, y, w, 18);
  const shortLines = wrapText(c, venue, `700 5.5px ${SERIF}`, w - 6).slice(0, 2);
  shortLines.forEach((ln, idx) => {
    drawText(c, ln, x + w - 3, y + 7.2 + idx * 6.3, `700 5.3px ${SERIF}`, "#ffffff", "right", w - 5);
  });
  c.strokeStyle = theme.primary;
  c.lineWidth = 0.55;
  c.strokeRect(x, y, w, h);
  c.restore();
}

/**
 * Clean minimal scientific schematic for Cell Press Graphical Abstract / ACS TOC Graphic.
 */
function drawMiniSchematic(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  ink: string,
  rand: () => number,
) {
  c.save();
  c.fillStyle = "#fafbfc";
  c.fillRect(x, y, w, h);
  c.strokeStyle = "#cfd4d9";
  c.lineWidth = 0.7;
  c.strokeRect(x, y, w, h);
  // Left input cluster
  const bx1 = x + 12;
  const by = y + h * 0.5;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.arc(bx1 + (i % 2) * 14, by - 12 + i * 12, 5.2, 0, Math.PI * 2);
    c.fillStyle = i === 1 ? accent : "#dfe7ef";
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.6;
    c.stroke();
  }
  // Arrow 1
  drawRule(c, x + 36, by, x + 52, ink, 0.85);
  // Middle adaptive waveform box
  const mx = x + 56;
  const mw = w * 0.34;
  c.fillStyle = "#eef2f6";
  c.fillRect(mx, y + 10, mw, h - 20);
  c.strokeStyle = accent;
  c.lineWidth = 0.65;
  c.strokeRect(mx, y + 10, mw, h - 20);
  c.beginPath();
  const phase = rand() * Math.PI * 2;
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const px = mx + 3 + t * (mw - 6);
    const py =
      by -
      Math.sin(t * Math.PI * 2 + phase) * (h * 0.22) * (0.4 + 0.6 * Math.sin(t * Math.PI));
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.strokeStyle = accent;
  c.lineWidth = 1.25;
  c.stroke();
  // Arrow 2
  drawRule(c, mx + mw + 4, by, mx + mw + 18, ink, 0.85);
  // Right bars
  const rx = mx + mw + 22;
  const heights = [0.35 + rand() * 0.2, 0.55 + rand() * 0.2, 0.82];
  heights.forEach((hf, idx) => {
    const bw = 9;
    const bh = (h - 24) * hf;
    c.fillStyle = idx === 2 ? accent : "#8ea2b5";
    c.fillRect(rx + idx * 12, y + h - 12 - bh, bw, bh);
  });
  c.restore();
}


function drawPdfFooter(
  c: CanvasRenderingContext2D,
  left: string,
  right: string,
  ruleColor = "#d0d0d0",
  textColor = "#666666",
  H = 660,
) {
  drawRule(c, 26, H - 24, 414, ruleColor, 0.55);
  drawText(c, left, 26, H - 12, `400 6.3px ${SANS}`, textColor, "left", 285);
  drawText(c, right, 414, H - 12, `500 6.3px ${MONO}`, textColor, "right", 130);
}

function drawCheckForUpdatesBadge(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  compact = false,
) {
  c.save();
  const h = compact ? 13 : 15;
  const w = compact ? 64 : 74;
  // Crossmark bookmark circle + Check for updates pill
  c.fillStyle = "#ffffff";
  c.strokeStyle = "#b8b8b8";
  c.lineWidth = 0.55;
  roundRectPath(c, x, y, w, h, 2);
  c.fill();
  c.stroke();
  // Red/coral Crossmark icon on left
  c.beginPath();
  c.arc(x + 7.5, y + h / 2, 4.4, 0, Math.PI * 2);
  c.fillStyle = "#d9362b";
  c.fill();
  c.strokeStyle = "#ffffff";
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(x + 5.5, y + h / 2 + 0.2);
  c.lineTo(x + 7, y + h / 2 + 1.8);
  c.lineTo(x + 9.8, y + h / 2 - 1.6);
  c.stroke();
  drawText(
    c,
    "Check for updates",
    x + 14.5,
    y + (compact ? 8.8 : 10),
    `500 ${compact ? 5.6 : 6.1}px ${SANS}`,
    "#333333",
    "left",
    w - 16,
  );
  c.restore();
}

function buildIntroLead(meta: ResolvedMeta, zh = false): [string, string] {
  const kw1 = meta.keywords[0] || (zh ? "核心方法" : "the proposed framework");
  const kw2 = meta.keywords[1] || (zh ? "多尺度分析" : "empirical evaluation");
  if (zh) {
    return [
      `近年来，围绕${meta.field}及${kw1}的研究持续深化，如何在复杂现实场景中兼顾模型可解释性与跨区域泛化能力，成为学界与工程界共同关注的核心问题。`,
      `本文针对上述挑战，系统构建了面向${kw1}与${kw2}的分析框架，并在多源实证数据上验证了方法的有效性与稳健性，为相关领域的理论拓展与实践应用提供参考。`,
    ];
  }
  return [
    `Understanding the underlying mechanisms of ${kw1.toLowerCase()} has become increasingly central to ${meta.field.toLowerCase()}. Prior studies have largely focused on isolated conditions, leaving open questions regarding robustness and generalizability across diverse real-world settings.`,
    `In this study, we address these limitations by systematically integrating ${kw1.toLowerCase()} with ${kw2.toLowerCase()}. Empirical results demonstrate consistent improvements over existing benchmarks, providing actionable insights for both research and practice.`,
  ];
}

/* =====================================================================
 *  1. ELSEVIER (ScienceDirect) — Authentic published journal PDF Page 1
 * ===================================================================== */
function renderElsevierPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
  rand: () => number,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const sdBlue = "#007398";

  // Top centered running citation line (authentic black/dark-gray serif)
  drawText(
    c,
    `${meta.venue} ${meta.vol} (${meta.year}) ${meta.articleNo}`,
    220,
    23,
    `400 7.4px ${SERIF}`,
    "#222222",
    "center",
    380,
  );

  // Authentic 3-column ScienceDirect masthead
  // Left: Classical Non Solus tree engraving + iconic orange ELSEVIER
  drawClassicalTreeCrest(c, 26, 33, 50, 56);
  drawText(c, "ELSEVIER", 51, 100.5, `600 9.6px ${SERIF}`, "#f36e21", "center", 54);

  // Center: Iconic #e6e7e8 light-gray journal panel
  c.fillStyle = "#e6e7e8";
  c.fillRect(85, 33, 270, 69);
  c.font = `400 7.2px ${SERIF}`;
  const sdPrefix = "Contents lists available at ";
  const sdLink = "ScienceDirect";
  const prefixW = c.measureText(sdPrefix).width;
  const fullW = c.measureText(sdPrefix + sdLink).width;
  drawText(c, sdPrefix, 220 - fullW / 2, 47, `400 7.2px ${SERIF}`, "#222222", "left", 160);
  drawText(c, sdLink, 220 - fullW / 2 + prefixW, 47, `500 7.2px ${SERIF}`, sdBlue, "left", 100);

  const jFit = fitLines(c, meta.venue, SERIF, "500", 15.8, 9.5, 252, 30, 1.14);
  jFit.lines.forEach((ln, idx) => {
    drawText(
      c,
      ln,
      220,
      70 + idx * jFit.size * 1.1 - (jFit.lines.length > 1 ? 6 : 0),
      `500 ${jFit.size}px ${SERIF}`,
      "#111111",
      "center",
      252,
    );
  });

  const slug = deriveJournalSlug(meta.venue);
  const homeUrl = `www.elsevier.com/locate/${slug}`;
  c.font = `400 6.8px ${SERIF}`;
  const hpPrefix = "journal homepage: ";
  const hpPrefixW = c.measureText(hpPrefix).width;
  const hpFullW = c.measureText(hpPrefix + homeUrl).width;
  drawText(c, hpPrefix, 220 - hpFullW / 2, 94.5, `400 6.8px ${SERIF}`, "#222222", "left", 100);
  drawText(c, homeUrl, 220 - hpFullW / 2 + hpPrefixW, 94.5, `400 6.8px ${SERIF}`, sdBlue, "left", 180);

  // Right: Journal-specific cover thumbnail
  drawMiniJournalCover(c, 364, 33, 50, 69, meta.venue, meta.theme, rand);

  // Clean crisp hairline under masthead (authentic ScienceDirect — no clunky thick bar)
  drawRule(c, 26, 108, 414, "#222222", 0.65);

  // Subtle article type kicker + Check for updates on right
  drawText(c, meta.articleType, 26, 121, `400 7.2px ${SANS}`, "#555555", "left", 200);
  drawCheckForUpdatesBadge(c, 340, 112, true);

  // Article Title (left-aligned crisp Elsevier serif)
  let y = 142;
  const tFit = fitLines(c, meta.ctx.title, SERIF, "500", 16.8, 11.5, 388, 66, 1.22);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `500 ${tFit.size}px ${SERIF}`, "#111111", "left", 388);
    y += tFit.size * 1.22;
  }

  // Authors row with ScienceDirect blue letter superscripts
  y += 8;
  y = drawAuthorsLine(
    c,
    meta.authors,
    26,
    y,
    388,
    `500 10.2px ${SERIF}`,
    `500 6.3px ${SERIF}`,
    "#111111",
    sdBlue,
    "letter",
    false,
    14,
  );

  // Affiliations list (small crisp italic serif)
  y += 2;
  meta.affiliations.slice(0, 4).forEach((aff, idx) => {
    const label = String.fromCharCode(97 + idx);
    const wrapped = wrapText(c, `${label} ${aff}`, `italic 400 6.9px ${SERIF}`, 388).slice(0, 2);
    wrapped.forEach((ln) => {
      drawText(c, ln, 26, y, `italic 400 6.9px ${SERIF}`, "#2a2a2a", "left", 388);
      y += 9.2;
    });
  });

  // Hairline separating front-matter from ARTICLE INFO / ABSTRACT
  y = Math.max(y + 12, 240);
  drawRule(c, 26, y, 414, "#222222", 0.65);

  // Iconic Asymmetric 2-Column Block: Left ARTICLE INFO (106px), Right ABSTRACT (266px)
  const colY = y + 14;
  drawText(c, "A R T I C L E   I N F O", 26, colY, `500 6.8px ${SANS}`, "#111111", "left", 106);
  drawRule(c, 26, colY + 4.5, 132, "#777777", 0.5);

  drawText(c, "A B S T R A C T", 148, colY, `500 6.8px ${SANS}`, "#111111", "left", 266);
  drawRule(c, 148, colY + 4.5, 414, "#777777", 0.5);

  // Left Column: Article history FIRST, then Keywords (authentic Elsevier order!)
  let ly = colY + 16;
  drawText(c, "Article history:", 26, ly, `italic 400 6.8px ${SERIF}`, "#222222", "left", 106);
  ly += 9.5;
  drawText(c, `Received ${meta.receivedDate}`, 26, ly, `400 6.4px ${SERIF}`, "#2c2c2c", "left", 106);
  ly += 8.6;
  drawText(c, `Received in revised form`, 26, ly, `400 6.3px ${SERIF}`, "#2c2c2c", "left", 106);
  ly += 8.2;
  drawText(c, meta.revisedDate, 26, ly, `400 6.3px ${SERIF}`, "#2c2c2c", "left", 106);
  ly += 8.6;
  drawText(c, `Accepted ${meta.dateDisplay}`, 26, ly, `600 6.4px ${SERIF}`, "#111111", "left", 106);
  ly += 8.6;
  drawText(c, `Available online ${meta.dateDisplay}`, 26, ly, `400 6.2px ${SERIF}`, "#2c2c2c", "left", 106);

  ly += 13;
  drawText(c, "Keywords:", 26, ly, `italic 400 6.8px ${SERIF}`, "#222222", "left", 106);
  ly += 9.5;
  meta.keywords.slice(0, 5).forEach((kw) => {
    const kLines = wrapText(c, kw, `400 6.7px ${SERIF}`, 104).slice(0, 2);
    kLines.forEach((kl) => {
      drawText(c, kl, 26, ly, `400 6.7px ${SERIF}`, "#1a1a1a", "left", 104);
      ly += 8.8;
    });
  });

  // Right Column: Crisp justified serif Abstract
  const absText = r.abstract.trim() || "Abstract text will appear here.";
  const absEndY = drawJustifiedParagraph(
    c,
    absText,
    148,
    colY + 17,
    266,
    11.1,
    `400 8.3px ${SERIF}`,
    "#141414",
    22,
  );

  // Closing horizontal rule under ARTICLE INFO / ABSTRACT
  const closeY = Math.min(540, Math.max(absEndY + 10, ly + 8));
  drawRule(c, 26, closeY, 414, "#222222", 0.65);

  // Authentic 2-column body below abstract
  const [p1, p2] = buildIntroLead(meta, false);
  const footRuleY = 586;
  if (closeY < 538) {
    drawText(c, "1. Introduction", 26, closeY + 18, `600 9.2px ${SERIF}`, "#111111", "left", 180);
    const maxLinesL = Math.max(2, Math.floor((footRuleY - (closeY + 31)) / 10.4));
    drawJustifiedParagraph(
      c,
      p1,
      26,
      closeY + 31,
      186,
      10.4,
      `400 7.6px ${SERIF}`,
      "#1c1c1c",
      Math.min(maxLinesL, 12),
      10,
    );
    const maxLinesR = Math.max(2, Math.floor((630 - (closeY + 18)) / 10.4));
    drawJustifiedParagraph(
      c,
      p2,
      228,
      closeY + 18,
      186,
      10.4,
      `400 7.6px ${SERIF}`,
      "#1c1c1c",
      Math.min(maxLinesR, 14),
      10,
    );
  }

  // Authentic Elsevier Page 1 bottom-left footnote block (Corresponding author + DOI + ISSN copyright)
  drawRule(c, 26, footRuleY, 130, "#222222", 0.5);
  drawText(
    c,
    `* Corresponding author. (${meta.authors[meta.authors.length - 1] || meta.author})`,
    26,
    footRuleY + 9.5,
    `400 6.1px ${SERIF}`,
    "#2c2c2c",
    "left",
    186,
  );
  drawText(
    c,
    `https://doi.org/${meta.doi}`,
    26,
    footRuleY + 18.5,
    `400 6.1px ${SERIF}`,
    sdBlue,
    "left",
    186,
  );
  drawText(
    c,
    `Received ${meta.receivedDate}; Accepted ${meta.dateDisplay}`,
    26,
    footRuleY + 27,
    `400 6px ${SERIF}`,
    "#333333",
    "left",
    186,
  );
  drawText(
    c,
    `${meta.issn}/© ${meta.year} Elsevier Ltd. (Simulated commemorative reprint)`,
    26,
    footRuleY + 35.5,
    `400 5.9px ${SERIF}`,
    "#444444",
    "left",
    270,
  );
  drawText(c, "1", 414, footRuleY + 35.5, `400 6.5px ${SERIF}`, "#222222", "right", 30);
}

/* =====================================================================
 *  2. NATURE PORTFOLIO — Authentic Nature / Nature Communications Page 1
 * ===================================================================== */
function renderNaturePage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const accent = meta.brandColor || "#c8102e";

  // Clean authentic Nature Portfolio header (no heavy colored page-top bar)
  c.font = `700 21px ${SERIF}`;
  const natW = c.measureText("nature").width;
  drawText(c, "nature", 26, 33, `700 21px ${SERIF}`, "#111111", "left", 110);
  const sub = meta.venue.replace(/^nature\s*/i, "").trim();
  if (sub) {
    drawText(c, sub.toLowerCase(), 26 + natW + 6, 32, `400 13.5px ${SANS}`, accent, "left", 210);
  }

  // Right: Article type + DOI + Check for updates
  drawText(c, meta.articleType, 414, 24, `700 8.2px ${SANS}`, "#111111", "right", 140);
  drawText(c, `https://doi.org/${meta.doi}`, 414, 34, `400 6.3px ${SANS}`, "#006699", "right", 190);
  drawRule(c, 26, 42, 414, "#111111", 0.85);

  // Authoritative Nature bold sans-serif headline
  let y = 68;
  const tFit = fitLines(c, meta.ctx.title, SANS, "700", 19, 12, 388, 72, 1.15);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#111111", "left", 388);
    y += tFit.size * 1.15;
  }

  // Authors with blue numbered superscripts
  y += 8;
  y = drawAuthorsLine(
    c,
    meta.authors,
    26,
    y,
    388,
    `600 9.4px ${SANS}`,
    `500 5.9px ${SANS}`,
    "#1a1a1a",
    "#006699",
    "number",
    false,
    13,
  );
  drawRule(c, 26, y + 4, 414, "#d0d0d0", 0.65);

  // Authentic Nature 2-zone Page 1: Left metadata rail (118px) + Right bold-lead Abstract & 2-col body
  const colY = y + 18;

  // Left rail: Dates, Check for updates, Open Access, Affiliations
  let ly = colY;
  drawText(c, "Received:", 26, ly, `700 6.5px ${SANS}`, "#111111", "left", 42);
  drawText(c, meta.receivedDate, 62, ly, `400 6.5px ${SANS}`, "#333333", "left", 74);
  ly += 9.5;
  drawText(c, "Accepted:", 26, ly, `700 6.5px ${SANS}`, "#111111", "left", 42);
  drawText(c, meta.dateDisplay, 62, ly, `400 6.5px ${SANS}`, "#333333", "left", 74);
  ly += 9.5;
  drawText(c, "Published online:", 26, ly, `700 6.5px ${SANS}`, "#111111", "left", 65);
  ly += 8.8;
  drawText(c, meta.dateDisplay, 26, ly, `400 6.5px ${SANS}`, "#333333", "left", 104);
  ly += 11;
  drawCheckForUpdatesBadge(c, 26, ly, true);
  ly += 22;

  // Open Access badge
  roundRectPath(c, 26, ly, 42, 11, 2);
  c.fillStyle = "#111111";
  c.fill();
  drawText(c, "OPEN ACCESS", 47, ly + 7.6, `700 5.2px ${SANS}`, "#ffffff", "center", 40);
  ly += 19;

  drawRule(c, 26, ly, 132, "#cccccc", 0.55);
  ly += 11;
  meta.affiliations.slice(0, 4).forEach((aff, idx) => {
    const wl = wrapText(c, `${idx + 1} ${aff}`, `400 6.4px ${SANS}`, 108).slice(0, 3);
    wl.forEach((ln) => {
      if (ly < 612) drawText(c, ln, 26, ly, `400 6.4px ${SANS}`, "#444444", "left", 108);
      ly += 8.8;
    });
    ly += 2;
  });

  // Right wide column (x=148, w=266): Iconic bold/medium lead-in abstract on clean white!
  const rx = 148;
  const rw = 266;
  const absEnd = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    rx,
    colY + 2,
    rw,
    11.8,
    `600 8.5px ${SERIF}`,
    "#111111",
    22,
  );

  // Thin Nature divider rule between bold abstract and body text
  const bodyY = Math.min(520, absEnd + 10);
  drawRule(c, rx, bodyY, 414, "#111111", 0.75);

  // Two-column body below abstract inside the right zone (or full-width 2-col if left rail ended)
  const [p1, p2] = buildIntroLead(meta, false);
  const bStart = bodyY + 14;
  if (bStart < 580) {
    // Classic Nature bold drop cap on clean serif text
    drawText(c, p1[0] || "U", rx, bStart + 21, `700 24px ${SERIF}`, "#111111", "left", 20);
    const colW = 127;
    const maxL = Math.max(3, Math.floor((626 - bStart) / 10.6));
    drawJustifiedParagraph(
      c,
      p1.slice(1),
      rx,
      bStart + 6,
      colW,
      10.6,
      `400 7.7px ${SERIF}`,
      "#1c1c1c",
      maxL,
      20,
      undefined,
      2,
    );
    drawJustifiedParagraph(
      c,
      p2,
      rx + colW + 12,
      bStart + 6,
      colW,
      10.6,
      `400 7.7px ${SERIF}`,
      "#1c1c1c",
      maxL,
    );
  }

  drawPdfFooter(
    c,
    `${meta.venue} | (${meta.year}) ${meta.vol}:${meta.articleNo}  ·  ISSN ${meta.issn} (Simulated reprint)`,
    "1",
    "#111111",
    "#333333",
  );
}

/* =====================================================================
 *  3. SCIENCE / AAAS — Authentic Science / Science Advances Page 1
 * ===================================================================== */
function renderSciencePage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const crimson = "#c41230";

  // Authentic Science running header
  drawText(c, `RESEARCH  |  ${meta.articleType.toUpperCase()}`, 26, 23, `700 6.8px ${SANS}`, crimson, "left", 210);
  drawText(c, meta.venue, 414, 23, `700 10.5px ${SERIF}`, "#111111", "right", 170);
  drawRule(c, 26, 30, 414, "#111111", 1.1);
  drawRule(c, 26, 32.5, 414, crimson, 0.7);

  // Discipline kicker
  drawText(c, meta.field.toUpperCase(), 26, 48, `700 7.5px ${SANS}`, crimson, "left", 320);
  drawText(c, `DOI: ${meta.doi}`, 414, 48, `400 6.4px ${SANS}`, "#555555", "right", 160);

  // Authoritative bold serif Science title
  let y = 72;
  const tFit = fitLines(c, meta.ctx.title, SERIF, "700", 19.5, 12, 388, 76, 1.16);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SERIF}`, "#0d0d0d", "left", 388);
    y += tFit.size * 1.16;
  }

  // Authors line
  y += 7;
  y = drawAuthorsLine(
    c,
    meta.authors,
    26,
    y,
    388,
    `600 9.4px ${SANS}`,
    `500 6px ${SANS}`,
    "#1a1a1a",
    crimson,
    "number",
    false,
    13,
  );

  // Framed Science Abstract band (clean top/bottom rules, medium sans/serif)
  const ay = y + 8;
  drawRule(c, 26, ay, 414, "#111111", 0.9);
  const absEnd = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    26,
    ay + 14,
    388,
    11.6,
    `500 8.4px ${SANS}`,
    "#181818",
    16,
  );
  const bodyTop = Math.min(440, absEnd + 10);
  drawRule(c, 26, bodyTop, 414, "#111111", 0.7);

  // Below abstract: Left affiliations/copyright rail + 2-column serif body with crimson Drop Cap
  const colY = bodyTop + 16;
  let ly = colY;
  meta.affiliations.slice(0, 4).forEach((aff, idx) => {
    const wl = wrapText(c, `${idx + 1}${aff}`, `400 6.4px ${SANS}`, 106).slice(0, 3);
    wl.forEach((ln) => {
      if (ly < 570) drawText(c, ln, 26, ly, `400 6.4px ${SANS}`, "#444444", "left", 106);
      ly += 8.6;
    });
    ly += 2;
  });
  ly += 6;
  drawRule(c, 26, ly, 126, crimson, 0.75);
  ly += 10;
  drawText(c, `Accepted ${meta.dateDisplay}`, 26, ly, `600 6.3px ${SANS}`, "#222222", "left", 106);
  ly += 9;
  drawText(c, `MS #${meta.msId}`, 26, ly, `400 6.1px ${MONO}`, "#555555", "left", 106);
  ly += 9;
  drawText(c, `ISSN ${meta.issn}`, 26, ly, `400 6.1px ${SANS}`, "#666666", "left", 106);

  const [p1, p2] = buildIntroLead(meta, false);
  const rx1 = 148;
  const colW = 127;
  const rx2 = rx1 + colW + 12;
  const maxLines = Math.max(4, Math.floor((626 - colY) / 10.6));
  drawText(c, p1[0] || "U", rx1, colY + 21, `700 24px ${SERIF}`, crimson, "left", 20);
  drawJustifiedParagraph(c, p1.slice(1), rx1, colY + 6, colW, 10.6, `400 7.7px ${SERIF}`, "#1a1a1a", maxLines, 20, undefined, 2);
  drawJustifiedParagraph(c, p2, rx2, colY + 6, colW, 10.6, `400 7.7px ${SERIF}`, "#1a1a1a", maxLines);

  drawPdfFooter(
    c,
    `${meta.venue.toUpperCase()}  |  VOL. ${meta.vol}, ISSUE ${meta.issue}  ·  Simulated AAAS reprint`,
    "1",
    "#cccccc",
    "#444444",
  );
}

/* =====================================================================
 *  4. CELL PRESS — Authentic Cell / Joule / One Earth / Matter Page 1
 * ===================================================================== */
function renderCellPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
  rand: () => number,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const brand = meta.brandColor || "#006680";

  // Authentic Cell Press top bar: Bold colored Article + Journal Masthead + thick brand line
  drawText(c, meta.articleType, 26, 30, `700 10px ${SANS}`, brand, "left", 150);
  drawText(c, meta.venue, 414, 30, `700 18.5px ${SERIF}`, "#111111", "right", 230);
  drawRule(c, 26, 38, 414, brand, 2.8);

  // Large humanist sans headline
  let y = 63;
  const tFit = fitLines(c, meta.ctx.title, SANS, "700", 17.2, 11.5, 388, 62, 1.17);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#111111", "left", 388);
    y += tFit.size * 1.17;
  }

  // Authors line
  y += 5;
  y = drawAuthorsLine(
    c,
    meta.authors,
    26,
    y,
    388,
    `600 9.1px ${SANS}`,
    `500 5.8px ${SANS}`,
    "#1a1a1a",
    brand,
    "number",
    false,
    12.5,
  );
  drawRule(c, 26, y + 4, 414, "#d0d7dd", 0.65);

  // Authentic Cell Press 2-column Page 1 split:
  // Left (~34%, x=26..158): Highlights, Authors/Affiliations, Correspondence, In brief
  // Right (~62%, x=172..414): Graphical abstract + SUMMARY + Keywords
  const colY = y + 18;
  const lw = 132;
  const rx = 172;
  const rw = 242;

  // Left: Highlights
  let ly = colY;
  drawText(c, "Highlights", 26, ly, `700 8.4px ${SANS}`, brand, "left", lw);
  ly += 12;
  const hlItems = [
    `Advances ${meta.keywords[0] || meta.field} with generalizable modeling`,
    `Validates performance across ${meta.keywords[1] || "diverse empirical settings"}`,
    `Establishes a reproducible framework for ${meta.venue}`,
  ];
  hlItems.forEach((hl) => {
    c.beginPath();
    c.arc(29, ly - 2.5, 1.8, 0, Math.PI * 2);
    c.fillStyle = brand;
    c.fill();
    const wl = wrapText(c, hl, `400 7.1px ${SANS}`, lw - 10).slice(0, 3);
    wl.forEach((ln) => {
      drawText(c, ln, 35, ly, `400 7.1px ${SANS}`, "#222222", "left", lw - 10);
      ly += 9.8;
    });
    ly += 4;
  });

  ly += 6;
  drawRule(c, 26, ly, 26 + lw, "#d0d7dd", 0.55);
  ly += 12;
  drawText(c, "Authors", 26, ly, `700 7.4px ${SANS}`, brand, "left", lw);
  ly += 10;
  wrapText(c, meta.authors.join(", "), `400 6.8px ${SANS}`, lw)
    .slice(0, 3)
    .forEach((ln) => {
      drawText(c, ln, 26, ly, `400 6.8px ${SANS}`, "#222222", "left", lw);
      ly += 9;
    });

  ly += 6;
  drawText(c, "Correspondence", 26, ly, `700 7.4px ${SANS}`, brand, "left", lw);
  ly += 10;
  meta.affiliations.slice(0, 2).forEach((aff, idx) => {
    wrapText(c, `${idx + 1} ${aff}`, `400 6.4px ${SANS}`, lw)
      .slice(0, 3)
      .forEach((ln) => {
        if (ly < 560) drawText(c, ln, 26, ly, `400 6.4px ${SANS}`, "#444444", "left", lw);
        ly += 8.6;
      });
  });

  ly += 6;
  drawText(c, "In brief", 26, ly, `700 7.4px ${SANS}`, brand, "left", lw);
  ly += 10;
  const brief = `${meta.authors[0] || "The authors"} present a principled approach to ${meta.field.toLowerCase()}, demonstrating robust gains across benchmarks.`;
  wrapText(c, brief, `400 6.5px ${SANS}`, lw)
    .slice(0, 5)
    .forEach((ln) => {
      if (ly < 616) drawText(c, ln, 26, ly, `400 6.5px ${SANS}`, "#333333", "left", lw);
      ly += 8.8;
    });

  // Right: Graphical abstract + SUMMARY
  drawText(c, "Graphical abstract", rx, colY, `700 8.4px ${SANS}`, brand, "left", rw);
  drawMiniSchematic(c, rx, colY + 7, rw, 102, brand, meta.theme.primary, rand);

  const sumY = colY + 125;
  drawRule(c, rx, sumY - 8, 414, brand, 0.9);
  drawText(c, "SUMMARY", rx, sumY + 4, `700 7.6px ${SANS}`, brand, "left", 140);
  const absEnd = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    rx,
    sumY + 18,
    rw,
    11.4,
    `400 8.2px ${SANS}`,
    "#181818",
    22,
  );

  const kwY = Math.min(598, absEnd + 10);
  drawRule(c, rx, kwY, 414, "#d0d7dd", 0.55);
  drawText(c, `Keywords: ${meta.keywords.join(" · ")}`, rx, kwY + 11, `500 6.6px ${SANS}`, "#444444", "left", rw);
  drawText(
    c,
    `https://doi.org/${meta.doi}  ·  Accepted ${meta.dateDisplay}`,
    rx,
    kwY + 21,
    `400 6.2px ${SANS}`,
    brand,
    "left",
    rw,
  );

  // Authentic Cell Press double-bar "ll" mark + footer
  c.fillStyle = brand;
  c.fillRect(26, 642, 2.5, 9);
  c.fillRect(30.5, 642, 2.5, 9);
  drawRule(c, 26, 636, 414, brand, 0.7);
  drawText(
    c,
    `${meta.venue} ${meta.vol}, 1–12, ${meta.monthShort} ${meta.year} © ${meta.year} Elsevier Inc. (Simulated reprint)`,
    38,
    648.5,
    `400 6.1px ${SANS}`,
    "#444444",
    "left",
    320,
  );
  drawText(c, "1", 414, 648.5, `600 6.5px ${SANS}`, "#222222", "right", 30);
}

/* =====================================================================
 *  5. SPRINGER NATURE — Authentic Springer PDF Page 1 (clean + "1 3")
 * ===================================================================== */
function renderSpringerPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const navy = "#003b71";
  const linkBlue = "#0070b8";

  // Authentic Springer running header
  drawText(c, `${meta.venue} (${meta.year}) ${meta.vol}:${meta.articleNo}`, 26, 24, `400 7.1px ${SANS}`, "#333333", "left", 240);
  drawText(c, `https://doi.org/${meta.doi}`, 414, 24, `400 6.6px ${SANS}`, linkBlue, "right", 190);
  drawRule(c, 26, 31, 414, "#111111", 0.75);

  // Clean Springer category kicker + Check for updates
  drawText(c, meta.articleType.toUpperCase(), 26, 46, `700 7.2px ${SANS}`, navy, "left", 160);
  drawCheckForUpdatesBadge(c, 340, 36, true);

  // Clean bold left-aligned Springer title (no artificial vertical blue stripe)
  let y = 70;
  const tFit = fitLines(c, meta.ctx.title, SANS, "700", 17.2, 11.5, 388, 68, 1.18);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#111111", "left", 388);
    y += tFit.size * 1.18;
  }

  // Authors + Dates
  y += 7;
  y = drawAuthorsLine(c, meta.authors, 26, y, 388, `600 9.2px ${SANS}`, `500 5.8px ${SANS}`, "#1a1a1a", linkBlue, "number", false, 12.5);
  drawText(
    c,
    `Received: ${meta.receivedDate} / Accepted: ${meta.dateDisplay} / Published online: ${meta.dateDisplay}`,
    26,
    y + 3,
    `400 6.5px ${SANS}`,
    "#555555",
    "left",
    388,
  );
  drawText(c, `© The Author(s), under exclusive licence to Springer Nature ${meta.year}`, 26, y + 12.5, `400 6.2px ${SANS}`, "#666666", "left", 388);

  // Authentic Springer Abstract + Keywords band
  const ay = Math.max(y + 24, 186);
  drawRule(c, 26, ay, 414, "#222222", 0.65);
  drawText(c, "Abstract", 26, ay + 15, `700 9.6px ${SANS}`, "#111111", "left", 100);
  const absEnd = drawJustifiedParagraph(c, r.abstract.trim(), 26, ay + 29, 388, 11.6, `400 8.4px ${SERIF}`, "#141414", 18);
  const kwY = absEnd + 8;
  drawText(c, `Keywords  ${meta.keywords.join(" · ")}`, 26, kwY, `500 7.1px ${SANS}`, "#222222", "left", 388);
  drawRule(c, 26, kwY + 8, 414, "#222222", 0.65);

  // Authentic 2-column body + bottom-left affiliation footnote
  const by = kwY + 22;
  const footY = 588;
  const [p1, p2] = buildIntroLead(meta, false);
  if (by < 548) {
    drawText(c, "1 Introduction", 26, by, `700 9.4px ${SANS}`, "#111111", "left", 180);
    const maxL = Math.max(2, Math.floor((footY - (by + 14)) / 10.6));
    drawJustifiedParagraph(c, p1, 26, by + 14, 186, 10.6, `400 7.7px ${SERIF}`, "#1a1a1a", maxL);
    const maxR = Math.max(2, Math.floor((630 - by) / 10.6));
    drawJustifiedParagraph(c, p2, 228, by, 186, 10.6, `400 7.7px ${SERIF}`, "#1a1a1a", maxR);
  }

  // Bottom-left Springer author affiliation footnote
  drawRule(c, 26, footY, 128, "#222222", 0.5);
  drawText(c, `✉ ${meta.authors[0] || meta.author}`, 26, footY + 10, `500 6.2px ${SANS}`, "#222222", "left", 186);
  meta.affiliations.slice(0, 2).forEach((aff, idx) => {
    drawText(c, `${idx + 1} ${aff}`, 26, footY + 19 + idx * 8.5, `400 6px ${SANS}`, "#444444", "left", 240);
  });

  // Iconic Springer "1 3" publisher mark at bottom right
  drawPdfFooter(c, `ISSN ${meta.issn} · Simulated Springer Nature reprint`, "1  3", "#cccccc", navy);
}

/* =====================================================================
 *  6. WILEY — Authentic Wiley Online Library / Advanced Materials Page 1
 * ===================================================================== */
function renderWileyPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const brand = meta.brandColor || "#007e78";

  // Clean authentic Wiley running header (no chunky full-width dark bar)
  drawText(c, meta.articleType.toUpperCase(), 26, 23, `700 6.8px ${SANS}`, brand, "left", 130);
  drawText(c, meta.venue, 220, 23, `italic 600 8.5px ${SERIF}`, "#222222", "center", 180);
  drawText(c, "WILEY", 414, 23, `700 8.5px ${SANS}`, "#111111", "right", 70);
  drawRule(c, 26, 30, 414, brand, 1.4);

  drawText(c, `Received: ${meta.receivedDate}  |  Revised: ${meta.revisedDate}  |  Accepted: ${meta.dateDisplay}`, 26, 42, `400 6.4px ${SANS}`, "#555555", "left", 260);
  drawText(c, `DOI: ${meta.doi}`, 414, 42, `400 6.4px ${SANS}`, brand, "right", 145);

  // Authoritative Wiley title
  let y = 68;
  const tFit = fitLines(c, meta.ctx.title, SANS, "700", 17.5, 11.5, 388, 68, 1.18);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#111111", "left", 388);
    y += tFit.size * 1.18;
  }

  // Authors
  y += 7;
  y = drawAuthorsLine(c, meta.authors, 26, y, 388, `600 9.2px ${SANS}`, `500 5.8px ${SANS}`, "#1a1a1a", brand, "number", false, 12.5);
  drawRule(c, 26, y + 5, 414, "#cfd8d7", 0.7);

  // Authentic Wiley asymmetric 2-col layout: Left metadata/keywords rail + Right Abstract & Intro
  const cy = y + 20;
  let ly = cy;
  drawText(c, "KEYWORDS", 26, ly, `700 6.5px ${SANS}`, brand, "left", 104);
  ly += 10;
  meta.keywords.slice(0, 5).forEach((kw) => {
    wrapText(c, kw, `400 6.7px ${SANS}`, 104).slice(0, 2).forEach((ln) => {
      drawText(c, ln, 26, ly, `400 6.7px ${SANS}`, "#333333", "left", 104);
      ly += 9;
    });
  });
  ly += 8;
  drawRule(c, 26, ly, 128, "#d4dedd", 0.55);
  ly += 10;
  drawText(c, "CORRESPONDENCE", 26, ly, `700 6.2px ${SANS}`, brand, "left", 104);
  ly += 10;
  drawText(c, meta.authors[0] || meta.author, 26, ly, `600 6.6px ${SANS}`, "#222222", "left", 104);
  ly += 9.5;
  meta.affiliations.slice(0, 2).forEach((aff, idx) => {
    wrapText(c, `${idx + 1} ${aff}`, `400 6.2px ${SANS}`, 104).slice(0, 3).forEach((ln) => {
      if (ly < 580) drawText(c, ln, 26, ly, `400 6.2px ${SANS}`, "#555555", "left", 104);
      ly += 8.4;
    });
  });
  ly += 8;
  drawCheckForUpdatesBadge(c, 26, Math.min(606, ly), true);

  // Right column: Abstract + 1 | INTRODUCTION
  drawText(c, "Abstract", 148, cy, `700 9.6px ${SANS}`, "#111111", "left", 120);
  const absEnd = drawJustifiedParagraph(c, r.abstract.trim(), 148, cy + 15, 266, 11.4, `400 8.3px ${SERIF}`, "#181818", 22);
  const [p1] = buildIntroLead(meta, false);
  if (absEnd + 22 < 596) {
    drawRule(c, 148, absEnd + 7, 414, "#d4dedd", 0.65);
    drawText(c, "1  |  INTRODUCTION", 148, absEnd + 22, `700 7.8px ${SANS}`, brand, "left", 180);
    const maxL = Math.max(2, Math.floor((626 - (absEnd + 35)) / 10.6));
    drawJustifiedParagraph(c, p1, 148, absEnd + 35, 266, 10.6, `400 7.8px ${SERIF}`, "#1c1c1c", maxL);
  }

  drawPdfFooter(c, `${meta.venue} · ${meta.year}, ${meta.vol}, ${meta.articleNo} · wileyonlinelibrary.com (Simulated reprint)`, "1 of 10", brand, "#444444");
}

/* =====================================================================
 *  7. ACS PUBLICATIONS — Authentic ACS (ES&T / JACS / ACS Nano) Page 1
 * ===================================================================== */
function renderAcsPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
  rand: () => number,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);

  // Authentic slim ACS Publications navy/gold header bar
  c.fillStyle = "#003b6f";
  c.fillRect(0, 0, 440, 28);
  drawRule(c, 0, 28, 440, "#d4a017", 2.6);
  const acsSlug = deriveJournalSlug(meta.venue);
  drawText(c, `pubs.acs.org/${acsSlug}`, 26, 18, `500 7.4px ${SANS}`, "#f5e3a3", "left", 170);
  drawText(c, meta.articleType, 414, 18, `700 8px ${SANS}`, "#ffffff", "right", 140);

  drawText(c, meta.venue, 26, 46, `italic 600 9.4px ${SERIF}`, "#003b6f", "left", 280);
  drawText(c, `DOI: ${meta.doi}`, 414, 46, `400 6.4px ${SANS}`, "#555555", "right", 140);

  // Crisp bold sans ACS title
  let y = 70;
  const tFit = fitLines(c, meta.ctx.title, SANS, "700", 17, 11.5, 388, 66, 1.18);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#111111", "left", 388);
    y += tFit.size * 1.18;
  }

  // Authors + Affiliations
  y += 5;
  y = drawAuthorsLine(c, meta.authors, 26, y, 388, `600 9.1px ${SANS}`, `500 5.8px ${SANS}`, "#111111", "#003b6f", "number", false, 12.5);
  meta.affiliations.slice(0, 2).forEach((aff, idx) => {
    drawText(c, `${idx + 1} ${aff}`, 26, y, `italic 400 6.7px ${SERIF}`, "#444444", "left", 388);
    y += 9;
  });

  // Side-by-side ACS ABSTRACT + TOC GRAPHIC
  const boxY = Math.max(y + 10, 182);
  drawRule(c, 26, boxY, 414, "#d4a017", 0.9);
  const absEnd = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    26,
    boxY + 15,
    236,
    11.2,
    `400 8px ${SERIF}`,
    "#181818",
    19,
    0,
    { text: "ABSTRACT: ", fontCss: `700 7.6px ${SANS}`, color: "#003b6f" },
  );

  // TOC Graphic on right
  drawText(c, "TOC GRAPHIC", 278, boxY + 13, `700 6.2px ${SANS}`, "#003b6f", "left", 120);
  drawMiniSchematic(c, 278, boxY + 18, 136, 84, meta.brandColor || "#003b6f", "#003b6f", rand);
  drawText(c, `Received: ${meta.receivedDate}`, 278, boxY + 114, `400 6.1px ${SANS}`, "#555555", "left", 136);
  drawText(c, `Accepted: ${meta.dateDisplay}`, 278, boxY + 124, `600 6.1px ${SANS}`, "#003b6f", "left", 136);
  drawText(c, `KEYWORDS: ${meta.keywords.slice(0, 3).join(", ")}`, 278, boxY + 136, `400 6px ${SANS}`, "#444444", "left", 136);

  // Iconic ACS square-bullet 2-column INTRODUCTION
  const sy = Math.min(470, Math.max(absEnd + 12, boxY + 154));
  drawRule(c, 26, sy, 414, "#cccccc", 0.65);
  c.fillStyle = "#003b6f";
  c.fillRect(26, sy + 12, 5.2, 5.2);
  drawText(c, "INTRODUCTION", 35, sy + 17.5, `700 7.8px ${SANS}`, "#003b6f", "left", 160);
  const [p1, p2] = buildIntroLead(meta, false);
  const maxL = Math.max(3, Math.floor((624 - (sy + 30)) / 10.6));
  drawJustifiedParagraph(c, p1, 26, sy + 30, 186, 10.6, `400 7.7px ${SERIF}`, "#1a1a1a", maxL);
  drawJustifiedParagraph(c, p2, 228, sy + 17, 186, 10.6, `400 7.7px ${SERIF}`, "#1a1a1a", maxL + 1);

  drawPdfFooter(c, `© ${meta.year} American Chemical Society · ISSN ${meta.issn} (Simulated reprint)`, "A", "#d4a017", "#003b6f");
}

/* =====================================================================
 *  8. IEEE TRANSACTIONS — Authentic IEEEtran 2-column LaTeX Page 1
 * ===================================================================== */
function renderIeeePage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);

  // Iconic IEEEtran running header
  drawText(
    c,
    `${meta.venue.toUpperCase()}, VOL. ${meta.vol}, NO. ${meta.issue}, ${meta.monthName.toUpperCase()} ${meta.year}`,
    220,
    23,
    `400 6px ${SERIF}`,
    "#222222",
    "center",
    360,
  );
  drawText(c, "1", 414, 23, `400 6.6px ${SERIF}`, "#222222", "right", 20);

  // Large centered Times/Source Serif IEEE title
  let y = 52;
  const tFit = fitLines(c, meta.ctx.title, SERIF, "500", 18.8, 12, 388, 72, 1.18);
  for (const ln of tFit.lines) {
    drawText(c, ln, 220, y, `500 ${tFit.size}px ${SERIF}`, "#000000", "center", 388);
    y += tFit.size * 1.18;
  }

  // Centered authors with IEEE Member grades
  y += 9;
  const authText = meta.authors
    .map((a, i) => (i === meta.authors.length - 1 ? `${a}, Senior Member, IEEE` : i === 0 ? `${a}, Member, IEEE` : a))
    .join(", ");
  wrapText(c, authText, `400 9px ${SERIF}`, 366)
    .slice(0, 2)
    .forEach((ln) => {
      drawText(c, ln, 220, y, `400 9px ${SERIF}`, "#111111", "center", 366);
      y += 12;
    });

  // Immediate pure 2-column IEEEtran body
  const colY = Math.max(y + 16, 154);
  const colW = 186;
  const lx = 26;
  const rx = 228;

  // Left column: Bold-italic Abstract— + Index Terms— + I. INTRODUCTION + bottom-left footnote
  const absEndL = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    lx,
    colY,
    colW,
    10.1,
    `600 7.4px ${SERIF}`,
    "#111111",
    22,
    10,
    { text: "Abstract—", fontCss: `italic 700 7.4px ${SERIF}`, color: "#000000" },
  );

  const kwEndL = drawJustifiedParagraph(
    c,
    meta.keywords.join(", ") + ".",
    lx,
    absEndL + 5,
    colW,
    9.9,
    `600 7.2px ${SERIF}`,
    "#111111",
    6,
    10,
    { text: "Index Terms—", fontCss: `italic 700 7.2px ${SERIF}`, color: "#000000" },
  );

  const footY = 562;
  const [p1, p2] = buildIntroLead(meta, false);
  if (kwEndL + 22 < footY - 18) {
    drawText(c, "I. INTRODUCTION", lx + colW / 2, kwEndL + 15, `600 7.6px ${SERIF}`, "#000000", "center", colW);
    drawText(c, p1[0] || "U", lx, kwEndL + 40, `400 21px ${SERIF}`, "#000000", "left", 18);
    const maxL = Math.max(2, Math.floor((footY - (kwEndL + 27)) / 9.8));
    drawJustifiedParagraph(c, p1.slice(1), lx, kwEndL + 27, colW, 9.8, `400 7.3px ${SERIF}`, "#1a1a1a", maxL, 17, undefined, 2);
  }

  // Authentic IEEE bottom-left footnote rule
  drawRule(c, lx, footY, lx + 68, "#111111", 0.55);
  let fy = footY + 10;
  [
    `Manuscript received ${meta.receivedDate}; revised ${meta.revisedDate}; accepted ${meta.dateDisplay}.`,
    `${meta.authors.join(", ")} are with ${meta.affiliations[0]}.`,
    `Digital Object Identifier ${meta.doi}`,
  ].forEach((f) => {
    wrapText(c, f, `400 6px ${SERIF}`, colW)
      .slice(0, 2)
      .forEach((ln) => {
        if (fy < 632) drawText(c, ln, lx, fy, `400 6px ${SERIF}`, "#2c2c2c", "left", colW);
        fy += 7.8;
      });
  });

  // Right column: Authentic IEEEtran continuation (II. METHODOLOGY / A. Framework)
  drawJustifiedParagraph(c, p2, rx, colY, colW, 10.1, `400 7.4px ${SERIF}`, "#1a1a1a", 12, 10);
  const s2Y = colY + 128;
  drawText(c, "II. METHODOLOGY AND FORMULATION", rx + colW / 2, s2Y, `600 7.6px ${SERIF}`, "#000000", "center", colW);
  drawText(c, "A. Problem Formulation", rx, s2Y + 15, `italic 400 7.4px ${SERIF}`, "#000000", "left", colW);
  drawJustifiedParagraph(
    c,
    `To systematically evaluate ${meta.keywords[0]?.toLowerCase() || "the proposed model"}, we formulate a unified representation objective that balances local structural fidelity and global consistency across ${meta.field.toLowerCase()} benchmarks.`,
    rx,
    s2Y + 27,
    colW,
    10.1,
    `400 7.4px ${SERIF}`,
    "#1a1a1a",
    12,
    10,
  );
  drawText(c, "B. Experimental Validation", rx, s2Y + 132, `italic 400 7.4px ${SERIF}`, "#000000", "left", colW);
  drawJustifiedParagraph(
    c,
    `Extensive ablation studies and comparative evaluations confirm statistically significant gains in accuracy and stability. Full editorial decision metadata (MS ${meta.msId}) is archived on the reverse side.`,
    rx,
    s2Y + 144,
    colW,
    10.1,
    `400 7.4px ${SERIF}`,
    "#1a1a1a",
    12,
    10,
  );

  drawPdfFooter(c, `${meta.issn} © ${meta.year} IEEE (Simulated commemorative reprint)`, "PAGE 1", "#cccccc", "#444444");
}

/* =====================================================================
 *  9. ACM — Authentic acmart / sigconf proceedings Page 1
 * ===================================================================== */
function renderAcmPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);

  // Top acmart running header
  drawText(c, `${meta.venue}, Vol. ${meta.vol}, Article ${meta.articleNo}`, 26, 24, `400 6.5px ${SANS}`, "#333333", "left", 250);
  drawText(c, `Publication date: ${meta.monthShort} ${meta.year}`, 414, 24, `400 6.5px ${SANS}`, "#333333", "right", 140);
  drawRule(c, 26, 31, 414, "#111111", 0.65);

  // Left-aligned bold Linux Biolinum / Sans title
  let y = 58;
  const tFit = fitLines(c, meta.ctx.title, SANS, "700", 18, 11.5, 388, 68, 1.18);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#000000", "left", 388);
    y += tFit.size * 1.18;
  }

  // Authors uppercase + affiliation
  y += 9;
  drawText(c, meta.authors.join(", ").toUpperCase(), 26, y, `600 8.2px ${SANS}`, "#111111", "left", 388);
  drawText(c, meta.affiliations[0], 26, y + 11, `400 7px ${SANS}`, "#444444", "left", 388);

  // Full-width clean Abstract
  const ay = y + 28;
  const absEndAcm = drawJustifiedParagraph(c, r.abstract.trim(), 26, ay, 388, 11.3, `400 8.2px ${SERIF}`, "#181818", 18, 0);

  const ccsY = Math.min(460, absEndAcm + 14);
  drawRule(c, 26, ccsY - 8, 414, "#d0d0d0", 0.6);
  drawText(c, "CCS Concepts: ", 26, ccsY + 4, `700 7.1px ${SANS}`, "#000000", "left", 80);
  drawText(c, `• Computing methodologies → ${meta.field};`, 82, ccsY + 4, `400 7.1px ${SANS}`, "#222222", "left", 332);
  drawText(c, "Additional Key Words and Phrases: ", 26, ccsY + 16, `400 6.9px ${SANS}`, "#333333", "left", 160);
  drawText(c, meta.keywords.join(", "), 145, ccsY + 16, `400 6.9px ${SERIF}`, "#222222", "left", 269);

  drawText(c, "ACM Reference Format:", 26, ccsY + 30, `700 6.8px ${SANS}`, "#000000", "left", 140);
  drawJustifiedParagraph(
    c,
    `${meta.authors.join(", ")}. ${meta.year}. ${meta.ctx.title}. ${meta.venue} ${meta.vol}, Article ${meta.articleNo} (${meta.monthShort} ${meta.year}), 12 pages. https://doi.org/${meta.doi}`,
    26,
    ccsY + 40,
    388,
    9.2,
    `400 6.6px ${SERIF}`,
    "#333333",
    3,
  );
  drawRule(c, 26, ccsY + 62, 414, "#111111", 0.65);

  // 2-col ACM 1 INTRODUCTION
  const by = ccsY + 78;
  const [p1, p2] = buildIntroLead(meta, false);
  if (by < 595) {
    drawText(c, "1  INTRODUCTION", 26, by, `700 8.2px ${SANS}`, "#000000", "left", 186);
    const maxL = Math.max(2, Math.floor((626 - (by + 13)) / 10.4));
    drawJustifiedParagraph(c, p1, 26, by + 13, 186, 10.4, `400 7.5px ${SERIF}`, "#1a1a1a", maxL);
    drawJustifiedParagraph(c, p2, 228, by, 186, 10.4, `400 7.5px ${SERIF}`, "#1a1a1a", maxL + 1);
  }

  drawPdfFooter(c, `© ${meta.year} Association for Computing Machinery · ISSN ${meta.issn} (Simulated reprint)`, "1", "#cccccc", "#444444");
}

/* =====================================================================
 *  10. MDPI — Authentic MDPI (Remote Sensing / Buildings / Sustainability)
 * ===================================================================== */
function renderMdpiPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);

  // Authentic MDPI masthead: italic lowercase journal name + black MDPI box
  drawText(c, meta.venue.toLowerCase(), 26, 35, `italic 600 17.5px ${SERIF}`, "#111111", "left", 270);
  c.fillStyle = "#000000";
  c.fillRect(366, 18, 48, 18);
  drawText(c, "MDPI", 390, 30.2, `700 9.4px ${SANS}`, "#ffffff", "center", 44);
  drawRule(c, 26, 43, 414, "#111111", 0.9);

  drawText(c, meta.articleType, 26, 59, `italic 400 9px ${SERIF}`, "#222222", "left", 120);
  drawText(c, "OPEN ACCESS", 414, 59, `600 6.5px ${SANS}`, "#274857", "right", 100);

  // Bold MDPI serif title
  let y = 82;
  const tFit = fitLines(c, meta.ctx.title, SERIF, "700", 17, 11.5, 388, 66, 1.18);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SERIF}`, "#111111", "left", 388);
    y += tFit.size * 1.18;
  }

  // Authors + Affiliations
  y += 5;
  y = drawAuthorsLine(c, meta.authors, 26, y, 388, `700 9.2px ${SERIF}`, `500 5.8px ${SERIF}`, "#1a1a1a", "#274857", "number", false, 12.5);
  meta.affiliations.slice(0, 2).forEach((aff, idx) => {
    drawText(c, `${idx + 1} ${aff}`, 26, y, `400 6.5px ${SERIF}`, "#444444", "left", 388);
    y += 8.8;
  });

  drawRule(c, 26, y + 6, 414, "#cccccc", 0.65);
  const colY = y + 18;

  // Authentic MDPI Left narrow citation/metadata rail (104px)
  const mdpiMeta = [
    ["Citation:", `${meta.authors[0] || "Author"} (${meta.year}). ${meta.ctx.title.slice(0, 42)}... ${meta.venue}, ${meta.vol}(${meta.issue}), ${meta.articleNo}.`],
    ["Academic Editor:", meta.editor],
    ["Received:", meta.receivedDate],
    ["Revised:", meta.revisedDate],
    ["Accepted:", meta.dateDisplay],
    ["Published:", meta.dateDisplay],
    ["Copyright:", `© ${meta.year} by the authors. Licensee MDPI, Basel, Switzerland (CC BY 4.0).`],
  ];
  let ly = colY;
  mdpiMeta.forEach(([k, v]) => {
    if (ly > 610) return;
    drawText(c, k, 26, ly, `700 6.3px ${SANS}`, "#111111", "left", 104);
    ly += 8.2;
    wrapText(c, v, `400 6px ${SANS}`, 104).slice(0, 3).forEach((ln) => {
      if (ly < 622) drawText(c, ln, 26, ly, `400 6px ${SANS}`, "#444444", "left", 104);
      ly += 7.6;
    });
    ly += 3.5;
  });

  // Right wide column: Abstract + Keywords + 1. Introduction
  const absEnd = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    144,
    colY + 2,
    270,
    11.4,
    `400 8.3px ${SERIF}`,
    "#181818",
    20,
    0,
    { text: "Abstract: ", fontCss: `700 8.3px ${SERIF}`, color: "#111111" },
  );
  const kwEnd = drawJustifiedParagraph(
    c,
    meta.keywords.join("; "),
    144,
    absEnd + 8,
    270,
    10.4,
    `400 7.8px ${SERIF}`,
    "#222222",
    4,
    0,
    { text: "Keywords: ", fontCss: `700 7.8px ${SERIF}`, color: "#111111" },
  );
  const [p1] = buildIntroLead(meta, false);
  if (kwEnd + 22 < 606) {
    drawText(c, "1. Introduction", 144, kwEnd + 18, `700 8.8px ${SERIF}`, "#111111", "left", 200);
    const maxL = Math.max(2, Math.floor((626 - (kwEnd + 31)) / 10.6));
    drawJustifiedParagraph(c, p1, 144, kwEnd + 31, 270, 10.6, `400 7.8px ${SERIF}`, "#1a1a1a", maxL, 10);
  }

  drawPdfFooter(c, `${meta.venue} ${meta.year}, ${meta.vol}, ${meta.articleNo} · https://doi.org/${meta.doi} (Simulated)`, "1 of 12", "#274857", "#444444");
}

/* =====================================================================
 *  11. OPENREVIEW — Authentic NeurIPS / ICLR / ICML LaTeX Page 1
 * ===================================================================== */
function renderOpenReviewPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);

  drawText(c, `Published as a conference paper at ${meta.venue} · ${meta.articleType}`, 26, 24, `400 6.7px ${SANS}`, "#555555", "left", 340);
  drawText(c, meta.msId, 414, 24, `600 6.7px ${MONO}`, "#8c1d2c", "right", 60);

  // Iconic NeurIPS / ICLR thick-top & thin-bottom title rule sandwich
  drawRule(c, 34, 46, 406, "#111111", 2.8);
  const tFit = fitLines(c, meta.ctx.title, SERIF, "700", 17.2, 11.5, 360, 72, 1.18);
  let y = 73;
  for (const ln of tFit.lines) {
    drawText(c, ln, 220, y, `700 ${tFit.size}px ${SERIF}`, "#000000", "center", 360);
    y += tFit.size * 1.18;
  }
  const barBot = y - 6;
  drawRule(c, 34, barBot, 406, "#111111", 0.9);

  // Centered bold authors & affiliation
  y = barBot + 22;
  drawText(c, meta.authors.join("    "), 220, y, `700 9.2px ${SERIF}`, "#111111", "center", 360);
  drawText(c, meta.affiliations[0], 220, y + 12.5, `400 7.5px ${SERIF}`, "#333333", "center", 350);
  drawText(c, `${meta.field}  ·  ${meta.dateDisplay}`, 220, y + 24, `400 6.9px ${MONO}`, "#666666", "center", 340);

  // Iconic NeurIPS centered "Abstract" with wide symmetric indents
  const ay = y + 48;
  drawText(c, "Abstract", 220, ay, `700 10.2px ${SERIF}`, "#000000", "center", 120);
  const absEnd = drawJustifiedParagraph(c, r.abstract.trim(), 64, ay + 16, 312, 11.6, `400 8.3px ${SERIF}`, "#141414", 20);

  // 1 Introduction
  const iy = Math.min(570, absEnd + 22);
  const [p1] = buildIntroLead(meta, false);
  if (iy < 580) {
    drawText(c, "1  Introduction", 34, iy, `700 9.8px ${SERIF}`, "#000000", "left", 160);
    const maxL = Math.max(2, Math.floor((626 - (iy + 16)) / 11));
    drawJustifiedParagraph(c, p1, 34, iy + 16, 372, 11, `400 8px ${SERIF}`, "#1a1a1a", maxL);
  }

  drawPdfFooter(c, `${meta.venue} · ${meta.articleType} · Simulated commemorative reprint`, "1", "#cccccc", "#555555");
}

/* =====================================================================
 *  12. 中文核心期刊 — Authentic CNKI published Chinese journal Page 1
 * ===================================================================== */
function renderChineseJournalPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);
  const cnRed = meta.brandColor || "#a61b1b";

  // Authentic CNKI 3-part bilingual masthead
  drawText(c, `第 ${meta.vol} 卷  第 ${meta.issue} 期`, 26, 25, `500 7px ${CN}`, "#333333", "left", 100);
  drawText(c, `${meta.year} 年 ${parseInt((r.date || "2026-12-20").slice(5, 7), 10)} 月`, 26, 35, `400 6.6px ${CN}`, "#555555", "left", 100);

  drawText(c, meta.venue, 220, 29, `700 13.5px ${SERIF}`, cnRed, "center", 210);
  drawText(c, meta.enName, 220, 39.5, `500 5.6px ${SANS}`, "#555555", "center", 210);

  drawText(c, `Vol. ${meta.vol}  No. ${meta.issue}`, 414, 25, `400 6.6px ${SERIF}`, "#333333", "right", 100);
  drawText(c, `${meta.monthShort} ${meta.year}`, 414, 35, `400 6.4px ${SERIF}`, "#555555", "right", 100);

  // Iconic CNKI thick + thin double rule
  drawRule(c, 26, 46, 414, "#111111", 1.7);
  drawRule(c, 26, 49, 414, "#111111", 0.55);

  // Column tag & DOI
  drawText(c, `【${meta.articleType}】`, 22, 63, `700 7.4px ${CN}`, cnRed, "left", 96);
  drawText(c, `DOI: ${meta.doi}`, 414, 63, `400 6.4px ${MONO}`, "#444444", "right", 220);

  // Centered bold Chinese headline
  let y = 90;
  const tFit = fitLines(c, meta.ctx.title, CN, "700", 16.8, 11.5, 376, 60, 1.3);
  for (const ln of tFit.lines) {
    drawText(c, ln, 220, y, `700 ${tFit.size}px ${CN}`, "#111111", "center", 376);
    y += tFit.size * 1.3;
  }

  // Centered authors & affiliation
  y += 3;
  y = drawAuthorsLine(c, meta.authors, 30, y, 380, `500 9.4px ${CN}`, `500 5.8px ${CN}`, "#111111", "#333333", "number", true, 13.5);
  drawText(c, `（1. ${meta.affiliations[0]}）`, 220, y, `400 7.1px ${CN}`, "#444444", "center", 376);

  // Indented CNKI Abstract & Keywords block
  const ay = y + 20;
  const absEnd = drawJustifiedParagraph(
    c,
    r.abstract.trim(),
    38,
    ay,
    364,
    12.6,
    `400 8px ${CN}`,
    "#181818",
    16,
    0,
    { text: "摘　要：", fontCss: `700 8px ${CN}`, color: "#111111" },
  );
  const kwEndCn = drawJustifiedParagraph(
    c,
    meta.keywords.join("；"),
    38,
    absEnd + 4,
    364,
    12,
    `400 7.6px ${CN}`,
    "#222222",
    3,
    0,
    { text: "关键词：", fontCss: `700 7.6px ${CN}`, color: "#111111" },
  );
  const metaLineY = kwEndCn + 4;
  drawText(c, `中图分类号：TU984 / TP391　　文献标志码：A　　文章编号：${meta.issn}(${meta.year})0${meta.issue}-0001-08`, 38, metaLineY, `400 6.6px ${CN}`, "#444444", "left", 364);
  drawRule(c, 26, metaLineY + 10, 414, "#111111", 0.65);

  // Authentic 2-column Chinese journal text preview + bottom-left CNKI footnote
  const by = metaLineY + 25;
  const footY = 592;
  const [p1, p2] = buildIntroLead(meta, true);
  if (by < 560) {
    drawText(c, "1　引　言", 26, by, `700 9.2px ${CN}`, "#111111", "left", 180);
    const maxL = Math.max(2, Math.floor((footY - (by + 15)) / 11.8));
    drawJustifiedParagraph(c, p1, 26, by + 15, 186, 11.8, `400 7.7px ${CN}`, "#1a1a1a", maxL, 15);
    const maxR = Math.max(2, Math.floor((630 - by) / 11.8));
    drawJustifiedParagraph(c, p2, 228, by, 186, 11.8, `400 7.7px ${CN}`, "#1a1a1a", maxR, 15);
  }

  drawRule(c, 26, footY, 128, "#111111", 0.5);
  drawText(c, `收稿日期：${meta.receivedDate}；录用日期：${meta.cnDate}`, 26, footY + 10, `400 6.2px ${CN}`, "#444444", "left", 240);
  drawText(c, `作者简介：${meta.authors[0] || meta.author}，${meta.affiliations[0]}。`, 26, footY + 20, `400 6.2px ${CN}`, "#444444", "left", 260);
  drawPdfFooter(c, `ISSN ${meta.issn} · ${meta.venue}（模拟纪念排版，非官方刊出）`, `第 1 页`, cnRed, "#555555");
}

/* =====================================================================
 *  13. 恶搞顶刊 (PARODY) — Spoof layouts for Rubbish / Scence / Elsefear / Sell / 水刊学报
 * ===================================================================== */
function drawParodyBadge(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  topText: string,
  bottomText: string,
  accent: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.14);
  c.strokeStyle = accent;
  c.lineWidth = 1.4;
  c.strokeRect(-42, -13, 84, 26);
  c.lineWidth = 0.5;
  c.strokeRect(-39.5, -10.5, 79, 21);
  c.fillStyle = "rgba(255,255,255,0.92)";
  c.fillRect(-39, -10, 78, 20);
  drawText(c, topText, 0, -1, `700 6.2px ${MONO}`, accent, "center", 74);
  drawText(c, bottomText, 0, 7.5, `600 5.1px ${SANS}`, "#333333", "center", 74);
  c.restore();
}

function renderParodyPage1(
  c: CanvasRenderingContext2D,
  r: RenderRecord,
  meta: ResolvedMeta,
) {
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, 440, 660);

  const venueRaw = meta.venue || "Rubbish";
  const lower = venueRaw.toLowerCase();
  const isZh = /[\u4e00-\u9fff]/.test(venueRaw);
  const isElsefear = lower.includes("elsefear");
  const isScence = lower.includes("scence");
  const isSell = lower === "sell" || lower.startsWith("sell ");
  const accent = meta.brandColor || "#dc2626";

  // 1) Chinese parody journal (CNKI spoof: 水刊学报 / 摸鱼科学 / 凌晨三点研究 / 导师说行就行)
  if (isZh) {
    drawText(c, "第 404 卷  第 99 期", 26, 25, `500 7px ${CN}`, "#333333", "left", 110);
    drawText(c, `${meta.year} 年 13 月（截稿前夜特刊）`, 26, 35, `400 6.2px ${CN}`, "#666666", "left", 130);

    drawText(c, venueRaw, 220, 29, `700 14px ${SERIF}`, accent, "center", 200);
    drawText(c, meta.enName || "JOURNAL OF PURE SLACKING", 220, 39.5, `500 5.4px ${SANS}`, "#555555", "center", 210);

    drawText(c, "寝室核心 · 宿舍第一", 414, 25, `700 6.6px ${CN}`, accent, "right", 110);
    drawText(c, "影响因子：-0.42 (Q4 Pro)", 414, 35, `400 6.1px ${CN}`, "#555555", "right", 120);

    drawRule(c, 26, 46, 414, "#111111", 1.8);
    drawRule(c, 26, 49.2, 414, accent, 0.7);

    drawText(c, "【特邀水文 · 三秒终审】", 26, 63, `700 7.4px ${CN}`, accent, "left", 140);
    drawText(c, `DOI: ${meta.doi}`, 414, 63, `400 6.2px ${MONO}`, "#444444", "right", 230);

    let y = 90;
    const tFit = fitLines(c, meta.ctx.title, CN, "700", 16.5, 11.2, 376, 60, 1.3);
    for (const ln of tFit.lines) {
      drawText(c, ln, 220, y, `700 ${tFit.size}px ${CN}`, "#111111", "center", 376);
      y += tFit.size * 1.3;
    }

    y += 3;
    y = drawAuthorsLine(c, meta.authors, 30, y, 380, `500 9.4px ${CN}`, `500 5.8px ${CN}`, "#111111", "#333333", "number", true, 13.5);
    drawText(c, `（1. ${meta.affiliations[0]}；2. 凌晨三点冰美式联合实验室）`, 220, y, `400 7px ${CN}`, "#444444", "center", 380);

    const ay = y + 20;
    const absEnd = drawJustifiedParagraph(
      c,
      r.abstract.trim(),
      38,
      ay,
      364,
      12.6,
      `400 8px ${CN}`,
      "#181818",
      14,
      0,
      { text: "瞎编摘要：", fontCss: `700 8px ${CN}`, color: accent },
    );
    const kwEnd = drawJustifiedParagraph(
      c,
      [...meta.keywords.slice(0, 3), "能跑就行", "seed=42"].join("；"),
      38,
      absEnd + 4,
      364,
      12,
      `400 7.6px ${CN}`,
      "#222222",
      3,
      0,
      { text: "水文关键词：", fontCss: `700 7.6px ${CN}`, color: "#111111" },
    );
    const metaLineY = kwEnd + 4;
    drawText(c, `中图分类号：H2O-250　　文献标志码：玄　　审稿人二号：已睡着`, 38, metaLineY, `400 6.6px ${CN}`, "#555555", "left", 364);
    drawRule(c, 26, metaLineY + 10, 414, "#111111", 0.65);

    const by = metaLineY + 25;
    const footY = 588;
    const p1 = `在截稿倒计时 00:00:02 的高压环境下，${meta.field}领域的研究人员普遍面临咖啡因耗尽与显卡报警的双重挑战。本研究在充分查阅了昨天晚上刚下载但还没来得及打开的 87 篇文献后，果断采用「在我电脑上能跑」范式，取得了令人震惊的随机种子突破。`;
    const p2 = `经本刊特聘审稿人一号（作者本人妈妈）以及审稿人二号（刚睡醒的室友）双盲快速合议，一致认为本文排版工整、标点齐全、字数达标，虽然图表看起来像画图软件手绘的，但依然具备极高的水刊纪念价值，特此火速录用。`;
    if (by < 555) {
      drawText(c, "1　凑字数引言", 26, by, `700 9.2px ${CN}`, "#111111", "left", 180);
      const maxL = Math.max(2, Math.floor((footY - (by + 15)) / 11.8));
      drawJustifiedParagraph(c, p1, 26, by + 15, 186, 11.8, `400 7.7px ${CN}`, "#1a1a1a", maxL, 15);
      const maxR = Math.max(2, Math.floor((626 - by) / 11.8));
      drawJustifiedParagraph(c, p2, 228, by, 186, 11.8, `400 7.7px ${CN}`, "#1a1a1a", maxR, 15);
    }

    drawParodyBadge(c, 372, 108, "H2O CERTIFIED", "导师说行就行", accent);
    drawRule(c, 26, footY, 150, "#111111", 0.5);
    drawText(c, `收稿日期：23:59:58；录用日期：23:59:59（秒拒改秒录）`, 26, footY + 10, `400 6.2px ${CN}`, "#444444", "left", 260);
    drawText(c, `基金项目：国家熬夜自然科学基金（资助金额：0 元，自费冰美式）`, 26, footY + 20, `400 6.2px ${CN}`, "#444444", "left", 290);
    drawPdfFooter(c, `ISSN ${meta.issn} · ${venueRaw}（纯属恶搞娱乐 · 祝你真发顶刊）`, "第 1 页", accent, "#555555");
    return;
  }

  // 2) Elsefear (Elsevier ScienceDirect parody)
  if (isElsefear) {
    drawText(c, `Elsefear 404 (${meta.year}) 100001-LOL`, 26, 20, `400 6.8px ${SANS}`, "#555555", "left", 240);
    drawRule(c, 26, 26, 414, "#d4d4d4", 0.5);

    // Left faux-tree badge
    c.strokeStyle = "#ea580c";
    c.lineWidth = 1.2;
    c.strokeRect(26, 36, 56, 62);
    drawText(c, "ELSEFEAR", 54, 62, `700 8.5px ${SERIF}`, "#ea580c", "center", 50);
    drawText(c, "NON SOLUS", 54, 72, `400 5.2px ${SANS}`, "#666666", "center", 50);
    drawText(c, "(NO SLEEP)", 54, 81, `600 4.8px ${MONO}`, "#ea580c", "center", 50);

    // Center banner
    drawText(c, "Contents lists available at SciencePanic", 220, 46, `400 7.2px ${SANS}`, "#444444", "center", 210);
    drawText(c, venueRaw, 220, 68, `700 18px ${SERIF}`, "#111111", "center", 210);
    drawText(c, "journal homepage: elsefear / locate / crying", 220, 84, `400 6.4px ${SANS}`, "#555555", "center", 210);

    // Right cover tile
    c.fillStyle = "#ea580c";
    c.fillRect(358, 36, 56, 62);
    drawText(c, "PANIC", 386, 58, `700 9.5px ${SANS}`, "#ffffff", "center", 48);
    drawText(c, "EDITION", 386, 69, `500 6px ${SANS}`, "#ffedd5", "center", 48);
    drawText(c, "APC: $9999", 386, 86, `600 5.4px ${MONO}`, "#ffffff", "center", 50);

    drawRule(c, 26, 106, 414, "#111111", 1);

    let y = 128;
    const tFit = fitLines(c, meta.ctx.title, SERIF, "700", 15.5, 10.5, 386, 54, 1.24);
    for (const ln of tFit.lines) {
      drawText(c, ln, 26, y, `700 ${tFit.size}px ${SERIF}`, "#111111", "left", 386);
      y += tFit.size * 1.24;
    }
    y += 4;
    y = drawAuthorsLine(c, meta.authors, 26, y, 386, `400 9px ${SERIF}`, `400 5.8px ${SANS}`, "#111111", "#ea580c", "letter", false, 13);
    drawText(c, `a ${meta.affiliations[0]}  ·  b Department of Last-Minute Revisions`, 26, y, `italic 400 6.8px ${SERIF}`, "#555555", "left", 386);

    drawParodyBadge(c, 372, 162, "0 TYPOS", "CHECKED", "#ea580c");

    const boxY = y + 18;
    drawRule(c, 26, boxY, 414, "#111111", 0.8);
    drawText(c, "P A N I C   I N F O", 26, boxY + 14, `700 6.8px ${SANS}`, "#111111", "left", 110);
    drawRule(c, 26, boxY + 19, 136, "#999999", 0.5);
    drawText(c, "Article panic history:", 26, boxY + 30, `600 6.4px ${SANS}`, "#333333", "left", 110);
    drawText(c, "Submitted 23:59:58", 26, boxY + 40, `400 6.3px ${SANS}`, "#555555", "left", 110);
    drawText(c, "Desk-accepted 23:59:59", 26, boxY + 50, `400 6.3px ${SANS}`, "#555555", "left", 110);
    drawText(c, "Reviewer #2: Asleep", 26, boxY + 60, `400 6.3px ${SANS}`, "#ea580c", "left", 110);
    drawText(c, "Keywords:", 26, boxY + 76, `600 6.4px ${SANS}`, "#333333", "left", 110);
    drawJustifiedParagraph(c, [...meta.keywords.slice(0, 3), "Seed 42", "Iced Americano"].join(", "), 26, boxY + 86, 110, 9.5, `400 6.2px ${SANS}`, "#555555", 6);

    drawText(c, "A B S T R A C T", 152, boxY + 14, `700 6.8px ${SANS}`, "#111111", "left", 260);
    drawRule(c, 152, boxY + 19, 414, "#999999", 0.5);
    const absEnd = drawJustifiedParagraph(c, r.abstract.trim(), 152, boxY + 31, 262, 11.4, `400 7.7px ${SERIF}`, "#1a1a1a", 16);
    const ruleEnd = Math.max(boxY + 142, absEnd + 10);
    drawRule(c, 26, ruleEnd, 414, "#111111", 0.8);

    const by = ruleEnd + 18;
    if (by < 580) {
      drawText(c, "1. Introduction (Written at 3:14 AM)", 26, by, `700 8.5px ${SERIF}`, "#111111", "left", 186);
      const maxL = Math.max(2, Math.floor((620 - (by + 14)) / 10.6));
      drawJustifiedParagraph(
        c,
        `Submitting to ${venueRaw} required reformatting references 14 times and converting every figure into 600 DPI TIFF files that crashed PowerPoint twice. Fortunately, our p-value landed at 0.0499 right before the deadline.`,
        26,
        by + 14,
        186,
        10.6,
        `400 7.4px ${SERIF}`,
        "#1a1a1a",
        maxL,
      );
      drawJustifiedParagraph(
        c,
        `All experiments were conducted on a single overheating laptop balanced on two textbooks. Reproducibility is guaranteed provided the reader uses the exact same room humidity and lucky mug.`,
        228,
        by + 2,
        186,
        10.6,
        `400 7.4px ${SERIF}`,
        "#1a1a1a",
        maxL,
      );
    }
    drawPdfFooter(c, `DOI: ${meta.doi} · Elsefear B.V. (Parody Edition — Not Real Elsevier)`, "1", "#ea580c", "#555555");
    return;
  }

  // 3) Scence (Science / AAAS parody)
  if (isScence) {
    drawText(c, "Scence", 26, 36, `700 22px ${SERIF}`, "#b91c1c", "left", 140);
    drawText(c, "AAAAAH!", 414, 32, `700 11px ${SANS}`, "#111111", "right", 100);
    drawText(c, "American Association for Almost Acceptable Science", 414, 42, `400 5.5px ${SANS}`, "#666666", "right", 200);
    drawRule(c, 26, 48, 414, "#b91c1c", 2);

    drawText(c, "QUESTIONABLE RESEARCH  |  REPORT?", 26, 62, `700 7.2px ${SANS}`, "#b91c1c", "left", 220);
    drawText(c, "IMPACT FACTOR: -0.42 (Q4 PRO MAX)", 414, 62, `600 6.2px ${MONO}`, "#555555", "right", 180);

    let y = 88;
    const tFit = fitLines(c, meta.ctx.title, SERIF, "700", 17.5, 11.5, 386, 62, 1.2);
    for (const ln of tFit.lines) {
      drawText(c, ln, 26, y, `700 ${tFit.size}px ${SERIF}`, "#111111", "left", 386);
      y += tFit.size * 1.2;
    }
    y += 5;
    y = drawAuthorsLine(c, meta.authors, 26, y, 386, `600 8.8px ${SANS}`, `500 5.6px ${SANS}`, "#111111", "#b91c1c", "number", false, 13);
    drawText(c, `1 ${meta.affiliations[0]}  ·  *Corresponding author (please don't email).`, 26, y, `400 6.5px ${SANS}`, "#555555", "left", 386);

    drawParodyBadge(c, 368, 130, "TRUST ME BRO", "PEER VIBED", "#b91c1c");

    const ay = y + 18;
    c.fillStyle = "#fef2f2";
    c.fillRect(26, ay - 6, 388, 128);
    c.fillStyle = "#b91c1c";
    c.fillRect(26, ay - 6, 3, 128);
    drawText(c, "EDITOR'S SUMMARY (DID NOT READ PAST PAGE 1)", 36, ay + 6, `700 6.4px ${SANS}`, "#b91c1c", "left", 360);
    drawJustifiedParagraph(c, r.abstract.trim(), 36, ay + 19, 370, 11.6, `600 8px ${SANS}`, "#1f2937", 9);

    const by = ay + 140;
    if (by < 580) {
      const maxL = Math.max(3, Math.floor((622 - by) / 10.8));
      drawJustifiedParagraph(
        c,
        `In a bold leap for ${meta.field}, the authors noticed that squinting at the scatter plot from across the room makes the trend look remarkably linear (R² = 0.99 if you delete 11 inconvenient outliers).`,
        26,
        by,
        184,
        10.8,
        `400 7.6px ${SERIF}`,
        "#1a1a1a",
        maxL,
      );
      drawJustifiedParagraph(
        c,
        `Reviewer #1 enthusiastically endorsed the manuscript while asking whether the authors had eaten lunch. Reviewer #2 left a 4-page critique that was accidentally routed to the spam folder and treated as a thumbs-up.`,
        228,
        by,
        184,
        10.8,
        `400 7.6px ${SERIF}`,
        "#1a1a1a",
        maxL,
      );
    }
    drawPdfFooter(c, `Scence · DOI: ${meta.doi} · Parody Spoof Edition`, "1", "#b91c1c", "#555555");
    return;
  }

  // 4) Sell (Cell Press parody)
  if (isSell) {
    c.fillStyle = "#047857";
    c.fillRect(26, 22, 66, 28);
    drawText(c, "Sell", 59, 41, `700 17px ${SERIF}`, "#ffffff", "center", 60);
    drawText(c, "Paid Article ($9,999 APC Cleared)", 102, 34, `700 8px ${SANS}`, "#047857", "left", 220);
    drawText(c, "OPEN WALLET ACCESS · INSTANT PROOF", 102, 44, `600 5.8px ${MONO}`, "#555555", "left", 220);
    drawRule(c, 26, 58, 414, "#047857", 1.6);

    let y = 82;
    const tFit = fitLines(c, meta.ctx.title, SANS, "700", 16.5, 11, 386, 56, 1.22);
    for (const ln of tFit.lines) {
      drawText(c, ln, 26, y, `700 ${tFit.size}px ${SANS}`, "#111111", "left", 386);
      y += tFit.size * 1.22;
    }
    y += 4;
    y = drawAuthorsLine(c, meta.authors, 26, y, 386, `500 8.8px ${SANS}`, `500 5.6px ${SANS}`, "#111111", "#047857", "number", false, 13);
    drawText(c, `1 ${meta.affiliations[0]}`, 26, y, `400 6.6px ${SANS}`, "#555555", "left", 386);

    drawParodyBadge(c, 370, 128, "APC CLEARED", "THANK YOU $$", "#047857");

    const boxY = y + 18;
    c.fillStyle = "#ecfdf5";
    c.fillRect(26, boxY, 174, 152);
    drawRule(c, 26, boxY, 200, "#047857", 1.8);
    drawText(c, "Highlights (Totally Real)", 34, boxY + 14, `700 7.4px ${SANS}`, "#047857", "left", 160);
    drawJustifiedParagraph(c, "• Wire transfer confirmed in 0.4s\n• Plots drawn in MS Paint at 2 AM\n• Zero error bars were harmed\n• Supervisor said 'looks fine'", 34, boxY + 28, 158, 11.2, `400 7px ${SANS}`, "#1f2937", 10);

    c.strokeStyle = "#a7f3d0";
    c.lineWidth = 1;
    c.strokeRect(212, boxY, 202, 152);
    drawText(c, "Graphical Abstract (MS Paint)", 220, boxY + 14, `700 7.2px ${SANS}`, "#047857", "left", 186);
    // Cute goofy stick-chart inside Graphical Abstract box
    c.strokeStyle = "#047857";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(230, boxY + 122);
    c.lineTo(394, boxY + 122);
    c.moveTo(230, boxY + 122);
    c.lineTo(230, boxY + 34);
    c.stroke();
    c.strokeStyle = "#dc2626";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(236, boxY + 114);
    c.lineTo(278, boxY + 96);
    c.lineTo(320, boxY + 104);
    c.lineTo(384, boxY + 42);
    c.stroke();
    drawText(c, "Coffee -> Magic -> Accepted!", 312, boxY + 138, `600 6.5px ${MONO}`, "#047857", "center", 180);

    const sy = boxY + 170;
    drawText(c, "SUMMARY", 26, sy, `700 7.8px ${SANS}`, "#047857", "left", 120);
    const maxL = Math.max(4, Math.floor((620 - (sy + 14)) / 11.4));
    drawJustifiedParagraph(c, r.abstract.trim(), 26, sy + 14, 388, 11.4, `400 7.9px ${SERIF}`, "#1a1a1a", maxL);
    drawPdfFooter(c, `Sell Press · DOI: ${meta.doi} · Parody Edition`, "1", "#047857", "#555555");
    return;
  }

  // 5) Default English Parody (Rubbish / Rubbish Communications / Irreproducible / Ctrl+C & Ctrl+V / PNAS / arXiv Mom)
  const mastheadWord = lower === "rubbish" ? "rubbish" : venueRaw;
  c.fillStyle = "#111111";
  c.fillRect(26, 20, 388, 3.2);
  drawText(c, mastheadWord, 26, 46, `700 ${mastheadWord.length > 18 ? 13.5 : 22}px ${SERIF}`, "#111111", "left", 270);

  // GARBAGE ACCESS pill
  c.fillStyle = accent;
  c.fillRect(322, 29, 92, 16);
  drawText(c, "GARBAGE ACCESS", 368, 39.5, `700 6.5px ${SANS}`, "#ffffff", "center", 86);
  drawText(c, `Impact Factor: 0.0001 (Q4+)  ·  DOI: ${meta.doi}`, 26, 58, `500 6.2px ${MONO}`, "#555555", "left", 388);
  drawRule(c, 26, 64, 414, "#d4d4d4", 0.7);

  drawText(c, "ARTICLE  ·  FAST-TRACKED BY VIBES", 26, 78, `700 7px ${SANS}`, accent, "left", 240);

  let y = 102;
  const tFit = fitLines(c, meta.ctx.title, SERIF, "700", 17.2, 11.2, 386, 64, 1.22);
  for (const ln of tFit.lines) {
    drawText(c, ln, 26, y, `700 ${tFit.size}px ${SERIF}`, "#111111", "left", 386);
    y += tFit.size * 1.22;
  }
  y += 5;
  y = drawAuthorsLine(c, meta.authors, 26, y, 386, `600 8.8px ${SANS}`, `500 5.6px ${SANS}`, "#111111", accent, "number", false, 13);
  drawText(c, `1 ${meta.affiliations[0]}  ·  Reviewer #1: Mom (Accept)  ·  Reviewer #2: Fell asleep`, 26, y, `400 6.5px ${SANS}`, "#555555", "left", 386);

  drawParodyBadge(c, 368, 132, "WORKS ON", "MY MACHINE", accent);

  // Bold Nature-style lead abstract
  const ay = y + 18;
  c.fillStyle = "#f9fafb";
  c.fillRect(26, ay - 6, 388, 128);
  drawRule(c, 26, ay - 6, 414, accent, 1.4);
  const absEnd = drawJustifiedParagraph(c, r.abstract.trim(), 34, ay + 10, 372, 11.8, `600 8.1px ${SERIF}`, "#111111", 9);
  const by = Math.max(ay + 136, absEnd + 18);

  if (by < 580) {
    const maxL = Math.max(3, Math.floor((618 - by) / 10.8));
    drawJustifiedParagraph(
      c,
      `Despite decades of serious scholarship in ${meta.field}, nobody had previously tried running the script at 3:00 AM with random seed 42 and calling it a day. Here we show that adding two bold gradients to a bar chart increases perceived novelty by 400%.`,
      26,
      by,
      184,
      10.8,
      `400 7.6px ${SERIF}`,
      "#1a1a1a",
      maxL,
    );
    drawJustifiedParagraph(
      c,
      `All code and datasets are available 'upon reasonable request', which in academic tradition means the zip file is somewhere on a broken USB drive from 2021. Correspondence and meme requests should be addressed to the first author.`,
      228,
      by,
      184,
      10.8,
      `400 7.6px ${SERIF}`,
      "#1a1a1a",
      maxL,
    );
  }

  drawPdfFooter(c, `${venueRaw} · Vol. 404, Issue 99 · Parody Commemorative Reprint`, "1", accent, "#555555");
}

/* =====================================================================
 *  BACK PAGE: Official Acceptance Decision Letter + Chinese Round Seal!
 * ===================================================================== */
function drawChineseRoundSeal(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  year: string,
  paper: string,
  rand: () => number,
) {
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.08);
  c.globalAlpha = 0.84;
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 2.4;
  c.beginPath();
  c.arc(0, 0, 40, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 0.75;
  c.beginPath();
  c.arc(0, 0, 36, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const outer = ((i * 72 - 90) * Math.PI) / 180;
    const inner = ((i * 72 - 54) * Math.PI) / 180;
    if (i === 0) c.moveTo(Math.cos(outer) * 10, Math.sin(outer) * 10);
    else c.lineTo(Math.cos(outer) * 10, Math.sin(outer) * 10);
    c.lineTo(Math.cos(inner) * 4, Math.sin(inner) * 4);
  }
  c.closePath();
  c.fill();
  const chars = "学术好运纪念专用章".split("");
  const startAngle = -Math.PI * 1.16;
  const endAngle = Math.PI * 0.16;
  const step = (endAngle - startAngle) / (chars.length - 1);
  c.font = `700 9.2px ${CN}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  chars.forEach((ch, idx) => {
    const ang = startAngle + idx * step;
    c.save();
    c.rotate(ang + Math.PI / 2);
    c.fillText(ch, 0, -28.5);
    c.restore();
  });
  c.textBaseline = "alphabetic";
  drawText(c, `模拟纪念 · ${year}`, 0, 20, `600 6.3px ${CN}`, color, "center", 44);
  c.globalAlpha = 0.45;
  c.fillStyle = paper;
  for (let i = 0; i < 420; i++) {
    const rx = (rand() - 0.5) * 84;
    const ry = (rand() - 0.5) * 84;
    if (rx * rx + ry * ry < 42 * 42) c.fillRect(rx, ry, rand() * 1.2, rand() * 0.9);
  }
  c.restore();
}

function drawEnglishRoundSeal(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  year: string,
  paper: string,
  rand: () => number,
) {
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.12);
  c.globalAlpha = 0.85;
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 2.1;
  c.beginPath();
  c.arc(0, 0, 38, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 0.7;
  c.beginPath();
  c.arc(0, 0, 33.5, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 22, 0, Math.PI * 2);
  c.stroke();
  drawText(c, "ACCEPTED", 0, 2, `700 7.6px ${SANS}`, color, "center", 42);
  drawText(c, `★ ${year} ★`, 0, 11.5, `600 5.6px ${MONO}`, color, "center", 36);
  drawText(c, "SIMULATED", 0, -7.5, `600 5px ${MONO}`, color, "center", 36);
  // Arc text along ring
  const arcTxt = "COMMEMORATIVE  ·  SIMULATED  ·";
  const chars = arcTxt.split("");
  const step = (Math.PI * 1.92) / chars.length;
  c.font = `700 5.2px ${MONO}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  chars.forEach((ch, idx) => {
    const ang = -Math.PI * 0.96 + idx * step;
    c.save();
    c.rotate(ang + Math.PI / 2);
    c.fillText(ch, 0, -28);
    c.restore();
  });
  c.textBaseline = "alphabetic";
  c.globalAlpha = 0.42;
  c.fillStyle = paper;
  for (let i = 0; i < 360; i++) {
    const rx = (rand() - 0.5) * 80;
    const ry = (rand() - 0.5) * 80;
    if (rx * rx + ry * ry < 39 * 39) c.fillRect(rx, ry, rand() * 1.1, rand() * 0.85);
  }
  c.restore();
}

function drawSignature(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string,
  rand: () => number,
) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 1.1;
  c.lineCap = "round";
  c.beginPath();
  let px = x;
  let py = y + 3;
  c.moveTo(px, py);
  const loops = 5 + Math.floor(rand() * 3);
  for (let i = 0; i < loops; i++) {
    const step = (width * 0.72) / loops;
    c.bezierCurveTo(
      px + step * 0.3,
      y - 10 - rand() * 7 + (i % 2 ? 12 : 0),
      px + step * 0.75,
      y + 8 + rand() * 5 - (i % 2 ? 10 : 0),
      px + step,
      y + (rand() - 0.5) * 6,
    );
    px += step;
  }
  c.quadraticCurveTo(px + width * 0.14, y + 6, x + width * 0.95, y + 2);
  c.stroke();
  c.restore();
}

function renderAcceptanceBackPage(
  r: RenderRecord,
  meta: ResolvedMeta,
  scale: number,
  list: HTMLCanvasElement[],
) {
  const { tpl } = meta;
  const accent = tpl.palette.accent === "#e9711c" ? "#0073a8" : tpl.palette.accent;
  const ink = "#181818";
  const muted = "#555555";
  const rule = "#cfcfcf";
  const H = 660;
  const el = document.createElement("canvas");
  el.width = 440 * scale;
  el.height = H * scale;
  const c = el.getContext("2d")!;
  c.scale(scale, scale);
  c.fillStyle = tpl.lang === "zh" ? "#fdfaf2" : "#ffffff";
  c.fillRect(0, 0, 440, H);
  const rand = makeRng(r.seed ^ 0x55aa33cc);

  // Header
  drawRule(c, 0, 0, 440, accent, 4);
  if (tpl.lang === "zh") {
    c.strokeStyle = "#a61b1b";
    c.lineWidth = 1.4;
    c.strokeRect(14, 14, 412, H - 28);
    c.lineWidth = 0.55;
    c.strokeRect(18, 18, 404, H - 36);
    drawText(c, `《${meta.venue}》`, 220, 48, `700 13px ${SERIF}`, "#a61b1b", "center", 360);
    drawText(c, "录 用 通 知 书", 220, 82, `700 24px ${CN}`, "#a61b1b", "center", 320);
    drawRule(c, 34, 94, 406, "#a61b1b", 2);
    drawRule(c, 34, 98, 406, "#a61b1b", 0.6);
  } else {
    drawText(c, tpl.masthead, 26, 40, `700 19px ${SERIF}`, ink, "left", 240);
    drawText(c, "OFFICIAL ACCEPTANCE LETTER", 414, 34, `700 7.6px ${MONO}`, accent, "right", 190);
    drawText(c, `${meta.venue}  ·  ${tpl.system}`, 414, 45, `400 7.2px ${SANS}`, muted, "right", 220);
    drawRule(c, 26, 56, 414, ink, 1.4);
  }

  let y = tpl.lang === "zh" ? 120 : 80;
  // Correspondence meta block
  c.fillStyle = tpl.lang === "zh" ? "#f9efef" : "#f5f6f8";
  c.fillRect(28, y, 384, 72);
  c.strokeStyle = rule;
  c.lineWidth = 0.65;
  c.strokeRect(28, y, 384, 72);
  const rows: [string, string][] =
    tpl.lang === "zh"
      ? [
          ["稿件编号", `${meta.msId}  （栏目：${meta.articleType}）`],
          ["论文题目", meta.ctx.title],
          ["通讯作者", `${meta.author}  ·  ${meta.affiliation}`],
          ["签发日期", `${meta.cnDate}  ·  最终结论：正式录用`],
        ]
      : [
          ["FROM:", `${meta.venue} Editorial Office (${tpl.system})`],
          ["TO:", `${meta.author} — ${meta.affiliation}`],
          ["SUBJECT:", tpl.letterSubject(meta.ctx)],
          ["DATE / ID:", `${meta.dateDisplay}  ·  ${meta.msId}  ·  ${meta.articleType}`],
        ];
  rows.forEach(([k, v], i) => {
    drawText(c, k, 38, y + 15 + i * 15.5, `700 7px ${MONO}`, accent, "left", 56);
    drawText(c, v, 94, y + 15 + i * 15.5, i === 2 ? `600 7.6px ${tpl.lang === "zh" ? CN : SANS}` : `400 7.6px ${tpl.lang === "zh" ? CN : SANS}`, ink, "left", 308);
  });

  // Formal Letter Paragraphs
  y += 88;
  drawText(c, tpl.letterSalutation(meta.ctx), 28, y, `600 9.6px ${tpl.lang === "zh" ? CN : SERIF}`, ink, "left", 384);
  y += 16;
  for (const para of tpl.letterParagraphs(meta.ctx)) {
    y = drawJustifiedParagraph(
      c,
      para,
      28,
      y,
      384,
      tpl.lang === "zh" ? 13 : 11.8,
      tpl.lang === "zh" ? `400 8.3px ${CN}` : `400 8.4px ${SERIF}`,
      "#222222",
      6,
      tpl.lang === "zh" ? 16 : 0,
    );
    y += 7;
  }

  // Review Consensus Box
  y += 2;
  c.fillStyle = "#f4f6f8";
  c.fillRect(28, y, 384, 52);
  c.fillStyle = accent;
  c.fillRect(28, y, 3.5, 52);
  drawText(
    c,
    tpl.lang === "zh" ? "审稿结论摘录（模拟激励内容）" : "SIMULATED PEER-REVIEW CONSENSUS",
    40,
    y + 14,
    `700 7px ${tpl.lang === "zh" ? CN : MONO}`,
    accent,
    "left",
    320,
  );
  const rvLines =
    tpl.lang === "zh"
      ? [
          "• 外审专家一：选题切合前沿，论证充分，建议予以录用。",
          "• 外审专家二：实验设计扎实，表达规范，具有较高学术价值。",
        ]
      : [
          "• Reviewer #1: Sound methodology and clear presentation. Recommend Accept.",
          "• Reviewer #2: Timely, well-validated contribution. Ready for publication.",
        ];
  rvLines.forEach((ln, i) => {
    drawText(c, ln, 40, y + 29 + i * 13.5, `400 7.8px ${tpl.lang === "zh" ? CN : SANS}`, ink, "left", 360);
  });

  // Post-acceptance checklist
  y += 66;
  drawText(
    c,
    tpl.lang === "zh" ? "后续出版流程" : "POST-ACCEPTANCE CHECKLIST",
    28,
    y,
    `700 7.2px ${tpl.lang === "zh" ? CN : MONO}`,
    accent,
    "left",
    200,
  );
  tpl.checklist.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ix = 28 + col * 198;
    const iy = y + 16 + row * 15.5;
    drawText(c, `${i === 0 ? "☑" : "☐"}  ${item}`, ix, iy, `400 7.8px ${tpl.lang === "zh" ? CN : SANS}`, ink, "left", 184);
  });

  // Signature + Seal
  const sy = Math.min(530, Math.max(500, y + 48));
  drawRule(c, 28, sy, 412, rule, 0.7);
  drawText(c, tpl.letterSignoff, 28, sy + 20, `italic 400 9px ${tpl.lang === "zh" ? CN : SERIF}`, muted, "left", 160);
  drawSignature(c, 28, sy + 40, 124, ink, rand);
  drawText(c, meta.editor, 28, sy + 64, `600 8.5px ${tpl.lang === "zh" ? CN : SERIF}`, ink, "left", 200);
  drawText(c, `${tpl.editorTitle} · Simulated Signature`, 28, sy + 76, `400 6.8px ${MONO}`, muted, "left", 220);

  if (tpl.lang === "zh") {
    drawText(c, `《${meta.venue}》编辑部`, 338, sy + 48, `600 9px ${CN}`, ink, "center", 140);
    drawText(c, meta.cnDate, 338, sy + 66, `500 7.8px ${CN}`, muted, "center", 140);
    drawChineseRoundSeal(c, 340, sy + 46, "#a61b1b", meta.year, "#fdfaf2", rand);
    drawRule(c, 30, H - 38, 410, "#d8c5b8", 0.55);
    drawText(
      c,
      "平行学术宇宙好运纪念版 · 模拟排版仅供激励 · 非官方正式录用通知书",
      30,
      H - 26,
      `400 6.4px ${CN}`,
      muted,
      "left",
      300,
    );
    drawText(c, "第 2 页", 410, H - 26, `500 6.4px ${CN}`, muted, "right", 60);
  } else {
    drawEnglishRoundSeal(c, 346, sy + 44, accent, meta.year, "#ffffff", rand);
    drawPdfFooter(
      c,
      "SIMULATED · COMMEMORATIVE EDITION · NOT AN OFFICIAL ACCEPTANCE LETTER",
      "PAGE 2",
      rule,
      muted,
    );
  }
  list.push(el);
}

/* =====================================================================
 *  Original AP-01 Studio Commemorative Card Renderer (preserved!)
 * ===================================================================== */
function renderStudioCard(
  r: RenderRecord,
  tpl: TemplateSpec,
  back: boolean,
  scale: number,
  list: HTMLCanvasElement[],
  print: boolean,
  part?: string[],
  page = 1,
  quantity = 1,
) {
  const el = document.createElement("canvas");
  const c = el.getContext("2d")!;
  const e = tpl.legacyEditionIndex ?? 0;
  const paper = tpl.palette.paper;
  const ink = tpl.palette.ink;
  const red = tpl.palette.accent;
  const rand = makeRng(r.seed);
  const font = (n: number, f = MONO) => {
    c.font = `${n}px ${f}`;
  };
  const wrap = (str: string, n: number, w: number, f = SERIF) =>
    wrapText(c, str, `${n}px ${f}`, w);

  const meta = [
    ["AUTHOR", r.author],
    ["AFFILIATION", r.affiliation],
    ["FIELD", r.field],
    ["TARGET VENUE", r.venue],
  ].filter((v) => v[1]);
  let fs = back ? 23 : 25;
  let lines = wrap(r.title.replace(/\s+/g, " "), fs, 388);
  while (lines.length * fs * 1.12 > (back ? 170 : 111) && fs > 9) {
    fs -= 0.5;
    lines = wrap(r.title.replace(/\s+/g, " "), fs, 388);
  }
  const rows =
    part ??
    (back
      ? wrap(
          r.abstract || "摘要未保留 · Abstract not stored on this device.",
          15,
          386,
        )
      : []);
  if (back && !part) {
    const cap = print
      ? Math.max(
          1,
          Math.floor(
            (660 - 318 - lines.length * fs * 1.15 - meta.length * 19) / 22,
          ),
        )
      : 68;
    if (rows.length > cap) {
      quantity = Math.ceil(rows.length / cap);
      for (let i = 0; i < quantity; i++)
        renderStudioCard(
          r,
          tpl,
          back,
          scale,
          list,
          print,
          rows.slice(i * cap, (i + 1) * cap),
          i + 1,
          quantity,
        );
      return;
    }
  }
  const H = back
    ? Math.max(
        660,
        Math.ceil(
          318 + lines.length * fs * 1.15 + meta.length * 19 + rows.length * 22,
        ),
      )
    : 660;
  el.width = 440 * scale;
  el.height = H * scale;
  c.scale(scale, scale);
  c.fillStyle = paper;
  c.fillRect(0, 0, 440, H);

  const text = (
    s: string,
    x: number,
    y: number,
    n = 9,
    f = MONO,
    col = ink,
    max = 388,
    right = false,
  ) => {
    font(n, f);
    c.fillStyle = col;
    c.textAlign = right ? "right" : "left";
    c.fillText(s, x, y, max);
  };
  const rule = (y: number, x = 26, end = 414, width = 0.7, col = ink) => {
    c.fillStyle = col;
    c.fillRect(x, y, end - x, width);
  };
  const dot = (x: number, y: number, n: number, col = red) => {
    c.beginPath();
    c.arc(x, y, n, 0, 7);
    c.fillStyle = col;
    c.fill();
  };
  const cross = (x: number, y: number) => {
    rule(y, x - 4, x + 4);
    c.fillRect(x, y - 4, 0.7, 8);
  };
  const mark = r.seed
    .toString(16)
    .padStart(8, "0")
    .toUpperCase()
    .replace(/(.{4})/, "$1-");
  const date = r.date.replace(/-/g, ".");
  const version = `0${e + 1} / ${tpl.shortName.toUpperCase()}`;

  if (e === 1) {
    c.globalAlpha = 0.13;
    for (let y = 0; y < H; y += 11) rule(y, 0, 440, 0.4);
    for (let x = 0; x <= 440; x += 11) c.fillRect(x, 0, 0.4, H);
    c.globalAlpha = 1;
  }
  text(back ? "RESEARCH ARCHIVE" : "ACCEPT", 25, 40, 23, BOLD);
  if (!back) {
    font(23, BOLD);
    dot(29 + c.measureText("ACCEPT").width, 37, 3.3);
  }
  text(
    back
      ? "MANUSCRIPT RECORD" +
          (quantity > 1 ? "   /   " + page + " OF " + quantity : "")
      : "ACADEMIC CELEBRATION SERIES",
    26,
    54,
    8,
  );
  text("AP—01   № " + r.id, 414, 35, 10, MONO, ink, 150, true);
  text(date, 414, 53, 10, MONO, ink, 120, true);
  rule(65);
  cross(26, 65);
  cross(414, 65);
  if (back) {
    let y = 99;
    for (const line of lines) {
      text(line, 26, y, fs, SERIF);
      y += fs * 1.15;
    }
    y += 7;
    for (const [k, v] of meta) {
      text(k, 26, y);
      text(v, 130, y, 12, SERIF, ink, 284);
      y += 19;
    }
    y += 12;
    rule(y);
    text("ABSTRACT   /   " + r.stats, 26, y + 21, 10, MONO, red);
    y += 48;
    for (const row of rows) {
      text(row, 26, y, 15, SERIF);
      y += 22;
    }
    if (r.tags) text(r.tags, 26, y + 9, 10);
    rule(H - 125);
    text("This is a small reminder that your work matters,", 26, H - 95, 16, SERIF);
    text("even on the days when progress feels invisible.", 26, H - 74, 16, SERIF);
    text(`${mark}   /   ${version}   /   CREATED ${r.created}`, 26, H - 44, 10);
  } else {
    text("DECISION  /  01", 26, 86, 10);
    text("A LITTLE GOOD NEWS FROM THE FUTURE.", 414, 86, 8, MONO, ink, 240, true);
    c.save();
    font(85, e === 2 ? SERIF : BOLD);
    c.translate(22, 154);
    c.scale(361 / c.measureText("ACCEPT").width, 1);
    text("ACCEPT", 0, 0, 85, e === 2 ? SERIF : BOLD, ink, 600);
    c.restore();
    dot(402, 142, 12);
    text(
      /[\u3400-\u9fff]/.test(r.title)
        ? "你的研究，值得被看见。"
        : "Your work deserves to be seen.",
      26,
      179,
      16,
      SERIF,
    );
    rule(191);
    text("FIG. 01", 26, 207, 8);
    text("+", 406, 207, 12);
    c.save();
    c.beginPath();
    c.rect(25, 207, 390, 120);
    c.clip();
    c.strokeStyle = ink;
    c.lineWidth = 0.68;
    const peaks = Array.from({ length: 4 }, (_, i) => [
      0.18 + 0.21 * i + rand() * 0.09,
      0.25 + rand() * 0.55,
      0.07 + rand() * 0.13,
      34 + rand() * 54,
    ]);
    const phase = rand() * 7;
    for (let j = 0; j < 52; j++) {
      const t = j / 51;
      c.beginPath();
      for (let i = 0; i <= 240; i++) {
        const u = i / 240;
        let x = 31 + u * 340 + t * 38;
        let y = 275 + t * 49;
        for (const [a, b, w, h] of peaks)
          y -= h * 0.79 * Math.exp(-(((u - a) / w) ** 2 + ((t - b) / 0.32) ** 2));
        y += 4 * Math.sin(phase + u * 20 + t * 6);
        if (e >= 2) {
          const p = u * Math.PI * 2;
          x =
            220 +
            (93 + 75 * t) * Math.cos(p + phase * 0.3) +
            14 * Math.cos(4 * p + phase + t * 3);
          y =
            266 +
            (21 + 30 * t) * Math.sin(p) +
            12 * Math.sin((e === 2 ? 6 : 2) * p + t * 3 + phase);
        }
        c.lineTo(x, y);
      }
      if (e < 2) {
        c.lineTo(430, 370);
        c.lineTo(0, 370);
        c.fillStyle = paper;
        c.fill();
      } else c.closePath();
      c.stroke();
    }
    if (e === 3)
      for (let i = 0; i < 95; i++)
        dot(25 + rand() * 390, 209 + rand() * 118, rand(), ink);
    dot(109 + rand() * 220, 223 + rand() * 53, 3);
    c.restore();
    text("MANUSCRIPT FINGERPRINT", 26, 339, 8);
    text("ID: " + mark, 414, 339, 9, MONO, ink, 140, true);
    rule(350);
    text("MANUSCRIPT TITLE", 26, 370, 9, MONO, red);
    let y = 375 + (115 - lines.length * fs * 1.12) / 2 + fs * 0.85;
    for (const line of lines) {
      text(line, 25, y, fs, SERIF);
      y += fs * 1.12;
    }
    const info = meta.length ? meta : [["RESEARCH NOTE", r.tags || mark]];
    info.forEach(([k, v], i) => {
      const yy = 520 + (i - (info.length - 1) / 2) * 16;
      text(k, 26, yy, 8);
      text(v, 102, yy, 12, SERIF, ink, 174);
    });
    c.save();
    c.translate(351, 518);
    c.rotate(-0.16);
    c.strokeStyle = red;
    c.lineWidth = 2.1;
    c.strokeRect(-60, -25, 120, 50);
    c.lineWidth = 0.7;
    c.strokeRect(-56, -21, 112, 42);
    text("ACCEPTED", -51, 1, 18, BOLD, red, 102);
    text("✶  " + date + "  ✶", -46, 15, 10, MONO, red, 94);
    c.globalAlpha = 0.75;
    c.fillStyle = paper;
    for (let i = 0; i < 1500; i++)
      c.fillRect(rand() * 124 - 62, rand() * 54 - 27, rand() * 1.4, rand());
    c.restore();
    for (let x = 0; x < 440; x += 7) rule(560, x, x + 3.5);
    c.fillStyle = ink;
    let bx = 26;
    while (bx < 204) {
      const bw = 1 + Math.floor(rand() * 4);
      c.fillRect(bx, 574, bw, 22);
      bx += bw + 1 + Math.floor(rand() * 3);
    }
    text(`AP01 — ${r.date.slice(0, 4)} — ${r.id}`, 26, 609, 10);
    [
      "ABSTRACT   " + r.stats,
      "EDITION    " + version,
    ].forEach((s, i) => text(s, 229, 588 + i * 13, 9, MONO, ink, 182));
    text(
      e === 3
        ? "For all the nights you didn't give up."
        : [
            "Keep asking beautiful questions.",
            "Good work takes time.",
            "The world needs your ideas.",
            "May your next email begin with congratulations.",
            "One more step toward discovery.",
          ][r.seed % 5],
      26,
      630,
      14,
      SERIF,
    );
  }
  text("COMMEMORATIVE EDITION · NOT AN OFFICIAL ACCEPTANCE", 26, H - 14, 8);
  text("AP—01    ///", 414, H - 14, 8, MONO, ink, 90, true);
  c.globalAlpha = 0.05;
  for (let i = 0; i < 440 * H * 0.28; i++) {
    c.fillStyle = rand() > 0.5 ? "white" : "black";
    c.fillRect(rand() * 440, rand() * H, 0.5, 0.45);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 440; i += 4) {
    c.clearRect(i, 0, 2, 1);
    c.clearRect(i + 0.5, 0, 1, 1.5);
  }
  list.push(el);
}

export function renderTemplatePages(
  r: RenderRecord,
  tpl: TemplateSpec,
  back: boolean,
  scale: number,
  print: boolean,
): HTMLCanvasElement[] {
  const list: HTMLCanvasElement[] = [];
  if (tpl.layout === "studio") {
    renderStudioCard(r, tpl, back, scale, list, print);
    return list;
  }
  const meta = resolveMeta(r, tpl);
  if (back) {
    renderAcceptanceBackPage(r, meta, scale, list);
    return list;
  }
  const el = document.createElement("canvas");
  el.width = 440 * scale;
  el.height = 660 * scale;
  const c = el.getContext("2d")!;
  c.scale(scale, scale);
  const rand = makeRng(r.seed);

  switch (tpl.id) {
    case "elsevier":
      renderElsevierPage1(c, r, meta, rand);
      break;
    case "nature":
      renderNaturePage1(c, r, meta);
      break;
    case "science":
      renderSciencePage1(c, r, meta);
      break;
    case "cell":
      renderCellPage1(c, r, meta, rand);
      break;
    case "springer":
      renderSpringerPage1(c, r, meta);
      break;
    case "wiley":
      renderWileyPage1(c, r, meta);
      break;
    case "acs":
      renderAcsPage1(c, r, meta, rand);
      break;
    case "ieee":
      renderIeeePage1(c, r, meta);
      break;
    case "acm":
      renderAcmPage1(c, r, meta);
      break;
    case "mdpi":
      renderMdpiPage1(c, r, meta);
      break;
    case "openreview":
      renderOpenReviewPage1(c, r, meta);
      break;
    case "cn-core":
      renderChineseJournalPage1(c, r, meta);
      break;
    case "parody":
      renderParodyPage1(c, r, meta);
      break;
    default:
      renderElsevierPage1(c, r, meta, rand);
      break;
  }
  list.push(el);
  return list;
}
