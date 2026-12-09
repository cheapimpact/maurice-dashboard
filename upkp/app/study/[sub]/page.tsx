import type { Metadata } from "next";
import type { ComponentType } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import s from "@/components/widgets/widgets.module.css";
import { STUDY } from "@/config/study";
import { Flashcards } from "@/features/study/Flashcards";
import { Materials } from "@/features/study/Materials";
import { Plan } from "@/features/study/Plan";
import { Topics } from "@/features/study/Topics";
import { Tryout } from "@/features/study/Tryout";

type Props = { params: Promise<{ sub: string }> };
type StudySub = (typeof STUDY.subs)[number]["slug"];

/** Same screens as the dashboard's Study section, so links like /study/tryout#topic=… keep working. */
const SCREENS = { plan: Plan, topics: Topics, materials: Materials, tryout: Tryout, flashcards: Flashcards } satisfies Record<StudySub, ComponentType>;

const findSub = (slug: string) => STUDY.subs.find((sub) => sub.slug === slug);

export const dynamicParams = false;

export function generateStaticParams() {
  return STUDY.subs.map((sub) => ({ sub: sub.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sub = findSub((await params).sub);
  return { title: sub?.label, description: sub?.description };
}

export default async function StudyPage({ params }: Props) {
  const sub = findSub((await params).sub)!;
  const Screen = SCREENS[sub.slug];
  return (
    <div className={s.stack}>
      <PageHeader title={sub.label} />
      <Screen />
    </div>
  );
}
