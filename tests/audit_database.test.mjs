import assert from 'node:assert/strict';
import { createDatabase } from './helpers/admin-db.mjs';

// Integration tests for Block 1 SQL remediation migration (20261229160000_audit_backend_fixes.sql).
const { db, ids } = await createDatabase();

async function as(role, user, aal = 'aal1') {
  await db.exec('RESET ROLE');
  await db.query("SELECT set_config('request.jwt.claims', $1, false)", [
    JSON.stringify({ role, sub: ids[user], aal, email: `${user}@example.test` }),
  ]);
  await db.exec(`SET ROLE ${role}`);
}

async function rpc(name, args = []) {
  const placeholders = args.map((_, i) => '$' + (i + 1)).join(',');
  return (await db.query(`SELECT public.${name}(${placeholders}) AS result`, args)).rows[0].result;
}

// 1. cosmito_config is editable by the owning authenticated user; role stays protected.
await as('authenticated', 'user');
await db.query("UPDATE public.profiles SET cosmito_config = $1::jsonb WHERE id = $2", [
  JSON.stringify({ name: 'Astro', archetype: 'astronauta' }),
  ids.user,
]);
const savedProfile = (await db.query('SELECT cosmito_config FROM public.profiles WHERE id = $1', [ids.user])).rows[0];
assert.equal(savedProfile.cosmito_config.name, 'Astro');
await assert.rejects(
  () => db.query("UPDATE public.profiles SET role = 'admin' WHERE id = $1", [ids.user]),
  /PROFILE_PROTECTED_FIELD/,
);

// 2. Expired credit_grants MUST NOT resurrect as a new beta grant; wallet cache reconciles to 0.
await db.exec('RESET ROLE');
await db.query('DELETE FROM public.credit_grants WHERE user_id = $1', [ids.user]);
await db.query(
  `INSERT INTO public.credit_grants (user_id, source_type, granted_credits, remaining_credits, starts_at, expires_at, priority)
   VALUES ($1, 'subscription', 50, 50, now() - interval '40 days', now() - interval '1 day', 20)`,
  [ids.user],
);
await db.query('UPDATE public.ai_credit_wallets SET balance = 50 WHERE user_id = $1', [ids.user]);
await as('service_role', 'user');
const expiredReserve = await rpc('run_ai_accounting', [
  ids.user,
  'reserve_ai_credits',
  { p_request_id: '30000000-0000-4000-8000-000000000001', p_action: 'chatbot', p_provider: 'openai', p_model: 'test' },
]);
assert.equal(expiredReserve.ok, false);
assert.equal(expiredReserve.code, 'INSUFFICIENT_CREDITS');
assert.equal(expiredReserve.balance, 0);
const grantsAfter = (await db.query('SELECT count(*)::int AS c FROM public.credit_grants WHERE user_id = $1', [ids.user])).rows[0].c;
assert.equal(grantsAfter, 1, 'Expired grant must not auto-migrate into a fresh beta grant');
const walletAfter = (await db.query('SELECT balance FROM public.ai_credit_wallets WHERE user_id = $1', [ids.user])).rows[0].balance;
assert.equal(walletAfter, 0, 'Wallet cache must reconcile to 0 when all grants expired');

// 3. refund_ai_usage ignores future-dated grants (starts_at > now()).
await db.exec('RESET ROLE');
await db.query(
  `INSERT INTO public.credit_grants (user_id, source_type, granted_credits, remaining_credits, starts_at, expires_at, priority)
   VALUES ($1, 'admin', 10, 10, now() - interval '1 hour', NULL, 50),
          ($1, 'promo', 25, 25, now() + interval '7 days', NULL, 40)`,
  [ids.user],
);
await as('service_role', 'user');
const reqFuture = '30000000-0000-4000-8000-000000000002';
const resFuture = await rpc('run_ai_accounting', [
  ids.user,
  'reserve_ai_credits',
  { p_request_id: reqFuture, p_action: 'chatbot', p_provider: 'openai', p_model: 'test' },
]);
assert.equal(resFuture.ok, true);
assert.equal(resFuture.balance, 9);
const refundFuture = await rpc('run_ai_accounting', [ids.user, 'refund_ai_usage', { p_request_id: reqFuture }]);
assert.equal(refundFuture.ok, true);
assert.equal(refundFuture.balance, 10, 'Future-dated grant must not be counted by refund_ai_usage');

// 4. Stale reservation auto-refund writes reconciled balance_after and refunded/rejected rows do not trip RATE_LIMITED.
await db.exec('RESET ROLE');
const staleReq = '30000000-0000-4000-8000-000000000003';
await db.query(
  `UPDATE public.ai_usage SET status = 'reserved', created_at = now() - interval '20 minutes' WHERE request_id = $1`,
  [reqFuture],
);
// Insert a brand-new stale reservation + ledger row to verify stale balance_after fix cleanly
await db.query(
  `INSERT INTO public.ai_usage (user_id, request_id, action, provider, model, credits, status, created_at)
   VALUES ($1, $2, 'chatbot', 'openai', 'test', 2, 'reserved', now() - interval '30 minutes')`,
  [ids.user, staleReq],
);
const activeGrantId = (
  await db.query(
    "SELECT id FROM public.credit_grants WHERE user_id = $1 AND source_type = 'admin' LIMIT 1",
    [ids.user],
  )
).rows[0].id;
await db.query('UPDATE public.credit_grants SET remaining_credits = 8 WHERE id = $1', [activeGrantId]);
await db.query('UPDATE public.ai_credit_wallets SET balance = 5 WHERE user_id = $1', [ids.user]); // intentionally stale
await db.query(
  `INSERT INTO public.credit_ledger (user_id, request_id, grant_id, event_type, credits_delta, balance_after, reason)
   VALUES ($1, $2, $3, 'reserve', -2, 8, 'Stale test reserve')`,
  [ids.user, staleReq, activeGrantId],
);
// Restore reqFuture back to refunded so only staleReq triggers
await db.query("UPDATE public.ai_usage SET status = 'refunded', created_at = now() WHERE request_id = $1", [reqFuture]);
// Add 10 recent refunded rows — must NOT trip RATE_LIMITED
for (let i = 0; i < 10; i += 1) {
  const id = `30000000-0000-4000-8000-00000000010${i}`;
  await db.query(
    `INSERT INTO public.ai_usage (user_id, request_id, action, provider, model, credits, status, created_at)
     VALUES ($1, $2, 'chatbot', 'openai', 'test', 1, 'refunded', now())`,
    [ids.user, id],
  );
}
await as('service_role', 'user');
const afterStale = await rpc('run_ai_accounting', [
  ids.user,
  'reserve_ai_credits',
  { p_request_id: '30000000-0000-4000-8000-000000000004', p_action: 'chatbot', p_provider: 'openai', p_model: 'test' },
]);
assert.equal(afterStale.ok, true, `Refunded rows must not trigger RATE_LIMITED; got ${JSON.stringify(afterStale)}`);
const staleRefundLedger = (
  await db.query(
    "SELECT balance_after FROM public.credit_ledger WHERE request_id = $1 AND event_type = 'refund'",
    [staleReq],
  )
).rows[0];
assert.equal(staleRefundLedger.balance_after, 10, 'Stale refund ledger entry must record reconciled balance_after');

// 5. plans.assign requires expiresAt when expires_with_cycle = TRUE; upgrade resets period start and issues new credits.
await as('authenticated', 'owner', 'aal2');
const currentSub = (await rpc('admin_cc_read', ['user', { id: ids.user }])).subscription;
await assert.rejects(
  () => rpc('admin_cc_write', [
    '40000000-0000-4000-8000-000000000001',
    'plans.assign',
    ids.user,
    { reason: 'Prueba plan sin expiracion', planCode: 'teacher', expectedUpdatedAt: currentSub?.updated_at || null },
  ]),
  /PERIOD_END_REQUIRED/,
);
const futureEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
const assignTeacher = await rpc('admin_cc_write', [
  '40000000-0000-4000-8000-000000000002',
  'plans.assign',
  ids.user,
  { reason: 'Asignacion teacher QA', planCode: 'teacher', expiresAt: futureEnd, expectedUpdatedAt: currentSub?.updated_at || null },
]);
assert.equal(assignTeacher.ok, true);
const teacherSub = (await rpc('admin_cc_read', ['user', { id: ids.user }])).subscription;
const balanceAfterTeacher = (await rpc('admin_cc_read', ['user', { id: ids.user }])).balance;
const assignPro = await rpc('admin_cc_write', [
  '40000000-0000-4000-8000-000000000003',
  'plans.assign',
  ids.user,
  { reason: 'Upgrade a pro en mismo ciclo', planCode: 'pro', expiresAt: futureEnd, expectedUpdatedAt: teacherSub.updated_at },
]);
assert.equal(assignPro.ok, true);
const balanceAfterPro = (await rpc('admin_cc_read', ['user', { id: ids.user }])).balance;
assert.ok(balanceAfterPro > balanceAfterTeacher, `Upgrade must issue new plan cycle credits (${balanceAfterTeacher} -> ${balanceAfterPro})`);

// Verify plan_code is in subscription source_id
await db.exec('RESET ROLE');
const subSources = (
  await db.query("SELECT source_id FROM public.credit_grants WHERE user_id = $1 AND source_type = 'subscription' AND metadata->>'plan_code' IN ('teacher','pro')", [ids.user])
).rows.map((r) => r.source_id);
assert.ok(subSources.some((s) => s.includes(':teacher:')), `Expected :teacher: in ${JSON.stringify(subSources)}`);
assert.ok(subSources.some((s) => s.includes(':pro:')), `Expected :pro: in ${JSON.stringify(subSources)}`);

// Verify direct browser/authenticated execution of reserve_ai_credits and refund_ai_usage remains revoked.
await as('authenticated', 'user');
await assert.rejects(() => rpc('reserve_ai_credits', ['30000000-0000-4000-8000-000000000099', 'chatbot', 'openai', 'x']), /permission denied/);
await assert.rejects(() => rpc('refund_ai_usage', ['30000000-0000-4000-8000-000000000099']), /permission denied/);

// 6. get_user_entitlements() blocks suspended accounts from receiving active paid entitlements.
assert.equal((await rpc('get_user_entitlements')).plan, 'pro');
await as('authenticated', 'owner', 'aal2');
await rpc('admin_cc_write', [
  '40000000-0000-4000-8000-000000000004',
  'users.restrict',
  ids.user,
  { reason: 'Suspension QA entitlements', state: 'suspended', version: 0 },
]);
await as('authenticated', 'user');
const suspendedEnt = await rpc('get_user_entitlements');
assert.equal(suspendedEnt.ok, false);
assert.equal(suspendedEnt.code, 'ACCOUNT_RESTRICTED');
assert.equal(suspendedEnt.plan, 'restricted');
assert.deepEqual(suspendedEnt.features, {});

await db.close();
console.log('Audit database: grant expiry, cosmito_config, refund starts_at, stale ledger, rate limit, plan upgrades and entitlements passed.');
