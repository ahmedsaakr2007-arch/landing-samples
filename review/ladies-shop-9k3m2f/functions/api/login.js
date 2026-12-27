/**
 * Ladies Shop — dashboard login.
 *
 * The passcode is never in the page. It is checked here, and every attempt is
 * counted in D1 against the account AND the caller's IP together, so one wifi
 * cannot lock the shop out and one account cannot be locked out everywhere.
 *
 * Layers, exactly as agreed:
 *   attempts 1-3   immediate
 *   attempt 4      2s   5 -> 4s   6 -> 8s   7 and after -> 16s   (server side)
 *   attempt 8      lock that account+IP pair for 15 minutes
 *   attempt 10+    Cloudflare Turnstile required as well as the passcode
 *   a second IP-only counter: 40 failures from one address in 15 minutes adds
 *   the maximum delay to that address but never locks the account.
 */

const ACCOUNT = 'ladies-shop';
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;
const DELAYS = { 4: 2000, 5: 4000, 6: 8000, 7: 16000 };
const MAX_DELAY = 16000;
const LOCK_AT = 8;
const CAPTCHA_AT = 10;
const IP_MAX_DELAY_AT = 40;
const SESSION_MS = 12 * 60 * 60 * 1000;

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

async function sha256hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function readCounter(db, key) {
  const row = await db.prepare('SELECT fails, locked_until, last_fail FROM auth_attempts WHERE key = ?').bind(key).first();
  const now = Date.now();
  if (!row) return { fails: 0, locked_until: 0 };
  const fresh = row.last_fail && now - row.last_fail < WINDOW_MS;
  return { fails: fresh ? row.fails : 0, locked_until: row.locked_until || 0 };
}

async function writeCounter(db, key, fails, lockedUntil) {
  await db
    .prepare(
      `INSERT INTO auth_attempts (key, fails, locked_until, last_fail) VALUES (?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET fails = excluded.fails, locked_until = excluded.locked_until, last_fail = excluded.last_fail`
    )
    .bind(key, fails, lockedUntil, Date.now())
    .run();
}

async function bumpIp(db, ip) {
  const now = Date.now();
  const row = await db.prepare('SELECT fails, last_fail FROM ip_attempts WHERE ip = ?').bind(ip).first();
  const fresh = row && row.last_fail && now - row.last_fail < WINDOW_MS;
  const fails = (fresh ? row.fails : 0) + 1;
  await db
    .prepare(
      `INSERT INTO ip_attempts (ip, fails, last_fail) VALUES (?, ?, ?)
       ON CONFLICT(ip) DO UPDATE SET fails = excluded.fails, last_fail = excluded.last_fail`
    )
    .bind(ip, fails, now)
    .run();
  return fails;
}

async function verifyTurnstile(secret, token, ip) {
  if (!secret || !token) return false;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const data = await res.json().catch(() => ({}));
  return data.success === true;
}

export async function onRequestPost({ request, env }) {
  const db = env.DB;
  if (!db) return json({ ok: false, error: 'no-db' }, 500);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = `${ACCOUNT}|${ip}`;
  const now = Date.now();

  const counter = await readCounter(db, key);
  if (counter.locked_until && counter.locked_until > now) {
    const retry = Math.ceil((counter.locked_until - now) / 1000);
    return json({ ok: false, locked: true, retryAfter: retry, needCaptcha: counter.fails >= CAPTCHA_AT }, 429, { 'retry-after': String(retry) });
  }

  let body = {};
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'bad-body' }, 400); }
  const passcode = typeof body.passcode === 'string' ? body.passcode : '';
  const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken : '';
  if (!passcode) return json({ ok: false, error: 'empty' }, 400);

  const needCaptcha = counter.fails >= CAPTCHA_AT;
  if (needCaptcha) {
    const passed = await verifyTurnstile(env.TURNSTILE_SECRET, turnstileToken, ip);
    if (!passed) {
      await bumpIp(db, ip);
      const fails = counter.fails + 1;
      await writeCounter(db, key, fails, 0);
      return json({ ok: false, needCaptcha: true, error: 'captcha', attemptsLeft: Math.max(0, LOCK_AT - fails) }, 403);
    }
  }

  const expected = (env.PASSCODE_HASH || '').toLowerCase();
  const got = await sha256hex(passcode);
  const good = expected && constantTimeEqual(got, expected);

  if (!good) {
    const ipFails = await bumpIp(db, ip);
    const fails = counter.fails + 1;
    let lockedUntil = 0;
    if (fails % LOCK_AT === 0) lockedUntil = now + LOCK_MS;
    await writeCounter(db, key, fails, lockedUntil);

    let delay = DELAYS[Math.min(fails, 7)] || (fails >= 7 ? MAX_DELAY : 0);
    if (ipFails >= IP_MAX_DELAY_AT) delay = MAX_DELAY;
    if (delay) await sleep(delay);

    if (lockedUntil) {
      return json(
        { ok: false, locked: true, retryAfter: Math.ceil(LOCK_MS / 1000), fails, needCaptcha: fails >= CAPTCHA_AT },
        429,
        { 'retry-after': String(Math.ceil(LOCK_MS / 1000)) }
      );
    }
    return json(
      { ok: false, error: 'wrong', fails, delayMs: delay, needCaptcha: fails >= CAPTCHA_AT, attemptsLeft: Math.max(0, LOCK_AT - (fails % LOCK_AT || LOCK_AT)) },
      401
    );
  }

  // right code: clear the counters for this account+IP
  await writeCounter(db, key, 0, 0);
  const exp = Date.now() + SESSION_MS;
  const payload = `v1.${exp}`;
  const sig = await hmac(env.SESSION_SECRET || 'missing-secret', payload);
  const token = `${payload}.${sig}`;
  return json(
    { ok: true },
    200,
    {
      'set-cookie': `lsdash=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(SESSION_MS / 1000)}`,
    }
  );
}
