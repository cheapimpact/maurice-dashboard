"use client";

import { useState } from "react";
import { Button, Card, CardHeader, Icon, List, ListItem } from "@/components/ui";
import { AUTOMATIONS, automationDetail, hostOf } from "./data";
import { launchAutomation } from "./launch";

export function Launchers() {
  const [running, setRunning] = useState<string | null>(null);

  return (
    <Card variant="filled">
      <CardHeader title="Browser launchers" subtitle="Opens Chrome on this computer. Also in Ctrl K." />
      <List>
        {AUTOMATIONS.map((automation) => (
          <ListItem
            key={automation.id}
            leading={<Icon name={automation.icon} size={20} />}
            tint="orange"
            pinTrailing
            headline={automation.title}
            supporting={`${automationDetail(automation)} · ${automation.urls.map(hostOf).join(", ")}`}
            trailing={
              <Button
                variant="tonal"
                icon="play_arrow"
                disabled={running !== null}
                onClick={async () => {
                  setRunning(automation.id);
                  await launchAutomation(automation);
                  setRunning(null);
                }}
              >
                {running === automation.id ? "Opening…" : "Run"}
              </Button>
            }
          />
        ))}
      </List>
    </Card>
  );
}
