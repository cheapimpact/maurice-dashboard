import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Tabs } from "@/components/ui";
import { findSection, SECTIONS, subNavItems } from "@/config/navigation";
import s from "./section.module.css";

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ section: section.slug }));
}

/** Segmented control for sub menus; phones only (the desktop sidebar already lists them). */
async function SectionTabs({ params }: { params: LayoutProps<"/[section]">["params"] }) {
  const section = findSection((await params).section);
  if (!section) notFound();
  if (section.subs.length < 2) return null;
  return (
    <div className={s.tabs}>
      <Tabs items={subNavItems(section)} label={`${section.label} pages`} />
    </div>
  );
}

/** Params are read inside Suspense so this layout's shell stays instant on navigation. */
export default function SectionLayout({ children, params }: LayoutProps<"/[section]">) {
  return (
    <div className={s.section}>
      <Suspense fallback={null}>
        <SectionTabs params={params} />
      </Suspense>
      {children}
    </div>
  );
}
