"use client";

import { StatCard } from "@/components/widgets";
import s from "@/components/widgets/widgets.module.css";
import { hrefFor } from "@/config/navigation";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/number";
import { useSummary } from "./useSummary";

/** One headline number per section. */
export function Glance() {
  const { deadline, inProgress, latestWeight, run, when } = useSummary();

  return (
    <div className={s.statGrid}>
      <StatCard
        href={hrefFor("work/calendar")}
        icon="flag"
        tint="red"
        label="Next deadline"
        value={deadline ? deadline.activity : "None"}
        supporting={deadline ? when(deadline.date) : "Nothing coming up in the work calendar"}
      />
      <StatCard
        href={hrefFor("craft/production")}
        icon="movie"
        tint="indigo"
        label="Videos in progress"
        value={`${inProgress.length} ${inProgress.length === 1 ? "video" : "videos"}`}
        supporting={
          inProgress
            .slice(0, 2)
            .map((video) => video.title)
            .join(", ") || "All caught up"
        }
      />
      <StatCard
        href={hrefFor("body/weight")}
        icon="monitor_weight"
        tint="purple"
        label="Latest weight"
        value={latestWeight ? `${formatNumber(latestWeight.kg)} kg` : "–"}
        supporting={latestWeight ? formatDate(latestWeight.date, "medium") : "Not logged yet"}
      />
      <StatCard
        href={hrefFor("body/races")}
        icon="directions_run"
        tint="green"
        label="Next race"
        value={run ? run.name : "–"}
        supporting={run ? when(run.date) : "Add a race under Body"}
      />
    </div>
  );
}
