import { MauriceAvatar } from "@/components/ui";
import { cx } from "@/lib/cx";
import s from "./widgets.module.css";

/** Maurice says what's missing, in a small speech bubble. */
export function EmptyState({ text }: { text: string }) {
  return (
    <div className={s.empty}>
      <MauriceAvatar size={28} />
      <p className={cx("text-subheadline", s.bubble)}>{text}</p>
    </div>
  );
}
