/** Sign out: drop the cookie. */
export async function onRequestPost() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'set-cookie': 'lsdash=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
    },
  });
}
