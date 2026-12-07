# Maurice

A personal-secretary dashboard: **Work · Craft · Body**. Maurice (an aye-aye from Madagascar) greets you on Home with a rundown of what matters today.
Next.js 16 (App Router) + React 19, Apple-style (HIG) look: a macOS sidebar with collapsible groups on desktop, an iOS tab bar on phones, light and dark mode.

```
npm run dev      # http://localhost:3000
npm run build
npm run avatar   # re-crop Maurice's face from assets/maurice-source.webp into the avatar + app icons
```

## Features

- **Ctrl/⌘ K**: search every page and record (work entries, videos, goals, races), or type to add a video idea, a goal, a work log, or a weight like `72.4`.
- **Boards** (Video Production, Body board): drag cards to move or reorder them (long-press on touch), or focus a card and use Alt+arrow keys.
  Click a card for its details: notes, due date, priority (`!`, `!!`, `!!!`), tags and subtasks. Quick add at the bottom of a column takes `#tags`.
  Search and tag chips filter the board; click a column's count to set a WIP limit. A card's sheet has its own link (`#card=<id>`).
- **Undo**: deleting anything shows a toast with Undo.
- **Settings** (gear icon): theme, deadline reminders (browser notifications the day before and on the day, while Maurice is open in a tab), and backup.
- **Backup & restore**: export everything to a JSON file and restore it later or on another browser.
- **Automation › Launchers**: one click opens a set of sites in a chosen Chrome profile (optionally Incognito) on the computer running Maurice.
  Recipes live in `src/features/automation/data.ts` (profile by its display name, e.g. `clod`); they also show up in Ctrl/⌘ K.
  Runs only when Maurice is opened on that computer (`localhost`), and only recipes from that file can run.

## Adding a menu

1. Add an entry to `src/config/navigation.ts` (a new section or a new sub menu).
2. Build its screen in `src/features/<section>/` and register it in `src/features/registry.tsx`.
   The build fails if a menu in the config has no screen.

The sidebar, tab bar, sub-menu segmented control, overview pages and routes all follow the config.
Link to a screen with `hrefFor("body/weight")` so a typo is a type error.

## Structure

| Folder | Contents |
|---|---|
| `src/components/ui/` | Apple-style primitives: Button, IconButton, Card, Chip, TextField/TextArea/SelectField/FieldGroup, Checkbox, Switch, List (inset grouped), Tabs & Segmented, Sidebar & TabBar, Dialog (sheet), Toaster, Icon, MauriceAvatar |
| `src/components/widgets/` | Reusable widgets: `kanban/` (board, card sheet, pointer drag), Checklist, TodoList, EntryLog, MonthCalendar, LineChart, StatCard, NavCardGrid, EmptyState |
| `src/components/layout/` | AppShell (mounts the toaster, settings, command bar and reminders once), PageHeader, Settings, ShellButtons |
| `src/features/` | One screen per menu, composed from widgets + seed data. `records.ts` turns every store into one searchable list (command bar, reminders, briefing). `home/useSummary.ts` feeds Maurice's briefing and the summary cards |
| `src/hooks/` | `usePersistentState` / `useCollection` (localStorage; `remove` offers Undo), `useOverlay` (which sheet is open), `useToday`, `useHour` |
| `src/lib/` | Date and number formatting (`en-GB`), toast store, backup, URL hash state, `chrome.ts` (server-only Chrome launcher), `cx` |
| `src/styles/` | `colors.css` (Apple system colors, each written once with `light-dark()`), `tokens.css` (fonts, iOS type scale, radii, shadows, motion) |
| `scripts/` | `generate-avatar.mjs` |

Card and icon colors use the system tints (`red`, `blue`, `purple`, …) via `tintStyle()` in `src/components/ui/tint.ts`.
Icons come from a subset of Material Symbols Rounded; add a new icon to `src/components/ui/icons.ts` first.

Data lives in the browser's localStorage for now. Column order for the future work-calendar Google Sheet:
Date · Activity · Category · Deadline (Yes/No) · Note.
