# orders-api

The orders service behind the sweets storefront: a Cloudflare Worker with a D1
database, serving the checkout `POST /v1/orders` endpoint and a password-protected
admin page at `/admin?site=<site>`.

**Why this folder exists.** Until 2026-12-25 this service existed only inside the
Cloudflare dashboard's code editor. There was no repository, no diff anyone could
review, and no rollback except remembering what the editor held. The file here is
the deployed script, extracted unchanged from the Worker API and committed as-is:
53,050 bytes, sha256 `35bd0105fe5ecaace804029f…`. It is an esbuild bundle that
carries its own sourcemap, so the original `src/index.js` is readable at the bottom
of the file.

Live: `orders-api.asmaasakr1786.workers.dev` (Worker `orders-api`, account
`3992ac0d52f3fe63eb2b8d6b25b03432`). Not connected to Git — deploys are still made
by hand from the dashboard. The next step is to connect it, or to deploy this file
with wrangler, so the deployed code and this file cannot drift.

## What protects the admin

- `POST /admin/login` takes a site id and a password, verified with PBKDF2-SHA256
  (256-bit, salted, constant-time compare) against `sites.admin_hash`.
- On success it mints a 40-character random session token, stores it in the
  `sessions` table and sets it as `oa_sid`: HttpOnly, Secure, SameSite=Lax,
  12-hour expiry.
- Every admin request re-reads the session from D1 and checks its expiry, deleting
  it when stale. A request without a valid session is refused before any row is
  read or written.
- Status updates are scoped: `UPDATE orders SET status = ? WHERE id = ? AND site_id = ?`
  with the session's own site id.

There is no shared secret in a URL and no token in a link. The admin link is
`/admin?site=<site>`, which only names the site; it grants nothing without the
password.

## Known gaps

- No delete or archive endpoint. Orders are cancelled by setting
  `status = 'cancelled'`, which keeps the record and is the honest thing for an
  order book.
- `POST /v1/orders` is rate-limited per IP (30 per 10 minutes) but has no other
  abuse control; the site key identifies the shop and is public in the storefront.
