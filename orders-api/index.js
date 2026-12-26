// src/index.js
var __name = (target, value) => Object.defineProperty(target, "name", { value, configurable: true });
var SESSION_COOKIE = "oa_sid";
var SESSION_HOURS = 12;
var MAX_BODY = 64 * 1024;
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "POST, OPTIONS",
      ...extra
    }
  });
}
__name(json, "json");
function esc(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
__name(esc, "esc");
function money(minor, currency) {
  const n = Number(minor || 0) / 100;
  return new Intl.NumberFormat("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " " + (currency || "EGP");
}
__name(money, "money");
function cairoTime(iso) {
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      timeZone: "Africa/Cairo",
      dateStyle: "short",
      timeStyle: "short",
      numberingSystem: "latn"
    }).format(new Date(iso));
  } catch (e) {
    return iso;
  }
}
__name(cairoTime, "cairoTime");
function randCode(len, alphabet) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < len; i += 1) out += alphabet[bytes[i] % alphabet.length];
  return out;
}
__name(randCode, "randCode");
function parseCookies(header) {
  const out = {};
  (header || "").split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  });
  return out;
}
__name(parseCookies, "parseCookies");
function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hex, "hex");
async function hashPassword(password, saltHex, iterations) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16))), iterations, hash: "SHA-256" },
    key,
    256
  );
  return hex(bits);
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, stored) {
  const parts = String(stored || "").split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = parseInt(parts[1], 10);
  const salt = parts[2];
  const expected = parts[3];
  const actual = await hashPassword(password, salt, iterations);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i += 1) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
__name(verifyPassword, "verifyPassword");
function secHeaders(extra = {}) {
  return {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "same-origin",
    ...extra
  };
}
__name(secHeaders, "secHeaders");
function htmlPage(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      ...secHeaders(),
      ...extra
    }
  });
}
__name(htmlPage, "htmlPage");
async function getSession(request, env) {
  const sid = parseCookies(request.headers.get("cookie"))[SESSION_COOKIE];
  if (!sid) return null;
  const row = await env.DB.prepare(
    "SELECT s.site_id, s.expires_at, g.name AS site_name, g.order_prefix FROM sessions s JOIN sites g ON g.id = s.site_id WHERE s.token = ?"
  ).bind(sid).first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(sid).run();
    return null;
  }
  return { token: sid, siteId: row.site_id, siteName: row.site_name, prefix: row.order_prefix };
}
__name(getSession, "getSession");
function loginPage(siteId, siteName, error) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>\u0644\u0648\u062D\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u2014 ${esc(siteName || siteId)}</title>
<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif;background:#f4f2ee;color:#1c1c1c;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}
form{background:#fff;border:1px solid #e2ddd4;border-radius:14px;padding:26px;width:100%;max-width:360px;box-shadow:0 8px 24px rgba(0,0,0,.05)}
h1{font-size:19px;margin:0 0 4px}
p{font-size:13px;color:#6b6b6b;margin:0 0 18px}
label{display:block;font-size:13px;margin:0 0 6px}
input{width:100%;min-height:46px;border:1px solid #d8d2c8;border-radius:9px;padding:10px 12px;font:inherit;background:#fbfaf8}
button{width:100%;min-height:46px;margin-top:14px;border:0;border-radius:9px;background:#1c1c1c;color:#fff;font:inherit;cursor:pointer}
.err{background:#fdecec;border:1px solid #f3c6c6;color:#8a1f1f;border-radius:9px;padding:9px 11px;font-size:13px;margin:0 0 14px}
</style></head><body>
<form method="post" action="/admin/login">
<input type="hidden" name="site" value="${esc(siteId)}">
<h1>${esc(siteName || siteId)}</h1>
<p>\u0644\u0648\u062D\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u2014 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631</p>
${error ? `<div class="err">${esc(error)}</div>` : ""}
<label for="pw">\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631</label>
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">\u062F\u062E\u0648\u0644</button>
</form></body></html>`;
}
__name(loginPage, "loginPage");
function ordersPage(session, rows) {
  const body = rows.map((r) => {
    let items = [];
    try {
      items = JSON.parse(r.items_json) || [];
    } catch (e) {
      items = [];
    }
    const itemsText = items.map((i) => `${esc(i.name)} \xD7 ${esc(i.qty)}`).join(" \xB7 ");
    return `<tr>
<td class="num"><b>${esc(r.number)}</b><div class="sub">${esc(cairoTime(r.created_at))}</div></td>
<td>${esc(r.customer_name)}<div class="sub">${esc(r.customer_phone)}</div></td>
<td>${esc(r.address || "\u2014")}${r.notes ? `<div class="sub">${esc(r.notes)}</div>` : ""}</td>
<td class="items">${itemsText || "\u2014"}</td>
<td class="num">${esc(money(r.total, r.currency))}</td>
<td>
<form method="post" action="/admin/orders/status" class="st">
<input type="hidden" name="site" value="${esc(session.siteId)}">
<input type="hidden" name="id" value="${esc(r.id)}">
<select name="status" aria-label="\u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628">
${["new", "preparing", "shipped", "done", "cancelled"].map((s) => `<option value="${s}"${r.status === s ? " selected" : ""}>${statusLabel(s)}</option>`).join("")}
</select>
<button type="submit">\u062D\u0641\u0638</button>
</form>
<form method="post" action="/admin/orders/delete" class="st" onsubmit="return confirm('\u062A\u062D\u0630\u0641 \u0627\u0644\u0637\u0644\u0628 \u062F\u0647 \u0646\u0647\u0627\u0626\u064A\u061F \u0645\u0641\u064A\u0634 \u0631\u062C\u0648\u0639.')">
<input type="hidden" name="site" value="${esc(session.siteId)}">
<input type="hidden" name="id" value="${esc(r.id)}">
<button type="submit" class="del">\u062D\u0630\u0641</button>
</form>
</td></tr>`;
  }).join("");
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>\u0627\u0644\u0637\u0644\u0628\u0627\u062A \u2014 ${esc(session.siteName)}</title>
<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif;background:#f4f2ee;color:#1c1c1c}
header{background:#fff;border-bottom:1px solid #e6e1d8;padding:16px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
h1{font-size:18px;margin:0}
.meta{font-size:13px;color:#6b6b6b}
main{padding:18px;max-width:1180px;margin:0 auto}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e6e1d8;border-radius:12px;overflow:hidden;font-size:14px}
th,td{padding:11px 12px;text-align:right;vertical-align:top;border-bottom:1px solid #efeae1}
th{background:#faf8f4;font-weight:600;font-size:13px;color:#4a4a4a;white-space:nowrap}
tr:last-child td{border-bottom:0}
.sub{font-size:12px;color:#777;margin-top:3px}
.num{white-space:nowrap}
.items{max-width:280px;line-height:1.5}
.st{display:flex;gap:6px;align-items:center}
.st select{min-height:36px;border:1px solid #d8d2c8;border-radius:8px;background:#fbfaf8;font:inherit;font-size:13px;padding:4px 8px}
.st button{min-height:36px;border:0;border-radius:8px;background:#1c1c1c;color:#fff;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}
.st .del{background:#8a1f1f}
.logout{border:1px solid #d8d2c8;background:#fff;border-radius:8px;min-height:36px;padding:0 14px;font:inherit;font-size:13px;cursor:pointer}
.empty{background:#fff;border:1px dashed #d8d2c8;border-radius:12px;padding:40px;text-align:center;color:#777}
@media (max-width:760px){table,thead,tbody,th,td,tr{display:block}thead{display:none}tr{border-bottom:1px solid #efeae1;padding:8px 0}td{border:0;padding:5px 12px}}
</style></head><body>
<header>
<div><h1>${esc(session.siteName)} \u2014 \u0627\u0644\u0637\u0644\u0628\u0627\u062A</h1><div class="meta">${rows.length} \u0637\u0644\u0628 \u0641\u064A \u0622\u062E\u0631 \u0642\u0627\u0626\u0645\u0629 \xB7 \u0622\u062E\u0631 \u062A\u062D\u062F\u064A\u062B ${esc(cairoTime((/* @__PURE__ */ new Date()).toISOString()))}</div></div>
<form method="post" action="/admin/logout"><button class="logout" type="submit">\u062E\u0631\u0648\u062C</button></form>
</header>
<main>
${rows.length ? `<table><thead><tr><th>\u0627\u0644\u0637\u0644\u0628</th><th>\u0627\u0644\u0639\u0645\u064A\u0644</th><th>\u0627\u0644\u0639\u0646\u0648\u0627\u0646</th><th>\u0627\u0644\u0623\u0635\u0646\u0627\u0641</th><th>\u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A</th><th>\u0627\u0644\u062D\u0627\u0644\u0629</th></tr></thead><tbody>${body}</tbody></table>` : '<div class="empty">\u0645\u0641\u064A\u0634 \u0637\u0644\u0628\u0627\u062A \u0645\u0633\u062C\u0644\u0629 \u0644\u062D\u062F \u0627\u0644\u0622\u0646.</div>'}
</main></body></html>`;
}
__name(ordersPage, "ordersPage");
function statusLabel(s) {
  return { new: "\u062C\u062F\u064A\u062F", preparing: "\u062A\u062D\u062A \u0627\u0644\u062A\u062D\u0636\u064A\u0631", shipped: "\u062A\u0645 \u0627\u0644\u0634\u062D\u0646", done: "\u062A\u0645 \u0627\u0644\u062A\u0633\u0644\u064A\u0645", cancelled: "\u0645\u0644\u063A\u064A" }[s] || s;
}
__name(statusLabel, "statusLabel");
async function createOrder(request, env) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ ok: false, error: "body_too_large" }, 413);
  let body;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    return json({ ok: false, error: "invalid_json" }, 400);
  }
  if (!body || typeof body !== "object") return json({ ok: false, error: "invalid_json" }, 400);
  const siteKey = String(body.site_key || "").trim();
  if (!siteKey) return json({ ok: false, error: "missing_site_key" }, 400);
  const site = await env.DB.prepare("SELECT id, name, order_prefix FROM sites WHERE site_key = ? AND active = 1").bind(siteKey).first();
  if (!site) return json({ ok: false, error: "unknown_site" }, 403);
  const customer = body.customer && typeof body.customer === "object" ? body.customer : {};
  const name = String(customer.name || "").trim().slice(0, 120);
  const phone = String(customer.phone || "").replace(/[^\d+]/g, "").slice(0, 20);
  const email = String(customer.email || "").trim().slice(0, 160);
  const address = String(customer.address || "").trim().slice(0, 500);
  const notes = String(customer.notes || "").trim().slice(0, 500);
  if (name.length < 2) return json({ ok: false, error: "invalid_name" }, 422);
  if (phone.replace(/\D/g, "").length < 8) return json({ ok: false, error: "invalid_phone" }, 422);
  const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
  if (!items.length) return json({ ok: false, error: "empty_items" }, 422);
  const cleanItems = [];
  for (const it of items) {
    const itemName = String(it && it.name || "").trim().slice(0, 200);
    const qty = parseInt(it && it.qty, 10);
    const price = parseInt(it && it.price, 10);
    if (!itemName || !Number.isFinite(qty) || qty < 1 || qty > 99) return json({ ok: false, error: "invalid_item" }, 422);
    if (!Number.isFinite(price) || price < 0 || price > 1e8) return json({ ok: false, error: "invalid_item" }, 422);
    cleanItems.push({ id: String(it && it.id || "").slice(0, 80), name: itemName, qty, price });
  }
  const toInt = /* @__PURE__ */ __name((v, fallback) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) && n >= 0 && n <= 1e9 ? n : fallback;
  }, "toInt");
  const subtotal = toInt(body.subtotal, cleanItems.reduce((s, i) => s + i.price * i.qty, 0));
  const shipping = toInt(body.shipping, 0);
  const total = toInt(body.total, subtotal + shipping);
  const currency = String(body.currency || "EGP").slice(0, 8);
  const source = String(body.source || "checkout").slice(0, 40);
  const meta = body.meta && typeof body.meta === "object" ? JSON.stringify(body.meta).slice(0, 4e3) : null;
  const ip = request.headers.get("cf-connecting-ip") || "";
  const ua = String(request.headers.get("user-agent") || "").slice(0, 300);
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM orders WHERE site_id = ? AND ip = ? AND created_at > ?"
  ).bind(site.id, ip, new Date(Date.now() - 10 * 60 * 1e3).toISOString()).first();
  if (recent && recent.n >= 30) return json({ ok: false, error: "rate_limited" }, 429);
  const id = crypto.randomUUID();
  const createdAt = (/* @__PURE__ */ new Date()).toISOString();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let number = "";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    number = `${site.order_prefix}-${randCode(6, alphabet)}`;
    const clash = await env.DB.prepare("SELECT 1 AS x FROM orders WHERE site_id = ? AND number = ?").bind(site.id, number).first();
    if (!clash) break;
    number = "";
  }
  if (!number) return json({ ok: false, error: "try_again" }, 503);
  await env.DB.prepare(
    `INSERT INTO orders (id, site_id, number, customer_name, customer_phone, customer_email, address, notes,
      subtotal, shipping, total, currency, items_json, meta_json, status, source, ip, user_agent, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id,
    site.id,
    number,
    name,
    phone,
    email,
    address,
    notes,
    subtotal,
    shipping,
    total,
    currency,
    JSON.stringify(cleanItems),
    meta,
    "new",
    source,
    ip,
    ua,
    createdAt
  ).run();
  return json({ ok: true, order_id: id, order_number: number, site: site.id, created_at: createdAt }, 201);
}
__name(createOrder, "createOrder");
async function handleAdmin(request, env, url) {
  const path = url.pathname;
  const session = await getSession(request, env);
  if (path === "/admin/login" && request.method === "POST") {
    const form = await request.formData();
    const siteId = String(form.get("site") || "").trim();
    const password = String(form.get("password") || "");
    const site = await env.DB.prepare("SELECT id, name, admin_hash FROM sites WHERE id = ? AND active = 1").bind(siteId).first();
    if (!site || !password || !await verifyPassword(password, site.admin_hash)) {
      return htmlPage(loginPage(siteId, site ? site.name : siteId, "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u0644\u0637."), 401);
    }
    const token = randCode(40, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789");
    const expires = new Date(Date.now() + SESSION_HOURS * 3600 * 1e3).toISOString();
    await env.DB.prepare("INSERT INTO sessions (token, site_id, created_at, expires_at) VALUES (?,?,?,?)").bind(token, site.id, (/* @__PURE__ */ new Date()).toISOString(), expires).run();
    return new Response(null, {
      status: 303,
      headers: {
        location: `/admin/orders?site=${encodeURIComponent(site.id)}`,
        "set-cookie": `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_HOURS * 3600}`,
        "cache-control": "no-store",
        ...secHeaders()
      }
    });
  }
  if (path === "/admin/logout" && request.method === "POST") {
    if (session) await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(session.token).run();
    return new Response(null, {
      status: 303,
      headers: {
        location: `/admin?site=${encodeURIComponent(session && session.siteId || "")}`,
        "set-cookie": `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
        "cache-control": "no-store",
        ...secHeaders()
      }
    });
  }
  if (path === "/admin/orders/status" && request.method === "POST") {
    if (!session) return htmlPage(loginPage("", "\u0644\u0648\u062D\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A", "\u0627\u0644\u062C\u0644\u0633\u0629 \u0627\u0646\u062A\u0647\u062A. \u0627\u062F\u062E\u0644 \u062A\u0627\u0646\u064A."), 401);
    const form = await request.formData();
    const id = String(form.get("id") || "");
    const status = String(form.get("status") || "");
    if (!["new", "preparing", "shipped", "done", "cancelled"].includes(status)) {
      return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(session.siteId)}` } });
    }
    await env.DB.prepare("UPDATE orders SET status = ? WHERE id = ? AND site_id = ?").bind(status, id, session.siteId).run();
    return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(session.siteId)}`, "cache-control": "no-store" } });
  }
  if (path === "/admin/orders/delete" && request.method === "POST") {
    if (!session) return htmlPage(loginPage("", "\u0644\u0648\u062D\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A", "\u0627\u0644\u062C\u0644\u0633\u0629 \u0627\u0646\u062A\u0647\u062A. \u0627\u062F\u062E\u0644 \u062A\u0627\u0646\u064A."), 401);
    const form = await request.formData();
    const id = String(form.get("id") || "");
    if (id) await env.DB.prepare("DELETE FROM orders WHERE id = ? AND site_id = ?").bind(id, session.siteId).run();
    return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(session.siteId)}`, "cache-control": "no-store" } });
  }
  if (path === "/admin/orders" && request.method === "GET") {
    const siteId = url.searchParams.get("site") || "";
    if (!session || session.siteId !== siteId) {
      const site = await env.DB.prepare("SELECT id, name FROM sites WHERE id = ?").bind(siteId).first();
      return htmlPage(loginPage(siteId, site ? site.name : siteId, siteId ? "" : "\u062D\u062F\u062F \u0627\u0644\u0645\u062A\u062C\u0631."), siteId ? 200 : 404);
    }
    const rows = await env.DB.prepare(
      "SELECT * FROM orders WHERE site_id = ? ORDER BY created_at DESC LIMIT 200"
    ).bind(session.siteId).all();
    return htmlPage(ordersPage(session, rows.results || []));
  }
  if (path === "/admin" && request.method === "GET") {
    const siteId = url.searchParams.get("site") || "";
    const site = siteId ? await env.DB.prepare("SELECT id, name FROM sites WHERE id = ? AND active = 1").bind(siteId).first() : null;
    if (!site) return htmlPage(loginPage("", "\u0644\u0648\u062D\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A", "\u062D\u062F\u062F \u0627\u0644\u0645\u062A\u062C\u0631 \u0641\u064A \u0627\u0644\u0631\u0627\u0628\u0637: /admin?site=\u0627\u0633\u0645-\u0627\u0644\u0645\u062A\u062C\u0631"), 404);
    if (session && session.siteId === site.id) {
      return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(site.id)}`, "cache-control": "no-store" } });
    }
    return htmlPage(loginPage(site.id, site.name, ""));
  }
  return json({ ok: false, error: "not_found" }, 404);
}
__name(handleAdmin, "handleAdmin");
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "content-type",
          "access-control-allow-methods": "POST, OPTIONS",
          "access-control-max-age": "86400"
        }
      });
    }
    try {
      if (url.pathname === "/health") {
        const row = await env.DB.prepare("SELECT COUNT(*) AS sites FROM sites").first();
        return json({ ok: true, sites: row ? row.sites : 0 });
      }
      if (url.pathname === "/v1/orders") {
        if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
        return await createOrder(request, env);
      }
      if (url.pathname.startsWith("/admin")) {
        return await handleAdmin(request, env, url);
      }
      if (url.pathname === "/") {
        return json({ ok: true, service: "orders", version: 1 });
      }
      return json({ ok: false, error: "not_found" }, 404);
    } catch (err) {
      return json({ ok: false, error: "server_error" }, 500);
    }
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
