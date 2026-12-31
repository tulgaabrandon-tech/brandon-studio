// BrandOn Studio: logins for the team. PMs and the super admin create a login, give a new temporary password, or end a login.
// Deploy with "Enforce JWT verification" OFF: the function checks the caller's login itself, on every call.
// Who may do what comes from the protected "members" table, never from the people records the app can edit.
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });
class Stop extends Error { constructor(public code: string, public status = 400) { super(code); } }
const ok = <T>(r: { data: T; error: unknown }): T => { if (r.error) throw r.error; return r.data; };

// Easy to read out loud: no 0/O, 1/l/I. 12 characters, about 59 bits.
function tempPassword() {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789"; let s = "";
  while (s.length < 12) { const n = crypto.getRandomValues(new Uint8Array(1))[0]; if (n < 248) s += abc[n % 31]; }
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}
const member = async (key: string, value: string) => ok(await sb.from("members").select("*").eq(key, value).maybeSingle());

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: who } = token ? await sb.auth.getUser(token) : { data: { user: null } };
    if (!who?.user) throw new Stop("signed_out", 401);
    const caller = await member("user_id", who.user.id);
    if (!caller) throw new Stop("not_allowed", 403);
    const body = await req.json().catch(() => ({}));
    const { action } = body, id = String(body.person ?? "");

    // The person chose their own password (the app has already saved it)
    if (action === "changed") {
      ok(await sb.from("members").update({ must_change: false }).eq("person_id", caller.person_id));
      return reply({ ok: true });
    }

    if (!(caller.admin || caller.role === "pm")) throw new Stop("not_allowed", 403);

    if (action === "list") {
      const rows = ok(await sb.from("members").select("person_id,email,user_id,must_change")) ?? [];
      return reply({ people: rows.map((m) => ({ id: m.person_id, email: m.email, login: !!m.user_id, moved: !!m.user_id && !m.must_change })) });
    }

    if (!/^[\w-]{1,64}$/.test(id)) throw new Stop("bad_person");
    const m = await member("person_id", id);
    // the super admin's login is theirs alone
    if (m?.admin && !caller.admin) throw new Stop("not_allowed", 403);

    if (action === "create") {
      if (m?.user_id) throw new Stop("has_login");
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Stop("bad_email");
      const person = ok(await sb.from("docs").select("data").eq("col", "people").eq("id", id).maybeSingle())?.data;
      if (!person) throw new Stop("bad_person");
      const taken = await member("email", email);
      if (taken && taken.person_id !== id) throw new Stop("email_taken");
      const password = tempPassword();
      const made = await sb.auth.admin.createUser({ email, password, email_confirm: true });
      if (made.error) throw new Stop(/already|exists/i.test(made.error.message + (made.error.code ?? "")) ? "email_taken" : "failed", 400);
      const row = m ? { email, user_id: made.data.user!.id, must_change: true } : { person_id: id, email, user_id: made.data.user!.id, role: person.role, must_change: true };
      const saved = m ? await sb.from("members").update(row).eq("person_id", id) : await sb.from("members").insert(row);
      // never leave a login behind that belongs to nobody
      if (saved.error) { await sb.auth.admin.deleteUser(made.data.user!.id); throw saved.error; }
      return reply({ email, password });
    }

    if (action === "reset") {
      if (!m?.user_id) throw new Stop("no_login");
      const password = tempPassword();
      ok(await sb.from("members").update({ must_change: true }).eq("person_id", id));
      const r = await sb.auth.admin.updateUserById(m.user_id, { password });
      if (r.error) throw r.error;
      return reply({ email: m.email, password });
    }

    if (action === "remove") {
      if (!m) return reply({ ok: true });
      if (m.admin || m.person_id === caller.person_id) throw new Stop("not_allowed", 403);
      if (m.user_id) { const r = await sb.auth.admin.deleteUser(m.user_id); if (r.error && r.error.status !== 404) throw r.error; }
      ok(await sb.from("members").delete().eq("person_id", id));
      return reply({ ok: true });
    }
    throw new Stop("bad_action");
  } catch (e) {
    if (e instanceof Stop) return reply({ error: e.code }, e.status);
    console.error(e);
    return reply({ error: "failed" }, 500);
  }
});
