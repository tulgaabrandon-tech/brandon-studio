// BrandOn Studio: sends Telegram messages when work moves.
// Called by a Database Webhook on the "docs" table (insert and update).
import { createClient } from "jsr:@supabase/supabase-js@2";

const TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const APP = (Deno.env.get("APP_URL") ?? "").replace(/\/$/, "");
const GROUP = Deno.env.get("TELEGRAM_GROUP_ID") ?? "";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

type Doc = Record<string, any>;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

async function get(col: string, id: string): Promise<Doc | null> {
  if (!id) return null;
  const { data } = await sb.from("docs").select("data").eq("col", col).eq("id", id).maybeSingle();
  return (data?.data as Doc) ?? null;
}
async function nameOf(id: string) { return (await get("people", id))?.name ?? "?"; }
async function allPms(): Promise<string[]> {
  const { data } = await sb.from("docs").select("id,data").eq("col", "people");
  return (data ?? []).filter((p: Doc) => p.data?.role === "pm").map((p: Doc) => p.id as string);
}

async function post(chat: string | number, text: string, taskId?: string) {
  if (!TOKEN || !chat) return;
  const body: Doc = { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true };
  if (APP) body.reply_markup = { inline_keyboard: [[{ text: "Нээх", url: taskId ? `${APP}/#task=${taskId}` : `${APP}/` }]] };
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  if (!r.ok) console.error("Telegram sendMessage failed:", r.status, await r.text());
}
// Private message to one person (only if they linked Telegram)
async function send(personId: string, text: string, taskId?: string) {
  const p = await get("people", personId);
  if (p?.tgChat) await post(p.tgChat, text, taskId);
}
// Team group chat (only if TELEGRAM_GROUP_ID is set)
async function group(text: string, taskId?: string) { if (GROUP) await post(GROUP, text, taskId); }

Deno.serve(async (req) => {
  let payload: Doc;
  try { payload = await req.json(); } catch { return new Response("bad request", { status: 400 }); }
  const { type, record: r, old_record: o } = payload;
  if (!r) return new Response("ok");

  try {
    if (r.col === "tasks") {
      const t: Doc = r.data ?? {}, ot: Doc | null = o?.data ?? null;
      // A task sits under a project, or straight under a client; the PM comes from the project, else the client
      const proj: Doc = (t.project ? await get("projects", t.project) : null) ?? {};
      const cl: Doc = ((proj.clientId ?? t.clientId) ? await get("clients", proj.clientId ?? t.clientId) : null) ?? {};
      // Personal work ("Other" client) is the owner's own business: no messages at all
      if ((proj.clientId ?? t.clientId) === "other") return new Response("ok");
      const pm = proj.pm || cl.pm || "";
      // Nobody set as PM: every PM hears about it, so the work does not sit unseen
      const pms: string[] = pm ? [pm] : await allPms();
      const toPms = async (text: string) => { for (const id of pms) await send(id, text, r.id); };
      // Tulgaa acting inside someone else's account: say who really did it
      const who = async (id: string, as?: string) => as && as !== id ? `${await nameOf(id)} (${await nameOf(as)})` : await nameOf(id);
      const head = `<b>${esc(t.title)}</b>\n${esc(cl.name ?? proj.client ?? "")}`;

      // New task, or task given to someone else
      if ((type === "INSERT" || (ot && ot.who !== t.who)) && t.who && t.who !== t.by) {
        await send(t.who, `Шинэ ажил ирлээ\n${head}\nХугацаа: ${esc(t.due)}\nӨгсөн: ${esc(await who(t.by, type === "INSERT" ? t.as : undefined))}`, r.id);
        await group(`${esc(await nameOf(t.by))} → ${esc(await nameOf(t.who))}: шинэ ажил\n${head}\nХугацаа: ${esc(t.due)}`, r.id);
      }
      // Work sent for review: tell the project's PM
      if (ot && ot.status !== "review" && t.status === "review") {
        await toPms(`${esc(await nameOf(t.who))} ажлаа хянуулахаар илгээлээ${pm ? "" : " (PM тохируулаагүй)"}\n${head}`);
      }
      if (ot && ot.status !== "review" && t.status === "review") await group(`${esc(await nameOf(t.who))} хянуулахаар илгээлээ\n${head}`, r.id);
      // PM decided: approved or sent back
      const v = t.versions?.[t.versions.length - 1], ov = ot?.versions?.[ot.versions.length - 1];
      if (ot && v?.decision && (!ov || ov.decision !== v.decision || (ot.versions?.length ?? 0) !== t.versions.length)) {
        if (v.decision === "changes") await send(t.who, `${esc(await who(v.decidedBy || pm, v.decidedAs))} засвар хүссэн (${v.comments?.length ?? 0} тэмдэглэл)\n${head}`, r.id);
        if (v.decision === "approved") await send(t.who, `Батлагдлаа\n${head}`, r.id);
        if (v.decision === "approved") await group(`Батлагдлаа: ${esc(await nameOf(t.who))}\n${head}`, r.id);
      }
      // A new question or answer on the task
      const th = t.thread ?? [], oth = ot?.thread ?? [];
      if (th.length > oth.length) {
        const m = th[th.length - 1];
        const text = `${esc(await who(m.by, m.as))} асууж байна\n${head}\n\n«${esc(m.text)}»`;
        if (m.by === t.who) { for (const id of pms) if (id !== m.by) await send(id, text, r.id); }
        else if (t.who && t.who !== m.by) await send(t.who, text, r.id);
      }
    }

    // A new announcement: tell everyone in its audience
    if (r.col === "ann" && type === "INSERT") {
      const a: Doc = r.data ?? {};
      if (a.aud === "all" && GROUP) { await group(`Зар: <b>${esc(a.title)}</b>\n${esc(a.text)}`); return new Response("ok"); }
      const { data: people } = await sb.from("docs").select("id,data").eq("col", "people");
      for (const p of people ?? []) {
        if (p.id === a.by) continue;
        if (a.aud === "all" || a.aud === p.data?.role) await send(p.id, `Зар: <b>${esc(a.title)}</b>\n${esc(a.text)}`);
      }
    }
  } catch (e) {
    console.error(e);
  }
  return new Response("ok");
});
