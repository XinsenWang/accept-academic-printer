import { findJournalByName } from "./journals";

export type TemplateCategory = "publisher" | "studio";
export type TemplateLayout =
  | "editorial-serif"
  | "corporate-band"
  | "engineering-grid"
  | "conference-card"
  | "cn-notice"
  | "studio";

export type StampStyle =
  | "crimson-seal"
  | "rect-stamp"
  | "pill-badge"
  | "crest-badge"
  | "cn-round-seal"
  | "double-rule";

export interface TemplatePalette {
  paper: string;
  ink: string;
  accent: string;
  accentSoft: string;
  rule: string;
  muted: string;
  headerBg: string;
  headerInk: string;
}

export interface ReviewStage {
  label: string;
  detail: string;
}

export interface LetterContext {
  author: string;
  affiliation: string;
  title: string;
  venue: string;
  msId: string;
  date: string;
  articleType: string;
  editor: string;
  decisionLabel: string;
}

export interface TemplateSpec {
  id: string;
  code: string;
  name: string;
  shortName: string;
  masthead: string;
  mastheadSub: string;
  category: TemplateCategory;
  layout: TemplateLayout;
  system: string;
  lang: "en" | "zh";
  defaultVenue: string;
  sampleVenues: string[];
  msPrefix: string;
  msFormat: "ncomms" | "elsevier" | "springer" | "ieee" | "acm" | "cell" | "science" | "wiley" | "acs" | "mdpi" | "openreview" | "cn" | "studio";
  doiPrefix: string;
  defaultArticleType: string;
  articleTypes: string[];
  defaultEditor: string;
  editorTitle: string;
  decisionBadge: string;
  decisionSub: string;
  stampStyle: StampStyle;
  palette: TemplatePalette;
  checklist: [string, string, string, string];
  stages: [ReviewStage, ReviewStage, ReviewStage, ReviewStage];
  tagNote: string;
  defaultPrintSize: "A4" | "A5" | "A6";
  letterSubject: (ctx: LetterContext) => string;
  letterSalutation: (ctx: LetterContext) => string;
  letterFrontExcerpt: (ctx: LetterContext) => string;
  letterParagraphs: (ctx: LetterContext) => string[];
  letterSignoff: string;
  legacyEditionIndex?: number;
}

export interface CoverTheme {
  name: string;
  primary: string;
  secondary: string;
  highlight: string;
  accent: string;
  pattern: "glass" | "contours" | "blocks" | "rings" | "mesh" | "strata";
}

export const COVER_THEMES: CoverTheme[] = [
  { name: "Sapphire", primary: "#002f6c", secondary: "#005ea8", highlight: "#38bdf8", accent: "#0073a8", pattern: "glass" },
  { name: "Emerald", primary: "#0b3d2e", secondary: "#1a7456", highlight: "#6ee7b7", accent: "#166534", pattern: "contours" },
  { name: "Terracotta", primary: "#4a1919", secondary: "#9e3623", highlight: "#f4a261", accent: "#9a3412", pattern: "blocks" },
  { name: "Indigo", primary: "#1b1f4b", secondary: "#3949ab", highlight: "#93c5fd", accent: "#3730a3", pattern: "mesh" },
  { name: "Botanical", primary: "#22331d", secondary: "#4f772d", highlight: "#d9ed92", accent: "#3f6212", pattern: "rings" },
  { name: "Amber", primary: "#3d2210", secondary: "#b45309", highlight: "#fcd34d", accent: "#92400e", pattern: "strata" },
  { name: "Teal", primary: "#062c3a", secondary: "#0f766e", highlight: "#5eead4", accent: "#0f766e", pattern: "contours" },
  { name: "Crimson", primary: "#3b0a14", secondary: "#9f1239", highlight: "#fda4af", accent: "#9f1239", pattern: "blocks" },
  { name: "Slate", primary: "#1e293b", secondary: "#475569", highlight: "#cbd5e1", accent: "#334155", pattern: "glass" },
  { name: "Plum", primary: "#2e1065", secondary: "#6d28d9", highlight: "#ddd6fe", accent: "#5b21b6", pattern: "rings" },
];

export function pickCoverTheme(seed: number): CoverTheme {
  return COVER_THEMES[Math.abs(Math.floor(seed)) % COVER_THEMES.length];
}

export function isPresetVenue(venue: string): boolean {
  const clean = venue.trim();
  if (!clean) return false;
  return TEMPLATES.some(
    (t) => t.defaultVenue === clean || t.sampleVenues.includes(clean),
  );
}

export const TEMPLATES: TemplateSpec[] = [
  {
    id: "nature",
    code: "NAT",
    name: "Nature Portfolio",
    shortName: "Nature",
    masthead: "nature",
    mastheadSub: "PORTFOLIO  ·  EDITORIAL DECISION",
    category: "publisher",
    layout: "editorial-serif",
    system: "Nature Portfolio",
    lang: "en",
    defaultVenue: "Nature Communications",
    sampleVenues: [
      "Nature",
      "Nature Communications",
      "Nature Sustainability",
      "Nature Machine Intelligence",
      "Nature Cities",
      "Nature Energy",
      "Nature Climate Change",
      "Nature Geoscience",
      "Nature Human Behaviour",
      "Nature Biomedical Engineering",
    ],
    msPrefix: "NCOMMS",
    msFormat: "ncomms",
    doiPrefix: "10.1038/s41467",
    defaultArticleType: "Article",
    articleTypes: ["Article", "Letter", "Brief Communication", "Review Article", "Perspective"],
    defaultEditor: "Senior Editorial Team",
    editorTitle: "Chief / Handling Editor",
    decisionBadge: "ACCEPT IN PRINCIPLE",
    decisionSub: "FORMAL EDITORIAL ACCEPTANCE",
    stampStyle: "crimson-seal",
    palette: {
      paper: "#fdfdfb",
      ink: "#161616",
      accent: "#a51c30",
      accentSoft: "#f7ecee",
      rule: "#d4d0c8",
      muted: "#5f5b55",
      headerBg: "#fdfdfb",
      headerInk: "#111111",
    },
    checklist: [
      "Reporting Summary",
      "License to Publish",
      "Galley Proof Check",
      "Advance Online Pub.",
    ],
    stages: [
      { label: "NATURE PORTFOLIO", detail: "EDITORIAL TRIAGE ✓" },
      { label: "UNDER PEER REVIEW", detail: "REVIEWER 01  ·  ACCEPT" },
      { label: "FINAL EVALUATION", detail: "REVIEWER 02  ·  ENDORSED" },
      { label: "DECISION READY", detail: "ACCEPT IN PRINCIPLE" },
    ],
    tagNote: "真实 Nature 期刊首页 · 红标衬线 / 概要框 / 双栏正文",
    defaultPrintSize: "A4",
    letterSubject: (c) => `Decision on manuscript ${c.msId}`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `I am delighted to inform you that your ${c.articleType.toLowerCase()} titled above has been accepted for publication in ${c.venue}. Your manuscript will now proceed to production.`,
    letterParagraphs: (c) => [
      `Thank you for submitting your revised manuscript (${c.msId}) to ${c.venue}. Following assessment by the editorial team and independent peer reviewers, I am pleased to confirm that all remaining editorial requirements have been satisfied.`,
      `Your ${c.articleType.toLowerCase()} is now formally accepted for publication. Our production team will contact you shortly regarding the License to Publish agreement, Open Access options, and galley proof inspection.`,
      `On behalf of the editors, congratulations on this achievement. We look forward to publishing your work and sharing it with the broader scientific community.`,
    ],
    letterSignoff: "Yours sincerely,",
  },
  {
    id: "science",
    code: "SCI",
    name: "Science / AAAS",
    shortName: "Science",
    masthead: "Science",
    mastheadSub: "AAAS  ·  MANUSCRIPT TRACKING SYSTEM",
    category: "publisher",
    layout: "editorial-serif",
    system: "AAAS Manuscript System",
    lang: "en",
    defaultVenue: "Science Advances",
    sampleVenues: [
      "Science",
      "Science Advances",
      "Science Robotics",
      "Science Translational Medicine",
      "Science Immunology",
      "Science Signaling",
    ],
    msPrefix: "eadi",
    msFormat: "science",
    doiPrefix: "10.1126/sciadv",
    defaultArticleType: "Research Article",
    articleTypes: ["Research Article", "Report", "Review", "Research Resource"],
    defaultEditor: "Board of Reviewing Editors",
    editorTitle: "Senior Editor, AAAS",
    decisionBadge: "FORMALLY ACCEPTED",
    decisionSub: "AAAS EDITORIAL ACCEPTANCE",
    stampStyle: "double-rule",
    palette: {
      paper: "#fffefe",
      ink: "#121212",
      accent: "#c41230",
      accentSoft: "#faf0f1",
      rule: "#c8c4be",
      muted: "#595550",
      headerBg: "#fffefe",
      headerInk: "#111111",
    },
    checklist: [
      "License to Publish",
      "Data & Code Deposit",
      "Embargo Clearance",
      "Galley Proof Review",
    ],
    stages: [
      { label: "AAAS EDITORIAL", detail: "FORMAT CHECK ✓" },
      { label: "BOARD REVIEW", detail: "BRE EVALUATION  ✓" },
      { label: "IN-DEPTH REVIEW", detail: "REFEREES RECOMMEND ACCEPT" },
      { label: "DECISION READY", detail: "FORMALLY ACCEPTED" },
    ],
    tagNote: "真实 Science 期刊首页 · 双线报头 / 侧栏单位 / 首字下沉",
    defaultPrintSize: "A4",
    letterSubject: (c) => `Formal Acceptance — MS #${c.msId} (${c.venue})`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `We are pleased to inform you that your ${c.articleType} (${c.msId}) has been formally accepted for publication in ${c.venue}. Please complete your License to Publish form.`,
    letterParagraphs: (c) => [
      `Thank you for sending the final revised version of your ${c.articleType.toLowerCase()} to ${c.venue}. Having reviewed the final text and supporting materials, we are delighted to accept your paper for publication.`,
      `Before publication, please verify your author metadata, confirm data and code repository availability, and review the upcoming embargo and press-release guidance from the AAAS News Office.`,
      `Your proofs will be delivered electronically for final approval. Congratulations to you and all co-authors on this significant contribution.`,
    ],
    letterSignoff: "Sincerely,",
  },
  {
    id: "cell",
    code: "CELL",
    name: "Cell Press",
    shortName: "Cell Press",
    masthead: "Cell Press",
    mastheadSub: "EDITORIAL MANAGER  ·  OFFICIAL DECISION",
    category: "publisher",
    layout: "editorial-serif",
    system: "Cell Press EM",
    lang: "en",
    defaultVenue: "One Earth",
    sampleVenues: [
      "Cell",
      "One Earth",
      "Joule",
      "Matter",
      "Patterns",
      "Cell Reports",
      "iScience",
      "Current Biology",
    ],
    msPrefix: "CELL-D",
    msFormat: "cell",
    doiPrefix: "10.1016/j.cell",
    defaultArticleType: "Article",
    articleTypes: ["Article", "Resource", "Matters Arising", "Perspective", "Review"],
    defaultEditor: "Scientific Editor",
    editorTitle: "Editor, Cell Press",
    decisionBadge: "ACCEPTED",
    decisionSub: "STAR METHODS & FINAL ACCEPTANCE",
    stampStyle: "crest-badge",
    palette: {
      paper: "#fdfaf4",
      ink: "#1c1816",
      accent: "#8e1b2f",
      accentSoft: "#f4eaec",
      rule: "#d5cbbd",
      muted: "#655c54",
      headerBg: "#fdfaf4",
      headerInk: "#1a1412",
    },
    checklist: [
      "Graphical Abstract",
      "eTOC Blurb & Highlights",
      "STAR★Methods Check",
      "In-Press Proofing",
    ],
    stages: [
      { label: "CELL PRESS EM", detail: "MANUSCRIPT VALIDATED ✓" },
      { label: "REFEREE ASSESSMENT", detail: "REV. #1 & #2 POSITIVE ✓" },
      { label: "EDITORIAL CHECK", detail: "STAR★METHODS VERIFIED" },
      { label: "DECISION READY", detail: "ACCEPTED IN FULL" },
    ],
    tagNote: "真实 Cell Press 首页 · Graphical Abstract / Highlights",
    defaultPrintSize: "A4",
    letterSubject: (c) => `Decision on ${c.msId}: Accepted for Publication`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `We are delighted to inform you that your manuscript (${c.msId}) has been formally accepted for publication in ${c.venue}. Welcome to Cell Press.`,
    letterParagraphs: (c) => [
      `Thank you for submitting your final revised manuscript to ${c.venue}. We are delighted to accept your paper for publication, and we appreciate the care you took in refining both the science and the presentation.`,
      `Your manuscript will now enter our production pipeline. Please ensure your Graphical Abstract, eTOC blurb, Highlights, and STAR★Methods resource table are finalized when completing your author package.`,
      `You will receive an email with instructions to review your page proofs and select publishing options. Congratulations on this exciting milestone!`,
    ],
    letterSignoff: "Best wishes,",
  },
  {
    id: "elsevier",
    code: "ELS",
    name: "Elsevier",
    shortName: "Elsevier",
    masthead: "ELSEVIER",
    mastheadSub: "EDITORIAL MANAGER  ·  DECISION NOTIFICATION",
    category: "publisher",
    layout: "corporate-band",
    system: "Editorial Manager",
    lang: "en",
    defaultVenue: "Building and Environment",
    sampleVenues: [
      "Building and Environment",
      "Applied Energy",
      "Sustainable Cities and Society",
      "Energy and Buildings",
      "Environmental Science & Policy",
      "Applied Energy",
      "Energy Conversion and Management",
      "Sustainable Cities and Society",
      "Landscape and Urban Planning",
      "Science of the Total Environment",
      "Journal of Cleaner Production",
      "Remote Sensing of Environment",
      "Automation in Construction",
      "Pattern Recognition",
      "Transportation Research Part D",
    ],
    msPrefix: "ENVSCI-D",
    msFormat: "elsevier",
    doiPrefix: "10.1016/j.envsci",
    defaultArticleType: "Full Length Article",
    articleTypes: [
      "Full Length Article",
      "Research Paper",
      "Review Article",
      "Short Communication",
    ],
    defaultEditor: "Editor-in-Chief",
    editorTitle: "Editor-in-Chief",
    decisionBadge: "FINAL DECISION: ACCEPT",
    decisionSub: "TRANSFERRED TO PRODUCTION",
    stampStyle: "pill-badge",
    palette: {
      paper: "#ffffff",
      ink: "#141414",
      accent: "#e9711c",
      accentSoft: "#fff3ea",
      rule: "#c8c8c8",
      muted: "#4d4d4d",
      headerBg: "#ebebeb",
      headerInk: "#111111",
    },
    checklist: [
      "Rights & Access Form",
      "Publishing Agreement",
      "Journal Pre-proof",
      "Proof Approval (48h)",
    ],
    stages: [
      { label: "EDITORIAL MANAGER", detail: "SUBMITTED TO JOURNAL ✓" },
      { label: "WITH EDITOR", detail: "SENT FOR PEER REVIEW ✓" },
      { label: "REQUIRED REVIEWS", detail: "REVIEWS COMPLETED ✓" },
      { label: "DECISION IN PROCESS", detail: "ACCEPT  →  PRODUCTION" },
    ],
    tagNote: "真实 ScienceDirect 期刊首页 · 树徽标 / 灰栏 / 封面缩略图",
    defaultPrintSize: "A4",
    letterSubject: (c) => `Your Submission ${c.msId} — Decision: Accept`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `I am pleased to inform you that your manuscript (${c.msId}) has been accepted for publication in ${c.venue}. Your paper will now be transferred to our production department.`,
    letterParagraphs: (c) => [
      `Ref.: Ms. No. ${c.msId}. I am pleased to inform you that your ${c.articleType.toLowerCase()} has been accepted for publication in ${c.venue}. Comments from the Editor and Reviewers are summarized below.`,
      `Your accepted manuscript will be prepared as a Journal Pre-proof and shortly assigned a DOI for online visibility. Please watch for the link to complete your Rights and Access form and Publishing Agreement.`,
      `Once typesetting is finished, you will receive your page proofs for final verification within 48 hours. Thank you for publishing your work with Elsevier.`,
    ],
    letterSignoff: "With kind regards,",
  },
  {
    id: "springer",
    code: "SPR",
    name: "Springer Nature",
    shortName: "Springer",
    masthead: "SPRINGER NATURE",
    mastheadSub: "SNAPP  ·  EDITORIAL DECISION LETTER",
    category: "publisher",
    layout: "corporate-band",
    system: "SNAPP",
    lang: "en",
    defaultVenue: "Scientific Reports",
    sampleVenues: [
      "Scientific Reports",
      "Urban Studies",
      "Landscape Ecology",
      "Climatic Change",
      "Machine Learning",
      "Int. J. Comput. Vis.",
      "npj Urban Sustainability",
      "Journal of Big Data",
    ],
    msPrefix: "SPRN",
    msFormat: "springer",
    doiPrefix: "10.1007/s11432",
    defaultArticleType: "Original Research",
    articleTypes: ["Original Research", "Article", "Review", "Brief Report", "Letter"],
    defaultEditor: "Editorial Board Member",
    editorTitle: "Editor, Springer Nature",
    decisionBadge: "DECISION: ACCEPT",
    decisionSub: "APPROVED FOR PUBLICATION",
    stampStyle: "pill-badge",
    palette: {
      paper: "#fcfdff",
      ink: "#13293d",
      accent: "#0070b8",
      accentSoft: "#eaf4fb",
      rule: "#ccd9e5",
      muted: "#4d6478",
      headerBg: "#003b71",
      headerInk: "#ffffff",
    },
    checklist: [
      "Publishing Agreement",
      "OA / Funding Check",
      "Copyediting & Layout",
      "Online First Release",
    ],
    stages: [
      { label: "SNAPP PORTAL", detail: "SUBMISSION RECEIVED ✓" },
      { label: "PEER REVIEW", detail: "EDITOR ASSIGNED  ✓" },
      { label: "REVISION CHECK", detail: "CRITERIA SATISFIED ✓" },
      { label: "DECISION READY", detail: "ACCEPTED FOR PUBLICATION" },
    ],
    tagNote: "真实 Springer 期刊首页 · 蓝角标 / Abstract / 双栏引言",
    defaultPrintSize: "A4",
    letterSubject: (c) => `Decision on your submission to ${c.venue} (${c.msId})`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `We are delighted to inform you that your manuscript (${c.msId}) has been accepted for publication in ${c.venue}. Congratulations from the editorial team!`,
    letterParagraphs: (c) => [
      `Thank you for submitting your work to ${c.venue}. After careful consideration of the peer review reports and your revisions, we are pleased to accept your manuscript for publication.`,
      `Our production team will shortly send you an invitation to complete the Publishing Agreement and confirm Open Access or subscription publishing arrangements.`,
      `Following copyediting, typesetting, and your final proof review, the article will appear Online First with a permanent DOI. We appreciate your contribution.`,
    ],
    letterSignoff: "Best regards,",
  },
  {
    id: "wiley",
    code: "WIL",
    name: "Wiley",
    shortName: "Wiley",
    masthead: "WILEY",
    mastheadSub: "RESEARCH EXCHANGE  ·  ACCEPTANCE NOTICE",
    category: "publisher",
    layout: "corporate-band",
    system: "Research Exchange",
    lang: "en",
    defaultVenue: "Advanced Materials",
    sampleVenues: [
      "Advanced Materials",
      "Global Change Biology",
      "Earth's Future",
      "Advanced Energy Materials",
      "Advanced Functional Materials",
      "Journal of Geophysical Research",
      "Sustainable Development",
      "Small",
    ],
    msPrefix: "ADMA",
    msFormat: "wiley",
    doiPrefix: "10.1002/adma",
    defaultArticleType: "Research Article",
    articleTypes: ["Research Article", "Communication", "Review", "Perspective"],
    defaultEditor: "Deputy Editor",
    editorTitle: "Editorial Office, Wiley",
    decisionBadge: "ACCEPT — PRODUCTION",
    decisionSub: "ACCEPTED IN CURRENT FORM",
    stampStyle: "pill-badge",
    palette: {
      paper: "#fcfcfb",
      ink: "#102832",
      accent: "#007e78",
      accentSoft: "#e8f5f3",
      rule: "#cad8d6",
      muted: "#4f676a",
      headerBg: "#002c3d",
      headerInk: "#ffffff",
    },
    checklist: [
      "License Agreement",
      "Author Services Setup",
      "Accepted Article PDF",
      "Proof Approval",
    ],
    stages: [
      { label: "RESEARCH EXCHANGE", detail: "EDITORIAL SCREENING ✓" },
      { label: "UNDER REVIEW", detail: "EXTERNAL REFEREES  ✓" },
      { label: "EDITOR DECISION", detail: "RECOMMEND ACCEPT ✓" },
      { label: "DECISION READY", detail: "ACCEPTED FOR PRODUCTION" },
    ],
    tagNote: "真实 Wiley 期刊首页 · 左栏元数据 / 右栏摘要排版",
    defaultPrintSize: "A4",
    letterSubject: (c) => `Decision Letter: ${c.msId} — Accept`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `Your manuscript (${c.msId}) has been accepted for publication in its current form in ${c.venue} and will now move into production via Wiley Author Services.`,
    letterParagraphs: (c) => [
      `Thank you for submitting your ${c.articleType.toLowerCase()} to ${c.venue}. It is a pleasure to inform you that your manuscript has been accepted for publication in its current form.`,
      `To keep production moving smoothly, please sign in to Wiley Author Services to execute your License Agreement (Open Access or Copyright Transfer) and choose any optional cover or promo features.`,
      `Your article will first appear as an Accepted Article online prior to copyediting and final issue pagination. Congratulations on your publication.`,
    ],
    letterSignoff: "Sincerely,",
  },
  {
    id: "acs",
    code: "ACS",
    name: "ACS Publications",
    shortName: "ACS",
    masthead: "ACS Publications",
    mastheadSub: "PARAGON PLUS  ·  EDITORIAL DECISION",
    category: "publisher",
    layout: "editorial-serif",
    system: "ACS Paragon Plus",
    lang: "en",
    defaultVenue: "Environmental Science & Technology",
    sampleVenues: [
      "Environmental Science & Technology",
      "J. Am. Chem. Soc.",
      "ACS Nano",
      "Nano Letters",
      "ACS Energy Letters",
      "ACS Sustainable Chem. Eng.",
      "Analytical Chemistry",
      "ACS Appl. Mater. Interfaces",
    ],
    msPrefix: "es",
    msFormat: "acs",
    doiPrefix: "10.1021/acs.est",
    defaultArticleType: "Article",
    articleTypes: ["Article", "Letter", "Perspective", "Critical Review", "Feature"],
    defaultEditor: "Associate Editor",
    editorTitle: "Associate Editor, ACS",
    decisionBadge: "ACCEPTED — ASAP",
    decisionSub: "SCHEDULED FOR ACS ASAP",
    stampStyle: "crest-badge",
    palette: {
      paper: "#fdfcf8",
      ink: "#102338",
      accent: "#b58400",
      accentSoft: "#fbf5e1",
      rule: "#d7d0be",
      muted: "#565d66",
      headerBg: "#003b6f",
      headerInk: "#ffffff",
    },
    checklist: [
      "Publishing Agreement",
      "TOC Graphic Verified",
      "Supporting Info PDF",
      "ASAP Online Release",
    ],
    stages: [
      { label: "ACS PARAGON PLUS", detail: "MANUSCRIPT ASSIGNED ✓" },
      { label: "PEER REVIEW", detail: "REVIEWER REPORTS IN ✓" },
      { label: "EDITOR REVIEW", detail: "TOC GRAPHIC CHECKED ✓" },
      { label: "DECISION READY", detail: "ACCEPTED FOR ASAP" },
    ],
    tagNote: "真实 ACS 期刊首页 · 金线顶栏 / TOC Graphic 图框",
    defaultPrintSize: "A4",
    letterSubject: (c) => `ACS Manuscript ${c.msId} — Accepted for Publication`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `I am pleased to inform you that your manuscript (${c.msId}) has been accepted for publication in ${c.venue} and scheduled for ASAP online release.`,
    letterParagraphs: (c) => [
      `Thank you for submitting your revised ${c.articleType.toLowerCase()} to ${c.venue}. I am pleased to accept your manuscript for publication based on the scientific rigor and positive reviewer feedback.`,
      `Please confirm your Journal Publishing Agreement and verify that your Table of Contents (TOC) graphic and Supporting Information files are final and complete.`,
      `Your article will soon post online as a Just Accepted / ASAP publication in ACS Publications. Congratulations to your entire research team!`,
    ],
    letterSignoff: "Sincerely,",
  },
  {
    id: "ieee",
    code: "IEEE",
    name: "IEEE",
    shortName: "IEEE",
    masthead: "IEEE",
    mastheadSub: "SCHOLARONE MANUSCRIPTS  ·  DECISION LETTER",
    category: "publisher",
    layout: "engineering-grid",
    system: "ScholarOne",
    lang: "en",
    defaultVenue: "IEEE Trans. Pattern Anal. Mach. Intell.",
    sampleVenues: [
      "IEEE Trans. Pattern Anal. Mach. Intell.",
      "IEEE Trans. Geosci. Remote Sens.",
      "IEEE Trans. Image Process.",
      "IEEE Trans. Neural Netw. Learn. Syst.",
      "IEEE Trans. Smart Grid",
      "IEEE Trans. Sustain. Energy",
      "IEEE Internet Things J.",
      "IEEE Trans. Robotics",
      "IEEE Access",
    ],
    msPrefix: "TPAMI",
    msFormat: "ieee",
    doiPrefix: "10.1109/TPAMI",
    defaultArticleType: "Regular Paper",
    articleTypes: ["Regular Paper", "Short Paper", "Survey Paper", "Correspondence", "Conference Paper"],
    defaultEditor: "Associate Editor",
    editorTitle: "Associate Editor, IEEE",
    decisionBadge: "ACCEPT",
    decisionSub: "CAMERA-READY / FINAL FILES",
    stampStyle: "rect-stamp",
    palette: {
      paper: "#fbfcfe",
      ink: "#0f2233",
      accent: "#00629b",
      accentSoft: "#e8f3fa",
      rule: "#c3d5e3",
      muted: "#4d6475",
      headerBg: "#00629b",
      headerInk: "#ffffff",
    },
    checklist: [
      "IEEE Copyright (eCF)",
      "PDF eXpress Check",
      "Final Source Upload",
      "Xplore Early Access",
    ],
    stages: [
      { label: "SCHOLARONE", detail: "ADM CHECK PASSED ✓" },
      { label: "AE ASSIGNED", detail: "3 REFEREES ASSIGNED ✓" },
      { label: "EIC REVIEW", detail: "DECISION RECOMMENDED ✓" },
      { label: "DECISION READY", detail: "ACCEPT  →  FINAL FILES" },
    ],
    tagNote: "真实 IEEEtran 首页 · 居中大标题 / 双栏 Abstract— 正文",
    defaultPrintSize: "A4",
    letterSubject: (c) => `IEEE Decision — Manuscript ID ${c.msId} [ACCEPT]`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `It is my pleasure to inform you that the above-referenced paper has been accepted for publication as a ${c.articleType} in ${c.venue}.`,
    letterParagraphs: (c) => [
      `On behalf of the Editorial Board, it is my pleasure to inform you that your manuscript (${c.msId}) has been accepted for publication as a ${c.articleType} in ${c.venue}.`,
      `To finalize publication on IEEE Xplore, please upload your final source files, complete the electronic IEEE Copyright Form (eCF), and verify your PDF via IEEE PDF eXpress.`,
      `Your paper will appear in Early Access shortly after production processing. Thank you for contributing your technical research to the IEEE community.`,
    ],
    letterSignoff: "Sincerely,",
  },
  {
    id: "acm",
    code: "ACM",
    name: "ACM",
    shortName: "ACM",
    masthead: "acm",
    mastheadSub: "DIGITAL LIBRARY  ·  PCS / TAPS NOTIFICATION",
    category: "publisher",
    layout: "engineering-grid",
    system: "PCS / TAPS",
    lang: "en",
    defaultVenue: "ACM Computing Surveys",
    sampleVenues: [
      "ACM Computing Surveys",
      "ACM Trans. Graphics",
      "ACM Trans. Inf. Syst.",
      "ACM Trans. Softw. Eng. Methodol.",
      "ACM CHI 2026",
      "ACM SIGIR 2026",
      "ACM KDD 2026",
      "ACM MM 2026",
    ],
    msPrefix: "ACM",
    msFormat: "acm",
    doiPrefix: "10.1145",
    defaultArticleType: "Full Paper",
    articleTypes: ["Full Paper", "Short Paper", "Survey", "Technical Note", "Journal Article"],
    defaultEditor: "Program Chairs / EIC",
    editorTitle: "ACM Editorial / PC Chair",
    decisionBadge: "ACCEPTED",
    decisionSub: "INVITATION TO CAMERA-READY",
    stampStyle: "rect-stamp",
    palette: {
      paper: "#fcfcfd",
      ink: "#161d26",
      accent: "#0077b6",
      accentSoft: "#eaf5fc",
      rule: "#cad6e0",
      muted: "#536170",
      headerBg: "#1b2430",
      headerInk: "#ffffff",
    },
    checklist: [
      "ACM e-Rights Form",
      "TAPS Publication Prep",
      "CCS Concepts Check",
      "ACM DL Indexing",
    ],
    stages: [
      { label: "PCS / TAPS", detail: "SUBMISSION LOGGED ✓" },
      { label: "PC DISCUSSION", detail: "REVIEWS SUBMITTED  ✓" },
      { label: "META-REVIEW", detail: "SHEPHERD APPROVED ✓" },
      { label: "DECISION READY", detail: "ACCEPTED  ·  CAMERA-READY" },
    ],
    tagNote: "真实 ACM acmart 首页 · 缩进摘要 / CCS Concepts / 双栏",
    defaultPrintSize: "A4",
    letterSubject: (c) => `[${c.venue}] Acceptance Notification — Paper ${c.msId}`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `On behalf of the Editorial Board / Program Committee, we are pleased to inform you that your ${c.articleType} (${c.msId}) has been accepted to ${c.venue}.`,
    letterParagraphs: (c) => [
      `Congratulations! Your submission (${c.msId}) has been accepted for publication in ${c.venue}. The reviewers praised the clarity, rigor, and timely contribution of your work.`,
      `You will receive an automated link to complete the ACM e-Rights form, followed by instructions for preparing your final camera-ready manuscript through the TAPS production workflow.`,
      `Please double-check your CCS Concepts, keywords, and artifact badges if applicable. We look forward to featuring your work in the ACM Digital Library.`,
    ],
    letterSignoff: "Warm regards,",
  },
  {
    id: "mdpi",
    code: "MDPI",
    name: "MDPI",
    shortName: "MDPI",
    masthead: "MDPI",
    mastheadSub: "SuSy  ·  PAPER ACCEPTANCE NOTIFICATION",
    category: "publisher",
    layout: "corporate-band",
    system: "SuSy",
    lang: "en",
    defaultVenue: "Remote Sensing",
    sampleVenues: [
      "Remote Sensing",
      "Sustainability",
      "Sensors",
      "Land",
      "Buildings",
      "Energies",
      "Atmosphere",
      "ISPRS Int. J. Geo-Inf.",
    ],
    msPrefix: "remotesensing",
    msFormat: "mdpi",
    doiPrefix: "10.3390/rs",
    defaultArticleType: "Article",
    articleTypes: ["Article", "Review", "Communication", "Technical Note"],
    defaultEditor: "Academic Editor",
    editorTitle: "Managing Editor, MDPI",
    decisionBadge: "PAPER ACCEPTED",
    decisionSub: "OPEN ACCESS · CC BY 4.0",
    stampStyle: "pill-badge",
    palette: {
      paper: "#ffffff",
      ink: "#1c2d35",
      accent: "#3d7a8a",
      accentSoft: "#edf4f6",
      rule: "#cad5da",
      muted: "#536871",
      headerBg: "#274857",
      headerInk: "#ffffff",
    },
    checklist: [
      "Final Proofread (24h)",
      "English & XML Check",
      "Open Access CC-BY 4.0",
      "Issue Publication",
    ],
    stages: [
      { label: "MDPI SuSy", detail: "PENDING REVIEW  ✓" },
      { label: "PEER REVIEW", detail: "REVIEWS RECEIVED ✓" },
      { label: "ACADEMIC EDITOR", detail: "PENDING DECISION ✓" },
      { label: "DECISION READY", detail: "PAPER ACCEPTED!" },
    ],
    tagNote: "真实 MDPI 期刊首页 · 左侧引用栏 / 右侧 Abstract 排版",
    defaultPrintSize: "A4",
    letterSubject: (c) => `[${c.venue}] Manuscript ID: ${c.msId} — Accepted for Publication`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `Congratulations! Your manuscript (${c.msId}) has been formally accepted for publication in ${c.venue} and will now proceed to rapid XML production.`,
    letterParagraphs: (c) => [
      `We are pleased to inform you that your manuscript (${c.msId}) has been accepted for publication in ${c.venue} (Open Access, CC BY 4.0).`,
      `Your paper will shortly undergo professional English editing, XML conversion, and layout formatting. Please watch your inbox for the final proofreading notice (24-hour turnaround recommended).`,
      `Thank you for choosing ${c.venue} to share your research with the open-access community.`,
    ],
    letterSignoff: "Kind regards,",
  },
  {
    id: "openreview",
    code: "ORV",
    name: "OpenReview (顶会)",
    shortName: "OpenReview",
    masthead: "OpenReview",
    mastheadSub: "OFFICIAL DECISION  ·  PROGRAM COMMITTEE",
    category: "publisher",
    layout: "conference-card",
    system: "OpenReview / CMT",
    lang: "en",
    defaultVenue: "NeurIPS 2026",
    sampleVenues: [
      "NeurIPS 2026",
      "ICML 2026",
      "ICLR 2026",
      "CVPR 2026",
      "ECCV 2026",
      "ACL 2026",
      "AAAI 2026",
      "EMNLP 2026",
    ],
    msPrefix: "OR",
    msFormat: "openreview",
    doiPrefix: "openreview.net/forum",
    defaultArticleType: "Accept (Spotlight)",
    articleTypes: ["Accept (Oral)", "Accept (Spotlight)", "Accept (Poster)", "Accept (Findings)"],
    defaultEditor: "Area Chair & Program Chairs",
    editorTitle: "Program Chairs",
    decisionBadge: "ACCEPT",
    decisionSub: "META-REVIEW ENDORSED",
    stampStyle: "pill-badge",
    palette: {
      paper: "#fafaf8",
      ink: "#1c2230",
      accent: "#8c1d2c",
      accentSoft: "#f6ebed",
      rule: "#d4d3cf",
      muted: "#575b66",
      headerBg: "#8c1d2c",
      headerInk: "#ffffff",
    },
    checklist: [
      "Camera-Ready PDF",
      "Reproducibility Check",
      "Poster / Slides Upload",
      "Open-Source Artifact",
    ],
    stages: [
      { label: "OPENREVIEW / CMT", detail: "SUBMISSION VERIFIED ✓" },
      { label: "PEER REVIEWS", detail: "RATINGS SUBMITTED  ✓" },
      { label: "AC META-REVIEW", detail: "REBUTTAL ADDRESSED ✓" },
      { label: "DECISION READY", detail: "OFFICIAL ACCEPT!" },
    ],
    tagNote: "真实 NeurIPS/ICLR 首页 · 上粗下细黑线标题 / 居中缩进摘要",
    defaultPrintSize: "A4",
    letterSubject: (c) => `[${c.venue}] Official Decision on ${c.msId}: ${c.articleType}`,
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: (c) =>
      `We are thrilled to notify you that your submission (${c.msId}) has been selected as ${c.articleType} at ${c.venue}. Congratulations!`,
    letterParagraphs: (c) => [
      `On behalf of the ${c.venue} Program Chairs and Area Chairs, congratulations! Your submission (${c.msId}) has been accepted with the official decision: ${c.articleType}.`,
      `The Area Chair noted that your rebuttal clearly addressed reviewer questions, and the reviewers unanimously appreciated the significance, clarity, and empirical depth of your contribution.`,
      `Please prepare your de-anonymized camera-ready PDF, verify formatting compliance, and upload presentation materials before the final deadline. See you at the conference!`,
    ],
    letterSignoff: "Best regards,",
  },
  {
    id: "cn-core",
    code: "CNJ",
    name: "中文核心期刊",
    shortName: "中文核心",
    masthead: "录 用 通 知 书",
    mastheadSub: "学术期刊在线采编系统 · 纪念模拟版",
    category: "publisher",
    layout: "cn-notice",
    system: "在线采编系统",
    lang: "zh",
    defaultVenue: "中国科学：信息科学",
    sampleVenues: [
      "中国科学：信息科学",
      "科学通报",
      "地理学报",
      "建筑学报",
      "城市规划",
      "计算机学报",
      "软件学报",
      "自动化学报",
      "环境科学学报",
      "生态学报",
    ],
    msPrefix: "CSB",
    msFormat: "cn",
    doiPrefix: "10.1360/SSI",
    defaultArticleType: "研究论文",
    articleTypes: ["研究论文", "综述文章", "研究快报", "观点与评述"],
    defaultEditor: "编辑部 · 编委会",
    editorTitle: "编辑部",
    decisionBadge: "正式录用",
    decisionSub: "终审通过 · 拟刊发",
    stampStyle: "cn-round-seal",
    palette: {
      paper: "#fdfaf2",
      ink: "#1c1916",
      accent: "#a61b1b",
      accentSoft: "#f9eded",
      rule: "#d8c5b8",
      muted: "#655a52",
      headerBg: "#fdfaf2",
      headerInk: "#a61b1b",
    },
    checklist: [
      "签署版权转让协议",
      "清样校对确认",
      "基金与作者信息核验",
      "网络首发与正式见刊",
    ],
    stages: [
      { label: "在线采编系统", detail: "编辑部初审通过 ✓" },
      { label: "同行专家外审", detail: "外审专家一/二 通过 ✓" },
      { label: "编委会终审", detail: "学术价值予以肯定 ✓" },
      { label: "录用决定签发", detail: "正式录用 · 好运送达" },
    ],
    tagNote: "真实知网中文期刊首页 · 双线刊头 / 摘要关键词 / 双栏引言",
    defaultPrintSize: "A4",
    letterSubject: (c) => `关于稿件《${c.title}》（${c.msId}）的录用通知`,
    letterSalutation: (c) => `尊敬的 ${c.author} 老师/同学：`,
    letterFrontExcerpt: (c) =>
      `经本刊编辑部初审、同行专家外审及编委会终审，您撰写的论文已达到《${c.venue}》发表要求，决定予以正式录用。`,
    letterParagraphs: (c) => [
      `感谢您向《${c.venue}》投稿！经编辑部初审、同行专家双盲外审及编委会终审，您的稿件《${c.title}》（编号：${c.msId}）选题切合前沿、论证严谨、结论可靠，符合本刊发表标准，决定予以正式录用（栏目：${c.articleType}）。`,
      `请您按编辑部后续邮件通知完成版权转让协议签署、基金项目与作者简介核验及清样校对工作。清样确认后，稿件将安排网络首发并择期正式见刊。`,
      `特此通知，顺祝科研顺利、再创佳绩！`,
    ],
    letterSignoff: "此致\n敬礼！",
  },
  {
    id: "parody",
    code: "LOL",
    name: "恶搞顶刊 (Rubbish / Scence)",
    shortName: "恶搞顶刊",
    masthead: "rubbish",
    mastheadSub: "UNPEER-REVIEWED  ·  3-SECOND ACCEPTANCE",
    category: "publisher",
    layout: "editorial-serif",
    system: "Rubbish / Parody Press",
    lang: "en",
    defaultVenue: "Rubbish",
    sampleVenues: [
      "Rubbish",
      "Scence",
      "Sell",
      "Elsefear",
      "Rubbish Communications",
      "Journal of Irreproducible Results",
      "Journal of Ctrl+C & Ctrl+V",
      "IEEE Transactions on Random Noise",
      "Annals of Improbable Deadlines",
      "水刊学报",
      "摸鱼科学",
      "凌晨三点研究",
      "导师说行就行",
    ],
    msPrefix: "RUB",
    msFormat: "ncomms",
    doiPrefix: "10.1038/rubbish",
    defaultArticleType: "Questionable Article",
    articleTypes: [
      "Questionable Article",
      "Certified Rubbish",
      "3AM Breakthrough",
      "Works-On-My-Machine Note",
      "水文快报",
    ],
    defaultEditor: "Chief Procrastination Editor",
    editorTitle: "Editor-in-Sleep, Parody Press",
    decisionBadge: "ACCEPT (DIDN'T READ)",
    decisionSub: "PASSED 3-SECOND PEER REVIEW",
    stampStyle: "crimson-seal",
    palette: {
      paper: "#fdfdfb",
      ink: "#161616",
      accent: "#d9362b",
      accentSoft: "#fdecec",
      rule: "#d4d0c8",
      muted: "#5f5b55",
      headerBg: "#d9362b",
      headerInk: "#ffffff",
    },
    checklist: [
      "Pay 2 Cups of Iced Americano",
      "Promise Not to Reproduce Table 3",
      "Thank Reviewer #1 (Your Mom)",
      "Never Touch the Code Again",
    ],
    stages: [
      { label: "AI / WATER CHECK", detail: "99.9% PURE WATER · PASSED ✓" },
      { label: "REVIEWER #1 (MOM)", detail: "SO SMART! STRONG ACCEPT ✓" },
      { label: "REVIEWER #2", detail: "FELL ASLEEP · AUTO-ACCEPT ✓" },
      { label: "DECISION READY", detail: "ACCEPT (DIDN'T EVEN READ)" },
    ],
    tagNote: "学术整活恶搞版式 · Rubbish / Scence / Elsefear / 水刊学报",
    defaultPrintSize: "A4",
    letterSubject: (c) => `CONGRATS!! ${c.msId} Passed Our 3-Second Peer Review (${c.venue})`,
    letterSalutation: (c) => `Dear ${c.author} (and your caffeine supply),`,
    letterFrontExcerpt: (c) =>
      `We are thrilled—and honestly shocked—to inform you that your ${c.articleType.toLowerCase()} has been unconditionally accepted by ${c.venue}. Reviewer #2 fell asleep and clicked Accept by mistake.`,
    letterParagraphs: (c) => [
      `Thank you for submitting your masterpiece (${c.msId}) to ${c.venue} at 23:59:58 right before the deadline. Reviewer #1 (your mom) praised it as "literally Nobel-worthy," while Reviewer #2 accidentally hit Accept instead of Reject & Resubmit.`,
      `To expedite publication, please transfer the Article Processing Charge (2 cups of iced Americano or 100% of your remaining hair) and sign our Irreproducibility Waiver confirming that the code works on your laptop only.`,
      `No revisions are required — in fact, please do not open the LaTeX file again, as we are terrified the figures will shift to Page 47. Congratulations on advancing questionable science!`,
    ],
    letterSignoff: "With questionable rigor,",
  },
  // Original AP-01 Studio Editions preserved verbatim
  {
    id: "classic",
    code: "CLS",
    name: "AP-01 Classic",
    shortName: "Classic",
    masthead: "ACCEPT",
    mastheadSub: "ACADEMIC CELEBRATION SERIES",
    category: "studio",
    layout: "studio",
    system: "ACCEPT. STUDIO",
    lang: "en",
    defaultVenue: "Future Acceptance",
    sampleVenues: ["Your Dream Journal"],
    msPrefix: "AP01",
    msFormat: "studio",
    doiPrefix: "ap01.local",
    defaultArticleType: "Edition 01",
    articleTypes: ["Edition 01", "Special Issue"],
    defaultEditor: "AP-01 Studio",
    editorTitle: "Commemorative Print",
    decisionBadge: "ACCEPTED",
    decisionSub: "CLASSIC EDITION",
    stampStyle: "rect-stamp",
    palette: {
      paper: "#fffdf4",
      ink: "#142f29",
      accent: "#ee4824",
      accentSoft: "#fdeee8",
      rule: "#142f29",
      muted: "#4c625d",
      headerBg: "#fffdf4",
      headerInk: "#142f29",
    },
    checklist: ["Read", "Review", "Accept", "Celebrate"],
    stages: [
      { label: "AP-01 / CHECK", detail: "TITLE ✓  ABSTRACT ✓" },
      { label: "SIMULATING REVIEW", detail: "REVIEWER 01  ✓" },
      { label: "REVIEWER 02 / 03", detail: "REVIEWER 02  ✓  03 ✓" },
      { label: "DECISION READY", detail: "ACCEPT" },
    ],
    tagNote: "原版米白森林绿朱红 · 地形等高线纪念卡",
    defaultPrintSize: "A6",
    letterSubject: () => "Classic Commemorative Print",
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: () => "Your work deserves to be seen.",
    letterParagraphs: () => [],
    letterSignoff: "AP-01",
    legacyEditionIndex: 0,
  },
  {
    id: "blueprint",
    code: "BLP",
    name: "AP-01 Blueprint",
    shortName: "Blueprint",
    masthead: "ACCEPT",
    mastheadSub: "ACADEMIC CELEBRATION SERIES",
    category: "studio",
    layout: "studio",
    system: "ACCEPT. STUDIO",
    lang: "en",
    defaultVenue: "Future Acceptance",
    sampleVenues: ["Your Dream Journal"],
    msPrefix: "AP01",
    msFormat: "studio",
    doiPrefix: "ap01.local",
    defaultArticleType: "Edition 02",
    articleTypes: ["Edition 02", "Draft Print"],
    defaultEditor: "AP-01 Studio",
    editorTitle: "Commemorative Print",
    decisionBadge: "ACCEPTED",
    decisionSub: "BLUEPRINT EDITION",
    stampStyle: "rect-stamp",
    palette: {
      paper: "#123f61",
      ink: "#f1f8ff",
      accent: "#ffc16d",
      accentSoft: "#1d5177",
      rule: "#f1f8ff",
      muted: "#b7d4ec",
      headerBg: "#123f61",
      headerInk: "#f1f8ff",
    },
    checklist: ["Read", "Review", "Accept", "Celebrate"],
    stages: [
      { label: "AP-01 / CHECK", detail: "TITLE ✓  ABSTRACT ✓" },
      { label: "SIMULATING REVIEW", detail: "REVIEWER 01  ✓" },
      { label: "REVIEWER 02 / 03", detail: "REVIEWER 02  ✓  03 ✓" },
      { label: "DECISION READY", detail: "ACCEPT" },
    ],
    tagNote: "原版工程蓝图网格 · 金色印章纪念卡",
    defaultPrintSize: "A6",
    letterSubject: () => "Blueprint Commemorative Print",
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: () => "Your work deserves to be seen.",
    letterParagraphs: () => [],
    letterSignoff: "AP-01",
    legacyEditionIndex: 1,
  },
  {
    id: "letterpress",
    code: "LTP",
    name: "AP-01 Letterpress",
    shortName: "Letterpress",
    masthead: "ACCEPT",
    mastheadSub: "ACADEMIC CELEBRATION SERIES",
    category: "studio",
    layout: "studio",
    system: "ACCEPT. STUDIO",
    lang: "en",
    defaultVenue: "Future Acceptance",
    sampleVenues: ["Your Dream Journal"],
    msPrefix: "AP01",
    msFormat: "studio",
    doiPrefix: "ap01.local",
    defaultArticleType: "Edition 03",
    articleTypes: ["Edition 03", "Archival Print"],
    defaultEditor: "AP-01 Studio",
    editorTitle: "Commemorative Print",
    decisionBadge: "ACCEPTED",
    decisionSub: "LETTERPRESS EDITION",
    stampStyle: "rect-stamp",
    palette: {
      paper: "#f7ebcd",
      ink: "#271d16",
      accent: "#ab3922",
      accentSoft: "#efe0bd",
      rule: "#271d16",
      muted: "#6d5b49",
      headerBg: "#f7ebcd",
      headerInk: "#271d16",
    },
    checklist: ["Read", "Review", "Accept", "Celebrate"],
    stages: [
      { label: "AP-01 / CHECK", detail: "TITLE ✓  ABSTRACT ✓" },
      { label: "SIMULATING REVIEW", detail: "REVIEWER 01  ✓" },
      { label: "REVIEWER 02 / 03", detail: "REVIEWER 02  ✓  03 ✓" },
      { label: "DECISION READY", detail: "ACCEPT" },
    ],
    tagNote: "原版暖棉纸凸版印刷 · 轨道等高线纪念卡",
    defaultPrintSize: "A6",
    letterSubject: () => "Letterpress Commemorative Print",
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: () => "Your work deserves to be seen.",
    letterParagraphs: () => [],
    letterSignoff: "AP-01",
    legacyEditionIndex: 2,
  },
  {
    id: "midnight",
    code: "MDN",
    name: "AP-01 Midnight",
    shortName: "Midnight",
    masthead: "ACCEPT",
    mastheadSub: "ACADEMIC CELEBRATION SERIES",
    category: "studio",
    layout: "studio",
    system: "ACCEPT. STUDIO",
    lang: "en",
    defaultVenue: "Future Acceptance",
    sampleVenues: ["Your Dream Journal"],
    msPrefix: "AP01",
    msFormat: "studio",
    doiPrefix: "ap01.local",
    defaultArticleType: "Edition 04",
    articleTypes: ["Edition 04", "Night Shift"],
    defaultEditor: "AP-01 Studio",
    editorTitle: "Commemorative Print",
    decisionBadge: "ACCEPTED",
    decisionSub: "MIDNIGHT EDITION",
    stampStyle: "rect-stamp",
    palette: {
      paper: "#1e2025",
      ink: "#e5e6e4",
      accent: "#ff8654",
      accentSoft: "#2b2d34",
      rule: "#e5e6e4",
      muted: "#a0a3a8",
      headerBg: "#1e2025",
      headerInk: "#e5e6e4",
    },
    checklist: ["Read", "Review", "Accept", "Celebrate"],
    stages: [
      { label: "AP-01 / CHECK", detail: "TITLE ✓  ABSTRACT ✓" },
      { label: "SIMULATING REVIEW", detail: "REVIEWER 01  ✓" },
      { label: "REVIEWER 02 / 03", detail: "REVIEWER 02  ✓  03 ✓" },
      { label: "DECISION READY", detail: "ACCEPT" },
    ],
    tagNote: "原版深夜炭黑珊瑚橙 · 致每一个未曾放弃的夜晚",
    defaultPrintSize: "A6",
    letterSubject: () => "Midnight Commemorative Print",
    letterSalutation: (c) => `Dear ${c.author},`,
    letterFrontExcerpt: () => "For all the nights you didn't give up.",
    letterParagraphs: () => [],
    letterSignoff: "AP-01",
    legacyEditionIndex: 3,
  },
];

export const TEMPLATE_BY_ID: Record<string, TemplateSpec> = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t]),
);

export const STUDIO_IDS = ["classic", "blueprint", "letterpress", "midnight"] as const;

export function getTemplateById(id?: string, legacyEdition = 0): TemplateSpec {
  if (id && TEMPLATE_BY_ID[id]) return TEMPLATE_BY_ID[id];
  const fallback = STUDIO_IDS[Math.max(0, Math.min(3, legacyEdition))];
  return TEMPLATE_BY_ID[fallback];
}

export function getTemplateIndex(id: string): number {
  const idx = TEMPLATES.findIndex((t) => t.id === id);
  return idx >= 0 ? idx : 0;
}

export const editions = STUDIO_IDS.map((id) => TEMPLATE_BY_ID[id].shortName.toUpperCase());

function venueAbbrev(venue: string, fallback: string): string {
  const clean = venue.trim();
  if (!clean) return fallback;
  const words = clean
    .replace(/[^A-Za-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !/^(of|the|and|in|on|for|to|a|an)$/i.test(w));
  if (!words.length) return fallback;
  if (words.length === 1 && words[0].length <= 8) return words[0].toUpperCase();
  return words
    .map((w) => w[0])
    .join("")
    .slice(0, 6)
    .toUpperCase();
}

export function buildManuscriptId(
  tpl: TemplateSpec,
  seed: number,
  date: string,
  venue: string,
  override?: string,
): string {
  const custom = override?.trim();
  if (custom) return custom;
  const yy = (date || "2026-01-01").slice(2, 4);
  const yyyy = (date || "2026-01-01").slice(0, 4);
  const mm = (date || "2026-01-01").slice(5, 7);
  const n4 = String(1000 + (seed % 9000));
  const n5 = String(10000 + (seed % 89999)).padStart(5, "0");
  const n7 = String(2100000 + (seed % 7800000));
  const matched = findJournalByName(venue || tpl.defaultVenue);
  const abbr = matched?.msPrefix || venueAbbrev(venue, tpl.msPrefix);
  switch (tpl.msFormat) {
    case "ncomms":
      return `${abbr === tpl.msPrefix ? "NCOMMS" : abbr}-${yy}-${n5}-T`;
    case "elsevier":
      return `${abbr}-D-${yy}-${n5}`;
    case "springer":
      return `${abbr}-${yyyy}-${n5}`;
    case "ieee":
      return `${abbr}-${yyyy}-${mm}-${n4}`;
    case "acm":
      return `${abbr.toLowerCase()}-${yyyy}-${n4}`;
    case "cell":
      return `${abbr.endsWith("-D") ? abbr : abbr + "-D"}-${yy}-${n5}`;
    case "science":
      return `${matched?.msPrefix || "eadi"}${n4}`;
    case "wiley":
      return `${abbr}-${yyyy}-${n5}`;
    case "acs":
      return `${(matched?.msPrefix || abbr).toLowerCase().slice(0, 4)}-${yyyy}-${n5}${String.fromCharCode(97 + (seed % 26))}`;
    case "mdpi":
      return `${matched?.slug || (venue.trim() || tpl.defaultVenue).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14) || "mdpi"}-${n7}`;
    case "openreview":
      return `#${n4}`;
    case "cn":
      return `${matched?.msPrefix || tpl.msPrefix}-${yyyy}-${n4}`;
    case "studio":
      return `AP01-${yyyy}-${String(seed % 1000000).padStart(6, "0")}`;
  }
}

export function deriveJournalSlug(venue: string): string {
  const matched = findJournalByName(venue);
  if (matched?.slug) return matched.slug;
  const v = venue.trim().toLowerCase();
  const words = v.replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
  if (!words.length) return "journal";
  return words.map((w) => w.slice(0, 4)).join("").slice(0, 10) || "journal";
}

export function buildSimulatedDoi(tpl: TemplateSpec, seed: number, date: string, venue = ""): string {
  const yyyy = (date || "2026-01-01").slice(0, 4);
  const n5 = String(10000 + (seed % 89999));
  const matched = findJournalByName(venue || tpl.defaultVenue);
  const prefix = matched?.doiPrefix || tpl.doiPrefix;
  if (tpl.id === "openreview") return `openreview.net/forum?id=SIM${seed.toString(36).toUpperCase().slice(0, 7)}`;
  if (tpl.id === "nature") return `${prefix}-${yyyy.slice(2)}-${n5}-x`;
  if (tpl.id === "elsevier") return `${matched?.doiPrefix || "10.1016/j." + deriveJournalSlug(venue || tpl.defaultVenue)}.${yyyy}.${110000 + (seed % 8999)}`;
  if (tpl.id === "mdpi") return `${prefix}${yyyy.slice(2)}${String(1000 + (seed % 8999))}`;
  if (tpl.id === "acm") return `${prefix}/${3600000 + (seed % 99000)}`;
  return `${prefix}.${yyyy}.${n5}`;
}
