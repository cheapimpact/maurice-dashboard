import { Card, CardHeader, Icon, List, ListItem } from "@/components/ui";
import { CopyButton } from "@/components/widgets";
import { ASSETS } from "./data";

export function Assets() {
  return (
    <Card variant="filled">
      <CardHeader title="WIP work folders" subtitle="Click copy, then paste into Explorer or a Claude chat" />
      <List>
        {ASSETS.map((asset) => (
          <ListItem
            key={asset.path}
            leading={<Icon name="folder" size={20} />}
            headline={asset.label}
            supporting={"note" in asset ? `${asset.note} · ${asset.path}` : asset.path}
            trailing={<CopyButton text={asset.path} label={`Copy path of ${asset.label}`} />}
          />
        ))}
      </List>
    </Card>
  );
}
