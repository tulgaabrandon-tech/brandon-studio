# BrandOn Studio

Internal tool for Brand On Creative House (brand-on.mn). The agency gets 3 to 4 new clients a month asking for decks, logos, branding, design systems, storyboards and web demos. The tool is organised around **jobs and playbooks, not clients**: every request is a job that runs on the playbook for its type.

## Run

```
npm install
npm run dev      # http://localhost:5173, reads and writes /jobs through the local API
npm run build    # static build in /dist, read-only preview of the bundled jobs
```

## Structure

- `jobs/<id>/` one folder per job, the source of truth
  - `job.json` type, title, client, owner, created, due, stage (0 to 3), approved, waitingOn, rounds, hours, preview, comments, qa
  - `brief.md` the brief
  - `rules.md` client-specific rules that QA enforces, one per line
  - `decisions.md` dated log of decisions; append, never rewrite
  - `work/` the actual deliverable files
- `playbooks/<type>.json` stages, deliverable files, template, default days, rounds, hours, QA checks
- `studio.json` studio settings: who signs off each gate, team
- `server/jobsApi.js` Vite dev middleware: `GET/POST /api/jobs`, `GET/PATCH /api/jobs/:id`, `GET/PATCH /api/studio`
- `src/lib/api.js` data layer, falls back to bundled files when no server (hosted preview)
- `src/lib/jobs.js` stages, flags (qa, needs, over, client, done, ok)
- `src/components/ui.jsx` UI kit, `src/components/Shell.jsx` app chrome
- `src/views/` Jobs, Workspace, Control, NewRequest, Library, UISystem
- `src/styles/app.css` tokens and all styles

Job ids: `YYYY-MM-<client-slug>-<type>`. Stages: Brief, Draft, Review, Deliver. Approving a gate moves the job to the next stage and appends to `decisions.md`. Approving Deliver sets `approved: true` and closes the job.

## Working on jobs as Claude

When asked to start or work on a job:
1. Read `jobs/<id>/brief.md`, `rules.md`, `decisions.md` and the playbook for its type.
2. Put deliverables in `jobs/<id>/work/`.
3. Update `job.json` (stage, qa, preview) and append a line to `decisions.md` for every decision.
4. Never break a rule in `rules.md`.

## Copy rules (all output: UI copy, job files, deliverables, commits)

- **Never use em dashes.** Use colons, commas or periods.
- Mongolian copy must read as written natively, not translated.
- Fonts must cover Mongolian Cyrillic including Өө Үү.

## UI rules

The studio app (`workspace/`) follows **Adobe Spectrum 2**, both in how it works and how it looks. Styles: `workspace/src/style.css`, then `workspace/src/spectrum.css` on top (spectrum.css wins).

- **Look:** Spectrum 2 gray scale (canvas gray-75, chrome gray-50, cards white; dark theme uses Spectrum's dark grays), font Source Sans 3 (Adobe's open sibling of Adobe Clean, covers Өө Үү), body 14px, sentence-case headings with no letter-spacing.
- **Components:** pill buttons with bold labels. Default buttons use the gray "secondary fill" and the main call to action is solid BrandOn red `#DA1F34` (dark `#E0243A`). Action buttons are quiet with 8px corners. Fields have a 2px border and 8px corners; when focused the border turns blue (one ring, no extra outline). Badges have 7px corners and a subtle fill. Cards are flat with a 1px gray-200 border and 12px corners. Popovers, dialogs and bars are solid with Spectrum shadows: no glass, no neumorphism, no springy shape morphs. Component heights are 24, 32, 40 and 48px.
- **Colour meaning:** red is for the main action, urgency and loss. Spectrum blue is for selection, focus and information. Green means money in or done, orange means waiting or owed. Selected toggles use the dark neutral fill.
- **Frame:** workspaces (Today, Production, Planning, Money; a PM's Today is their review page with the count of work waiting for them) in the top bar with search, then the canvas. No side panels, no tools rail, no status bar. Adding anything goes through one big red round + in the bottom right corner (Material style, 64px on desktop, 56px on phones), which opens the add menu; N does the same. History and keyboard shortcuts live in the account menu. There is no sidebar anywhere: clicking a job card, a project or client header, or a person opens its details in a dialog in the middle of the screen (on phones too), and x, Escape or a click outside closes it. Review cards open the viewer. Dialog fields are quiet (look like text until hovered or focused), rows are 32px, and rarely used actions sit in its ... menu. Ctrl, Cmd or Shift + click selects several for bulk changes.
- **Production is one screen:** the board, with a bar for grouping (By person: one column per executor in priority order, plus a PM who has jobs of their own; By project: one collapsible row per live project, new empty ones included), a client filter (its last option is Archived, with Restore) and search. "Ready to deliver" lists projects whose jobs are all approved. There are no client or project pages: opening a client or project anywhere filters the board and opens its details in the dialog. PMs and the admin drag cards to reorder a queue, onto another person to hand a job over, or onto another project row to move it (undo in the toast; hold to drag on phones, the board scrolls at its edges). Finished jobs fold away at the bottom.
- **Job cards:** one compact card everywhere: a top line (client and project, or the people inside a project), a two-line title, then status, due date and small avatars. Executors see their own jobs as a grid of these in priority order, with Start (tells the team they are on it) and Stop (undoes an accidental Start, only before anything is sent). No time logging. Jobs with notes back always come first, whatever order the PM set. A blue chat mark counts questions you have not opened.
- **Nothing gets lost:** a save that fails stays in line, retries by itself and shows a "Not saved yet" bar. Closing a form with Esc or a click outside keeps a draft; Cancel throws it away. New tasks start with nobody and no client picked (or the client the board is filtered to). Every job ends in a review, shared ones too; a note is enough when there is nothing to upload. Every step has a way back: Take back, Reopen, Undo delivery, Restore.
- **Every number opens the jobs it counted.** Never show a figure that leads nowhere.
- **Phones:** touch targets 44px, field text 16px, nothing wider than the screen. Dialogs take keyboard focus, keep it, and give it back.
- **Corners:** one scale only. Pill for buttons and toggle chips, 8px for fields, action buttons, rows and small controls, 7px for badges, 12px for cards, tiles, popovers and toasts, 16px for dialogs, sheets and floating bars. Tokens `--r-pill`, `--r-ctl`, `--r-badge`, `--r-card`, `--r-dialog` at the end of `spectrum.css`. Nothing changes shape when pressed.

Text contrast must be at least 4.5:1 in both modes. Every state has a text label, not just a colour. Respect `prefers-reduced-motion`.
