"use client";

import { Card, CardHeader, Icon, List, ListItem, SelectField, TextField } from "@/components/ui";
import { EmptyState, StatCard } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { hrefFor } from "@/config/navigation";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { formatDate, relativeDays } from "@/lib/date";
import { REVIEWS_KEY, REVIEWS_SEED, useCards, usePlan, useResults, useTopicAccuracy, useTopicNotes, type TryoutResult } from "./data";
import { LEVELS, TESTS, TOPICS, isDue, levelLabel, testOf, type Level, type ScoredTest } from "./upkp";
import s from "./Study.module.css";

const NOT_SET = "Choose your level";
const LEVEL_KEYS = Object.keys(LEVELS) as Level[];
const LEVEL_OPTIONS = [NOT_SET, ...LEVEL_KEYS.map(levelLabel)];

const LINKS = [
  { label: "E-learning Persiapan UPKP IV, V, VI", detail: "Kemenkeu Learning Center", href: "https://klc2.kemenkeu.go.id" },
  { label: "UPKP 2025 info site", detail: "Rules, schedule, exam app and results of the last round", href: "https://sites.google.com/view/upkp2025/" },
  { label: "JDIH Kemenkeu", detail: "KMK, PMK and other Kemenkeu rules", href: "https://jdih.kemenkeu.go.id" },
  { label: "Database Peraturan BPK", detail: "UU, PP and Perpres in full text", href: "https://peraturan.bpk.go.id" },
];

/** Latest full tryout (not a single-topic drill) of a test. */
const latestFull = (results: readonly TryoutResult[], test: ScoredTest) => results.filter((r) => r.test === test && !r.topic).at(-1);

/** Study › Plan: your level and exam date, how close you are to the targets, and what to study next. */
export function Plan() {
  const today = useToday();
  const [plan, setPlan] = usePlan();
  const [notes] = useTopicNotes();
  const { items: results } = useResults();
  const accuracy = useTopicAccuracy();
  const cards = useCards().all;
  const [reviews] = usePersistentState(REVIEWS_KEY, REVIEWS_SEED);

  const targets = plan.level ? LEVELS[plan.level].targets : null;
  const studyTopics = TOPICS.filter((topic) => topic.test !== "psikotes" && topic.id !== "figural");
  const confident = studyTopics.filter((topic) => notes[topic.id]?.status === "confident").length;
  const due = today ? cards.filter((card) => isDue(reviews[card.id], today)).length : null;

  const focus = studyTopics
    .filter((topic) => notes[topic.id]?.status !== "confident")
    .map((topic) => {
      const tally = accuracy.get(topic.id);
      return { topic, tally, share: tally ? tally.right / tally.asked : -1 };
    })
    // Never practised first, then the weakest.
    .sort((a, b) => a.share - b.share)
    .slice(0, 3);

  function scoreCard(test: ScoredTest) {
    const latest = latestFull(results, test);
    const target = targets?.[test];
    const { short, icon, tint } = testOf(test);
    return (
      <StatCard
        key={test}
        icon={icon}
        tint={tint}
        label={short}
        value={latest ? latest.score : "–"}
        supporting={
          latest
            ? `${target ? (latest.score >= target ? `Above target ${target}` : `Target ${target}`) : `${latest.correct}/${latest.total} right`} · ${formatDate(latest.date, "short")}`
            : "No full tryout yet"
        }
        href={hrefFor("study/tryout")}
      />
    );
  }

  return (
    <div className={w.stack}>
      <div className={w.statGrid}>
        <StatCard
          icon="event"
          tint="red"
          label="Exam"
          value={plan.examDate ? (today ? relativeDays(today, plan.examDate) : formatDate(plan.examDate, "short")) : "–"}
          supporting={plan.examDate ? formatDate(plan.examDate, "long") : "Set the date below"}
        />
        {scoreCard("tp")}
        {scoreCard("tskkwk")}
        <StatCard
          icon="checklist"
          tint="green"
          label="Topics"
          value={`${confident}/${studyTopics.length}`}
          supporting="Marked confident"
          href={hrefFor("study/topics")}
        />
        <StatCard
          icon="style"
          tint="indigo"
          label="Flashcards"
          value={due ?? "–"}
          supporting="Due today"
          href={hrefFor("study/flashcards")}
        />
      </div>

      <div className={w.split}>
        <Card>
          <CardHeader title="Your exam" subtitle="Sets the targets above" />
          <div className={s.form}>
            <SelectField
              label="Level"
              options={LEVEL_OPTIONS}
              value={plan.level ? levelLabel(plan.level) : NOT_SET}
              onChange={(e) => setPlan((p) => ({ ...p, level: LEVEL_KEYS[LEVEL_OPTIONS.indexOf(e.target.value) - 1] ?? null }))}
            />
            <TextField
              label="Exam date"
              type="date"
              value={plan.examDate ?? ""}
              onChange={(e) => setPlan((p) => ({ ...p, examDate: e.target.value || null }))}
              supportingText="BPPK announces it with the round; the 2026 date isn’t out yet."
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Focus next" subtitle="Topics you haven’t marked confident, weakest first" />
          {focus.length === 0 ? (
            <EmptyState text="Every topic is marked confident. Keep the flashcards going and run a full tryout." />
          ) : (
            <List>
              {focus.map(({ topic, tally }) => (
                <ListItem
                  key={topic.id}
                  leading={<Icon name={testOf(topic.test).icon} size={20} />}
                  tint={testOf(topic.test).tint}
                  headline={topic.label}
                  supporting={tally ? `${tally.right}/${tally.asked} right in tryouts` : "Not practised yet"}
                  href={`${hrefFor("study/topics")}#topic=${topic.id}`}
                />
              ))}
            </List>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title="About UPKP" subtitle="Ujian Penyesuaian Kenaikan Pangkat, run by BPPK" />
        <p className={s.prose}>
          The exam a PNS takes to have their rank adjusted to a newly earned diploma. At Kemenkeu it runs online at your own
          office, in Safe Exam Browser. You pass by meeting each test’s grade, then rank within your Eselon I unit’s quota.
        </p>
        <List>
          {TESTS.map((test) => (
            <ListItem
              key={test.id}
              leading={<Icon name={test.icon} size={20} />}
              tint={test.tint}
              headline={test.label}
              supporting={
                test.id === "psikotes" || !targets ? test.description : `${test.description} Target ${targets[test.id]}.`
              }
            />
          ))}
        </List>
        <p className={`text-footnote ${w.footnote}`}>
          Targets (Tes Potensi 450 for UPKP IV, 475 for V and VI; TSKKWK 70) come from prep sites, not from BPPK. Check the
          official announcement for this round.
        </p>
      </Card>

      <Card>
        <CardHeader title="Where to study" />
        <List>
          {LINKS.map((link) => (
            <ListItem key={link.href} headline={link.label} supporting={link.detail} href={link.href} external />
          ))}
        </List>
      </Card>
    </div>
  );
}
