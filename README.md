# Bootcamp Tracker

A personal daily tracker for a 37-day placement preparation plan (DSA in C++, OOPS, OS, DBMS, CN, aptitude) plus 8 buffer days. React + Vite, no backend. All data is stored in your browser's localStorage.

The source plan is in `docs/placement-plan-v3.pdf`. `src/data/plan.json` is built from it.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serve the build locally
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose "Add New Project" and import the repository.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. No environment variables are needed. Click Deploy.

## Test with a different date

Add `?date=YYYY-MM-DD` to the URL. The app then treats that day as today.

- `/?date=2026-12-12` shows the Day 1 popup.
- `/?date=2026-12-18` with Days 1 to 3 unticked shows the attention alert.
- `/?date=2026-12-01` shows the "days to go" message.
- `/?date=2027-02-01` shows the "Bootcamp complete" message.

A "Test date" banner appears while the override is active. Ticks made under a test date are saved like real ones, so use Settings > Reset progress when you finish testing.

## Your data

Data lives in one browser only (localStorage key `bootcamp-tracker.v1`). It does not sync across devices or browsers. Clearing browser data deletes it. Export a backup from Settings before clearing browser data, and import it to restore.

The PIN is a personal lock, not real security. Only a salted SHA-256 hash is stored, but anyone with access to the browser profile can read the data.

## Plan, Weeks, pool and revision features

- **Plan view** (`p`): all 37 study days and 8 buffer days in date order. Each row expands to show core, stretch and tasks. Filter by phase, status (done, unfinished, upcoming) and topic keyword. The search box (`/`) matches problem titles, problem numbers and topic text, including weekly pools. Clicking a result jumps to that day (pool problems jump to the first day of their week). "Details" opens the Day detail panel, which has checkboxes that write to the same progress data as the Today card, a notes summary, and previous and next day buttons.
- **Tomorrow card**: read-only preview of the next day. On Dec 11 it shows Day 1 with "Starts tomorrow" (the Today card also previews Day 1).
- **This week's pool**: the 10 optional pool problems for the current week, shown on every day of that week. Ticks are saved in progress, so they persist all week. Weeks come from `plan.json` (`weeks`). W6 and the buffer have no pool.
- **Weeks view** (`w`): each week lists Completed topics (by day), Not completed topics (with counts and a link to the attention list), and New topics. A topic counts as completed when every core problem and required task on its days in that week is ticked. Only days up to today are judged. The mock and score log lives at the bottom. "Print this week" prints the current week only.
- **Topics**: every plan topic has a stable id. Set the status (Not started, Learning, Learned, Revised) and a 1 to 5 confidence in Today or Day detail. A topic shows as Learning once any required item on its day is ticked, unless you set a status yourself.
- **Revision queue**: when a problem note is set to Failed, revisions are scheduled 1, 3 and 7 days later (only inside the plan and buffer dates). The "Due for revision today" card offers "Revised" and "Snooze to tomorrow". Overdue items stay until marked revised. These never appear in the attention modal.
- **Settings**: optional placement drive date (shows "X days to drive") and dark mode.
- **Shortcuts**: `t` Today, `p` Plan, `w` Weeks, `/` search, `Esc` closes panels. Shortcuts are ignored while typing or while a panel is open.
- **Streak**: consecutive study days with at least one required item done. A day with no ticks yet today does not break it.
- **Storage v2**: v1 data is upgraded automatically. The raw v1 string is first copied to `bootcamp-tracker.v1.backup`. Reset clears progress, notes, topics, revisions and the mock log, and keeps the profile and settings.

## Notes on the plan data

- The plan has no problem links. Every problem links to the official search page of its platform, and is marked `"verify": true` in `plan.json`.
- The plan defers DBMS, CN and aptitude topics to "the previous plan", so those are empty and hidden.
- Phase 3 system design topics are not in the plan, so there is no subject task on those days.
