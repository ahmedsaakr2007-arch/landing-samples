// src/index.js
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

--363d3b980b4885b3811f8640c04f3140330527b56b1a0853a6972833c4c6
Content-Disposition: form-data; name="index.js.map"; filename="index.js.map"
Content-Type: application/source-map

{"version":3,"file":"index.js","sources":["src/index.js"],"sourcesContent":["const SESSION_COOKIE = 'oa_sid';\nconst SESSION_HOURS = 12;\nconst MAX_BODY = 64 * 1024;\n\nfunction json(data, status = 200, extra = {}) {\n  return new Response(JSON.stringify(data), {\n    status,\n    headers: {\n      'content-type': 'application/json; charset=utf-8',\n      'cache-control': 'no-store',\n      'access-control-allow-origin': '*',\n      'access-control-allow-headers': 'content-type',\n      'access-control-allow-methods': 'POST, OPTIONS',\n      ...extra,\n    },\n  });\n}\n\nfunction esc(value) {\n  return String(value == null ? '' : value)\n    .replace(/\u0026/g, '\u0026amp;')\n    .replace(/\u003c/g, '\u0026lt;')\n    .replace(/\u003e/g, '\u0026gt;')\n    .replace(/\"/g, '\u0026quot;')\n    .replace(/'/g, '\u0026#39;');\n}\n\nfunction money(minor, currency) {\n  const n = Number(minor || 0) / 100;\n  return new Intl.NumberFormat('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' ' + (currency || 'EGP');\n}\n\nfunction cairoTime(iso) {\n  try {\n    return new Intl.DateTimeFormat('ar-EG', {\n      timeZone: 'Africa/Cairo',\n      dateStyle: 'short',\n      timeStyle: 'short',\n      numberingSystem: 'latn',\n    }).format(new Date(iso));\n  } catch (e) {\n    return iso;\n  }\n}\n\nfunction randCode(len, alphabet) {\n  const bytes = new Uint8Array(len);\n  crypto.getRandomValues(bytes);\n  let out = '';\n  for (let i = 0; i \u003c len; i += 1) out += alphabet[bytes[i] % alphabet.length];\n  return out;\n}\n\nfunction parseCookies(header) {\n  const out = {};\n  (header || '').split(';').forEach((part) =\u003e {\n    const idx = part.indexOf('=');\n    if (idx \u003e 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();\n  });\n  return out;\n}\n\nfunction hex(buf) {\n  return [...new Uint8Array(buf)].map((b) =\u003e b.toString(16).padStart(2, '0')).join('');\n}\n\nasync function hashPassword(password, saltHex, iterations) {\n  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);\n  const bits = await crypto.subtle.deriveBits(\n    { name: 'PBKDF2', salt: new Uint8Array(saltHex.match(/.{2}/g).map((h) =\u003e parseInt(h, 16))), iterations, hash: 'SHA-256' },\n    key,\n    256,\n  );\n  return hex(bits);\n}\n\nasync function verifyPassword(password, stored) {\n  const parts = String(stored || '').split('$');\n  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;\n  const iterations = parseInt(parts[1], 10);\n  const salt = parts[2];\n  const expected = parts[3];\n  const actual = await hashPassword(password, salt, iterations);\n  if (actual.length !== expected.length) return false;\n  let diff = 0;\n  for (let i = 0; i \u003c actual.length; i += 1) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);\n  return diff === 0;\n}\n\nfunction secHeaders(extra = {}) {\n  return {\n    'x-content-type-options': 'nosniff',\n    'x-frame-options': 'DENY',\n    'referrer-policy': 'same-origin',\n    ...extra,\n  };\n}\n\nfunction htmlPage(body, status = 200, extra = {}) {\n  return new Response(body, {\n    status,\n    headers: {\n      'content-type': 'text/html; charset=utf-8',\n      'cache-control': 'no-store',\n      ...secHeaders(),\n      ...extra,\n    },\n  });\n}\n\nasync function getSession(request, env) {\n  const sid = parseCookies(request.headers.get('cookie'))[SESSION_COOKIE];\n  if (!sid) return null;\n  const row = await env.DB.prepare(\n    'SELECT s.site_id, s.expires_at, g.name AS site_name, g.order_prefix FROM sessions s JOIN sites g ON g.id = s.site_id WHERE s.token = ?',\n  ).bind(sid).first();\n  if (!row) return null;\n  if (new Date(row.expires_at).getTime() \u003c Date.now()) {\n    await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(sid).run();\n    return null;\n  }\n  return { token: sid, siteId: row.site_id, siteName: row.site_name, prefix: row.order_prefix };\n}\n\nfunction loginPage(siteId, siteName, error) {\n  return `\u003c!doctype html\u003e\u003chtml lang=\"ar\" dir=\"rtl\"\u003e\u003chead\u003e\u003cmeta charset=\"utf-8\"\u003e\n\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\"\u003e\n\u003ctitle\u003eلوحة الطلبات — ${esc(siteName || siteId)}\u003c/title\u003e\n\u003cstyle\u003e\n:root{color-scheme:light}\n*{box-sizing:border-box}\nbody{margin:0;font-family:\"Segoe UI\",Tahoma,Arial,sans-serif;background:#f4f2ee;color:#1c1c1c;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}\nform{background:#fff;border:1px solid #e2ddd4;border-radius:14px;padding:26px;width:100%;max-width:360px;box-shadow:0 8px 24px rgba(0,0,0,.05)}\nh1{font-size:19px;margin:0 0 4px}\np{font-size:13px;color:#6b6b6b;margin:0 0 18px}\nlabel{display:block;font-size:13px;margin:0 0 6px}\ninput{width:100%;min-height:46px;border:1px solid #d8d2c8;border-radius:9px;padding:10px 12px;font:inherit;background:#fbfaf8}\nbutton{width:100%;min-height:46px;margin-top:14px;border:0;border-radius:9px;background:#1c1c1c;color:#fff;font:inherit;cursor:pointer}\n.err{background:#fdecec;border:1px solid #f3c6c6;color:#8a1f1f;border-radius:9px;padding:9px 11px;font-size:13px;margin:0 0 14px}\n\u003c/style\u003e\u003c/head\u003e\u003cbody\u003e\n\u003cform method=\"post\" action=\"/admin/login\"\u003e\n\u003cinput type=\"hidden\" name=\"site\" value=\"${esc(siteId)}\"\u003e\n\u003ch1\u003e${esc(siteName || siteId)}\u003c/h1\u003e\n\u003cp\u003eلوحة الطلبات — الدخول بكلمة السر\u003c/p\u003e\n${error ? `\u003cdiv class=\"err\"\u003e${esc(error)}\u003c/div\u003e` : ''}\n\u003clabel for=\"pw\"\u003eكلمة السر\u003c/label\u003e\n\u003cinput id=\"pw\" name=\"password\" type=\"password\" autocomplete=\"current-password\" required autofocus\u003e\n\u003cbutton type=\"submit\"\u003eدخول\u003c/button\u003e\n\u003c/form\u003e\u003c/body\u003e\u003c/html\u003e`;\n}\n\nfunction ordersPage(session, rows) {\n  const body = rows.map((r) =\u003e {\n    let items = [];\n    try { items = JSON.parse(r.items_json) || []; } catch (e) { items = []; }\n    const itemsText = items.map((i) =\u003e `${esc(i.name)} × ${esc(i.qty)}`).join(' · ');\n    return `\u003ctr\u003e\n\u003ctd class=\"num\"\u003e\u003cb\u003e${esc(r.number)}\u003c/b\u003e\u003cdiv class=\"sub\"\u003e${esc(cairoTime(r.created_at))}\u003c/div\u003e\u003c/td\u003e\n\u003ctd\u003e${esc(r.customer_name)}\u003cdiv class=\"sub\"\u003e${esc(r.customer_phone)}\u003c/div\u003e\u003c/td\u003e\n\u003ctd\u003e${esc(r.address || '—')}${r.notes ? `\u003cdiv class=\"sub\"\u003e${esc(r.notes)}\u003c/div\u003e` : ''}\u003c/td\u003e\n\u003ctd class=\"items\"\u003e${itemsText || '—'}\u003c/td\u003e\n\u003ctd class=\"num\"\u003e${esc(money(r.total, r.currency))}\u003c/td\u003e\n\u003ctd\u003e\n\u003cform method=\"post\" action=\"/admin/orders/status\" class=\"st\"\u003e\n\u003cinput type=\"hidden\" name=\"site\" value=\"${esc(session.siteId)}\"\u003e\n\u003cinput type=\"hidden\" name=\"id\" value=\"${esc(r.id)}\"\u003e\n\u003cselect name=\"status\" aria-label=\"حالة الطلب\"\u003e\n${['new', 'preparing', 'shipped', 'done', 'cancelled'].map((s) =\u003e `\u003coption value=\"${s}\"${r.status === s ? ' selected' : ''}\u003e${statusLabel(s)}\u003c/option\u003e`).join('')}\n\u003c/select\u003e\n\u003cbutton type=\"submit\"\u003eحفظ\u003c/button\u003e\n\u003c/form\u003e\n\u003c/td\u003e\u003c/tr\u003e`;\n  }).join('');\n\n  return `\u003c!doctype html\u003e\u003chtml lang=\"ar\" dir=\"rtl\"\u003e\u003chead\u003e\u003cmeta charset=\"utf-8\"\u003e\n\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\"\u003e\n\u003ctitle\u003eالطلبات — ${esc(session.siteName)}\u003c/title\u003e\n\u003cstyle\u003e\n:root{color-scheme:light}\n*{box-sizing:border-box}\nbody{margin:0;font-family:\"Segoe UI\",Tahoma,Arial,sans-serif;background:#f4f2ee;color:#1c1c1c}\nheader{background:#fff;border-bottom:1px solid #e6e1d8;padding:16px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}\nh1{font-size:18px;margin:0}\n.meta{font-size:13px;color:#6b6b6b}\nmain{padding:18px;max-width:1180px;margin:0 auto}\ntable{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e6e1d8;border-radius:12px;overflow:hidden;font-size:14px}\nth,td{padding:11px 12px;text-align:right;vertical-align:top;border-bottom:1px solid #efeae1}\nth{background:#faf8f4;font-weight:600;font-size:13px;color:#4a4a4a;white-space:nowrap}\ntr:last-child td{border-bottom:0}\n.sub{font-size:12px;color:#777;margin-top:3px}\n.num{white-space:nowrap}\n.items{max-width:280px;line-height:1.5}\n.st{display:flex;gap:6px;align-items:center}\n.st select{min-height:36px;border:1px solid #d8d2c8;border-radius:8px;background:#fbfaf8;font:inherit;font-size:13px;padding:4px 8px}\n.st button{min-height:36px;border:0;border-radius:8px;background:#1c1c1c;color:#fff;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}\n.logout{border:1px solid #d8d2c8;background:#fff;border-radius:8px;min-height:36px;padding:0 14px;font:inherit;font-size:13px;cursor:pointer}\n.empty{background:#fff;border:1px dashed #d8d2c8;border-radius:12px;padding:40px;text-align:center;color:#777}\n@media (max-width:760px){table,thead,tbody,th,td,tr{display:block}thead{display:none}tr{border-bottom:1px solid #efeae1;padding:8px 0}td{border:0;padding:5px 12px}}\n\u003c/style\u003e\u003c/head\u003e\u003cbody\u003e\n\u003cheader\u003e\n\u003cdiv\u003e\u003ch1\u003e${esc(session.siteName)} — الطلبات\u003c/h1\u003e\u003cdiv class=\"meta\"\u003e${rows.length} طلب في آخر قائمة · آخر تحديث ${esc(cairoTime(new Date().toISOString()))}\u003c/div\u003e\u003c/div\u003e\n\u003cform method=\"post\" action=\"/admin/logout\"\u003e\u003cbutton class=\"logout\" type=\"submit\"\u003eخروج\u003c/button\u003e\u003c/form\u003e\n\u003c/header\u003e\n\u003cmain\u003e\n${rows.length ? `\u003ctable\u003e\u003cthead\u003e\u003ctr\u003e\u003cth\u003eالطلب\u003c/th\u003e\u003cth\u003eالعميل\u003c/th\u003e\u003cth\u003eالعنوان\u003c/th\u003e\u003cth\u003eالأصناف\u003c/th\u003e\u003cth\u003eالإجمالي\u003c/th\u003e\u003cth\u003eالحالة\u003c/th\u003e\u003c/tr\u003e\u003c/thead\u003e\u003ctbody\u003e${body}\u003c/tbody\u003e\u003c/table\u003e`\n    : '\u003cdiv class=\"empty\"\u003eمفيش طلبات مسجلة لحد الآن.\u003c/div\u003e'}\n\u003c/main\u003e\u003c/body\u003e\u003c/html\u003e`;\n}\n\nfunction statusLabel(s) {\n  return { new: 'جديد', preparing: 'تحت التحضير', shipped: 'تم الشحن', done: 'تم التسليم', cancelled: 'ملغي' }[s] || s;\n}\n\nasync function createOrder(request, env) {\n  const raw = await request.text();\n  if (raw.length \u003e MAX_BODY) return json({ ok: false, error: 'body_too_large' }, 413);\n  let body;\n  try { body = JSON.parse(raw); } catch (e) { return json({ ok: false, error: 'invalid_json' }, 400); }\n  if (!body || typeof body !== 'object') return json({ ok: false, error: 'invalid_json' }, 400);\n\n  const siteKey = String(body.site_key || '').trim();\n  if (!siteKey) return json({ ok: false, error: 'missing_site_key' }, 400);\n  const site = await env.DB.prepare('SELECT id, name, order_prefix FROM sites WHERE site_key = ? AND active = 1').bind(siteKey).first();\n  if (!site) return json({ ok: false, error: 'unknown_site' }, 403);\n\n  const customer = body.customer \u0026\u0026 typeof body.customer === 'object' ? body.customer : {};\n  const name = String(customer.name || '').trim().slice(0, 120);\n  const phone = String(customer.phone || '').replace(/[^\\d+]/g, '').slice(0, 20);\n  const email = String(customer.email || '').trim().slice(0, 160);\n  const address = String(customer.address || '').trim().slice(0, 500);\n  const notes = String(customer.notes || '').trim().slice(0, 500);\n  if (name.length \u003c 2) return json({ ok: false, error: 'invalid_name' }, 422);\n  if (phone.replace(/\\D/g, '').length \u003c 8) return json({ ok: false, error: 'invalid_phone' }, 422);\n\n  const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];\n  if (!items.length) return json({ ok: false, error: 'empty_items' }, 422);\n  const cleanItems = [];\n  for (const it of items) {\n    const itemName = String((it \u0026\u0026 it.name) || '').trim().slice(0, 200);\n    const qty = parseInt(it \u0026\u0026 it.qty, 10);\n    const price = parseInt(it \u0026\u0026 it.price, 10);\n    if (!itemName || !Number.isFinite(qty) || qty \u003c 1 || qty \u003e 99) return json({ ok: false, error: 'invalid_item' }, 422);\n    if (!Number.isFinite(price) || price \u003c 0 || price \u003e 100000000) return json({ ok: false, error: 'invalid_item' }, 422);\n    cleanItems.push({ id: String((it \u0026\u0026 it.id) || '').slice(0, 80), name: itemName, qty, price });\n  }\n\n  const toInt = (v, fallback) =\u003e {\n    const n = parseInt(v, 10);\n    return Number.isFinite(n) \u0026\u0026 n \u003e= 0 \u0026\u0026 n \u003c= 1000000000 ? n : fallback;\n  };\n  const subtotal = toInt(body.subtotal, cleanItems.reduce((s, i) =\u003e s + i.price * i.qty, 0));\n  const shipping = toInt(body.shipping, 0);\n  const total = toInt(body.total, subtotal + shipping);\n  const currency = String(body.currency || 'EGP').slice(0, 8);\n  const source = String(body.source || 'checkout').slice(0, 40);\n  const meta = body.meta \u0026\u0026 typeof body.meta === 'object' ? JSON.stringify(body.meta).slice(0, 4000) : null;\n\n  const ip = request.headers.get('cf-connecting-ip') || '';\n  const ua = String(request.headers.get('user-agent') || '').slice(0, 300);\n\n  const recent = await env.DB.prepare(\n    \"SELECT COUNT(*) AS n FROM orders WHERE site_id = ? AND ip = ? AND created_at \u003e ?\",\n  ).bind(site.id, ip, new Date(Date.now() - 10 * 60 * 1000).toISOString()).first();\n  if (recent \u0026\u0026 recent.n \u003e= 30) return json({ ok: false, error: 'rate_limited' }, 429);\n\n  const id = crypto.randomUUID();\n  const createdAt = new Date().toISOString();\n  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';\n  let number = '';\n  for (let attempt = 0; attempt \u003c 5; attempt += 1) {\n    number = `${site.order_prefix}-${randCode(6, alphabet)}`;\n    const clash = await env.DB.prepare('SELECT 1 AS x FROM orders WHERE site_id = ? AND number = ?').bind(site.id, number).first();\n    if (!clash) break;\n    number = '';\n  }\n  if (!number) return json({ ok: false, error: 'try_again' }, 503);\n\n  await env.DB.prepare(\n    `INSERT INTO orders (id, site_id, number, customer_name, customer_phone, customer_email, address, notes,\n      subtotal, shipping, total, currency, items_json, meta_json, status, source, ip, user_agent, created_at)\n     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,\n  ).bind(\n    id, site.id, number, name, phone, email, address, notes,\n    subtotal, shipping, total, currency, JSON.stringify(cleanItems), meta, 'new', source, ip, ua, createdAt,\n  ).run();\n\n  return json({ ok: true, order_id: id, order_number: number, site: site.id, created_at: createdAt }, 201);\n}\n\nasync function handleAdmin(request, env, url) {\n  const path = url.pathname;\n  const session = await getSession(request, env);\n\n  if (path === '/admin/login' \u0026\u0026 request.method === 'POST') {\n    const form = await request.formData();\n    const siteId = String(form.get('site') || '').trim();\n    const password = String(form.get('password') || '');\n    const site = await env.DB.prepare('SELECT id, name, admin_hash FROM sites WHERE id = ? AND active = 1').bind(siteId).first();\n    if (!site || !password || !(await verifyPassword(password, site.admin_hash))) {\n      return htmlPage(loginPage(siteId, site ? site.name : siteId, 'كلمة السر غلط.'), 401);\n    }\n    const token = randCode(40, 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');\n    const expires = new Date(Date.now() + SESSION_HOURS * 3600 * 1000).toISOString();\n    await env.DB.prepare('INSERT INTO sessions (token, site_id, created_at, expires_at) VALUES (?,?,?,?)')\n      .bind(token, site.id, new Date().toISOString(), expires).run();\n    return new Response(null, {\n      status: 303,\n      headers: {\n        location: `/admin/orders?site=${encodeURIComponent(site.id)}`,\n        'set-cookie': `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_HOURS * 3600}`,\n        'cache-control': 'no-store',\n        ...secHeaders(),\n      },\n    });\n  }\n\n  if (path === '/admin/logout' \u0026\u0026 request.method === 'POST') {\n    if (session) await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(session.token).run();\n    return new Response(null, {\n      status: 303,\n      headers: {\n        location: `/admin?site=${encodeURIComponent((session \u0026\u0026 session.siteId) || '')}`,\n        'set-cookie': `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,\n        'cache-control': 'no-store',\n        ...secHeaders(),\n      },\n    });\n  }\n\n  if (path === '/admin/orders/status' \u0026\u0026 request.method === 'POST') {\n    if (!session) return htmlPage(loginPage('', 'لوحة الطلبات', 'الجلسة انتهت. ادخل تاني.'), 401);\n    const form = await request.formData();\n    const id = String(form.get('id') || '');\n    const status = String(form.get('status') || '');\n    if (!['new', 'preparing', 'shipped', 'done', 'cancelled'].includes(status)) {\n      return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(session.siteId)}` } });\n    }\n    await env.DB.prepare('UPDATE orders SET status = ? WHERE id = ? AND site_id = ?').bind(status, id, session.siteId).run();\n    return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(session.siteId)}`, 'cache-control': 'no-store' } });\n  }\n\n  if (path === '/admin/orders' \u0026\u0026 request.method === 'GET') {\n    const siteId = url.searchParams.get('site') || '';\n    if (!session || session.siteId !== siteId) {\n      const site = await env.DB.prepare('SELECT id, name FROM sites WHERE id = ?').bind(siteId).first();\n      return htmlPage(loginPage(siteId, site ? site.name : siteId, siteId ? '' : 'حدد المتجر.'), siteId ? 200 : 404);\n    }\n    const rows = await env.DB.prepare(\n      'SELECT * FROM orders WHERE site_id = ? ORDER BY created_at DESC LIMIT 200',\n    ).bind(session.siteId).all();\n    return htmlPage(ordersPage(session, rows.results || []));\n  }\n\n  if (path === '/admin' \u0026\u0026 request.method === 'GET') {\n    const siteId = url.searchParams.get('site') || '';\n    const site = siteId ? await env.DB.prepare('SELECT id, name FROM sites WHERE id = ? AND active = 1').bind(siteId).first() : null;\n    if (!site) return htmlPage(loginPage('', 'لوحة الطلبات', 'حدد المتجر في الرابط: /admin?site=اسم-المتجر'), 404);\n    if (session \u0026\u0026 session.siteId === site.id) {\n      return new Response(null, { status: 303, headers: { location: `/admin/orders?site=${encodeURIComponent(site.id)}`, 'cache-control': 'no-store' } });\n    }\n    return htmlPage(loginPage(site.id, site.name, ''));\n  }\n\n  return json({ ok: false, error: 'not_found' }, 404);\n}\n\nexport default {\n  async fetch(request, env) {\n    const url = new URL(request.url);\n\n    if (request.method === 'OPTIONS') {\n      return new Response(null, {\n        status: 204,\n        headers: {\n          'access-control-allow-origin': '*',\n          'access-control-allow-headers': 'content-type',\n          'access-control-allow-methods': 'POST, OPTIONS',\n          'access-control-max-age': '86400',\n        },\n      });\n    }\n\n    try {\n      if (url.pathname === '/health') {\n        const row = await env.DB.prepare('SELECT COUNT(*) AS sites FROM sites').first();\n        return json({ ok: true, sites: row ? row.sites : 0 });\n      }\n      if (url.pathname === '/v1/orders') {\n        if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);\n        return await createOrder(request, env);\n      }\n      if (url.pathname.startsWith('/admin')) {\n        return await handleAdmin(request, env, url);\n      }\n      if (url.pathname === '/') {\n        return json({ ok: true, service: 'orders', version: 1 });\n      }\n      return json({ ok: false, error: 'not_found' }, 404);\n    } catch (err) {\n      return json({ ok: false, error: 'server_error' }, 500);\n    }\n  },\n};\n"],"names":[],"mappings":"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"}