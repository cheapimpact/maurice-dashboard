import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { NavCardGrid } from "@/components/widgets";
import s from "./section.module.css";
import { findSection, subHref } from "@/config/navigation";

type Params = PageProps<"/[section]">["params"];

export async function generateMetadata({ params }: PageProps<"/[section]">): Promise<Metadata> {
  return { title: findSection((await params).section)?.label };
}

async function Overview({ params }: { params: Params }) {
  const section = findSection((await params).section);
  if (!section) notFound();
  if (section.subs.length === 1) redirect(subHref(section, section.subs[0]));

  return (
    <div className={s.page}>
      <PageHeader title={section.label} />
      <NavCardGrid
        items={section.subs.map((sub) => ({
          href: subHref(section, sub),
          label: sub.label,
          icon: sub.icon,
          description: sub.description,
        }))}
      />
    </div>
  );
}

/** Section overview: one card per sub menu, or straight to it when there is only one. */
export default function SectionPage({ params }: PageProps<"/[section]">) {
  return (
    <Suspense fallback={null}>
      <Overview params={params} />
    </Suspense>
  );
}
