// Isolated synthetic PostgreSQL data. PGLITE_MODULE points to a local package outside this repository.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { PGlite } = await import(process.env.PGLITE_MODULE || "@electric-sql/pglite");
const db = new PGlite();
try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create function public.is_admin() returns boolean language sql stable as
      $$ select coalesce(current_setting('app.test_user', true), '') = 'admin' $$;
  `);
  await db.exec(readFileSync("supabase/migrations/003_newsletter.sql", "utf8"));
  const testEmail = "newsletter-test@example.invalid";
  const call = async (confirmation, unsubscribe, ip = "ip-1") => (await db.query(
    "select public.newsletter_request($1,$2,$3,$4,$5,$6,$7) as ok",
    [testEmail, "/zh", "zh", "2026-12-07", confirmation, unsubscribe, ip],
  )).rows[0].ok;
  const action = async (type, hash, id = null, actor = null) => (await db.query(
    "select public.newsletter_apply($1,$2,$3,$4) as ok", [type, hash, id, actor],
  )).rows[0].ok;
  const status = async () => (await db.query("select status from public.newsletter_subscribers where email=$1", [testEmail])).rows[0].status;
  await db.exec("set role anon");
  await assert.rejects(db.query("select email from public.newsletter_subscribers"), /permission denied/);
  await assert.rejects(call("blocked", "blocked"), /permission denied/);
  await db.exec("set role authenticated");
  assert.deepEqual((await db.query("select email from public.newsletter_subscribers")).rows, []);
  await assert.rejects(action("confirm", "blocked"), /permission denied/);
  await db.exec("set role service_role");
  assert.equal(await call("hash-confirm-1", "hash-stop-1"), true);
  assert.equal(await status(), "pending");
  assert.equal(await call("hash-confirm-2", "hash-stop-2"), false);
  assert.equal(await action("confirm", "hash-confirm-2"), false);
  assert.equal(await action("confirm", "hash-confirm-1"), true);
  assert.equal(await action("confirm", "hash-confirm-1"), false);
  assert.equal(await status(), "confirmed");
  assert.equal(await call("hash-confirm-2", "hash-stop-2"), false);
  assert.equal(await action("unsubscribe", "hash-stop-1"), true);
  assert.equal(await action("unsubscribe", "hash-stop-1"), false);
  assert.equal(await status(), "unsubscribed");
  assert.equal(await call("hash-confirm-3", "hash-stop-3"), true);
  assert.equal(await status(), "pending");
  await db.query("update public.newsletter_subscribers set confirmation_expires_at=now() - interval '1 second'");
  assert.equal(await action("confirm", "hash-confirm-3"), false);
  const id = (await db.query("select id from public.newsletter_subscribers")).rows[0].id;
  assert.equal(await action("admin_unsubscribe", null, id, "00000000-0000-4000-a000-000000000001"), true);
  assert.equal(await status(), "unsubscribed");
  await db.query("update public.newsletter_rate_limits set hits=8 where ip_hash='ip-1'");
  assert.equal(await call("hash-confirm-4", "hash-stop-4"), false);
  await db.exec("set role authenticated");
  assert.deepEqual((await db.query("select email from public.newsletter_subscribers")).rows, []);
  assert.deepEqual((await db.query("select event from public.newsletter_events")).rows, []);
  await db.exec("set app.test_user = 'admin'");
  assert.equal((await db.query("select email from public.newsletter_subscribers")).rows[0].email, testEmail);
  assert.equal((await db.query("select event from public.newsletter_events")).rows.length, 5);
  await assert.rejects(db.query("select confirmation_hash from public.newsletter_subscribers"), /permission denied/);
  await assert.rejects(db.query("delete from public.newsletter_subscribers"), /permission denied/);
  console.log("Newsletter PostgreSQL: 24 assertions passed (ACL/RLS, duplicate, confirm, replay, unsubscribe, suppression, expiry, admin history, rate limit).");
} finally {
  await db.close();
}
