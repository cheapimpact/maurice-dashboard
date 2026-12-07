"use client";

import { useState } from "react";
import { Card, CardHeader, Chip, Icon, List, ListItem } from "@/components/ui";
import { CopyButton } from "@/components/widgets";
import s from "@/components/widgets/widgets.module.css";
import { PAPERS } from "./data";

const VIDEOS = [...new Set(PAPERS.map((paper) => paper.video))];

export function Research() {
  const [video, setVideo] = useState<string | null>(null);
  const papers = video ? PAPERS.filter((paper) => paper.video === video) : PAPERS;

  return (
    <Card variant="filled">
      <CardHeader title={`${papers.length} ${papers.length === 1 ? "source" : "sources"}`} subtitle="PDFs in the video folders; copy a path to open one" />
      <div className={s.chips}>
        <Chip label="All" selected={video === null} onClick={() => setVideo(null)} />
        {VIDEOS.map((name) => (
          <Chip key={name} label={name} selected={video === name} onClick={() => setVideo(video === name ? null : name)} />
        ))}
      </div>
      <List>
        {papers.map((paper) => (
          <ListItem
            key={paper.cite + paper.title}
            leading={<Icon name="description" size={20} />}
            overline={paper.video}
            headline={paper.cite}
            supporting={paper.path ? paper.title : `${paper.title} · no PDF yet`}
            trailing={paper.path && <CopyButton text={paper.path} label={`Copy PDF path for ${paper.cite}`} />}
          />
        ))}
      </List>
    </Card>
  );
}
