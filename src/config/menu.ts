import type { IconName, NavItem } from "@/components/ui";
import type { SubKey } from "./navigation";

/**
 * Menu types and link helpers, kept apart from the menu tree in navigation.ts so the standalone
 * UPKP app can build Study links without bundling the dashboard's other menus.
 */
export type SubMenu = { slug: string; label: string; icon: IconName; description: string };
export type Section = SubMenu & { subs: readonly SubMenu[] };

export const subHref = (section: Section, sub: SubMenu) => `/${section.slug}/${sub.slug}`;

/** Type-checked link to a screen, e.g. hrefFor("body/weight"). */
export const hrefFor = (key: SubKey) => `/${key}`;

export function subNavItems(section: Section): NavItem[] {
  return section.subs.map((sub) => ({ href: subHref(section, sub), label: sub.label, icon: sub.icon }));
}
