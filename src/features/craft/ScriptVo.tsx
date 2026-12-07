import { Card, CardHeader, Icon, List, ListItem } from "@/components/ui";
import { TodoList } from "@/components/widgets";
import s from "@/components/widgets/widgets.module.css";
import { VO_RULES, VO_TODO_KEY, VO_TODO_SEED } from "./data";

export function ScriptVo() {
  return (
    <div className={s.cardGrid}>
      <TodoList
        storageKey={VO_TODO_KEY}
        seed={VO_TODO_SEED}
        title="Recording backlog"
        subtitle="VO, retakes and pickups still missing"
        inputLabel="Add a recording"
      />
      <Card variant="filled">
        <CardHeader title="Script & VO rules" subtitle="Your corrections from earlier sessions" />
        <List>
          {VO_RULES.map((rule) => (
            <ListItem key={rule.title} leading={<Icon name="mic" size={20} />} headline={rule.title} supporting={rule.detail} />
          ))}
        </List>
      </Card>
    </div>
  );
}
