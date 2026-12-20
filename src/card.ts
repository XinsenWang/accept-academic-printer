/// <reference lib="es2022.intl" />
/// <reference lib="es2021.string" />
import { zipSync } from "fflate";
import {
  COVER_THEMES,
  TEMPLATES,
  editions,
  getTemplateById,
  getTemplateIndex,
  isPresetVenue,
  pickCoverTheme,
  type CoverTheme,
  type TemplateSpec,
} from "./templates";
import { FONT_STACKS, renderTemplatePages, type RenderRecord } from "./renderers";

export {
  COVER_THEMES,
  TEMPLATES,
  editions,
  getTemplateById,
  getTemplateIndex,
  isPresetVenue,
  pickCoverTheme,
  type CoverTheme,
  type TemplateSpec,
};

export const blank = {
  title: "",
  abstract: "",
  author: "",
  affiliation: "",
  field: "",
  venue: "",
  date: "",
  manuscriptId: "",
  editor: "",
  articleType: "",
  coverSeed: 0,
};

export type Draft = typeof blank;

export type RecordCard = RenderRecord;

export const today = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

export function count(s: string) {
  return {
    words:
      s
        .match(/[\p{L}\d]+(?:[-’'][\p{L}\d]+)*/gu)
        ?.filter((w) => !/\p{Script=Han}/u.test(w)).length || 0,
    han: s.match(/\p{Script=Han}/gu)?.length || 0,
  };
}

function total(s: string) {
  const { words, han } = count(s.replace(/(\p{Script=Han})/gu, " $1 "));
  return `${words || !han ? words + " WORDS" : ""}${han ? " " + han + " 字" : ""}`.trim();
}

export function make(d: Draft, templateId: string): RecordCard {
  const tpl = getTemplateById(templateId);
  let seed = 2166136261;
  for (const ch of d.title + "\n" + d.abstract)
    seed = Math.imul(seed ^ ch.codePointAt(0)!, 16777619) >>> 0;
  const freq = new Map<string, number>();
  const txt = d.abstract.toLowerCase();
  const tokens = Intl.Segmenter
    ? Array.from(
        new Intl.Segmenter("zh", { granularity: "word" }).segment(txt),
        (v) => v.segment,
      )
    : txt.split(/\s+/);
  for (const w of tokens)
    if (
      /^(?:[a-z]{4,}|[\u3400-\u9fff]{2,})$/.test(w) &&
      !"with this that from through results these those show study using their more than into between been have paper propose which across based 研究 我们 通过 进行 可以 方法"
        .split(" ")
        .includes(w)
    )
      freq.set(w, (freq.get(w) || 0) + 1);
  const legacyIdx = tpl.legacyEditionIndex ?? 0;
  return {
    ...d,
    edition: legacyIdx,
    templateId: tpl.id,
    coverSeed: d.coverSeed || seed,
    seed,
    date: d.date || today(),
    created: today(),
    id: String((Date.now() + seed) % 1000000).padStart(6, "0"),
    stats: total(d.abstract),
    tags: [...freq]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map((x) => x[0])
      .join(" / ")
      .toUpperCase(),
  };
}

export async function fonts(r: RecordCard) {
  if (!document.fonts) return;
  const sampleText =
    r.title +
    r.abstract +
    r.author +
    r.field +
    r.venue +
    r.affiliation +
    (r.manuscriptId || "") +
    (r.editor || "") +
    "录用通知书正式录用学术好运纪念专用章稿件编号签发日期第一作者所属机构研究领域拟刊期次后续出版流程版权转让协议清样校对确认网络首发见刊外审专家初审终审你的研究，值得被看见。摘要未保留字";
  await Promise.allSettled([
    document.fonts.load(`400 14px ${FONT_STACKS.CN}`, sampleText),
    document.fonts.load(`600 14px ${FONT_STACKS.CN}`, sampleText),
    document.fonts.load(`700 18px ${FONT_STACKS.CN}`, sampleText),
    document.fonts.load(`400 16px ${FONT_STACKS.BOLD}`),
    document.fonts.load(`400 16px ${FONT_STACKS.SERIF}`),
    document.fonts.load(`600 18px ${FONT_STACKS.SERIF}`),
    document.fonts.load(`700 28px ${FONT_STACKS.SERIF}`),
    document.fonts.load(`italic 400 12px ${FONT_STACKS.SERIF}`),
    document.fonts.load(`400 12px ${FONT_STACKS.SANS}`),
    document.fonts.load(`600 12px ${FONT_STACKS.SANS}`),
    document.fonts.load(`700 16px ${FONT_STACKS.SANS}`),
    document.fonts.load(`500 12px ${FONT_STACKS.MONO}`),
    document.fonts.load(`600 12px ${FONT_STACKS.MONO}`),
    document.fonts.load(`700 12px ${FONT_STACKS.MONO}`),
  ]);
  await document.fonts.ready;
}

export function pages(r: RecordCard, back = false, scale = 4, print = false) {
  const tpl = getTemplateById(r.templateId, r.edition);
  return renderTemplatePages(r, tpl, back, scale, print);
}

export async function file(r: RecordCard, side: number) {
  await fonts(r);
  const tpl = getTemplateById(r.templateId, r.edition);
  const images = pages(r, side === 1);
  if (side === 2) {
    const a = images[0];
    const backs = pages(r, true);
    const b = backs[0];
    const both = document.createElement("canvas");
    both.width = a.width * 2;
    both.height = Math.max(a.height, b.height);
    const ctx = both.getContext("2d")!;
    ctx.fillStyle = tpl.palette.paper;
    ctx.fillRect(0, 0, both.width, both.height);
    ctx.drawImage(a, 0, 0);
    ctx.drawImage(b, a.width, 0);
    images.splice(0, 1, both, ...backs.slice(1));
  }
  const safeTitle = r.title.replace(/[^\p{L}0-9]/gu, "").slice(0, 22) || "Paper";
  const name = `ACCEPT_${tpl.code}_${safeTitle}_${r.id}`;
  const encode = (a: HTMLCanvasElement) =>
    new Promise<Blob>((res, rej) => a.toBlob((b) => (b ? res(b) : rej())));
  if (images.length === 1)
    return new File([await encode(images[0])], name + ".png", {
      type: "image/png",
    });
  const files: Record<string, Uint8Array> = {};
  for (const [i, a] of images.entries()) {
    files[`${name}_${i + 1}.png`] = new Uint8Array(
      await (await encode(a)).arrayBuffer(),
    );
    a.width = 0;
  }
  return new File(
    [new Uint8Array(zipSync(files, { level: 0 }))],
    `ACCEPT_${tpl.code}_${r.id}.zip`,
    { type: "application/zip" },
  );
}
