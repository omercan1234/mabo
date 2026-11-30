import { PAGE_HTML, LOGIN_HTML, ADMIN_JS } from "./panel.js";

const enc = new TextEncoder();
const rnd = (n = 32) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, "0")).join("");
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sha256 = async v => b64url(await crypto.subtle.digest("SHA-256", enc.encode(v)));
const toB64 = str => { const b = enc.encode(str); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), c => c.charCodeAt(0)));
const getCookie = (req, name) => (req.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1];

const SEC = {
  "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
};
const page = (body, type = "text/html; charset=utf-8", extra = {}) => new Response(body, { headers: { "Content-Type": type, ...SEC, ...extra } });
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...SEC } });
const go = (loc, cookie) => new Response(null, { status: 302, headers: { Location: loc, ...(cookie ? { "Set-Cookie": cookie } : {}) } });
const SESSION_COOKIE = (v, age) => `__Host-mabo_session=${v}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${age}`;

const gh = (env, token, path, init = {}) => fetch(`https://api.github.com/repos/${env.GH_OWNER}/${env.GH_REPO}/${path}`, {
  ...init, headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "MABO-Admin", "Content-Type": "application/json" }
});
async function readSongs(env, token) {
  const r = await gh(env, token, `contents/songs.json?ref=${env.GH_BRANCH}`);
  if (r.status === 404) return { sha: undefined, data: { songs: [] } };
  if (!r.ok) throw new Error("GitHub okuma hatası: " + r.status);
  const f = await r.json();
  return { sha: f.sha, data: JSON.parse(fromB64(f.content)) };
}
async function putFile(env, token, path, contentB64, message, sha) {
  const r = await gh(env, token, `contents/${path}`, { method: "PUT", body: JSON.stringify({ message, content: contentB64, branch: env.GH_BRANCH, ...(sha ? { sha } : {}) }) });
  if (!r.ok) { const e = new Error("GitHub yazma hatası: " + r.status); e.status = r.status; throw e; }
}
// songs.json güncelle; sürüm çakışmasında bir kez tekrar dener
async function updateSongs(env, token, mutate, message) {
  for (let i = 0; i < 2; i++) {
    const { sha, data } = await readSongs(env, token);
    data.songs = mutate(data.songs).sort((a, b) => b.date.localeCompare(a.date));
    try { await putFile(env, token, "songs.json", toB64(JSON.stringify(data, null, 2) + "\n"), message, sha); return data; }
    catch (e) { if (e.status !== 409 && e.status !== 422 || i) throw e; }
  }
}

const COVER_TYPES = { jpeg: ["/9j/", "jpg"], png: ["iVBOR", "png"], webp: ["UklGR", "webp"] };
const TYPES = ["Single", "Album", "EP"];
const str = (v, max) => String(v ?? "").trim().slice(0, max);
const url = v => { v = str(v, 300); return v === "" || /^https:\/\/[^\s"'<>]+$/.test(v) ? v : null; };

async function saveSong(env, s, body) {
  const title = str(body.title, 120), date = str(body.date, 10);
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "Başlık ve tarih (YYYY-AA-GG) zorunlu." }, 400);
  const type = TYPES.includes(body.type) ? body.type : "Single";
  const links = { spotify: url(body.spotify), youtube: url(body.youtube), apple: url(body.apple) };
  if (Object.values(links).some(v => v === null)) return json({ error: "Linkler https:// ile başlamalı." }, 400);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || rnd(3);
  const id = /^[a-z0-9-]{3,80}$/.test(body.id || "") ? body.id : `${date}-${slug}`;
  let cover = str(body.cover, 200);
  if (cover && !/^images\/album-covers\/[a-z0-9.-]+$/.test(cover)) cover = "";
  if (body.coverData) {
    const t = COVER_TYPES[body.coverType];
    const d = String(body.coverData);
    if (!t || !d.startsWith(t[0]) || d.length > 2_000_000 || !/^[A-Za-z0-9+/=]+$/.test(d)) return json({ error: "Kapak: jpg/png/webp ve en fazla ~1,5 MB olmalı." }, 400);
    cover = `images/album-covers/${id}-${Date.now().toString(36)}.${t[1]}`;
    await putFile(env, s.token, cover, d, `Add cover for ${id}`);
  }
  const song = { id, title, titleJp: str(body.titleJp, 120), date, vocaloid: str(body.vocaloid, 60) || "Hatsune Miku", type, description: str(body.description, 500), cover, ...links };
  await updateSongs(env, s.token, list => [song, ...list.filter(x => x.id !== id)], `Save release: ${title}`);
  return json({ ok: true, song });
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    const session = async () => { const id = getCookie(request, "__Host-mabo_session"); const raw = id && await env.SESSIONS.get("session:" + id); return raw ? JSON.parse(raw) : null; };

    if (u.pathname === "/") return page(LOGIN_HTML);
    if (u.pathname === "/admin.js") return page(ADMIN_JS, "text/javascript; charset=utf-8");

    if (u.pathname === "/login") {
      const state = rnd(32), verifier = rnd(64);
      await env.SESSIONS.put(`state:${state}`, JSON.stringify({ verifier }), { expirationTtl: 600 });
      const g = new URL("https://github.com/login/oauth/authorize");
      g.searchParams.set("client_id", env.GH_CLIENT_ID);
      g.searchParams.set("redirect_uri", `${u.origin}/auth/callback`);
      g.searchParams.set("state", state);
      g.searchParams.set("code_challenge", await sha256(verifier));
      g.searchParams.set("code_challenge_method", "S256");
      return go(g.toString(), `mabo_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`);
    }

    if (u.pathname === "/auth/callback") {
      const code = u.searchParams.get("code"), state = u.searchParams.get("state");
      if (!code || !state || state !== getCookie(request, "mabo_state")) return new Response("Geçersiz giriş isteği.", { status: 400 });
      const stored = await env.SESSIONS.get(`state:${state}`);
      if (!stored) return new Response("Giriş isteğinin süresi doldu.", { status: 400 });
      await env.SESSIONS.delete(`state:${state}`);
      const tr = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: env.GH_CLIENT_ID, client_secret: env.GH_CLIENT_SECRET, code, code_verifier: JSON.parse(stored).verifier, redirect_uri: `${u.origin}/auth/callback` })
      });
      const t = await tr.json();
      if (!t.access_token) return new Response("GitHub giriş hatası.", { status: 401 });
      const ur = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${t.access_token}`, Accept: "application/vnd.github+json", "User-Agent": "MABO-Admin" } });
      const user = await ur.json();
      if (!user.login || user.login.toLowerCase() !== env.ALLOWED_LOGIN.toLowerCase()) return new Response("Yetkisiz kullanıcı.", { status: 403 });
      const sid = rnd(32);
      await env.SESSIONS.put(`session:${sid}`, JSON.stringify({ login: user.login, token: t.access_token, csrf: rnd(32) }), { expirationTtl: 21600 });
      return go("/admin", SESSION_COOKIE(sid, 21600));
    }

    if (u.pathname === "/logout") {
      const id = getCookie(request, "__Host-mabo_session");
      if (id) await env.SESSIONS.delete("session:" + id);
      return go("/", SESSION_COOKIE("", 0));
    }

    const s = await session();
    if (u.pathname === "/admin") return s ? page(PAGE_HTML) : go("/");
    if (!u.pathname.startsWith("/api/")) return new Response("Bulunamadı", { status: 404 });
    if (!s) return json({ error: "Oturum yok" }, 401);

    if (request.method !== "GET") {
      if (request.headers.get("X-CSRF") !== s.csrf || request.headers.get("Origin") !== u.origin) return json({ error: "CSRF doğrulaması başarısız" }, 403);
    }
    try {
      if (u.pathname === "/api/me") return json({ login: s.login, csrf: s.csrf });
      if (u.pathname === "/api/songs" && request.method === "GET") return json((await readSongs(env, s.token)).data);
      if (u.pathname === "/api/songs" && request.method === "POST") return await saveSong(env, s, await request.json());
      const del = u.pathname.match(/^\/api\/songs\/([a-z0-9-]+)$/);
      if (del && request.method === "DELETE") { await updateSongs(env, s.token, l => l.filter(x => x.id !== del[1]), `Remove release ${del[1]}`); return json({ ok: true }); }
    } catch (e) { return json({ error: e.message }, 502); }
    return json({ error: "Bulunamadı" }, 404);
  }
};
