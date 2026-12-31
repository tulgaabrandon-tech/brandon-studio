# Handoff: where BrandOn Studio stands (30 Nov 2026)

Read `CLAUDE.md` first. This file is what the earlier chat sessions knew that the code does not say.

## What the app is
Internal project management tool for Brand On Creative House. Single HTML app built from `src/*.js` modules by `build.py`:
- `python build.py` builds `public/index.html` (hosted: Supabase + Telegram), deployed by Vercel from the `workspace` folder (`vercel.json` serves `public`).
- `python build.py claude` builds `dist-claude/index.html` (the Claude artifact version with sample data).
- `deck/` is the crew-meeting presentation (`python build.py claude && python deck/build.py`).

Team: PMs Suvdaa and Reka, designers Tulgaa and Khongoroo, videographers Jerry and Tumku, Nomin in management (overview only). Finance access: Suvdaa, Tulgaa, Nomin.
Look: Adobe Spectrum 2 (`src/spectrum.css` on top of `src/style.css`), frame modeled on Adobe apps. Mongolian by default, English switch.

## Hosted setup (done)
- Supabase project `ievncrvmjilpcybekxoe` (Sydney). `supabase/schema.sql` and the GRANT lines are run.
- Logins: studio `downloads.brandon@gmail.com`, finance `brandoncreativehouse@gmail.com`. Sign-up is off.
- `public/config.js` holds the URL, publishable key, emails and bot username (all safe to commit).
- Vercel deploys on every push to `main`.
- Telegram bot `@BrandOn_Flow_Bot`.
- Edge functions got random names in the dashboard:
  - `rapid-api` = `supabase/functions/rapid-api` (JWT verification on)
  - `clever-handler` = `supabase/functions/clever-handler` (JWT verification OFF)
  - Folders were renamed on 1 Dec to match these names, for the automatic deploy.
- Secrets set: TELEGRAM_BOT_TOKEN, TELEGRAM_SECRET, APP_URL. setWebhook points at `clever-handler`. The bot replies.

## Not yet confirmed
1. Database webhook on table `docs` (Insert, Update) calling `rapid-api`.
2. Linking a Telegram account from the app (profile, "Telegram холбох", Start).
3. A test task producing a Telegram notification.

## Waiting
- Group bot: code is in `notify` and `telegram` (posts to `TELEGRAM_GROUP_ID`; bot answers `/id` in groups). To finish: deploy both functions, add the bot to the group, send `/id`, save the secret, test. The user paused this.
- Smart bot (run the tool from chat in Mongolian Cyrillic, Latin-script Mongolian and English, with confirm buttons): after launch, needs an AI API key and payment method.
- Google Calendar one-way push: discussed, not started.
- Repo is public; recommended making it private.

## Just built (30 Nov)
Feedback without Drive: images upload straight to the private Storage bucket `work` (`supabase/storage.sql`), videos are YouTube links that play in the viewer with timestamped notes, timeline markers and J/K/L keys. Code: `src/media.js`, plus edits in `views.js`, `actions.js`, `core.js` (`data-keep` in morph, YouTube in `parseLink`). Tested with a mocked YouTube player only: check a real Unlisted video once live.

## Clients, super admin, reset (30 Nov, later)
- **Data:** Client > Project > Task. New collection `clients` in `docs` (`name, color, pm, contact, drive, notes, archived`). Projects carry `clientId` and still keep the client name in `client` (Telegram and the CSV export read it; renaming a client updates it). Tasks carry `clientId`; `project` is optional (`''` means the task sits straight under the client). Rule: a task in a project always has that project's client (`setTaskProject`, `setTaskClient`, `setProjectClient` in `core.js`).
- **Migration:** `migrateClients()` in `core.js` runs after data loads. Each distinct project client name becomes one client (id from the name, so two devices converge) and tasks get their project's client. Idempotent.
- **Views:** Production opens on Clients (`vClients`), then a client page (`vClient`) with its projects and tasks without a project. Browser panel groups by client. Inspector has a client panel and client/project pickers on tasks and projects.
- **Tasks without a project** get their PM from the client (`taskProj(t)`). `supabase/functions/rapid-api` was updated the same way.
- **Super admin:** `people.tulgaa.admin = true`. After Tulgaa comes in with their PIN, that browser tab opens anyone's account without a PIN until Tulgaa presses Lock; a blue bar shows whose account is open. Only the admin can reset the admin's PIN; nobody can remove the admin from the app. PINs are checked in the browser (one shared studio login), so this keeps honest people in their own accounts; it is not a security wall.
- **Reset:** `supabase/reset.sql` empties all work and PINs, keeps the team, Telegram links and Finance. Storage images are removed by hand (Storage > work).

## Improvements after the scenario review (30 Nov, later still)
- **Everyone but management can add clients, projects and tasks** (`canCreate()` in `core.js`); designers and videographers get the Production workspace. Editing clients and projects stays with PMs. A separate personal-work area (an "Other" client, private, no review) existed briefly and was removed; `retireOther()` turns any leftover data into an ordinary client called "Бусад".
- **No orphan reviews:** PM is required on every client. Reviews with no PM show to every PM under "Needs a PM", and Telegram tells every PM.
- **Super admin:** Team settings has "Temporary PIN" (Tulgaa only); the person picks their own PIN the first time they use it (`pinTemp`). Approvals, comments, messages, new tasks and announcements made by Tulgaa inside someone else's account carry `as:"tulgaa"` (`decidedAs` on decisions), shown as "by Tulgaa" and in Telegram.
- **Device memory:** a device opens straight into its last person for 12 hours (`bo.meAt`), then asks for the PIN.
- **Forms:** PMs can add a new client from the task form. Similar client names ask before adding. Deleting a project keeps its tasks under the client. Archiving a client archives its projects (and restoring brings back the ones it archived, `archivedWith`).
- **Saving only what changed:** `supabase/merge.sql` adds `doc_merge`, `doc_push`, `doc_set`. The app calls them through `saveFields`, `pushItem`, `setPath` and falls back to whole-record saves if they are missing. **Run merge.sql once.**
- **Finance:** sales carry `clientId` (from the linked project, or a matching client name; linked automatically when finance opens; renames follow). Client pages show contract, received and owed to people with finance access once finance is open.

## PM feedback round (2 Dec)
- **Several people on one task:** `t.team` (all members, `t.who` = first), `t.parts` = who has marked their part done. Done when everyone is done; an approval marks the sender's part. Helpers `members`, `isMember`, `partDone`, `partsLeft`, `setTeam` in `core.js`.
- **Reviewer per task:** `t.reviewer` (a PM), else the project PM, else the client PM (`reviewerId`). Review queues, counts and Telegram follow it.
- **Templates** create steps with nobody on them; PMs see them under "Nobody on these yet" on the Review page.
- **Add several tasks at once** (one per line) in the task form. **Thread** shows inline in the details panel with a reply box.
- **Planner:** date picker (no more 14-day window), multi-day events (`until`), kinds Party, Trip, Training, Holiday.
- **Files:** brief files on projects, tasks and clients (`files: [{path,name,size,type,by,at}]`) in the private `work` bucket, which now accepts any type up to 50 MB (migration `brief_files`). Client logo (`c.logo`).
- **Permissions:** only PMs and the super admin add clients, edit or delete clients and projects (`canManage`). Designers delete only tasks they created. Deletes go to **Trash** (`trash` collection, 30 days, restore puts projects back with their tasks). **Change history** (`log` collection) on client and project pages.

## Clarity pass (2 Dec)
- One click opens (no more select-then-double-click); tasks open their details panel, review cards the viewer, Ctrl/Cmd/Shift + click selects several (`showTask` in `shell.js`).
- Task form shows what, who, when, client and project; reviewer and brief sit under "More options", with a "Reviewed by" line. Cards show "Хянах: name".
- One review word: state "Хянагдаж байна" (English "In review"), action "Хянах".
- Shared tasks: one main button "Миний хэсэг дууссан", sending work is a link.
- The first-time guide (`guideBlock`) was removed on 2 Dec at the user's request. Trash is also in the account menu.
- Corner radius scale unified (see CLAUDE.md, tokens at the end of `spectrum.css`).

## Sidebar instead of a permanent panel (2 Dec)
- The always-on right panel is gone. `sideHtml()` in `shell.js` renders a sidebar only while one item is selected (`S.sel`): task, person, project, client (from the Details button on their pages), event, transaction or sale. Same content in the phone bottom sheet.
- Compact layout: breadcrumb, editable title, status, next action plus a ... menu (edit all fields, delete, thread), preview, 32px property rows with quiet fields (`.sp-in`), brief with files, messages with Enter to send.
- The old workspace summary tiles in the empty panel were removed (the pages show the same numbers).

## Job cards and the centred dialog (2 Dec)
- The sidebar is gone. `sideHtml()` content now renders in a centred dialog (`.side.dlg` with `.dlg-ov`) on desktop and phone; Esc, x or a click outside clears `S.sel`. The select tool is gone from the rail.
- Queues: `t.order = {personId: position}`. `queueOf(pid)` in `core.js` gives a person's active jobs: unplaced ones first (by `rank`), then by position. `placeInQueue(t,pid,i)` renumbers and saves only what moved.
- Production home for PMs, the admin and exec is the new `board` view (`vBoard`, `boardCol` in `views.js`): a column per `crew()` member, 6 cards then "show more", in-review jobs folded at the bottom, a "Nobody yet" strip for unassigned jobs. Drag and drop is in `actions.js` (`boardDrop`): same column reorders, another column reassigns (replaces the source person in the team) with undo. The details ... menu has Move to top / bottom for managers.
- Executor home (`vHome`) is a grid of `jobCard`s in queue order with the verb button and Stop (`canStop`: member, doing, nothing sent, no notes back). Stop sets the job back to todo.
- Status tones: doing is blue (info), review is orange (warn), matching the colour rules.
- Cards show status and due date as quiet text; the action buttons sit in a footer pinned to the bottom so they line up across a row.
- Editing a job (`canEditTask`) is PMs, the admin, or whoever created it. Executors on a PM's job see the people, reviewer, due date, client, project and brief as plain text; they can still Start, Stop, send work and write messages.

## No rail, no status bar, one big + (2 Dec)
- The left tools rail (+, search, shortcuts) and the bottom status bar are gone on desktop. Search stays in the top bar (Ctrl K).
- `fabHtml()` in `views.js` now renders on every screen size: a 64px red round + bottom right (56px on phones, above the bottom nav), opening the same `newItems()` menu. N still opens a new task.
- History moved into the account menu next to Keyboard shortcuts.

## Uniform cards and a calmer Production browser (2 Dec)
- Job cards have one fixed layout: client line, a title clamped to two lines (always two lines tall), one meta line that never wraps (status, due, then up to 3 overlapping 18px avatars and +N on the right).
- The Production left panel is an explorer tree (`treeRow`, `treeReveal` in `shell.js`): Team (opens the board, managers and exec only) and Clients > client > project > job. Clicking a name opens it on the right (client page, project page, job dialog) and unfolds the way to it; the arrow only folds. Open folders are remembered per person on the device (`bo.tree.<id>`). Finished projects and clients with nothing active are dimmed, not hidden. Search shows a flat list of matching clients and projects.

## Own logins, steps 1 and 2 of 5 (31 Dec)
Plan: 1 accounts, 2 new sign-in beside the old one, 3 the team moves over, 4 database rules per role, 5 old login and PINs removed, Money by person. **Until 4 and 5, the old studio password still opens all data except Money.**
- **`members` table** (`migrations/20261231100000_members.sql`): person, Supabase user, email, role, admin, `must_change`. A login reads only its own row; the app can never write it. Step 4 must take roles from here, not from the people records in `docs`.
- **`accounts` function** (JWT check off, it checks the login itself): `list`, `create`, `reset`, `remove` for PMs and the admin, `changed` for oneself. Only the admin touches the admin's login. Temporary passwords are made on the server and shown once.
- **App** (`hosted.js`): `whoAmI()` after sign-in. With a `members` row: `S.acct`, no PIN, no name list. Without one: the old studio login, unchanged. `mayOpen(pid)`: only the admin opens other accounts. If the table is missing, everything works the old way, so the app can go live before the database.
- **First login:** make Tulgaa's user by hand, then run `supabase/link-team.sql` with real addresses. Never commit addresses.
- Removing someone from the team deletes their login; Undo brings the person back but not the login.
- A role change in the team list does not reach `members` yet.

## Audit and fixes (31 Dec)
Three passes as every role; all findings fixed. No database change. What to know:
- **Saving** (`core.js`): all writes go through `saveNow(path, fn)`: one queue per record, retried at 2, 4, 8 ... 30 s and on `online`; `UNSAVED` drives the `#unsaved` bar and a leave-page warning. Errors the database refuses (`invalid_argument`, or a real Postgres code in `e.pg`) are not retried. `DB.reload()` refetches after sleep or reconnect.
- **Off the board:** `shelved(t)` (archived project or client) is excluded from queues, counts and reviews. `S.bClient==='*archived'` shows `archiveList()`; `unarchive` restores. `readyToDeliver()` skips repeating projects.
- **People:** `onTeam(t)` ignores people who left; removing someone with open work opens the `leave` form (`removePerson`). `isMgr()` = PM or super admin (planning, announcements, delivery); the admin reviews everything except their own work.
- **Shared jobs:** when the last person presses "My part is done", the job goes to review as a version with `all:true` and no files. Sending it back reopens the parts.
- **Versions may have no files** (note only); the viewer shows the note instead.
- **Decisions:** `decide()` and `addNote()` in `actions.js`; a typed note is kept in `S.ct`, A and S need two presses, the next review opens by itself.
- **Forms:** `openModal` / `closeModal(byAccident)` keep drafts in `S.drafts` for this tab. `revealTask(id)` is how search, Telegram links and the calendar open a job (never the edit form).
- **Unread:** `t.read = {personId: time}`, `unread(t)`, `markRead(t)`. Not marked while the super admin is inside someone else's account.
- **Repeating work** is edited in the project form (`ritems`, `every`); a changed rhythm starts with the next period.
- **Rendering:** `render` is wrapped at the end of `shell.js` (no nested renders, dialog focus, read marks). `tickDay()` moves `TODAY` at midnight.
- **Still open:** everyone shares one studio login, so PINs and roles only guard the screen, not the data (Money has its own login). Fix: one Supabase user per person plus row level security. Small: Telegram says "everyone finished" when a PM uses Mark as done on a shared job.

## One-screen Production and the duplicate sweep (2 Dec)
- Production is only the board (`vBoard`). The bar sets `S.bGroup` ('person' or 'project'), `S.bClient` and `S.bQ`; `bMatch(t)` applies the filter. By project uses `projCol` (header opens the project dialog, + adds a job, cards ordered by `jobOrder`); dropping a card on another project column moves the job (`boardDrop` with a `p:` target, undo in the toast). Queue drops with a filter on are placed next to the visible neighbours (`nextId`/`prevId`).
- The client, clients, project and projects pages and the left tree are gone. `openProject(id)` and `openClient(id)` (views.js) are the only way in: they filter the board and open the dialog. Unknown views fall back to `home()`. The dialogs gained what the pages had: project brief files, Deliver to client and the delivered line, history; client logo, files, money (or a Finance button while locked), history.
- Sweep: PM Today no longer lists projects and shows unassigned jobs as one link to the board; the exec dashboard links to the board instead of repeating the team and projects; the Planning page lost its Team panel and its own Add to planner button (the + menu and each day's + do that); the palette's Go to list is Today, Production, Planning. Removed dead chrome: panels, layout storage, the Tab (hide panels) and V shortcuts, reset workspace, the phone drawer, the rail and status bar code, and the tree and folder styles. Shortcuts list says 1-4.

## Folders and compact cards everywhere (2 Dec)
- `projRows()` renders projects as folder-shaped compact cards (`.fcard`): all faint blue (card and tab share one fill and outline, so they read apart from white job cards), then the job card rows (PM and done/total, a two-line title, status, deadline and people) and a thin progress bar. Used on the client page, All projects, the PM's Today and the exec dashboard.
- `taskRowsByStatus()` renders jobs as one grid of compact `jobCard`s (notes back, in review, working, not started), finished ones folded at the end. The project page and a client's loose jobs use it; with `ctx:'who'` the card's top line names the people instead of repeating the client and project. PM Today's "Nobody on these yet" and "Running late" are card grids too.
- Page headers show the status as quiet text (`.q-st`). The client page swapped its four number tiles for one summary line, and the locked finance card for a small Finance button in the actions (money details, once finance is open, sit below the projects).

## Board drag physics (2 Dec)
- Board dragging is pointer driven (no HTML5 drag): `pointerdown` on `.jc[data-jc]` for managers, a 6px move (mouse) or a 280ms hold (touch) picks the card up. A fixed `.jc-ghost` clone follows the pointer, lifts (scale 1.045, deep shadow) and tilts with smoothed horizontal speed on a spring. The real card's `.bslot` stays in the list as the dashed gap and moves as you hover; siblings slide with FLIP and the place numbers update live.
- Drop springs the ghost into the slot (overshoot easing) and then calls `boardDrop`. Dropping outside a column or pressing Escape springs it back. The click after a drop is swallowed so the dialog does not open. Reduced motion: no tilt, no slides, instant.

## PM cleanup (2 Dec)
- The Review workspace is gone. Today holds `home`, `dash`, `needs` and `review`; a PM's Today starts on `needs` (stats, waiting for you, nobody on these, needs a PM, waiting for other PMs, running late, projects, the week) and its tab badge is the review count. The left Review queue panel was removed (it repeated the page).
- Planning is titled Planning and starts with the calendar. Announcing moved to a dialog (`kind:'announce'`) opened from the + menu (PMs only); sent announcements are listed under the calendar.
- Fixed: the super admin and exec were bounced off the board (and the admin off Trash) by the view whitelist in `render()`.

## Supabase deploys (2 Dec)
- No more pasting into Supabase. From a Claude cloud session on the **brandon-studio** environment, run `bash workspace/supabase/deploy.sh`: it deploys `rapid-api` (JWT on) and `clever-handler` (JWT off) from `workspace/supabase/functions/` and applies new files in `workspace/supabase/migrations/` (see `supabase/MIGRATIONS.md`).
- The Supabase access token is saved on that environment as a network secret (the proxy adds it; it is not in the repo or any variable). It is scoped to this project: Project settings and Logs read, Migrations write, Connection pooling and Database config read, Edge Functions write, API keys read. It cannot read the data (no `database_read`), and it expires: when deploys start failing with 401, make a new one in Supabase (Account preferences > Access Tokens) and replace it in the environment's settings.
- The GitHub Action tried on 1 Dec was removed: GitHub secrets cannot be set from a session, and two deploy paths would clash.
- Telegram secrets (bot token etc.) still live in the Supabase dashboard.

## Rules that keep coming up
- Never use em dashes anywhere (code comments, UI copy, docs, commits). `build.py` asserts this.
- Never put secrets in chat or in the repo: bot token, studio password, finance code, database password, service_role or secret keys. The user pastes those into Supabase directly.
- The user's finance data never goes into git.
- The user is new to Supabase and Vercel: give click-by-click steps.
- Commit messages end with the Co-Authored-By line for Claude.
