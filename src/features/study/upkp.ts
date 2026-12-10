import type { IconName, Tint } from "@/components/ui";
import { addDays, type ISODate } from "@/lib/date";

/**
 * UPKP (Ujian Penyesuaian Kenaikan Pangkat) at Kemenkeu, run by BPPK: the exam a PNS takes to have
 * their rank adjusted to a newly earned diploma. Structure from the UPKP 2025 info site; check each
 * year's BPPK announcement, rules and passing grades can change.
 */

/** Every Study value is stored under this key prefix, so Study can be backed up on its own. */
export const STORAGE_SCOPE = "study.";

export type TestId = "tp" | "tskkwk" | "psikotes";
/** Tests with right answers, so they can be drilled and scored. */
export type ScoredTest = Exclude<TestId, "psikotes">;

type Test = { id: TestId; label: string; short: string; description: string; icon: IconName; tint: Tint };

export const TESTS = [
  {
    id: "tp",
    label: "Tes Potensi",
    short: "Potensi",
    description: "Like a TPA: words, numbers, logic and figures. Scored 200–800.",
    icon: "psychology",
    tint: "blue",
  },
  {
    id: "tskkwk",
    label: "Tes Substansi Kemenkeu & Wawasan Kebangsaan",
    short: "TSKKWK",
    description: "Ethics, Kemenkeu values, HR rules, state finance and civics. Scored 0–100.",
    icon: "account_balance",
    tint: "orange",
  },
  {
    id: "psikotes",
    label: "Psikotes",
    short: "Psikotes",
    description: "Pass or fail: you need “Direkomendasikan”. Nothing to memorize; know the formats.",
    icon: "neurology",
    tint: "purple",
  },
] as const satisfies readonly Test[];

export const testOf = (id: TestId) => TESTS.find((test) => test.id === id)!;

type Topic = { id: string; test: TestId; label: string; summary: string; sources: readonly string[] };

/** The syllabus. TSKKWK's five topics are the ones BPPK lists; the rest is how TPA-style tests are usually split. */
export const TOPICS = [
  {
    id: "verbal",
    test: "tp",
    label: "Verbal",
    summary: "Synonyms, antonyms, analogies and reading comprehension.",
    sources: ["KBBI daring (kbbi.kemdikbud.go.id)"],
  },
  {
    id: "numerik",
    test: "tp",
    label: "Numerik",
    summary: "Number series, arithmetic, percentages, ratios and word problems.",
    sources: [],
  },
  {
    id: "logika",
    test: "tp",
    label: "Logika",
    summary: "Syllogisms, if–then reasoning and ordering puzzles.",
    sources: [],
  },
  {
    id: "figural",
    test: "tp",
    label: "Figural",
    summary: "Shape series and patterns. These need pictures, so practise them on KLC or a tryout site.",
    sources: [],
  },
  {
    id: "etika",
    test: "tskkwk",
    label: "Etika PNS",
    summary: "ASN core values, code of ethics, discipline and gratuities.",
    sources: ["UU 20/2023 tentang ASN", "PP 94/2021 tentang Disiplin PNS", "PP 42/2004 tentang Pembinaan Jiwa Korps dan Kode Etik PNS", "UU 20/2001 Pasal 12B–12C (gratifikasi)"],
  },
  {
    id: "nilai",
    test: "tskkwk",
    label: "Nilai-nilai Kemenkeu",
    summary: "Integritas, Profesionalisme, Sinergi, Pelayanan, Kesempurnaan: definitions and key behaviours.",
    sources: ["KMK 312/KMK.01/2011 tentang Nilai-Nilai Kementerian Keuangan"],
  },
  {
    id: "kepegawaian",
    test: "tskkwk",
    label: "Tata Aturan Kepegawaian",
    summary: "ASN law, ranks and grades, leave, promotion and PNS management.",
    sources: ["UU 20/2023 tentang ASN", "PP 11/2017 jo. PP 17/2020 tentang Manajemen PNS"],
  },
  {
    id: "keuangan",
    test: "tskkwk",
    label: "Pengelolaan Keuangan Negara",
    summary: "The state-finance laws, the APBN cycle, who holds which power, and accountability.",
    sources: ["UUD 1945 Pasal 23–23E", "UU 17/2003 tentang Keuangan Negara", "UU 1/2004 tentang Perbendaharaan Negara", "UU 15/2004 tentang Pemeriksaan Pengelolaan dan Tanggung Jawab Keuangan Negara"],
  },
  {
    id: "wawasan",
    test: "tskkwk",
    label: "Wawasan Kebangsaan",
    summary: "Pancasila, UUD 1945, NKRI and Bhinneka Tunggal Ika.",
    sources: ["UUD NRI 1945", "Keppres 24/2016 (Hari Lahir Pancasila)"],
  },
  {
    id: "kepribadian",
    test: "psikotes",
    label: "Kepribadian & sikap kerja",
    summary: "Personality and work-attitude questionnaires. Answer honestly and consistently; there is no score to chase.",
    sources: [],
  },
  {
    id: "kecermatan",
    test: "psikotes",
    label: "Kecepatan & ketelitian",
    summary: "Speed and accuracy tasks. Watch the official briefing and simulation for the real format, and sleep well the night before.",
    sources: [],
  },
] as const satisfies readonly Topic[];

export type TopicId = (typeof TOPICS)[number]["id"];

export const topicOf = (id: string) => TOPICS.find((topic) => topic.id === id);
export const topicsOf = (test: TestId) => TOPICS.filter((topic) => topic.test === test);
export const isTopicId = (id: string): id is TopicId => TOPICS.some((topic) => topic.id === id);

/* ── Levels and targets ───────────────────────────────── */

export type Level = "IV" | "V" | "VI";

/**
 * Who takes which level (UPKP 2025 site). Targets are passing grades quoted by prep sites, not by BPPK:
 * the official result also ranks you against your Eselon I unit's quota.
 */
export const LEVELS: Record<Level, { degree: string; rank: string; targets: Record<ScoredTest, number> }> = {
  IV: { degree: "D3", rank: "Pengatur, II/c", targets: { tp: 450, tskkwk: 70 } },
  V: { degree: "S1 / D4", rank: "Penata Muda, III/a", targets: { tp: 475, tskkwk: 70 } },
  VI: { degree: "S2 / profesi", rank: "Penata Muda Tingkat I, III/b", targets: { tp: 475, tskkwk: 70 } },
};

export const levelLabel = (level: Level) => `UPKP ${level} · ${LEVELS[level].degree} → ${LEVELS[level].rank}`;

/* ── Questions, cards and scoring ─────────────────────── */

export type Question = {
  id: string;
  topic: TopicId;
  prompt: string;
  /** Five options, A–E, like the CAT. */
  options: readonly string[];
  answer: number;
  explanation?: string;
  source?: string;
};

export type Flashcard = { id: string; topic: TopicId; front: string; back: string; source?: string };

export const LETTERS = ["A", "B", "C", "D", "E"] as const;

/** Tryout pace. BPPK doesn't publish the real one per question; a minute each is the usual CAT practice pace. */
export const MINUTES_PER_QUESTION = 1;

/** What a tryout covers: one test, or a snack of random questions from every topic. */
export type TryoutKind = ScoredTest | "snack";

/** A quick mixed round between tasks. It mixes both tests, so it never counts as a test score on Plan. */
export const SNACK = { short: "Snack test", icon: "cookie", tint: "green", count: 10 } as const satisfies Pick<Test, "short" | "icon" | "tint"> & { count: number };

export const kindOf = (kind: TryoutKind) => (kind === "snack" ? SNACK : testOf(kind));

/**
 * A snack's questions: one from every topic, then the rest at random.
 * Questions you haven't got right yet (new ones, or wrong last time) come before the ones you already know.
 */
export function pickSnack(questions: readonly Question[], knownRight: ReadonlySet<string>, count: number = SNACK.count) {
  // Sort is stable, so the shuffle still decides the order within each group.
  const ordered = shuffle(questions).sort((a, b) => Number(knownRight.has(a.id)) - Number(knownRight.has(b.id)));
  const picked = new Set<Question>();
  const topics = new Set<string>();
  for (const question of ordered) {
    if (picked.size < count && !topics.has(question.topic)) picked.add(question);
    topics.add(question.topic);
  }
  for (const question of ordered) {
    if (picked.size >= count) break;
    picked.add(question);
  }
  return shuffle([...picked]).map((question) => question.id);
}

/** BPPK's conversion for Tes Potensi: share of right answers mapped onto 200–800. TSKKWK and snacks are a plain 0–100. */
export function scoreFor(test: TryoutKind, correct: number, total: number) {
  const share = total ? correct / total : 0;
  return Math.round(test === "tp" ? share * 600 + 200 : share * 100);
}

/* ── Flashcard spacing (Leitner boxes) ────────────────── */

export type CardState = { box: number; due: ISODate };

/** Days until a card comes back after you knew it, by box. Missing it sends it back to box 0 (today). */
const INTERVALS = [1, 3, 7, 14, 30];

export function review(state: CardState | undefined, knew: boolean, today: ISODate): CardState {
  if (!knew) return { box: 0, due: today };
  const box = Math.min((state?.box ?? 0) + 1, INTERVALS.length);
  return { box, due: addDays(today, INTERVALS[box - 1]) };
}

export const isDue = (state: CardState | undefined, today: ISODate) => !state || state.due <= today;

/** Fisher–Yates on a copy. */
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
