import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import s from "../section.module.css";
import { findSection, findSub, SECTIONS, type SubKey } from "@/config/navigation";
import { FEATURES } from "@/features/registry";

type Params = PageProps<"/[section]/[sub]">["params"];

export function generateStaticParams() {
  return SECTIONS.flatMap((section) => section.subs.map((sub) => ({ section: section.slug, sub: sub.slug })));
}

async function resolve(params: Params) {
  const { section: sectionSlug, sub: subSlug } = await params;
  const section = findSection(sectionSlug);
  const sub = section && findSub(section, subSlug);
  if (!section || !sub) notFound();
  return { section, sub, Feature: FEATURES[`${section.slug}/${sub.slug}` as SubKey] };
}

export async function generateMetadata({ params }: PageProps<"/[section]/[sub]">): Promise<Metadata> {
  const { section, sub } = await resolve(params);
  return { title: `${sub.label} · ${section.label}`, description: sub.description };
}

async function Screen({ params }: { params: Params }) {
  const { sub, Feature } = await resolve(params);
  return (
    <div className={s.page}>
      <PageHeader title={sub.label} />
      <Feature />
    </div>
  );
}

/** Params are read inside Suspense so the layout shell can render instantly on navigation. */
export default function SubPage({ params }: PageProps<"/[section]/[sub]">) {
  return (
    <Suspense fallback={null}>
      <Screen params={params} />
    </Suspense>
  );
}
