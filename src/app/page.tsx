import { PageHeader } from "@/components/layout/PageHeader";
import s from "@/components/widgets/widgets.module.css";
import { Briefing } from "@/features/home/Briefing";
import { Glance } from "@/features/home/Glance";
import { TodayLabel } from "@/features/home/TodayLabel";

export default function HomePage() {
  return (
    <div className={s.stack}>
      <PageHeader overline={<TodayLabel />} title="Hi, Abox" />
      <Briefing />
      <Glance />
    </div>
  );
}
