import { Checklist } from "@/components/widgets";
import { STYLE_GROUPS, STYLE_KEY } from "./data";

export function StyleGuide() {
  return <Checklist storageKey={STYLE_KEY} groups={STYLE_GROUPS} title="Check before preview" />;
}
