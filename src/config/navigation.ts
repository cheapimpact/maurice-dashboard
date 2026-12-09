import type { IconName, NavGroup, NavItem } from "@/components/ui";

/**
 * The whole menu tree. To add a menu: add an entry here, then register its screen in
 * src/features/registry.tsx (TypeScript fails the build until you do). Navigation, tabs,
 * overview cards and routes are generated from this file.
 */
export const SECTIONS = [
  {
    slug: "work",
    label: "Work",
    icon: "work",
    description: "Daily work log, deadlines, SPKTNP letters and SATU tools at Dit Audit BC",
    subs: [
      { slug: "calendar", label: "Calendar", icon: "calendar_month", description: "Log what you did each day and flag deadlines" },
      { slug: "scanner", label: "Scanner", icon: "document_scanner", description: "Read SPKTNP letters into a table" },
      { slug: "satu", label: "SATU", icon: "badge", description: "Look up employees by NIP and create Nadine groups" },
    ],
  },
  {
    slug: "craft",
    label: "Craft",
    icon: "palette",
    description: "WIP Indonesia video production",
    subs: [
      { slug: "production", label: "Video Production", icon: "view_kanban", description: "Every video's status, from idea to upload" },
      { slug: "script-vo", label: "Script & VO", icon: "mic", description: "Recording backlog and narration rules" },
      { slug: "style", label: "WIP Style", icon: "checklist", description: "Editing style checklist before preview" },
      { slug: "assets", label: "Asset Library", icon: "folder", description: "Shortcuts to footage, SFX, music and logo folders" },
      { slug: "research", label: "Research & Papers", icon: "menu_book", description: "Papers already cited in videos" },
      { slug: "release", label: "Release & Claims", icon: "upload", description: "Upload checklist and Content ID log" },
    ],
  },
  {
    slug: "body",
    label: "Body",
    icon: "directions_run",
    description: "Body goals, weight and races",
    subs: [
      { slug: "board", label: "Board", icon: "view_kanban", description: "Kanban for goals & habits" },
      { slug: "weight", label: "Weight", icon: "monitor_weight", description: "Log your weight and see the trend" },
      { slug: "races", label: "Races", icon: "event", description: "Upcoming races around Jabodetabek" },
    ],
  },
  {
    slug: "study",
    label: "Study",
    icon: "school",
    description: "UPKP exam prep: syllabus, tryouts and flashcards",
    subs: [
      { slug: "plan", label: "Plan", icon: "flag", description: "Your level, exam date, targets and what to study next" },
      { slug: "topics", label: "Topics", icon: "topic", description: "The UPKP syllabus with your status and notes" },
      { slug: "tryout", label: "Tryout", icon: "quiz", description: "Timed practice tests, scored like the real one" },
      { slug: "flashcards", label: "Flashcards", icon: "style", description: "Facts to know by heart, spaced out" },
    ],
  },
  {
    slug: "automation",
    label: "Automation",
    icon: "bolt",
    description: "One-click browser routines on this computer",
    subs: [
      { slug: "launchers", label: "Launchers", icon: "bolt", description: "Open sites in the right Chrome profile in one click" },
    ],
  },
] as const satisfies readonly Section[];

type SubMenu = { slug: string; label: string; icon: IconName; description: string };
type Section = SubMenu & { subs: readonly SubMenu[] };

export type SectionConfig = (typeof SECTIONS)[number];
export type SubKey = {
  [S in SectionConfig as S["slug"]]: `${S["slug"]}/${S["subs"][number]["slug"]}`;
}[SectionConfig["slug"]];

export const HOME: NavItem = { href: "/", label: "Home", icon: "home" };

export const subHref = (section: Section, sub: SubMenu) => `/${section.slug}/${sub.slug}`;
/** Type-checked link to a screen, e.g. hrefFor("body/weight"). */
export const hrefFor = (key: SubKey) => `/${key}`;
/** A section with a single sub menu links straight to it (no overview page in between). */
export const sectionHref = (section: Section) =>
  section.subs.length === 1 ? subHref(section, section.subs[0]) : `/${section.slug}`;

export const PRIMARY_NAV: readonly NavItem[] = [
  HOME,
  ...SECTIONS.map((section) => ({ href: sectionHref(section), label: section.label, icon: section.icon })),
];

export function findSection(slug: string): SectionConfig | undefined {
  return SECTIONS.find((section) => section.slug === slug);
}

export function findSub(section: SectionConfig, slug: string): SubMenu | undefined {
  return (section.subs as readonly SubMenu[]).find((sub) => sub.slug === slug);
}

export function subNavItems(section: SectionConfig): NavItem[] {
  return section.subs.map((sub) => ({ href: subHref(section, sub), label: sub.label, icon: sub.icon }));
}

/** Desktop sidebar: Home on top, then one group per section listing its sub menus. */
export const SIDEBAR_GROUPS: readonly NavGroup[] = [
  { items: [HOME] },
  ...SECTIONS.map((section) => ({ label: section.label, items: subNavItems(section) })),
];
