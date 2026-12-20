import { useEffect, useMemo, useState, useRef, memo } from "react";
import "./machine.css";
import {
  Volume2,
  VolumeX,
  History,
  Info,
  ArrowUpRight,
  Plus,
  Minus,
  LockKeyhole,
  X,
  Download,
  Printer as PrintIcon,
  FlipHorizontal,
  Layers,
  Share2,
  RotateCcw,
  ArrowLeft,
  Trash2,
  Check,
  ChevronRight,
  LayoutGrid,
  Search,
  Sparkles,
} from "lucide-react";
import {
  TEMPLATES,
  blank,
  count,
  make,
  pages,
  file,
  fonts,
  getTemplateById,
  getTemplateIndex,
  type Draft,
  type RecordCard,
} from "./card";
import {
  JOURNALS,
  getJournalsByPublisher,
  matchJournal,
  searchJournals,
  type JournalEntry,
} from "./journals";
import { enable, play } from "./sound";
import { Printer } from "./Printer";

const sampleEn: Draft = {
  ...blank,
  title:
    "Learning Generalizable Visual Representations through Adaptive Multimodal Alignment",
  abstract:
    "Learning robust representations across vision and language remains an open challenge. We introduce an adaptive alignment framework that dynamically balances local and global visual features with textual context. By adjusting the alignment objective during training, our approach improves representation quality across diverse datasets. Experiments on image retrieval and zero-shot classification demonstrate the benefits of adaptive multimodal learning.",
  author: "Lin Zhixing, Songtao Cui, Minghui Sun",
  affiliation:
    "School of Architecture, Tsinghua University, Beijing 100084, China; Department of Computer Science, National University, 100080, China",
  field: "Multimodal Representation Learning",
};

const sampleZh: Draft = {
  ...blank,
  title: "面向复杂城市环境的多模态表征自适应对齐方法研究",
  abstract:
    "跨视觉与语言模态的鲁棒表征学习仍是人工智能领域的重要挑战。本文提出一种自适应对齐框架，在训练过程中动态平衡局部细节特征与全局语义上下文，有效提升跨场景泛化能力。在多个公开检索与零样本分类基准上的实验表明，该方法在精度与稳定性方面均取得显著提升，为城市感知与智能解译提供了可靠的技术路径。",
  author: "林知行",
  affiliation: "清华大学建筑与信息联合实验室",
  field: "人工智能与城市计算",
};

const PUBLISHER_IDS = [
  "elsevier",
  "nature",
  "science",
  "cell",
  "springer",
  "wiley",
  "acs",
  "ieee",
  "acm",
  "mdpi",
  "openreview",
  "cn-core",
  "parody",
] as const;

function read<T>(key: string, value: T, temp = false): T {
  try {
    return (
      JSON.parse(
        (temp ? sessionStorage : localStorage).getItem("ap01-" + key) || "null",
      ) ?? value
    );
  } catch {
    return value;
  }
}

function save(key: string, value: unknown, temp = false) {
  try {
    (temp ? sessionStorage : localStorage).setItem(
      "ap01-" + key,
      JSON.stringify(value),
    );
    return true;
  } catch {
    return false;
  }
}

const Paper = memo(function Paper({
  record,
  back = false,
  small = false,
  scale,
}: {
  record: RecordCard;
  back?: boolean;
  small?: boolean;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const renderScale = scale ?? (small ? 0.5 : 2);
  useEffect(() => {
    let live = true;
    fonts(record).then(() => {
      if (live && ref.current)
        ref.current.replaceChildren(...pages(record, back, renderScale));
    });
    return () => {
      live = false;
    };
  }, [record, back, renderScale]);
  return <div ref={ref} className="art" />;
});


const textOptions = [
  ["author", "作者姓名（多位用逗号分隔）", "e.g. Ya Tu, Songtao Cui, Minghui Sun"],
  ["affiliation", "所属机构（多单位用分号分隔）", "e.g. Tsinghua Univ.; MIT"],
  ["field", "研究领域 / 关键词", "Research Field"],
  ["date", "纪念日期", "Commemorative Date"],
  ["manuscriptId", "稿件编号（可选）", ""],
  ["editor", "编辑/主席署名（可选）", ""],
] as const;

export default function App() {
  const [d, setD] = useState<Draft>(() => ({
    ...blank,
    ...read<Partial<Draft>>("draft", blank, true),
  }));
  const [archive, setArchive] = useState<RecordCard[]>(() =>
    read("history", []),
  );
  const [store, setStore] = useState(false);
  const [sound, setSound] = useState(() => read("sound", true));
  const [details, setDetails] = useState(false);
  const [templateId, setTemplateId] = useState<string>(() => {
    const saved = read<string>("template", "elsevier");
    return getTemplateById(saved).id;
  });
  const [time, setTime] = useState(0);
  const [boot, setBoot] = useState(0);
  const [feeding, setFeeding] = useState(false);
  const [error, setError] = useState("");
  const [modal, open] = useState("");
  const [record, setRecord] = useState<RecordCard>();
  const [back, flip] = useState(false);
  const [menu, setMenu] = useState("");
  const [message, setMessage] = useState("");
  const [ask, confirm] = useState("");
  const [size, setSize] = useState<"A4" | "A5" | "A6" | "自定义">("A4");
  const [printMode, setPrintMode] = useState<"current" | "front" | "back" | "both">("both");
  const [width, setWidth] = useState(100);
  const [galleryTab, setGalleryTab] = useState<"all" | "publisher" | "studio">("all");
  const [galleryQuery, setGalleryQuery] = useState("");
  const [venueFocus, setVenueFocus] = useState(false);
  const [autoMatchedPub, setAutoMatchedPub] = useState<string>("");

  const timer = useRef(0);
  const toast = useRef(0);
  const title = useRef<HTMLTextAreaElement>(null);
  const abstract = useRef<HTMLTextAreaElement>(null);
  const views = useRef(new Map<string, RecordCard>());
  const printing = useRef(false);

  const activeTemplate = useMemo(
    () => getTemplateById(templateId),
    [templateId],
  );
  const recordTemplate = useMemo(
    () =>
      record
        ? getTemplateById(record.templateId, record.edition)
        : activeTemplate,
    [record, activeTemplate],
  );

  const { words, han } = useMemo(
    () => count(d.abstract.replace(/(\p{Script=Han})/gu, " $1 ")),
    [d.abstract],
  );

  const galleryRecords = useMemo(() => {
    const q = galleryQuery.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (galleryTab !== "all" && t.category !== galleryTab) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.system.toLowerCase().includes(q) ||
        t.tagNote.toLowerCase().includes(q) ||
        t.sampleVenues.some((v) => v.toLowerCase().includes(q))
      );
    }).map((tpl) => {
      const base = tpl.lang === "zh" ? sampleZh : sampleEn;
      const matched = matchJournal(d.venue);
      const useVenue =
        matched && matched.publisherId === tpl.id
          ? d.venue.trim()
          : tpl.defaultVenue;
      const draftForThumb: Draft = {
        ...base,
        title: d.title.trim() || base.title,
        abstract: d.abstract.trim() || base.abstract,
        author: d.author.trim() || base.author,
        affiliation: d.affiliation.trim() || base.affiliation,
        field: d.field.trim() || base.field,
        venue: useVenue,
        date: d.date.trim(),
        manuscriptId: "",
        editor: "",
        articleType: "",
      };
      return { tpl, rec: make(draftForThumb, tpl.id) };
    });
  }, [galleryTab, galleryQuery, d]);

  const publisherJournals = useMemo(
    () => getJournalsByPublisher(activeTemplate.id),
    [activeTemplate.id],
  );

  const venueSuggestions = useMemo(
    () => (d.venue.trim() ? searchJournals(d.venue, 8) : publisherJournals.slice(0, 8)),
    [d.venue, publisherJournals],
  );

  function notify(s: string) {
    setMessage(s);
    window.clearTimeout(toast.current);
    toast.current = window.setTimeout(() => setMessage(""), 2600);
  }

  function selectTemplate(id: string, announce = false, syncVenue = false) {
    const next = getTemplateById(id);
    setTemplateId(next.id);
    save("template", next.id);
    setSize(next.defaultPrintSize);
    setD((prev) => {
      let nextVenue = prev.venue;
      if (syncVenue) {
        const prevMatch = matchJournal(prev.venue);
        if (!prev.venue.trim() || (prevMatch && prevMatch.publisherId !== next.id)) {
          nextVenue = next.category === "publisher" ? next.defaultVenue : prev.venue;
        }
      }
      return {
        ...prev,
        venue: nextVenue,
        articleType:
          prev.articleType && next.articleTypes.includes(prev.articleType)
            ? prev.articleType
            : "",
      };
    });
    if (announce) notify(`✓ 已切换出版社风格：${next.name}`);
  }

  function pickJournal(j: JournalEntry) {
    play("key");
    const tpl = getTemplateById(j.publisherId);
    setTemplateId(tpl.id);
    save("template", tpl.id);
    setSize(tpl.defaultPrintSize);
    setAutoMatchedPub(tpl.name);
    setD((prev) => ({
      ...prev,
      venue: j.name,
      articleType:
        prev.articleType && tpl.articleTypes.includes(prev.articleType)
          ? prev.articleType
          : "",
    }));
    setVenueFocus(false);
    setError("");
    confirm("");
    notify(`✓ 已选定《${j.name}》· 自动匹配 ${tpl.name} 真实排版`);
  }

  function handleVenueInput(value: string) {
    setD((prev) => ({ ...prev, venue: value }));
    setError("");
    confirm("");
    const m = matchJournal(value);
    if (m) {
      const matchedTpl = getTemplateById(m.publisherId);
      setAutoMatchedPub(matchedTpl.name);
      if (matchedTpl.id !== templateId) {
        setTemplateId(matchedTpl.id);
        save("template", matchedTpl.id);
        setSize(matchedTpl.defaultPrintSize);
      }
    } else {
      setAutoMatchedPub("");
    }
  }

  useEffect(() => {
    enable(sound);
    save("sound", sound);
  }, [sound]);

  useEffect(() => {
    const a = setTimeout(() => setBoot(1), 510);
    const b = setTimeout(() => setBoot(2), 1260);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      clearInterval(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!save("draft", d, true)) notify("草稿暂时无法保存");
    if (title.current) {
      title.current.style.height = "auto";
      title.current.style.height = title.current.scrollHeight + "px";
    }
  }, [d]);

  function update(key: keyof Draft, value: string) {
    setD({ ...d, [key]: value });
    setError("");
    confirm("");
  }

  function close() {
    open("");
    setMenu("");
    confirm("");
    flip(false);
    if (modal === "view") {
      setTime(0);
      setRecord(undefined);
    }
  }

  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    document.body.style.overflow = modal ? "hidden" : "";
    return () => window.removeEventListener("keydown", key);
  }, [modal]);

  function changeArchive(items: RecordCard[]) {
    setArchive(items);
    if (!save("history", items)) notify("存储空间不足，记录未能保存");
  }

  function reset() {
    clearInterval(timer.current);
    setTime(0);
    setError("");
    setFeeding(false);
    setRecord(undefined);
    play("key");
  }

  function view(item: RecordCard) {
    play("rip");
    const tpl = getTemplateById(item.templateId, item.edition);
    setSize(tpl.defaultPrintSize);
    setRecord(item);
    open("view");
    setTime(0);
    flip(false);
    setMenu("");
  }

  function start(item?: RecordCard) {
    if (time || feeding) return;
    play("key");
    if (!item && (!d.title.trim() || !d.abstract.trim())) {
      const missing = !d.title.trim();
      setError(missing ? "TITLE REQUIRED" : "ABSTRACT REQUIRED");
      (missing ? title : abstract).current?.focus();
      return;
    }
    const r =
      item ||
      make(
        { ...d, title: d.title.trim(), abstract: d.abstract.trim() },
        templateId,
      );
    if (item) {
      const itemTpl = getTemplateById(item.templateId, item.edition);
      setTemplateId(itemTpl.id);
      save("template", itemTpl.id);
      setSize(itemTpl.defaultPrintSize);
    }
    open("");
    setMenu("");
    confirm("");
    setRecord(r);
    setTime(1);
    setError("");
    setDetails(false);
    const begin = performance.now();
    let tick = -1;
    let scrolled = false;
    window.setTimeout(
      () =>
        document
          .querySelector(".instrument")
          ?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      100,
    );
    timer.current = window.setInterval(() => {
      const t = performance.now() - begin;
      setTime(Math.min(6000, t));
      if (t >= 3000 && t < 5800 && Math.floor(t / 125) !== tick) {
        tick = Math.floor(t / 125);
        play("roll");
      }
      if (t > 4400 && !scrolled) {
        scrolled = true;
        document
          .getElementById("output")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (t >= 6000) {
        clearInterval(timer.current);
        play("ok");
        views.current.set(r.id, r);
        changeArchive(
          [
            { ...r, abstract: store ? r.abstract : "" },
            ...archive.filter((a) => a.id !== r.id),
          ].slice(0, 20),
        );
        setTimeout(
          () =>
            document
              .querySelector(".detach")
              ?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
          80,
        );
      }
    }, 40);
  }

  async function download(r: RecordCard, side = 0, share = false) {
    try {
      const f = await file(r, side);
      if (share && navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: "ACCEPT." });
        return;
      }
      const url = URL.createObjectURL(f);
      const a = document.createElement("a");
      a.href = url;
      a.download = f.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      notify(
        f.type === "application/zip"
          ? "✓ 已打包多页 PNG（ZIP）"
          : share
            ? "已下载 PNG，可通过图片分享"
            : "✓ PNG 已生成",
      );
    } catch (err) {
      if ((err as Error).name !== "AbortError")
        notify("导出失败，请尝试实体打印或缩短摘要");
    }
  }

  async function print() {
    if (!record || printing.current) return;
    printing.current = true;
    try {
      await fonts(record);
      const dst = document.getElementById("hardcopy")!;
      const canvases =
        printMode === "both"
          ? [...pages(record, false, 4, true), ...pages(record, true, 4, true)]
          : printMode === "front"
            ? pages(record, false, 4, true)
            : printMode === "back"
              ? pages(record, true, 4, true)
              : pages(record, back, 4, true);

      const mm =
        size === "A4"
          ? 190
          : size === "A5"
            ? 138
            : size === "自定义"
              ? Math.max(40, Math.min(width, 196))
              : 97;
      const maxHeight = size === "A5" ? 210 : size === "A6" ? 148 : 297;
      dst.replaceChildren();
      for (const part of canvases) {
        const page = document.createElement("div");
        part.style.width = mm + "mm";
        part.style.maxHeight = maxHeight - 8 + "mm";
        part.style.objectFit = "contain";
        page.style.height = maxHeight - 1 + "mm";
        page.append(part);
        dst.append(page);
      }
      window.print();
    } catch {
      notify("当前浏览器不支持打印");
    } finally {
      printing.current = false;
    }
  }

  const actions = (action: string) => {
    if (!record) return;
    play();
    if (action === "FLIP") {
      flip(!back);
      setMenu("");
    } else if (action === "SHARE") {
      download(record, +back, true);
    } else if (action === "PRINT AGAIN") {
      start(record);
    } else if (action === "BACK") {
      close();
    } else {
      setMenu(menu === action ? "" : action);
    }
  };

  const formAction = (name: string) => {
    if (
      (d.title ||
        d.abstract ||
        d.author ||
        d.affiliation ||
        d.field ||
        d.venue ||
        d.manuscriptId ||
        d.editor) &&
      ask !== name
    ) {
      confirm(name);
      return;
    }
    const nextSample = activeTemplate.lang === "zh" ? sampleZh : sampleEn;
    setD(name === "clear" ? blank : nextSample);
    setError("");
    confirm("");
    play();
  };

  const sampleMsPlaceholder = useMemo(() => {
    if (activeTemplate.id === "nature") return "NCOMMS-26-04812-T";
    if (activeTemplate.id === "science") return "eadi4812";
    if (activeTemplate.id === "cell") return "CELL-D-26-04812";
    if (activeTemplate.id === "elsevier") return "ENVSCI-D-26-04812";
    if (activeTemplate.id === "springer") return "SPRN-2026-04812";
    if (activeTemplate.id === "wiley") return "ADMA-2026-04812";
    if (activeTemplate.id === "acs") return "es-2026-04812a";
    if (activeTemplate.id === "ieee") return "TPAMI-2026-08-4812";
    if (activeTemplate.id === "acm") return "acm-2026-4812";
    if (activeTemplate.id === "mdpi") return "remotesensing-2104812";
    if (activeTemplate.id === "openreview") return "#4812";
    if (activeTemplate.id === "cn-core") return "CSB-2026-4812";
    return "留空自动生成";
  }, [activeTemplate.id]);

  return (
    <>
      <div className="desk">
        <header>
          <div className="brand">
            <strong>
              ACCEPT
              <i />
            </strong>
            <span>
              ACADEMIC OBJECTS
              <br />
              SERIES 001 · {TEMPLATES.length} TEMPLATES
            </span>
          </div>
          <nav>
            <span className="online">
              <b /> SYSTEM ONLINE
            </span>
            <button
              aria-label="Sound"
              onClick={() => {
                enable(!sound);
                setSound(!sound);
                play();
              }}
            >
              {sound ? <Volume2 /> : <VolumeX />}
              <span>SOUND {sound ? "ON" : "OFF"}</span>
            </button>
            <button
              aria-label="Templates"
              disabled={time > 0 || feeding}
              onClick={() => {
                play();
                open("templates");
              }}
            >
              <LayoutGrid />
              <span>TEMPLATES</span>
            </button>
            <button
              aria-label="History"
              disabled={time > 0 || feeding}
              onClick={() => {
                open("history");
                confirm("");
              }}
            >
              <History />
              <span>HISTORY</span>
            </button>
            <button aria-label="Info" onClick={() => open("info")}>
              <Info />
              <span>INFO</span>
            </button>
          </nav>
        </header>
        <main>
          <section className="work">
            <div className="eyebrow">
              <i /> 01 <b>/</b> MANUSCRIPT INPUT
            </div>
            <h1>
              给未来的自己，
              <br />
              打印一份<span>好消息。</span>
            </h1>
            <p className="intro">
              输入你的论文题目与摘要，自由选择各出版社录用模板合集，
              <br className="desktop" />
              为你的研究提前打印一份高还原纪念通知书。
            </p>
            <fieldset disabled={!!time}>
              <div className="row">
                <label htmlFor="title">
                  PAPER TITLE <span>论文题目</span>
                </label>
                <button
                  className="sample"
                  onClick={() => formAction("sample")}
                  onBlur={() => confirm("")}
                >
                  {ask === "sample" ? "确认替换？" : "LOAD SAMPLE"}
                  <ArrowUpRight />
                </button>
              </div>
              <div
                className={
                  "input " + (error.startsWith("TITLE") ? "invalid" : "")
                }
              >
                <textarea
                  ref={title}
                  id="title"
                  rows={1}
                  maxLength={300}
                  placeholder={
                    activeTemplate.lang === "zh"
                      ? "请输入你的论文题目..."
                      : "Enter the title of your next great paper."
                  }
                  value={d.title}
                  onChange={(ev) => update("title", ev.target.value)}
                />
                <small>
                  {error.startsWith("TITLE")
                    ? "请输入论文题目"
                    : `${d.title.length} / 300`}
                </small>
              </div>
              <div className="row">
                <label htmlFor="abstract">
                  ABSTRACT <span>论文摘要</span>
                </label>
              </div>
              <div
                className={
                  "input abstract " + (error.startsWith("ABS") ? "invalid" : "")
                }
              >
                <textarea
                  ref={abstract}
                  id="abstract"
                  placeholder={
                    activeTemplate.lang === "zh"
                      ? "输入研究背景、方法与核心发现..."
                      : "Tell us about the idea you've been working on..."
                  }
                  value={d.abstract}
                  onChange={(ev) => update("abstract", ev.target.value)}
                />
                <small>
                  {error.startsWith("ABS")
                    ? "请输入论文摘要"
                    : `${words} WORDS　/　${han} 字`}
                </small>
              </div>

              <div className="tplPicker">
                <div className="row">
                  <label htmlFor="venue-input">
                    JOURNAL & PUBLISHER <span>输入期刊自动匹配 · 或按出版社选择</span>
                  </label>
                  <button
                    type="button"
                    className="sample"
                    onClick={() => {
                      play();
                      open("templates");
                    }}
                  >
                    预览全部版式 ({TEMPLATES.length})
                    <LayoutGrid />
                  </button>
                </div>

                <div className="venueBox">
                  <div className="venueInputWrap">
                    <Search className="venueSearchIcon" />
                    <input
                      id="venue-input"
                      type="text"
                      autoComplete="off"
                      placeholder={`输入期刊名或缩写自动匹配（已收录 ${JOURNALS.length} 本期刊，如 Building and Environment / Rubbish / Scence / 水刊学报）`}
                      value={d.venue}
                      onFocus={() => setVenueFocus(true)}
                      onBlur={() => window.setTimeout(() => setVenueFocus(false), 180)}
                      onChange={(ev) => handleVenueInput(ev.target.value)}
                    />
                    {d.venue && (
                      <button
                        type="button"
                        className="venueClear"
                        aria-label="清空期刊名"
                        onClick={() => handleVenueInput("")}
                      >
                        <X />
                      </button>
                    )}
                  </div>

                  <div className="venueStatus">
                    <span className="venueMatchedTag">
                      <i style={{ background: activeTemplate.palette.accent }} />
                      {autoMatchedPub ? (
                        <>
                          <Sparkles /> 自动匹配：{activeTemplate.name}（{activeTemplate.system}）
                        </>
                      ) : (
                        <>
                          当前出版社风格：{activeTemplate.name}（{activeTemplate.system}）
                        </>
                      )}
                    </span>
                    <span className="venueCurrentName">
                      {d.venue.trim() || activeTemplate.defaultVenue}
                    </span>
                  </div>

                  {venueFocus && venueSuggestions.length > 0 && (
                    <div className="venueDropdown" role="listbox" aria-label="匹配的期刊列表">
                      {venueSuggestions.map((j) => {
                        const jTpl = getTemplateById(j.publisherId);
                        const isPicked = d.venue.trim().toLowerCase() === j.name.toLowerCase();
                        return (
                          <button
                            type="button"
                            key={j.publisherId + "-" + j.name}
                            className={"venueOpt " + (isPicked ? "picked" : "")}
                            onMouseDown={(ev) => {
                              ev.preventDefault();
                              pickJournal(j);
                            }}
                          >
                            <span className="venueOptMain">
                              <strong>{j.name}</strong>
                              {j.aliases && j.aliases.length > 0 && (
                                <small>{j.aliases.slice(0, 3).join(" · ")}</small>
                              )}
                            </span>
                            <span className="venueOptPub">
                              <i style={{ background: jTpl.palette.accent }} />
                              {jTpl.shortName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="tplChips" role="group" aria-label="按出版社筛选期刊">
                  {PUBLISHER_IDS.map((id) => {
                    const tpl = getTemplateById(id);
                    return (
                      <button
                        type="button"
                        key={id}
                        className={
                          "tplChip " + (tpl.id === activeTemplate.id ? "active" : "")
                        }
                        onClick={() => {
                          play();
                          setAutoMatchedPub("");
                          selectTemplate(tpl.id, false, true);
                        }}
                      >
                        <i style={{ background: tpl.palette.accent }} />
                        {tpl.shortName}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className={
                      "tplChip more " + (activeTemplate.category === "studio" ? "active" : "")
                    }
                    onClick={() => {
                      play();
                      open("templates");
                    }}
                  >
                    纪念款 / 全部
                  </button>
                </div>

                {publisherJournals.length > 0 && (
                  <div className="journalShelf" aria-label={`${activeTemplate.name} 旗下期刊`}>
                    <div className="journalShelfLabel">
                      <span>{activeTemplate.name} 常见期刊（点击直接选用）：</span>
                    </div>
                    <div className="journalPills">
                      {publisherJournals.map((j) => {
                        const currentName = (d.venue.trim() || activeTemplate.defaultVenue).toLowerCase();
                        const isSelected = currentName === j.name.toLowerCase();
                        return (
                          <button
                            type="button"
                            key={j.name}
                            className={"journalPill " + (isSelected ? "active" : "")}
                            onClick={() => pickJournal(j)}
                            title={j.issn ? `${j.name} · ISSN ${j.issn}` : j.name}
                          >
                            {j.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="additional">
                <button
                  type="button"
                  aria-expanded={details}
                  onClick={() => setDetails(!details)}
                >
                  {details ? <Minus /> : <Plus />} ADDITIONAL DETAILS
                </button>
                <button
                  type="button"
                  onClick={() => formAction("clear")}
                  onBlur={() => confirm("")}
                >
                  {ask === "clear" ? "确认清空？" : "CLEAR"}
                </button>
              </div>
              {details && (
                <div className="options">
                  {textOptions.map(([k, cn, en]) => (
                    <label key={k}>
                      {cn}
                      <input
                        type={k === "date" ? "date" : "text"}
                        value={d[k]}
                        maxLength={
                          k === "affiliation"
                            ? 400
                            : k === "author"
                              ? 240
                              : 100
                        }
                        placeholder={
                          k === "manuscriptId"
                            ? sampleMsPlaceholder
                            : k === "editor"
                              ? activeTemplate.defaultEditor
                              : en
                        }
                        onChange={(ev) => update(k, ev.target.value)}
                      />
                    </label>
                  ))}
                  <label>
                    稿件类型 / 录用类别
                    <select
                      value={d.articleType || activeTemplate.defaultArticleType}
                      onChange={(ev) => update("articleType", ev.target.value)}
                    >
                      {activeTemplate.articleTypes.map((typeName) => (
                        <option key={typeName} value={typeName}>
                          {typeName}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
            </fieldset>
            <div className="privacy">
              <LockKeyhole /> YOUR RESEARCH STAYS ON THIS DEVICE.
            </div>
          </section>
          <section className="station">
            <div className="eyebrow">
              <i /> 02 <b>/</b> ACCEPTANCE PRINTER · {activeTemplate.code} <Plus />
            </div>
            <Printer
              draft={d}
              template={activeTemplate}
              boot={boot}
              time={time}
              error={error}
              feeding={feeding}
              turn={() => {
                play();
                setAutoMatchedPub("");
                const nextIdx =
                  (getTemplateIndex(templateId) + 1) % TEMPLATES.length;
                selectTemplate(TEMPLATES[nextIdx].id, true, true);
              }}
              start={() => start()}
              reset={reset}
              feed={() => {
                setFeeding(true);
                play("roll");
                timer.current = window.setTimeout(
                  () => setFeeding(false),
                  1100,
                );
              }}
              detach={() => record && view(record)}
            >
              {record && <Paper record={record} />}
            </Printer>
            <div className="markers">
              <Plus />
              <span />
              <Plus />
            </div>
            {time >= 3000 && <div className="reserve" />}
          </section>
        </main>
        <footer>
          <div>
            <i />
            ACADEMIC OBJECTS　/　SERIES 001
          </div>
          <p>Every great idea deserves a little celebration.</p>
          <div>
            DESIGNED FOR RESEARCHERS <b>✳</b>
          </div>
        </footer>
      </div>

      {modal && (
        <div
          className={
            "overlay " +
            (modal === "templates" ? "galleryModal" : modal)
          }
          onMouseDown={(ev) => {
            if (ev.target === ev.currentTarget) close();
          }}
          role="dialog"
          aria-modal="true"
        >
          <button aria-label="Close" className="close" onClick={close}>
            <X />
          </button>

          {modal === "templates" ? (
            <section className="gallery">
              <div className="galleryHead">
                <div>
                  <div className="eyebrow">
                    <i /> TEMPLATE ARCHIVE <b>/</b> {TEMPLATES.length} PRESETS
                  </div>
                  <h2>出版社录用模板合集</h2>
                </div>
                <div className="galleryControls">
                  <div className="galleryTabs" role="tablist">
                    {(
                      [
                        ["all", `全部 (${TEMPLATES.length})`],
                        ["publisher", "顶刊名社 & 恶搞 (13)"],
                        ["studio", "纪念款 (4)"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        type="button"
                        key={id}
                        role="tab"
                        aria-selected={galleryTab === id}
                        className={galleryTab === id ? "active" : ""}
                        onClick={() => {
                          play();
                          setGalleryTab(id);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <input
                    className="gallerySearch"
                    type="search"
                    placeholder="搜索出版社 / 期刊 / 系统..."
                    value={galleryQuery}
                    onChange={(ev) => setGalleryQuery(ev.target.value)}
                  />
                </div>
              </div>
              <div className="galleryGrid">
                {galleryRecords.map(({ tpl, rec }) => {
                  const isCurrent = tpl.id === activeTemplate.id;
                  return (
                    <button
                      type="button"
                      key={tpl.id}
                      className={"galleryItem " + (isCurrent ? "selected" : "")}
                      onClick={() => {
                        play("key");
                        selectTemplate(tpl.id, true);
                        open("");
                      }}
                    >
                      <div className="galleryThumb">
                        <Paper record={rec} scale={0.48} />
                      </div>
                      <div className="galleryMeta">
                        <div className="galleryMetaTop">
                          <strong>
                            <i style={{ background: tpl.palette.accent }} />
                            {tpl.name}
                          </strong>
                          <span className={"galleryBadge " + (isCurrent ? "on" : "")}>
                            {isCurrent ? "当前" : tpl.code}
                          </span>
                        </div>
                        <small>{tpl.tagNote}</small>
                      </div>
                    </button>
                  );
                })}
                {!galleryRecords.length && (
                  <p style={{ gridColumn: "1 / -1", padding: "32px 0", textAlign: "center", color: "#686a64" }}>
                    未找到匹配的模板，试试搜索 Nature、Elsevier、IEEE 或 中文。
                  </p>
                )}
              </div>
            </section>
          ) : modal === "view" && record ? (
            <>
              <div
                className="perspective"
                onMouseMove={(ev) => {
                  const box = ev.currentTarget.getBoundingClientRect();
                  ev.currentTarget.style.transform = `rotateY(${((ev.clientX - box.left - box.width / 2) / box.width) * 7}deg) rotateX(${((box.height / 2 - ev.clientY + box.top) / box.height) * 7}deg)`;
                }}
                onMouseLeave={(ev) => (ev.currentTarget.style.transform = "")}
              >
                <div className={"flip " + (back ? "flipped" : "")}>
                  <div onClick={() => actions("FLIP")}>
                    <Paper record={record} />
                  </div>
                  <div onClick={() => actions("FLIP")}>
                    <Paper record={record} back />
                  </div>
                </div>
              </div>
              <aside className="tools">
                <h3>
                  {recordTemplate.code} / {recordTemplate.name}
                </h3>
                {[
                  "DOWNLOAD PNG",
                  "PRINT",
                  "FLIP",
                  "SWITCH TEMPLATE",
                  "SHARE",
                  "PRINT AGAIN",
                  "BACK",
                ].map((s, i) => {
                  const Icon = [
                    Download,
                    PrintIcon,
                    FlipHorizontal,
                    Layers,
                    Share2,
                    RotateCcw,
                    ArrowLeft,
                  ][i];
                  return (
                    <div key={s}>
                      <button onClick={() => actions(s)}>
                        <Icon />
                        {s}
                      </button>
                      {menu === s && (
                        <div className={"submenu " + (s === "SWITCH TEMPLATE" ? "tplSubmenu" : "")}>
                          {s === "DOWNLOAD PNG" ? (
                            ["正面 PNG", "背面 PNG", "正反面组合"].map(
                              (v, j) => (
                                <button
                                  key={v}
                                  onClick={() => download(record, j)}
                                >
                                  {v}
                                </button>
                              ),
                            )
                          ) : s === "SWITCH TEMPLATE" ? (
                            TEMPLATES.map((tpl) => (
                              <button
                                key={tpl.id}
                                className={tpl.id === recordTemplate.id ? "current" : ""}
                                onClick={() => {
                                  play();
                                  setRecord({
                                    ...record,
                                    templateId: tpl.id,
                                    edition: tpl.legacyEditionIndex ?? 0,
                                  });
                                  setTemplateId(tpl.id);
                                  save("template", tpl.id);
                                  setSize(tpl.defaultPrintSize);
                                  notify(`已切换预览：${tpl.name}`);
                                }}
                              >
                                <i style={{ background: tpl.palette.accent }} />
                                {tpl.name}
                              </button>
                            ))
                          ) : (
                            <>
                              <label className="submenuLabel">
                                纸张规格
                                <select
                                  value={size}
                                  onChange={(ev) =>
                                    setSize(ev.target.value as typeof size)
                                  }
                                >
                                  {(["A4", "A5", "A6", "自定义"] as const).map(
                                    (a) => (
                                      <option key={a} value={a}>
                                        {a}
                                      </option>
                                    ),
                                  )}
                                </select>
                              </label>
                              <label className="submenuLabel">
                                打印内容
                                <select
                                  value={printMode}
                                  onChange={(ev) =>
                                    setPrintMode(
                                      ev.target.value as typeof printMode,
                                    )
                                  }
                                >
                                  <option value="both">正反两页合打（推荐）</option>
                                  <option value="front">仅正面录用通知</option>
                                  <option value="back">仅背面详情与摘要</option>
                                  <option value="current">
                                    当前面（{back ? "背面" : "正面"}）
                                  </option>
                                </select>
                              </label>
                              {size === "自定义" && (
                                <label className="submenuLabel">
                                  宽度 mm
                                  <input
                                    type="number"
                                    min={40}
                                    max={196}
                                    value={width}
                                    onChange={(ev) =>
                                      setWidth(+ev.target.value)
                                    }
                                  />
                                </label>
                              )}
                              <button onClick={print}>立即打印 / 存为 PDF →</button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </aside>
            </>
          ) : (
            <aside className="drawer">
              {modal === "info" ? (
                <>
                  <div className="eyebrow">
                    <i /> MODEL AP-01
                  </div>
                  <h2>ACCEPT.</h2>
                  <h3>Academic Acceptance Printer</h3>
                  <p>每一个认真探索的想法，都值得被庆祝。</p>
                  <p>
                    内置 <strong>12 套主流出版社与顶会真实期刊首页版式</strong>（Elsevier /
                    ScienceDirect、Nature Portfolio、Science / AAAS、Cell Press、Springer
                    Nature、Wiley、ACS、IEEE Transactions、ACM acmart、MDPI、NeurIPS / ICLR
                    OpenReview、知网中文核心期刊）及
                    <strong> 4 套 AP-01 原创纪念款</strong>。正面还原各出版社刊出论文首页排版（双栏/摘要两端对齐/刊头/图文摘要/TOC），背面附带正式录用决定函与纪念印章。
                  </p>
                  <p>
                    点击页面上的「全部合集」浏览所有模板实时缩略预览，或转动打印机右侧
                    TEMPLATE 旋钮快速切换。打印时默认提供 A4「正反两页合打」选项，可一键导出高清 PNG / ZIP 或打印 PDF。
                  </p>
                  <p>
                    本工具仅作为平行学术宇宙的好运纪念与科研激励用途。每张卡片底部均标注模拟纪念声明，印章为「学术好运纪念专用章」，DOI 与审稿意见均为模拟生成，不代表任何真实出版社或官方录用通知。
                  </p>
                  <p>
                    论文仅在本机浏览器处理。草稿在当前标签页会话内自动保存，历史记录默认不长期保存摘要。
                  </p>
                </>
              ) : (
                <>
                  <h2>PRINT ARCHIVE</h2>
                  <label className="consent">
                    <input
                      type="checkbox"
                      checked={store}
                      onChange={(ev) => setStore(ev.target.checked)}
                    />{" "}
                    为之后打印的卡片在本机保留完整摘要
                  </label>
                  <p>
                    默认只保存标题、关键词、模板参数及选填信息。未保存的摘要在重新加载后不可恢复。
                  </p>
                  {!archive.length && <p>尚无打印记录。</p>}
                  {archive.map((a) => {
                    const r = views.current.get(a.id) || a;
                    const tpl = getTemplateById(r.templateId, r.edition);
                    return (
                      <article key={a.id}>
                        <button onClick={() => view(r)}>
                          <Paper record={r} small />
                          <div>
                            {r.title}
                            <small>
                              {r.date} · № {r.id}
                              <br />
                              {tpl.code} / {tpl.name}
                            </small>
                          </div>
                          <ChevronRight />
                        </button>
                        <div>
                          <button onClick={() => download(r)}>
                            <Download /> PNG
                          </button>
                          <button onClick={() => start(r)}>
                            <PrintIcon /> REPRINT
                          </button>
                          <button
                            onClick={() => {
                              if (ask === r.id) {
                                views.current.delete(r.id);
                                changeArchive(archive.filter((x) => x !== a));
                                confirm("");
                              } else confirm(r.id);
                            }}
                          >
                            {ask === r.id ? (
                              <>
                                <Check /> 确认
                              </>
                            ) : (
                              <Trash2 />
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                  {!!archive.length && (
                    <button
                      className="clearAll"
                      onClick={() => {
                        if (ask === "all") {
                          views.current.clear();
                          changeArchive([]);
                          confirm("");
                        } else confirm("all");
                      }}
                    >
                      {ask === "all" ? "确认清空全部记录？" : "CLEAR ARCHIVE"}
                    </button>
                  )}
                </>
              )}
            </aside>
          )}
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      <style>{`@page {size: ${size === "自定义" ? "A4" : size} portrait; margin:0}`}</style>
      <div id="hardcopy" />
    </>
  );
}
