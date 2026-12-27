/** Is this browser signed in to the dashboard? Reads the signed cookie only. */
async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function cookie(request, name) {
  const raw = request.headers.get('cookie') || '';
  const hit = raw.split(';').map(s => s.trim()).find(s => s.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
}

export async function onRequestGet({ request, env }) {
  const token = cookie(request, 'lsdash');
  const no = new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (!token) return no;
  const parts = token.split('.');
  if (parts.length !== 3) return no;
  const payload = `${parts[0]}.${parts[1]}`;
  const sig = await hmac(env.SESSION_SECRET || 'missing-secret', payload);
  if (sig !== parts[2]) return no;
  const exp = Number(parts[1]);
  if (!exp || exp < Date.now()) return no;
  return new Response(JSON.stringify({ ok: true, expires: exp }), {
    status: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}
