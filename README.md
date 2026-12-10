# Maurice

A personal-secretary dashboard: **Work · Craft · Body · Study**. Maurice (an aye-aye from Madagascar) greets you on Home with a rundown of what matters today.
Next.js 16 (App Router) + React 19, Apple-style (HIG) look: a macOS sidebar with collapsible groups on desktop, an iOS tab bar on phones, light and dark mode.

```
npm run dev      # http://localhost:3000
npm run build
npm run avatar   # re-crop Maurice's face from assets/maurice-source.webp into the avatar + app icons
```

## Features

- **Ctrl/⌘ K**: search every page and record (work entries, SPKTNP letters, videos, goals, races, UPKP topics), or type to add a video idea, a goal, a work log, or a weight like `72.4`.
- **Boards** (Video Production, Body board): drag cards to move or reorder them (long-press on touch), or focus a card and use Alt+arrow keys.
  Click a card for its details: notes, due date, priority (`!`, `!!`, `!!!`), tags and subtasks. Quick add at the bottom of a column takes `#tags`.
  Search and tag chips filter the board; click a column's count to set a WIP limit. A card's sheet has its own link (`#card=<id>`).
- **Undo**: deleting anything shows a toast with Undo.
- **Settings** (gear icon): theme, deadline reminders (browser notifications the day before and on the day, while Maurice is open in a tab), and backup.
- **Backup & restore**: export everything to a JSON file and restore it later or on another browser.
- **Automation › Launchers**: one click opens a set of sites in a chosen Chrome profile (optionally Incognito) on the computer running Maurice.
  Recipes live in `src/features/automation/data.ts` (profile by its display name, e.g. `clod`); they also show up in Ctrl/⌘ K.
  Runs only when Maurice is opened on that computer (`localhost`), and only recipes from that file can run.
- **Work › Scanner**: drop an SPKTNP (PDF, scan or photo), or paste a screenshot or copied file with Ctrl/⌘ V, and it reads Nomor, Tanggal, NPWP, the LHPU number and date,
  and the whole Kekurangan/Kelebihan table. OCR runs in the browser (Tesseract.js, PDF.js); the letter never leaves the
  device, only the OCR engine and its Indonesian/English data are downloaded once from jsDelivr.
  Handwritten parts (the numbers and the day) are shown next to a crop of the scan to check, and rows 1–8 are checked
  against Jumlah Tagihan. Saved letters stay in the browser: copy the table to paste into Excel/Sheets, or download a CSV.
  The template lives in `src/features/work/scanner/spktnp.ts`.
- **Work › SATU**: the SATU Kemenkeu tools from `satu.py`: look up employees by NIP (HRIS: nama, pangkat, eselon,
  kode organisasi, satker) and create Nadine recipient groups by ID Pegawai or IDORG. Paste a column from Excel or
  choose an .xlsx/.csv; lookup results copy to Excel or download as CSV, and can become a personal group in one click.
  Paste the Bearer token from your SATU session; it and the results stay only while the page is open.
  Needs `SATU_GATEWAY_KEY` in `.env.local`, and runs only when Maurice is opened on this computer (`localhost`).
- **Study** (UPKP, the Kemenkeu exam that adjusts a PNS's rank to a new diploma):
  - *Plan*: your level (IV, V, VI) and exam date, latest tryout scores against the targets, topics to focus on next, links to the KLC e-learning.
    The exam date shows up in Ctrl/⌘ K and the reminders.
  - *Topics*: the syllabus (Tes Potensi, the five TSKKWK topics, Psikotes); each topic has a status, your notes and the rules to read.
  - *Tryout*: timed practice, one question per screen with a number grid like the CAT. Tes Potensi is scored 200–800, TSKKWK 0–100.
    Review wrong answers with explanations, retry just those, and add your own questions next to the starter set.
  - *Flashcards*: spaced repetition (missed cards return the same day, known ones after 1, 3, 7, 14, 30 days); add your own cards.
  The starter questions and cards (`src/features/study/bank.ts`) are written for Maurice and cite their source rule;
  passing grades and the syllabus come from public UPKP info and prep sites, so check BPPK's announcement for each round.

## UPKP app (iPhone)

The Study section also ships as its own small app in `upkp/`: Plan, Topics, Tryout and Flashcards only,
installable from Safari and fully usable offline. It reuses the Study screens from `src/`, so a question
added to the bank shows up in both.

```bash
npm run dev:upkp      # http://localhost:3002
npm run build:upkp    # static site in upkp/out (works on any static host)
npm run preview:upkp  # serve upkp/out at http://localhost:3003 to test offline
```

- `npm run build:upkp` also stamps `upkp/out/sw.js` with every file and a version, so the first visit caches
  the whole app (about 2 MB) and a new build replaces the old cache.
- To install: host `upkp/out` on HTTPS, open it in Safari on the iPhone, then Share → Add to Home Screen.
- Progress lives on the phone. Settings → Backup there exports only Study data, and restoring a Study backup
  in the dashboard replaces only Study data, so Work and Craft are never touched.

## Adding a menu

1. Add an entry to `src/config/navigation.ts` (a new section or a new sub menu; Study lives in `src/config/study.ts`).
2. Build its screen in `src/features/<section>/` and register it in `src/features/registry.tsx`.
   The build fails if a menu in the config has no screen.

The sidebar, tab bar, sub-menu segmented control, overview pages and routes all follow the config.
Link to a screen with `hrefFor("body/weight")` so a typo is a type error.

## Structure

| Folder | Contents |
|---|---|
| `src/components/ui/` | Apple-style primitives: Button, IconButton, Card, Chip, TextField/TextArea/SelectField/FieldGroup, Checkbox, Switch, List (inset grouped), Tabs & Segmented, Sidebar & TabBar, Dialog (sheet), Toaster, Icon, MauriceAvatar |
| `src/components/widgets/` | Reusable widgets: `kanban/` (board, card sheet, pointer drag), Checklist, TodoList, EntryLog, MonthCalendar, LineChart, StatCard, NavCardGrid, EmptyState |
| `src/components/layout/` | Shell (sidebar, top bar, tab bar; shared with the UPKP app), AppShell (mounts the toaster, settings, command bar and reminders once), PageHeader, Settings, ShellButtons |
| `src/features/` | One screen per menu, composed from widgets + seed data. `records.ts` turns every store into one searchable list (command bar, reminders, briefing). `home/useSummary.ts` feeds Maurice's briefing and the summary cards |
| `src/hooks/` | `usePersistentState` / `useCollection` (localStorage; `remove` offers Undo), `useOverlay` (which sheet is open), `useToday`, `useHour` |
| `src/lib/` | Date and number formatting (`en-GB`), toast store, backup, URL hash state, `chrome.ts` (server-only Chrome launcher), `cx` |
| `src/styles/` | `colors.css` (Apple system colors, each written once with `light-dark()`), `tokens.css` (fonts, iOS type scale, radii, shadows, motion) |
| `upkp/` | The standalone UPKP app: its own layout, manifest and service worker (`public/sw.js`) |
| `scripts/` | `generate-avatar.mjs`, `upkp-precache.mjs` (fills in the service worker's file list), `serve-upkp.mjs` |

Card and icon colors use the system tints (`red`, `blue`, `purple`, …) via `tintStyle()` in `src/components/ui/tint.ts`.
Icons come from a subset of Material Symbols Rounded; add a new icon to `src/components/ui/icons.ts` first.

Data lives in the browser's localStorage for now. Column order for the future work-calendar Google Sheet:
Date · Activity · Category · Deadline (Yes/No) · Note.
