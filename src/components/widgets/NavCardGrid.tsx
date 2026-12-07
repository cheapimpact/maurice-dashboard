import { Card, Icon, List, ListItem, TINT_ORDER, type NavItem } from "@/components/ui";

type NavCard = NavItem & { description: string; meta?: string };

/** Settings-style grouped list of menus: colored icon tile, label, description, chevron. */
export function NavCardGrid({ items }: { items: readonly NavCard[] }) {
  return (
    <Card>
      <List>
        {items.map((item, index) => (
          <ListItem
            key={item.href}
            href={item.href}
            leading={<Icon name={item.icon} filled />}
            tint={TINT_ORDER[index % TINT_ORDER.length]}
            headline={item.label}
            supporting={item.meta ? `${item.description} · ${item.meta}` : item.description}
          />
        ))}
      </List>
    </Card>
  );
}
