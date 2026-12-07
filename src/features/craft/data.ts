import type { BoardConfig, ChecklistGroup, KanbanCard, Todo } from "@/components/widgets";

/** Seeds pulled from past Claude Code sessions & project memory (as of 28 Nov 2026). Edit freely in the UI. */

const WIP = String.raw`C:\Users\Malik\Videos\WIP`;

export const VIDEO_COLUMNS = ["Idea", "Script", "VO", "Assembly", "Revision", "Export", "Upload"] as const;
export const DONE_COLUMN: (typeof VIDEO_COLUMNS)[number] = "Upload";

export const VIDEOS_KEY = "craft.videos";
export const VIDEOS_SEED: readonly KanbanCard[] = [
  { id: "v-slamdunk", column: "Idea", title: "Slam Dunk", note: "Blueprint for a modern sports anime", tags: ["anime"] },
  { id: "v-trading", column: "Idea", title: "The Hidden Cost of Trading", note: "8-bit short movie · visual pitch v3 awaiting revision", tags: ["short movie"] },
  { id: "v-cp2", column: "Script", title: "Cyberpunk · Video 2 (S2)", note: "Waiting on script markup · material in BAB_S2", tags: ["Cyberpunk"] },
  { id: "v-reigen", column: "Assembly", title: "Reigen (Mob Psycho 100)", note: "VO 1–6 in, ±18:33 · color/music/title placeholders left", tags: ["anime"] },
  { id: "v-bunglon", column: "Revision", title: "Haruskah Lo Jadi Bunglon?", note: "Revision 3 awaiting preview", tags: ["anime"] },
  { id: "v-cp1", column: "Export", title: "Apa yang Bikin Cyberpunk Spesial · Video 1 (S1)", note: "18:59 · pickup added 28 Nov · Karl Casey credit required", tags: ["Cyberpunk"] },
  { id: "v-asv", column: "Upload", title: "Memahami \"A Silent Voice\"", note: "29:55 · uploaded 17 Nov · Well Go USA claim", tags: ["film"] },
  { id: "v-zaitsu", column: "Upload", title: "Zaitsu", note: "I Am Bolt claim resolved", tags: ["100M"] },
  { id: "v-komiya", column: "Upload", title: "Komiya · Lari Buat Kabur", tags: ["100M"] },
  { id: "v-hyakuemu", column: "Upload", title: "Hyakuemu", note: "Generic 100M essay", tags: ["100M"] },
  { id: "v-togashi", column: "Upload", title: "Togashi", tags: ["100M"] },
  { id: "v-kaido", column: "Upload", title: "Kaido", tags: ["100M"] },
  { id: "v-toji", column: "Upload", title: "Toji · Antagonis yang Seharusnya Nggak Menginspirasi", tags: ["JJK", "check status"] },
  { id: "v-nanami", column: "Upload", title: "Nanami Kento", tags: ["JJK", "check status"] },
  { id: "v-zone", column: "Upload", title: "The Zone di Anime, Bisa Terjadi di Dunia Nyata?", tags: ["check status"] },
  { id: "v-fiksi", column: "Upload", title: "Kenapa Fiksi Lebih Oke Buat Lo", tags: ["check status"] },
  { id: "v-qlc", column: "Upload", title: "QLC", tags: ["check status"] },
];

export const VIDEO_BOARD: BoardConfig = {
  storageKey: VIDEOS_KEY,
  columns: VIDEO_COLUMNS,
  seed: VIDEOS_SEED,
  doneColumn: DONE_COLUMN,
  itemName: "video",
};

export const VO_TODO_KEY = "craft.vo-todo";
export const VO_TODO_SEED: readonly Todo[] = [
  { id: "t-cp2", label: "Cyberpunk S2: record VO after the script markup", done: false },
  { id: "t-toji", label: "Toji V4 sec 145–153: re-record", note: "From old notes, check whether it's still needed", done: false },
];

export const VO_RULES = [
  { title: "Narration tags: only [pause] and [short pause]", detail: "No emotion tags in the ElevenLabs text" },
  { title: "One VO file, split by [pause]", detail: "Cut into vo0N_*.mp3 per chapter" },
  { title: "Replacing a VO under the same file name?", detail: "Add ?v=VO_VERSION so Studio doesn't play the old one" },
  { title: "Scenes drive the script", detail: "Only the best-fitting study, usually one; the conclusion is answered through the story" },
  { title: "Voice: Senandika · Young, Confident and Clear", detail: "The usual ElevenLabs voice" },
] as const;

export const STYLE_KEY = "craft.style-check";
export const STYLE_GROUPS: readonly ChecklistGroup[] = [
  {
    title: "On-screen text",
    items: [
      { id: "s-kata", label: "One keyword per screen", hint: "Labels only for names/sources/times; shorten quotes" },
      { id: "s-coret", label: "Refute claims without striking words out", hint: "Use \"bukan\" (not), ≠, a word swap, or a fade" },
      { id: "s-tanya", label: "VO questions = centered text over the clip", hint: "Dramatic but elegant" },
      { id: "s-audit", label: "Audit all on-screen text, cut what isn't needed" },
    ],
  },
  {
    title: "Clips & overlays",
    items: [
      { id: "s-jalan", label: "Clips keep playing muted behind explanations", hint: "Still frames only on request" },
      { id: "s-gelap", label: "Darken only behind text", hint: "No full-screen darkening or blur" },
      { id: "s-cut", label: "Clip cuts never cross a scene cut", hint: "Check the first & last frame of every shot" },
      { id: "s-bisu", label: "Film clips muted by default (Content ID)", hint: "Dialogue becomes Indonesian quotes/subtitles" },
      { id: "s-crop", label: "Crop above the burned-in subtitle line" },
    ],
  },
  {
    title: "Audio & SFX",
    items: [
      { id: "s-sfx", label: "Minimal SFX", hint: "1–2 ticks per chapter, cards only get a whoosh, no paper or shutter" },
      { id: "s-ruang", label: "Give original-audio inserts ±1 s of room before the VO" },
      { id: "s-musik", label: "Quiet background music & claim-safe songs" },
    ],
  },
  {
    title: "Transitions & motifs",
    items: [
      { id: "s-dissolve", label: "0.6 s dissolve", hint: "Overlays & ticks start 0.3 s before the VO word" },
      { id: "s-motif", label: "Visual motif only at key moments", hint: "Intro, turning point, ending" },
      { id: "s-foto", label: "Photos straight at 0°, two photos side by side without overlapping" },
      { id: "s-logo", label: "Neutral gray intro logo, no orange" },
    ],
  },
];

export const ASSETS = [
  { label: "Anime library by title", path: String.raw`${WIP}\Scene`, note: "INDEX.md records burned-in subtitle positions" },
  { label: "SFX Tazerr", path: String.raw`${WIP}\00.Assets\Mega Sound Effect Tazerr`, note: "whoosh, click, ding" },
  { label: "SFX Sound Effects", path: String.raw`${WIP}\00.Assets\SFX Sound Effects`, note: "Mouse Click etc." },
  { label: "box_sfx", path: String.raw`${WIP}\00.Assets\box_sfx`, note: "shutter, tick, pop" },
  { label: "Reaction", path: String.raw`${WIP}\00.Assets\reaction` },
  { label: "Music", path: String.raw`${WIP}\00. Music` },
  { label: "WIP profile photo (dark)", path: String.raw`${WIP}\00.Assets\wip-foto-profil-gelap-800x800.png` },
  { label: "Remotion project", path: String.raw`${WIP}\00. Remotion`, note: "Export manually from Studio" },
  { label: "100M series footage", path: String.raw`${WIP}\100M` },
  { label: "Demucs (vocal separation)", path: String.raw`C:\Users\Malik\.wip-demucs`, note: "venv + scripts/vokal_demucs.py" },
] as const;

export type Paper = { cite: string; title: string; video: string; path?: string };
export const PAPERS: readonly Paper[] = [
  { cite: "Medvec, Madey & Gilovich (1995)", title: "When less is more: counterfactual thinking and satisfaction among Olympic medalists", video: "Kaido", path: String.raw`${WIP}\100M\Kaido\MedvecMadeyGilovich_ContFactSatisf95.pdf` },
  { cite: "Crocker & Park (2004)", title: "The costly pursuit of self-esteem · Psychological Bulletin", video: "Komiya", path: String.raw`${WIP}\100M\Komiya\Crocker-Park-2004a-Psych-Bull.pdf` },
  { cite: "Crocker et al.", title: "Hopes dashed and dreams fulfilled: contingencies of self-worth and graduate school admissions", video: "Komiya", path: String.raw`${WIP}\100M\Komiya\Hopes dashed and dreams fulfilled Contingencies of self-worth and graduate school admissions Personality and Social Psychology Bulletin.pdf` },
  { cite: "Güllich, Macnamara & Hambrick (2022)", title: "What makes a champion?", video: "Togashi", path: String.raw`${WIP}\100M\Togashi\Güllich, Macnamara & Hambrick (2022), What makes a champion.pdf` },
  { cite: "Tsay & Banaji (2011)", title: "Naturals and strivers", video: "Togashi", path: String.raw`${WIP}\100M\Togashi\Tsay & Banaji (2011), Naturals and strivers.pdf` },
  { cite: "Mueller & Dweck (1998)", title: "Praise for intelligence", video: "Togashi", path: String.raw`${WIP}\100M\Togashi\Mueller & Dweck (1998), praise for intelligence.pdf` },
  { cite: "Sisk et al. (2018)", title: "Growth mindset meta-analysis", video: "Togashi", path: String.raw`${WIP}\100M\Togashi\Sisk dkk. (2018), growth mindset meta-analysis.pdf` },
  { cite: "Kilduff (2014)", title: "Rivalry · Social Psychological and Personality Science", video: "Zaitsu", path: String.raw`${WIP}\100M\Zaitsu\SocialPsychologicalandPersonalityScience-2014-Kilduff-1948550614539770.pdf` },
  { cite: "Kilduff et al.", title: "Rivalry research manuscript", video: "Zaitsu", path: String.raw`${WIP}\100M\Zaitsu\Kilduff etal manuscript.pdf` },
  { cite: "Group Flow (2018)", title: "A scoping review", video: "The Zone", path: String.raw`${WIP}\03. Zone\Ass\Group Flow_A Scoping Review (2018).pdf` },
  { cite: "Collective Efficacy (2016)", title: "Collective efficacy in sports and physical activities", video: "The Zone", path: String.raw`${WIP}\03. Zone\Ass\Collective Efficacy in Sports and Physical Activities (2016).pdf` },
  { cite: "Arne Dietrich", title: "Flow & reduced frontal-brain activity", video: "The Zone" },
  { cite: "Krakowiak & Oliver (2012)", title: "When good characters do bad things", video: "Toji" },
  { cite: "Experience-taking", title: "Changing beliefs and behavior through experience-taking", video: "Fiksi", path: String.raw`${WIP}\01. Kenapa Fiksi lebih oke buat lo\ref\Changing_Beliefs_and_Behavior_Through_Experience-T.pdf` },
];

export const UPLOAD_KEY = "craft.upload-check";
export const UPLOAD_GROUPS: readonly ChecklistGroup[] = [
  {
    title: "Upload package",
    items: [
      { id: "u-export", label: "Export manually from Studio" },
      { id: "u-judul", label: "Title: catchy but still natural" },
      { id: "u-desk", label: "Description + chapters/timestamps" },
      { id: "u-sumber", label: "Sources & papers in the description" },
      { id: "u-kredit", label: "Music credits (e.g. Karl Casey)" },
      { id: "u-tags", label: "Tags" },
      { id: "u-thumb", label: "Thumbnail" },
      { id: "u-cek", label: "Upload as private first, check Content ID before going public" },
    ],
  },
];

export const CLAIM_ACTIONS = ["Accepted", "Replaced", "Turned down", "Disputed"] as const;
export type Claim = { id: string; date: string; video: string; claimant: string; part: string; action: string; note: string };
export const CLAIMS_KEY = "craft.claims";
export const CLAIMS_SEED: readonly Claim[] = [
  { id: "c-asv", date: "2026-11-17", video: "A Silent Voice", claimant: "Well Go USA (visual)", part: "Several segments", action: "Accepted", note: "Can't monetize, don't dispute" },
  { id: "c-zaitsu", date: "2026-11-11", video: "Zaitsu", claimant: "I Am Bolt (blocked global)", part: "0:59–6:56", action: "Replaced", note: "Bolt footage removed, replaced with CC BY photos + articles" },
  { id: "c-togashi", date: "2026-10-27", video: "Togashi", claimant: "Music", part: "7:35–8:42", action: "Turned down", note: "Volume lowered" },
  { id: "c-kaido", date: "2026-10-24", video: "Kaido", claimant: "Semifinal music", part: "Semifinal", action: "Turned down", note: "Music kept under the VO, not removed" },
];
