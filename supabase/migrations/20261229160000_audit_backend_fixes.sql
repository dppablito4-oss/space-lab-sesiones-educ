-- Immutable audit remediation migration for Supabase web backend.
-- Fixes:
--   1. Prevent expired credit_grants from resurrecting as beta grants in reserve_ai_credits;
--      reconcile wallet cache, fix stale-refund ledger balance_after, and exclude
--      refunded/rejected rows from rate-limit window.
--   2. Filter starts_at <= now() and remaining_credits > 0 in refund_ai_usage balance sums.
--   3. Allow users to update their own profiles.cosmito_config while keeping all other
--      fields protected (including blocking admin self-promotion).
--   4. Bound public.ai_usage scan in private.cc_accounting_core under advisory lock and add
--      missing indexes for ai_usage, sesiones, and credit_ledger; match partial index
--      idx_credit_grants_user_remaining in admin_cc_read.
--   5. Validate expiresAt when expires_with_cycle = TRUE and reset current_period_start on
--      plan changes in admin_cc_write (plans.assign); lock wallet FOR UPDATE and include
--      plan_code in v_source_id in issue_subscription_cycle_credits.
--   6. Enforce account_is_active() in get_user_entitlements().

BEGIN;

-- 1. reserve_ai_credits: no expired-grant resurrection, reconciled stale refunds, accurate rate limit
CREATE OR REPLACE FUNCTION public.reserve_ai_credits(
    p_request_id UUID,
    p_action TEXT,
    p_provider TEXT,
    p_model TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_wallet public.ai_credit_wallets%ROWTYPE;
    v_plan_code TEXT := 'free';
    v_policy public.ai_quota_policies%ROWTYPE;
    v_cost INTEGER;
    v_recent_requests INTEGER;
    v_concurrent_requests INTEGER;
    v_daily_credits INTEGER;
    v_existing_status TEXT;
    v_stale_record RECORD;
    v_stale_ledger RECORD;
    v_stale_found BOOLEAN := FALSE;
    v_stale_request_ids UUID[] := '{}'::uuid[];
    v_reconciled_balance INTEGER := 0;
    v_remaining_needed INTEGER;
    v_grant RECORD;
    v_deduct_amount INTEGER;
    v_total_available_grants INTEGER := 0;
    v_has_any_grants BOOLEAN := FALSE;
    v_new_balance INTEGER := 0;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'AUTH_REQUIRED');
    END IF;
    IF p_request_id IS NULL THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'INVALID_REQUEST_ID');
    END IF;

    SELECT * INTO v_wallet
    FROM public.ai_credit_wallets
    WHERE user_id = v_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        INSERT INTO public.ai_credit_wallets (user_id, plan_id, balance)
        SELECT v_user_id, id, monthly_credits
        FROM public.ai_plans
        WHERE id = 'free'
        ON CONFLICT (user_id) DO NOTHING;

        SELECT * INTO v_wallet
        FROM public.ai_credit_wallets
        WHERE user_id = v_user_id
        FOR UPDATE;
    END IF;

    -- Commercial plan is resolved from subscriptions, never from the wallet cache.
    SELECT subscription.plan_code
    INTO v_plan_code
    FROM public.subscriptions AS subscription
    JOIN public.subscription_plans AS plan ON plan.code = subscription.plan_code
    WHERE subscription.user_id = v_user_id
      AND subscription.status IN ('trialing', 'active')
      AND (
          subscription.current_period_end IS NULL
          OR subscription.current_period_end > timezone('utc'::text, now())
      )
      AND plan.active = TRUE
    ORDER BY subscription.updated_at DESC
    LIMIT 1;

    v_plan_code := COALESCE(v_plan_code, 'free');

    SELECT * INTO v_policy
    FROM public.ai_quota_policies
    WHERE plan_code = v_plan_code
      AND active = TRUE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'PLAN_DISABLED',
            'planId', v_plan_code
        );
    END IF;

    SELECT status INTO v_existing_status
    FROM public.ai_usage
    WHERE user_id = v_user_id AND request_id = p_request_id;
    IF FOUND THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'DUPLICATE_REQUEST',
            'status', v_existing_status,
            'balance', v_wallet.balance
        );
    END IF;

    -- Release stale reservations (>15 min) before checking concurrency.
    FOR v_stale_record IN
        SELECT id, request_id, credits
        FROM public.ai_usage
        WHERE user_id = v_user_id
          AND status = 'reserved'
          AND created_at < timezone('utc'::text, now()) - INTERVAL '15 minutes'
        FOR UPDATE
    LOOP
        v_stale_found := TRUE;
        v_stale_request_ids := array_append(v_stale_request_ids, v_stale_record.request_id);

        FOR v_stale_ledger IN
            SELECT reserve_entry.grant_id, abs(reserve_entry.credits_delta) AS refund_credits
            FROM public.credit_ledger AS reserve_entry
            WHERE reserve_entry.user_id = v_user_id
              AND reserve_entry.request_id = v_stale_record.request_id
              AND reserve_entry.event_type = 'reserve'
              AND reserve_entry.credits_delta < 0
              AND NOT EXISTS (
                  SELECT 1
                  FROM public.credit_ledger AS refund_entry
                  WHERE refund_entry.user_id = reserve_entry.user_id
                    AND refund_entry.request_id = reserve_entry.request_id
                    AND refund_entry.grant_id IS NOT DISTINCT FROM reserve_entry.grant_id
                    AND refund_entry.event_type = 'refund'
              )
        LOOP
            IF v_stale_ledger.grant_id IS NOT NULL THEN
                UPDATE public.credit_grants
                SET remaining_credits = remaining_credits + v_stale_ledger.refund_credits,
                    updated_at = timezone('utc'::text, now())
                WHERE id = v_stale_ledger.grant_id;
            END IF;

            INSERT INTO public.credit_ledger (
                user_id, request_id, grant_id, event_type,
                credits_delta, balance_after, reason
            )
            VALUES (
                v_user_id,
                v_stale_record.request_id,
                v_stale_ledger.grant_id,
                'refund',
                v_stale_ledger.refund_credits,
                0,
                'Expiracion automatica de reserva obsoleta (>15 min)'
            );
        END LOOP;

        UPDATE public.ai_usage
        SET status = 'refunded', completed_at = timezone('utc'::text, now())
        WHERE id = v_stale_record.id;
    END LOOP;

    -- Reconcile wallet and stale-refund ledger snapshots before returning on any limit.
    IF v_stale_found THEN
        SELECT COALESCE(SUM(remaining_credits), 0)::INTEGER
        INTO v_reconciled_balance
        FROM public.credit_grants
        WHERE user_id = v_user_id
          AND remaining_credits > 0
          AND starts_at <= timezone('utc'::text, now())
          AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()));

        UPDATE public.credit_ledger
        SET balance_after = v_reconciled_balance
        WHERE user_id = v_user_id
          AND request_id = ANY(v_stale_request_ids)
          AND event_type = 'refund';

        UPDATE public.ai_credit_wallets
        SET balance = v_reconciled_balance,
            updated_at = timezone('utc'::text, now())
        WHERE user_id = v_user_id
        RETURNING * INTO v_wallet;
    END IF;

    SELECT credits INTO v_cost
    FROM public.ai_action_costs
    WHERE action = p_action AND enabled = TRUE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'UNKNOWN_ACTION',
            'balance', v_wallet.balance
        );
    END IF;

    -- Exclude refunded/rejected attempts so provider fallbacks do not falsely trip RATE_LIMITED.
    SELECT count(*)::INTEGER INTO v_recent_requests
    FROM public.ai_usage
    WHERE user_id = v_user_id
      AND status NOT IN ('refunded', 'rejected')
      AND created_at >= timezone('utc'::text, now()) - INTERVAL '1 minute';
    IF v_recent_requests >= v_policy.requests_per_minute THEN
        INSERT INTO public.ai_usage (
            user_id, request_id, action, provider, model, credits, status, completed_at
        )
        VALUES (
            v_user_id, p_request_id, p_action, p_provider, p_model,
            v_cost, 'rejected', timezone('utc'::text, now())
        );
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'RATE_LIMITED',
            'balance', v_wallet.balance
        );
    END IF;

    SELECT count(*)::INTEGER INTO v_concurrent_requests
    FROM public.ai_usage
    WHERE user_id = v_user_id
      AND status = 'reserved';
    IF v_concurrent_requests >= v_policy.max_concurrent_requests THEN
        INSERT INTO public.ai_usage (
            user_id, request_id, action, provider, model, credits, status, completed_at
        )
        VALUES (
            v_user_id, p_request_id, p_action, p_provider, p_model,
            v_cost, 'rejected', timezone('utc'::text, now())
        );
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'CONCURRENT_LIMIT_REACHED',
            'balance', v_wallet.balance
        );
    END IF;

    SELECT COALESCE(sum(credits), 0)::INTEGER INTO v_daily_credits
    FROM public.ai_usage
    WHERE user_id = v_user_id
      AND status IN ('reserved', 'success')
      AND created_at >= date_trunc('day', timezone('utc'::text, now()));
    IF v_daily_credits + v_cost > v_policy.daily_credit_limit THEN
        INSERT INTO public.ai_usage (
            user_id, request_id, action, provider, model, credits, status, completed_at
        )
        VALUES (
            v_user_id, p_request_id, p_action, p_provider, p_model,
            v_cost, 'rejected', timezone('utc'::text, now())
        );
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'DAILY_LIMIT_REACHED',
            'balance', v_wallet.balance
        );
    END IF;

    SELECT COALESCE(SUM(remaining_credits), 0)::INTEGER INTO v_total_available_grants
    FROM public.credit_grants
    WHERE user_id = v_user_id
      AND remaining_credits > 0
      AND starts_at <= timezone('utc'::text, now())
      AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()));

    SELECT EXISTS (
        SELECT 1 FROM public.credit_grants WHERE user_id = v_user_id
    ) INTO v_has_any_grants;

    -- Auto-migrate legacy wallet balances only when the user has never had any credit_grants row.
    IF v_total_available_grants = 0 AND v_wallet.balance > 0 AND NOT v_has_any_grants THEN
        INSERT INTO public.credit_grants (
            user_id, source_type, granted_credits, remaining_credits, priority, metadata
        )
        VALUES (
            v_user_id, 'beta', v_wallet.balance, v_wallet.balance,
            50, '{"auto_migrated": true}'::jsonb
        );
        v_total_available_grants := v_wallet.balance;
    ELSIF v_has_any_grants AND v_wallet.balance IS DISTINCT FROM v_total_available_grants THEN
        -- Reconcile stale wallet cache (e.g. when grants expired) without resurrecting credits.
        UPDATE public.ai_credit_wallets
        SET balance = v_total_available_grants,
            updated_at = timezone('utc'::text, now())
        WHERE user_id = v_user_id
        RETURNING * INTO v_wallet;
    END IF;

    IF v_total_available_grants < v_cost THEN
        INSERT INTO public.ai_usage (
            user_id, request_id, action, provider, model, credits, status, completed_at
        )
        VALUES (
            v_user_id, p_request_id, p_action, p_provider, p_model,
            v_cost, 'rejected', timezone('utc'::text, now())
        );
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'INSUFFICIENT_CREDITS',
            'balance', v_total_available_grants,
            'required', v_cost
        );
    END IF;

    v_remaining_needed := v_cost;

    FOR v_grant IN
        SELECT id, remaining_credits
        FROM public.credit_grants
        WHERE user_id = v_user_id
          AND remaining_credits > 0
          AND starts_at <= timezone('utc'::text, now())
          AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()))
        ORDER BY priority ASC, expires_at ASC NULLS LAST, created_at ASC
        FOR UPDATE
    LOOP
        EXIT WHEN v_remaining_needed <= 0;
        v_deduct_amount := LEAST(v_grant.remaining_credits, v_remaining_needed);

        UPDATE public.credit_grants
        SET remaining_credits = remaining_credits - v_deduct_amount,
            updated_at = timezone('utc'::text, now())
        WHERE id = v_grant.id;

        v_remaining_needed := v_remaining_needed - v_deduct_amount;

        INSERT INTO public.credit_ledger (
            user_id, request_id, grant_id, event_type,
            credits_delta, balance_after, reason
        )
        VALUES (
            v_user_id,
            p_request_id,
            v_grant.id,
            'reserve',
            -v_deduct_amount,
            v_total_available_grants - (v_cost - v_remaining_needed),
            'Reserva de creditos para ' || p_action
        );
    END LOOP;

    SELECT COALESCE(SUM(remaining_credits), 0)::INTEGER INTO v_new_balance
    FROM public.credit_grants
    WHERE user_id = v_user_id
      AND remaining_credits > 0
      AND starts_at <= timezone('utc'::text, now())
      AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()));

    UPDATE public.ai_credit_wallets
    SET balance = v_new_balance,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = v_user_id;

    UPDATE public.credit_ledger
    SET balance_after = v_new_balance
    WHERE user_id = v_user_id
      AND request_id = p_request_id
      AND event_type = 'reserve';

    INSERT INTO public.ai_usage (
        user_id, request_id, action, provider, model, credits, status
    )
    VALUES (
        v_user_id, p_request_id, p_action, p_provider, p_model, v_cost, 'reserved'
    );

    RETURN jsonb_build_object(
        'ok', TRUE,
        'code', 'RESERVED',
        'credits', v_cost,
        'balance', v_new_balance,
        'planId', v_plan_code
    );
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_ai_credits(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_ai_credits(UUID, TEXT, TEXT, TEXT) TO service_role;

-- 2. refund_ai_usage: exclude future-dated grants (starts_at > now()) from spendable balance
CREATE OR REPLACE FUNCTION public.refund_ai_usage(p_request_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_usage public.ai_usage%ROWTYPE;
    v_wallet public.ai_credit_wallets%ROWTYPE;
    v_ledger_entry RECORD;
    v_new_balance INTEGER;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'AUTH_REQUIRED');
    END IF;

    SELECT * INTO v_wallet FROM public.ai_credit_wallets
    WHERE user_id = v_user_id FOR UPDATE;

    SELECT * INTO v_usage FROM public.ai_usage
    WHERE user_id = v_user_id AND request_id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'USAGE_NOT_FOUND');
    END IF;

    IF v_usage.status = 'refunded' THEN
        SELECT COALESCE(SUM(remaining_credits), 0)::INTEGER INTO v_new_balance
        FROM public.credit_grants
        WHERE user_id = v_user_id
          AND remaining_credits > 0
          AND starts_at <= timezone('utc'::text, now())
          AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()));
        RETURN jsonb_build_object('ok', TRUE, 'code', 'ALREADY_REFUNDED', 'balance', v_new_balance);
    END IF;

    IF v_usage.status <> 'reserved' THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'INVALID_USAGE_STATE', 'status', v_usage.status);
    END IF;

    FOR v_ledger_entry IN
        SELECT grant_id, abs(credits_delta) AS refund_amount
        FROM public.credit_ledger
        WHERE user_id = v_user_id
          AND request_id = p_request_id
          AND event_type = 'reserve'
          AND credits_delta < 0
    LOOP
        IF v_ledger_entry.grant_id IS NOT NULL THEN
            UPDATE public.credit_grants
            SET remaining_credits = remaining_credits + v_ledger_entry.refund_amount,
                updated_at = timezone('utc'::text, now())
            WHERE id = v_ledger_entry.grant_id;
        END IF;

        INSERT INTO public.credit_ledger (
            user_id, request_id, grant_id, event_type, credits_delta, balance_after, reason
        )
        VALUES (
            v_user_id,
            p_request_id,
            v_ledger_entry.grant_id,
            'refund',
            v_ledger_entry.refund_amount,
            0,
            'Reembolso por fallo en solicitud ' || v_usage.action
        );
    END LOOP;

    SELECT COALESCE(SUM(remaining_credits), 0)::INTEGER INTO v_new_balance
    FROM public.credit_grants
    WHERE user_id = v_user_id
      AND remaining_credits > 0
      AND starts_at <= timezone('utc'::text, now())
      AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()));

    UPDATE public.credit_ledger
    SET balance_after = v_new_balance
    WHERE user_id = v_user_id AND request_id = p_request_id AND event_type = 'refund';

    UPDATE public.ai_credit_wallets
    SET balance = v_new_balance,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = v_user_id;

    UPDATE public.ai_usage
    SET status = 'refunded', completed_at = timezone('utc'::text, now())
    WHERE id = v_usage.id;

    RETURN jsonb_build_object('ok', TRUE, 'code', 'REFUNDED', 'balance', v_new_balance);
END;
$$;

REVOKE ALL ON FUNCTION public.refund_ai_usage(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_ai_usage(UUID) TO service_role;

-- 3. check_profile_protected_update: permit cosmito_config while keeping admin self-promotion blocked
CREATE OR REPLACE FUNCTION public.check_profile_protected_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RETURN NEW; END IF;
 IF OLD.id IS DISTINCT FROM auth.uid() OR
  (to_jsonb(NEW)-ARRAY['username','institucion','dre','ugel','docente','director','nivel','cosmito_config']) IS DISTINCT FROM
  (to_jsonb(OLD)-ARRAY['username','institucion','dre','ugel','docente','director','nivel','cosmito_config']) THEN
  RAISE EXCEPTION 'PROFILE_PROTECTED_FIELD' USING ERRCODE='42501';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.check_profile_protected_update() FROM PUBLIC,anon,authenticated;

-- 4. Missing indexes & bounded accounting scan under advisory lock
CREATE INDEX IF NOT EXISTS idx_ai_usage_created_at
    ON public.ai_usage (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sesiones_user_saved
    ON public.sesiones (user_id, last_saved DESC)
    WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_credit_ledger_user_request
    ON public.credit_ledger (user_id, request_id)
    WHERE request_id IS NOT NULL;

CREATE OR REPLACE FUNCTION private.cc_accounting_core(p_user_id uuid, p_operation text, p_payload jsonb DEFAULT '{}'::jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, public, private AS $$
DECLARE
    limits private.beta_limits%ROWTYPE;
    day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'America/Bogota') AT TIME ZONE 'America/Bogota';
    used integer;
    concurrent integer;
    estimated numeric;
    cost integer;
BEGIN
    IF current_setting('request.jwt.claims',true)::jsonb->>'role' IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Backend accounting only' USING ERRCODE='42501';
    END IF;
    IF p_operation='reserve_ai_credits' AND NOT EXISTS (
        SELECT 1 FROM public.ai_usage WHERE request_id=(p_payload->>'p_request_id')::uuid AND user_id=p_user_id
    ) THEN
        -- Serializes the global check and the atomic reservation across accounts.
        PERFORM pg_advisory_xact_lock(hashtext('spacelab-beta-reservations'));
        SELECT * INTO STRICT limits FROM private.beta_limits WHERE singleton;
        SELECT COALESCE(sum(credits) FILTER (WHERE created_at>=day_start AND
                (status='success' OR (status='reserved' AND created_at>now()-interval '10 minutes'))),0),
            count(*) FILTER (WHERE status='reserved' AND created_at>now()-interval '10 minutes'),
            COALESCE(sum(provider_cost_usd) FILTER (WHERE status='success' AND created_at>=day_start),0)
        INTO used, concurrent, estimated
        FROM public.ai_usage
        WHERE created_at >= LEAST(day_start, now() - interval '10 minutes');
        SELECT credits INTO cost FROM public.ai_action_costs WHERE action=p_payload->>'p_action' AND enabled;
        IF used+COALESCE(cost,0)>limits.daily_credits OR estimated>=limits.daily_estimated_usd THEN
            RETURN jsonb_build_object('ok',false,'code','BETA_BUDGET_REACHED');
        END IF;
        IF concurrent>=limits.max_concurrent THEN
            RETURN jsonb_build_object('ok',false,'code','BETA_BUSY');
        END IF;
    END IF;
    RETURN private.run_ai_accounting_core(p_user_id,p_operation,p_payload);
END;
$$;
REVOKE ALL ON FUNCTION private.cc_accounting_core(uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.cc_accounting_core(uuid,text,jsonb) TO service_role;

-- Match partial index idx_credit_grants_user_remaining in admin_cc_read
CREATE OR REPLACE FUNCTION public.admin_cc_read(p_resource text,p_query jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public,private AS $$
DECLARE result jsonb; items jsonb; total bigint; target uuid;
 lim integer:=LEAST(GREATEST(COALESCE((p_query->>'limit')::integer,25),1),100);
 off integer:=LEAST(GREATEST(COALESCE((p_query->>'offset')::integer,0),0),100000);
 search text:=left(COALESCE(p_query->>'search',''),128);
 since timestamptz:=now()-make_interval(days=>LEAST(GREATEST(COALESCE((p_query->>'days')::integer,30),1),366));
BEGIN
 IF p_resource='overview' THEN
  PERFORM public.admin_cc_authorize('overview.read');
  SELECT jsonb_build_object('users',(SELECT count(*) FROM auth.users),
   'registrations',(SELECT count(*) FROM auth.users WHERE created_at>=since),
   'generations',count(*),'successful',count(*) FILTER(WHERE status='success'),
   'failed',count(*) FILTER(WHERE status IN('refunded','rejected')),
   'credits',COALESCE(sum(credits) FILTER(WHERE status='success'),0),
   'reportedCostUsd',sum(provider_cost_usd) FILTER(WHERE input_tokens IS NOT NULL AND output_tokens IS NOT NULL AND status='success'),
   'telemetrySamples',count(*) FILTER(WHERE input_tokens IS NOT NULL AND output_tokens IS NOT NULL AND status='success'),
   'activeUsers',NULL,'revenue',NULL,'since',since) INTO result FROM public.ai_usage WHERE created_at>=since;
  RETURN result;
 ELSIF p_resource='users' THEN
  PERFORM public.admin_cc_authorize('users.read');
  WITH rows AS (
   SELECT p.id,p.email,p.username,p.role,u.created_at,u.last_sign_in_at,
    CASE WHEN c.expires_at<=now() THEN 'active' ELSE COALESCE(c.state,'active') END AS state,
    COALESCE(s.plan_code,'free') AS plan_code,
    COALESCE((SELECT sum(g.remaining_credits) FROM public.credit_grants g WHERE g.user_id=p.id
      AND g.remaining_credits>0 AND g.starts_at<=now() AND (g.expires_at IS NULL OR g.expires_at>now())),0)::integer AS balance,
    count(*) OVER() AS total_count
   FROM public.profiles p JOIN auth.users u ON u.id=p.id
   LEFT JOIN private.admin_account_controls c ON c.user_id=p.id
   LEFT JOIN public.subscriptions s ON s.user_id=p.id AND s.status IN('active','trialing') AND (s.current_period_end IS NULL OR s.current_period_end>now())
   WHERE (search='' OR p.email ILIKE '%'||search||'%' OR COALESCE(p.username,'') ILIKE '%'||search||'%' OR p.id::text=search)
   ORDER BY u.created_at DESC,p.id LIMIT lim OFFSET off
  ) SELECT COALESCE(jsonb_agg(to_jsonb(rows)-'total_count'),'[]'),COALESCE(max(total_count),0) INTO items,total FROM rows;
  IF total=0 AND off>0 THEN SELECT count(*) INTO total FROM public.profiles p WHERE
   search='' OR p.email ILIKE '%'||search||'%' OR COALESCE(p.username,'') ILIKE '%'||search||'%' OR p.id::text=search; END IF;
 ELSIF p_resource='credits' THEN
  PERFORM public.admin_cc_authorize('credits.read');
  WITH rows AS (SELECT p.id,p.email,
   COALESCE((SELECT sum(remaining_credits) FROM public.credit_grants WHERE user_id=p.id AND remaining_credits>0 AND starts_at<=now()
    AND (expires_at IS NULL OR expires_at>now())),0) AS balance,count(*) OVER() total_count
   FROM public.profiles p WHERE search='' OR p.email ILIKE '%'||search||'%' OR p.id::text=search
   ORDER BY p.id LIMIT lim OFFSET off)
   SELECT COALESCE(jsonb_agg(to_jsonb(rows)-'total_count'),'[]'),COALESCE(max(total_count),0) INTO items,total FROM rows;
  IF total=0 AND off>0 THEN SELECT count(*) INTO total FROM public.profiles p WHERE search='' OR p.email ILIKE '%'||search||'%' OR p.id::text=search; END IF;
 ELSIF p_resource='creditAccount' THEN
  PERFORM public.admin_cc_authorize('credits.read'); target:=(p_query->>'id')::uuid;
  SELECT jsonb_build_object('id',p.id,'email',p.email,'balance',COALESCE((SELECT sum(remaining_credits) FROM public.credit_grants WHERE user_id=p.id
   AND remaining_credits>0 AND starts_at<=now() AND (expires_at IS NULL OR expires_at>now())),0),'ledger',
   (SELECT COALESCE(jsonb_agg(x),'[]') FROM (SELECT event_type,credits_delta,balance_after,reason,created_at FROM public.credit_ledger
    WHERE user_id=p.id ORDER BY created_at DESC LIMIT 20) x)) INTO result FROM public.profiles p WHERE p.id=target;
  IF result IS NULL THEN RAISE EXCEPTION 'USER_NOT_FOUND' USING ERRCODE='22023'; END IF;
  RETURN result;
 ELSIF p_resource='user' THEN
  PERFORM public.admin_cc_authorize('users.read'); target:=(p_query->>'id')::uuid;
  SELECT jsonb_build_object('id',p.id,'email',p.email,'username',p.username,'role',p.role,
   'controls',COALESCE((SELECT to_jsonb(c)-'updated_by' FROM private.admin_account_controls c WHERE c.user_id=p.id),'{"state":"active","version":0}'::jsonb),
   'subscription',(SELECT to_jsonb(s)-'provider_customer_id'-'provider_subscription_id' FROM public.subscriptions s WHERE s.user_id=p.id),
   'balance',COALESCE((SELECT sum(g.remaining_credits) FROM public.credit_grants g WHERE g.user_id=p.id AND g.remaining_credits>0 AND g.starts_at<=now() AND (g.expires_at IS NULL OR g.expires_at>now())),0),
   'ledger',CASE WHEN public.admin_cc_has_permission('credits.read') THEN (SELECT COALESCE(jsonb_agg(x),'[]') FROM
     (SELECT event_type,credits_delta,balance_after,reason,created_at FROM public.credit_ledger WHERE user_id=p.id ORDER BY created_at DESC LIMIT 20) x) ELSE NULL END)
  INTO result FROM public.profiles p WHERE p.id=target;
  IF result IS NULL THEN RAISE EXCEPTION 'USER_NOT_FOUND' USING ERRCODE='22023'; END IF;
  RETURN result;
 ELSIF p_resource='plans' THEN
  PERFORM public.admin_cc_authorize('plans.read');
  SELECT COALESCE(jsonb_agg(to_jsonb(p) ORDER BY p.code),'[]') INTO items FROM public.subscription_plans p;
 ELSIF p_resource='quotas' THEN
  PERFORM public.admin_cc_authorize('plans.read');
  SELECT COALESCE(jsonb_agg(to_jsonb(q) ORDER BY q.plan_code),'[]') INTO items FROM public.ai_quota_policies q;
 ELSIF p_resource='generations' THEN
  PERFORM public.admin_cc_authorize('ai.read');
  WITH rows AS (SELECT request_id,user_id,action,provider,model,credits,status,created_at,completed_at,
    input_tokens,output_tokens,provider_cost_usd,latency_ms,error_code,count(*) OVER() total_count
    FROM public.ai_usage WHERE created_at>=since ORDER BY created_at DESC,id DESC LIMIT lim OFFSET off)
   SELECT COALESCE(jsonb_agg(to_jsonb(rows)-'total_count'),'[]'),COALESCE(max(total_count),0) INTO items,total FROM rows;
  IF total=0 AND off>0 THEN SELECT count(*) INTO total FROM public.ai_usage WHERE created_at>=since; END IF;
 ELSIF p_resource='audit' THEN
  PERFORM public.admin_cc_authorize('audit.read');
  WITH rows AS (SELECT *,count(*) OVER() total_count FROM private.admin_audit_events WHERE created_at>=since
    ORDER BY created_at DESC,id DESC LIMIT lim OFFSET off)
   SELECT COALESCE(jsonb_agg(to_jsonb(rows)-'total_count'),'[]'),COALESCE(max(total_count),0) INTO items,total FROM rows;
  IF total=0 AND off>0 THEN SELECT count(*) INTO total FROM private.admin_audit_events WHERE created_at>=since; END IF;
 ELSIF p_resource='runtime' THEN
  PERFORM public.admin_cc_authorize('ai.read');
  SELECT jsonb_build_object('aiEnabled',r.ai_enabled,'message',r.message,'version',r.version,
    'dailyCredits',b.daily_credits,'maxConcurrent',b.max_concurrent,'dailyEstimatedUsd',b.daily_estimated_usd,
    'signupsEnabled',b.signups_enabled,'signupsPerHour',b.signups_per_hour,'signupsPerDay',b.signups_per_day,
    'signupsPerIpHour',b.signups_per_ip_hour,'environmentOverrides','Additional deploy-time limits may apply')
  INTO result FROM private.admin_runtime r CROSS JOIN private.beta_limits b WHERE r.singleton AND b.singleton;
  RETURN result;
 ELSIF p_resource='operators' THEN
  PERFORM public.admin_cc_authorize('operators.manage');
  SELECT COALESCE(jsonb_agg(to_jsonb(o)),'[]') INTO items FROM private.admin_operator_roles o;
 ELSE RAISE EXCEPTION 'UNKNOWN_ADMIN_RESOURCE' USING ERRCODE='22023';
 END IF;
 RETURN jsonb_build_object('items',items,'total',COALESCE(total,jsonb_array_length(items)),'limit',lim,'offset',off);
END $$;
REVOKE ALL ON FUNCTION public.admin_cc_read(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.admin_cc_read(text,jsonb) TO authenticated;

-- 5. admin_cc_write (plans.assign) & issue_subscription_cycle_credits
CREATE OR REPLACE FUNCTION public.admin_cc_write(p_request_id uuid,p_action text,p_target uuid,p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public,private AS $$
DECLARE permission text; allowed text[]; op private.admin_operations%ROWTYPE; v_result jsonb;
 reason text:=trim(p_payload->>'reason'); old_balance integer; new_balance integer; delta integer;
 current_version integer; before_state jsonb; plan public.subscription_plans%ROWTYPE; sub public.subscriptions%ROWTYPE;
 v_expires_at timestamptz; v_expires_with_cycle boolean;
BEGIN
 permission:=CASE p_action WHEN 'credits.adjust' THEN 'credits.adjust' WHEN 'users.restrict' THEN 'users.restrict'
  WHEN 'plans.assign' THEN 'plans.assign' WHEN 'quotas.update' THEN 'quotas.write' WHEN 'runtime.update' THEN 'ai.configure'
  WHEN 'operators.assign' THEN 'operators.manage' END;
 IF permission IS NULL THEN RAISE EXCEPTION 'UNKNOWN_ADMIN_ACTION' USING ERRCODE='22023'; END IF;
 PERFORM public.admin_cc_authorize(permission,true);
 IF p_request_id IS NULL OR jsonb_typeof(p_payload)<>'object' OR octet_length(p_payload::text)>8192
  OR reason IS NULL OR char_length(reason)<8 OR char_length(reason)>300 THEN RAISE EXCEPTION 'INVALID_ADMIN_INPUT' USING ERRCODE='22023'; END IF;
 allowed:=CASE p_action
  WHEN 'credits.adjust' THEN ARRAY['reason','delta','expectedBalance']
  WHEN 'users.restrict' THEN ARRAY['reason','state','restrictAi','freezeCredits','expiresAt','version']
  WHEN 'plans.assign' THEN ARRAY['reason','planCode','expiresAt','expectedUpdatedAt']
  WHEN 'quotas.update' THEN ARRAY['reason','planCode','requestsPerMinute','dailyCredits','maxConcurrent','expectedUpdatedAt']
  WHEN 'runtime.update' THEN ARRAY['reason','aiEnabled','message','version','dailyCredits','maxConcurrent','dailyEstimatedUsd','signupsEnabled','signupsPerHour','signupsPerDay','signupsPerIpHour']
  WHEN 'operators.assign' THEN ARRAY['reason','role','expiresAt','remove'] END;
 IF EXISTS(SELECT 1 FROM jsonb_object_keys(p_payload) k WHERE NOT k=ANY(allowed)) THEN
  RAISE EXCEPTION 'UNKNOWN_ADMIN_FIELD' USING ERRCODE='22023'; END IF;
 INSERT INTO private.admin_operations(request_id,actor,action,parameters)
 VALUES(p_request_id,auth.uid(),p_action,jsonb_build_object('target',p_target,'payload',p_payload)) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT op FROM private.admin_operations WHERE request_id=p_request_id FOR UPDATE;
 IF op.actor<>auth.uid() OR op.action<>p_action OR op.parameters<>jsonb_build_object('target',p_target,'payload',p_payload) THEN
  RAISE EXCEPTION 'IDEMPOTENCY_CONFLICT' USING ERRCODE='22023'; END IF;
 IF op.result IS NOT NULL THEN RETURN op.result||'{"replayed":true}'::jsonb; END IF;
 IF p_action IN('credits.adjust','users.restrict','plans.assign','operators.assign') AND
  (p_target IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_target)) THEN
  RAISE EXCEPTION 'USER_NOT_FOUND' USING ERRCODE='22023'; END IF;
 IF p_action='credits.adjust' THEN
  delta:=(p_payload->>'delta')::integer;
  IF delta IS NULL OR delta=0 OR abs(delta::bigint)>100000 THEN RAISE EXCEPTION 'INVALID_CREDIT_DELTA' USING ERRCODE='22023'; END IF;
  PERFORM 1 FROM public.ai_credit_wallets WHERE user_id=p_target FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'WALLET_NOT_FOUND' USING ERRCODE='22023'; END IF;
  SELECT COALESCE(sum(remaining_credits),0)::integer INTO old_balance FROM public.credit_grants
   WHERE user_id=p_target AND remaining_credits>0 AND starts_at<=now() AND (expires_at IS NULL OR expires_at>now());
  IF (p_payload->>'expectedBalance')::integer IS DISTINCT FROM old_balance THEN RAISE EXCEPTION 'STALE_BALANCE' USING ERRCODE='40001'; END IF;
  new_balance:=old_balance+delta;
  IF new_balance<0 OR new_balance>1000000 THEN RAISE EXCEPTION 'INVALID_CREDIT_BALANCE' USING ERRCODE='22023'; END IF;
  v_result:=private.cc_set_credits_core(p_target,new_balance,reason);
  IF v_result->>'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'CREDIT_UPDATE_REJECTED'; END IF;
 ELSIF p_action='users.restrict' THEN
  IF p_target=auth.uid() OR EXISTS(SELECT 1 FROM public.profiles WHERE id=p_target AND role='superadmin') THEN
   RAISE EXCEPTION 'PROTECTED_OWNER' USING ERRCODE='42501'; END IF;
  IF (EXISTS(SELECT 1 FROM public.profiles WHERE id=p_target AND role='admin') OR EXISTS(SELECT 1 FROM private.admin_operator_roles WHERE user_id=p_target AND (expires_at IS NULL OR expires_at>now())))
   AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='superadmin') THEN
   RAISE EXCEPTION 'PROTECTED_OPERATOR' USING ERRCODE='42501'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext(p_target::text));
  SELECT to_jsonb(c),c.version INTO before_state,current_version FROM private.admin_account_controls c WHERE user_id=p_target FOR UPDATE;
  IF COALESCE(current_version,0) IS DISTINCT FROM (p_payload->>'version')::integer THEN RAISE EXCEPTION 'STALE_CONTROL' USING ERRCODE='40001'; END IF;
  IF nullif(p_payload->>'expiresAt','')::timestamptz<=now() THEN RAISE EXCEPTION 'INVALID_EXPIRATION' USING ERRCODE='22023'; END IF;
  INSERT INTO private.admin_account_controls(user_id,state,restrict_ai,freeze_credits,expires_at,reason,updated_by)
  VALUES(p_target,p_payload->>'state',COALESCE((p_payload->>'restrictAi')::boolean,false),COALESCE((p_payload->>'freezeCredits')::boolean,false),nullif(p_payload->>'expiresAt','')::timestamptz,reason,auth.uid())
  ON CONFLICT(user_id) DO UPDATE SET state=EXCLUDED.state,restrict_ai=EXCLUDED.restrict_ai,freeze_credits=EXCLUDED.freeze_credits,
    expires_at=EXCLUDED.expires_at,reason=EXCLUDED.reason,updated_by=EXCLUDED.updated_by,version=admin_account_controls.version+1;
  v_result:=jsonb_build_object('ok',true,'previous',before_state,'state',p_payload->>'state');
 ELSIF p_action='plans.assign' THEN
  SELECT * INTO STRICT plan FROM public.subscription_plans WHERE code=p_payload->>'planCode' AND active;
  PERFORM pg_advisory_xact_lock(hashtext(p_target::text));
  SELECT * INTO sub FROM public.subscriptions WHERE user_id=p_target FOR UPDATE;
  IF sub.provider IS NOT NULL AND sub.provider<>'manual' THEN RAISE EXCEPTION 'PAYMENT_PROVIDER_MANAGED' USING ERRCODE='22023'; END IF;
  IF sub.updated_at IS DISTINCT FROM nullif(p_payload->>'expectedUpdatedAt','')::timestamptz THEN RAISE EXCEPTION 'STALE_SUBSCRIPTION' USING ERRCODE='40001'; END IF;
  v_expires_at := nullif(p_payload->>'expiresAt','')::timestamptz;
  IF v_expires_at <= now() THEN RAISE EXCEPTION 'INVALID_EXPIRATION' USING ERRCODE='22023'; END IF;
  SELECT expires_with_cycle INTO v_expires_with_cycle
  FROM public.subscription_credit_policies
  WHERE plan_code = plan.code AND active = TRUE;
  IF COALESCE(v_expires_with_cycle, FALSE) AND v_expires_at IS NULL THEN
   RAISE EXCEPTION 'PERIOD_END_REQUIRED' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.subscriptions(user_id,plan_code,status,provider,current_period_start,current_period_end)
  VALUES(p_target,plan.code,'active','manual',now(),v_expires_at)
  ON CONFLICT(user_id) DO UPDATE SET
    plan_code=EXCLUDED.plan_code,
    status='active',
    current_period_start=CASE
      WHEN subscriptions.plan_code IS DISTINCT FROM EXCLUDED.plan_code THEN now()
      ELSE subscriptions.current_period_start
    END,
    current_period_end=EXCLUDED.current_period_end,
    updated_at=now();
  v_result:=jsonb_build_object('ok',true,'planCode',plan.code,'previousPlan',sub.plan_code);
 ELSIF p_action='quotas.update' THEN
  SELECT to_jsonb(q) INTO before_state FROM public.ai_quota_policies q WHERE plan_code=p_payload->>'planCode' FOR UPDATE;
  IF NOT COALESCE(((p_payload->>'requestsPerMinute')::integer BETWEEN 1 AND 1000 AND (p_payload->>'dailyCredits')::integer BETWEEN 1 AND 10000
    AND (p_payload->>'maxConcurrent')::integer BETWEEN 1 AND 20),false) THEN RAISE EXCEPTION 'INVALID_QUOTA' USING ERRCODE='22023'; END IF;
  UPDATE public.ai_quota_policies SET requests_per_minute=(p_payload->>'requestsPerMinute')::integer,daily_credit_limit=(p_payload->>'dailyCredits')::integer,
   max_concurrent_requests=(p_payload->>'maxConcurrent')::integer,updated_at=now()
   WHERE plan_code=p_payload->>'planCode' AND updated_at=(p_payload->>'expectedUpdatedAt')::timestamptz;
  IF NOT FOUND THEN RAISE EXCEPTION 'STALE_QUOTA' USING ERRCODE='40001'; END IF;
  v_result:=jsonb_build_object('ok',true,'previous',before_state,'current',
   (SELECT to_jsonb(q) FROM public.ai_quota_policies q WHERE plan_code=p_payload->>'planCode'));
 ELSIF p_action='runtime.update' THEN
  SELECT jsonb_build_object('runtime',to_jsonb(r),'limits',to_jsonb(b)-'ip_salt') INTO before_state
   FROM private.admin_runtime r CROSS JOIN private.beta_limits b WHERE r.singleton AND b.singleton FOR UPDATE;
  IF NOT COALESCE(((p_payload->>'dailyCredits')::integer BETWEEN 1 AND 100000 AND (p_payload->>'maxConcurrent')::integer BETWEEN 1 AND 50
   AND (p_payload->>'dailyEstimatedUsd')::numeric BETWEEN 0.01 AND 1000 AND (p_payload->>'signupsPerHour')::integer BETWEEN 1 AND 10000
   AND (p_payload->>'signupsPerDay')::integer BETWEEN 1 AND 100000 AND (p_payload->>'signupsPerIpHour')::integer BETWEEN 1 AND 1000),false)
   OR length(COALESCE(p_payload->>'message',''))>300 THEN RAISE EXCEPTION 'INVALID_RUNTIME_LIMIT' USING ERRCODE='22023'; END IF;
  UPDATE private.admin_runtime SET ai_enabled=(p_payload->>'aiEnabled')::boolean,message=COALESCE(p_payload->>'message',''),version=version+1
   WHERE singleton AND version=(p_payload->>'version')::integer;
  IF NOT FOUND THEN RAISE EXCEPTION 'STALE_CONFIG' USING ERRCODE='40001'; END IF;
  UPDATE private.beta_limits SET daily_credits=(p_payload->>'dailyCredits')::integer,max_concurrent=(p_payload->>'maxConcurrent')::integer,
   daily_estimated_usd=(p_payload->>'dailyEstimatedUsd')::numeric,signups_enabled=(p_payload->>'signupsEnabled')::boolean,
   signups_per_hour=(p_payload->>'signupsPerHour')::integer,signups_per_day=(p_payload->>'signupsPerDay')::integer,
   signups_per_ip_hour=(p_payload->>'signupsPerIpHour')::integer WHERE singleton;
  v_result:=jsonb_build_object('ok',true,'previous',before_state,'current',
   (SELECT jsonb_build_object('runtime',to_jsonb(r),'limits',to_jsonb(b)-'ip_salt')
    FROM private.admin_runtime r CROSS JOIN private.beta_limits b WHERE r.singleton AND b.singleton));
 ELSIF p_action='operators.assign' THEN
  IF nullif(p_payload->>'expiresAt','')::timestamptz<=now() THEN RAISE EXCEPTION 'INVALID_EXPIRATION' USING ERRCODE='22023'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='superadmin') OR p_target=auth.uid() THEN RAISE EXCEPTION 'OWNER_REQUIRED' USING ERRCODE='42501'; END IF;
  IF p_payload->>'role' NOT IN('support','finance','analyst','auditor') THEN RAISE EXCEPTION 'INVALID_OPERATOR_ROLE' USING ERRCODE='22023'; END IF;
  IF COALESCE((p_payload->>'remove')::boolean,false) THEN
   DELETE FROM private.admin_operator_roles WHERE user_id=p_target AND role=p_payload->>'role';
  ELSE
   INSERT INTO private.admin_operator_roles(user_id,role,expires_at,granted_by)
   VALUES(p_target,p_payload->>'role',nullif(p_payload->>'expiresAt','')::timestamptz,auth.uid())
   ON CONFLICT(user_id,role) DO UPDATE SET expires_at=EXCLUDED.expires_at,granted_by=EXCLUDED.granted_by;
  END IF;
  v_result:=jsonb_build_object('ok',true,'role',p_payload->>'role');
 END IF;
 UPDATE private.admin_operations SET result=v_result WHERE request_id=p_request_id;
 INSERT INTO private.admin_audit_events(request_id,actor,action,target,reason,changes)
 VALUES(p_request_id,auth.uid(),p_action,p_target,reason,v_result);
 RETURN v_result;
END $$;
REVOKE ALL ON FUNCTION public.admin_cc_write(uuid,text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.admin_cc_write(uuid,text,uuid,jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.issue_subscription_cycle_credits(
    p_subscription_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_subscription public.subscriptions%ROWTYPE;
    v_policy public.subscription_credit_policies%ROWTYPE;
    v_source_id TEXT;
    v_expires_at TIMESTAMPTZ;
    v_grant_id UUID;
    v_grant_created BOOLEAN := FALSE;
    v_balance INTEGER := 0;
BEGIN
    IF p_subscription_id IS NULL THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'INVALID_SUBSCRIPTION_ID');
    END IF;

    SELECT * INTO v_subscription
    FROM public.subscriptions
    WHERE id = p_subscription_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'SUBSCRIPTION_NOT_FOUND');
    END IF;

    IF v_subscription.status NOT IN ('trialing', 'active') THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'SUBSCRIPTION_INACTIVE',
            'status', v_subscription.status
        );
    END IF;

    IF v_subscription.current_period_end IS NOT NULL
       AND v_subscription.current_period_end <= timezone('utc'::text, now()) THEN
        RETURN jsonb_build_object('ok', FALSE, 'code', 'SUBSCRIPTION_EXPIRED');
    END IF;

    SELECT * INTO v_policy
    FROM public.subscription_credit_policies
    WHERE plan_code = v_subscription.plan_code
      AND active = TRUE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'CREDIT_POLICY_NOT_FOUND',
            'plan', v_subscription.plan_code
        );
    END IF;

    IF v_policy.credits_per_cycle <= 0 THEN
        RETURN jsonb_build_object(
            'ok', TRUE,
            'code', 'NO_CYCLE_CREDITS',
            'plan', v_subscription.plan_code
        );
    END IF;

    IF v_policy.expires_with_cycle AND v_subscription.current_period_end IS NULL THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'PERIOD_END_REQUIRED',
            'plan', v_subscription.plan_code
        );
    END IF;

    -- Lock wallet before issuing grants or computing the balance snapshot so concurrent
    -- reservations/refunds cannot overwrite each other.
    INSERT INTO public.ai_credit_wallets (user_id, plan_id, balance)
    VALUES (v_subscription.user_id, 'free', 0)
    ON CONFLICT (user_id) DO NOTHING;

    PERFORM 1
    FROM public.ai_credit_wallets
    WHERE user_id = v_subscription.user_id
    FOR UPDATE;

    -- Include plan_code so mid-cycle upgrades issue the new plan's credits cleanly.
    v_source_id := v_subscription.id::text || ':' || v_subscription.plan_code || ':' || to_char(
        v_subscription.current_period_start AT TIME ZONE 'UTC',
        'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'
    );
    v_expires_at := CASE
        WHEN v_policy.expires_with_cycle THEN v_subscription.current_period_end
        ELSE NULL
    END;

    INSERT INTO public.credit_grants (
        user_id,
        source_type,
        source_id,
        granted_credits,
        remaining_credits,
        starts_at,
        expires_at,
        priority,
        metadata
    )
    VALUES (
        v_subscription.user_id,
        'subscription',
        v_source_id,
        v_policy.credits_per_cycle,
        v_policy.credits_per_cycle,
        v_subscription.current_period_start,
        v_expires_at,
        20,
        jsonb_build_object(
            'subscription_id', v_subscription.id,
            'plan_code', v_subscription.plan_code,
            'period_start', v_subscription.current_period_start,
            'period_end', v_subscription.current_period_end
        )
    )
    ON CONFLICT (source_type, source_id)
        WHERE source_type = 'subscription' AND source_id IS NOT NULL
    DO NOTHING
    RETURNING id INTO v_grant_id;

    v_grant_created := v_grant_id IS NOT NULL;

    IF NOT v_grant_created THEN
        SELECT id INTO v_grant_id
        FROM public.credit_grants
        WHERE source_type = 'subscription'
          AND source_id = v_source_id;
    END IF;

    SELECT COALESCE(SUM(remaining_credits), 0)::INTEGER
    INTO v_balance
    FROM public.credit_grants
    WHERE user_id = v_subscription.user_id
      AND remaining_credits > 0
      AND starts_at <= timezone('utc'::text, now())
      AND (expires_at IS NULL OR expires_at > timezone('utc'::text, now()));

    UPDATE public.ai_credit_wallets
    SET balance = v_balance,
        updated_at = timezone('utc'::text, now())
    WHERE user_id = v_subscription.user_id;

    IF v_grant_created THEN
        INSERT INTO public.credit_ledger (
            user_id,
            grant_id,
            event_type,
            credits_delta,
            balance_after,
            reason
        )
        VALUES (
            v_subscription.user_id,
            v_grant_id,
            'grant',
            v_policy.credits_per_cycle,
            v_balance,
            format(
                'Creditos de suscripcion %s para ciclo %s',
                v_subscription.plan_code,
                v_subscription.current_period_start
            )
        );
    END IF;

    RETURN jsonb_build_object(
        'ok', TRUE,
        'code', CASE WHEN v_grant_created THEN 'CYCLE_GRANT_CREATED' ELSE 'CYCLE_GRANT_EXISTS' END,
        'grantId', v_grant_id,
        'plan', v_subscription.plan_code,
        'credits', v_policy.credits_per_cycle,
        'balance', v_balance,
        'periodStart', v_subscription.current_period_start,
        'periodEnd', v_subscription.current_period_end
    );
END;
$$;

REVOKE ALL ON FUNCTION public.issue_subscription_cycle_credits(UUID)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_subscription_cycle_credits(UUID)
TO service_role;

-- 6. get_user_entitlements: deny paid entitlements for suspended/restricted accounts
CREATE OR REPLACE FUNCTION public.get_user_entitlements()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_plan_code TEXT := 'free';
    v_features JSONB;
BEGIN
    IF v_user_id IS NOT NULL AND NOT public.account_is_active() THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'code', 'ACCOUNT_RESTRICTED',
            'plan', 'restricted',
            'features', '{}'::jsonb
        );
    END IF;

    IF v_user_id IS NOT NULL THEN
        SELECT s.plan_code
        INTO v_plan_code
        FROM public.subscriptions AS s
        JOIN public.subscription_plans AS p ON p.code = s.plan_code
        WHERE s.user_id = v_user_id
          AND s.status IN ('trialing', 'active')
          AND (s.current_period_end IS NULL OR s.current_period_end > timezone('utc'::text, now()))
          AND p.active = TRUE
        ORDER BY s.updated_at DESC
        LIMIT 1;

        v_plan_code := COALESCE(v_plan_code, 'free');
    END IF;

    SELECT jsonb_object_agg(feature_key, enabled)
    INTO v_features
    FROM public.plan_entitlements
    WHERE plan_code = v_plan_code;

    RETURN jsonb_build_object(
        'ok', TRUE,
        'plan', CASE WHEN v_user_id IS NULL THEN 'anonymous' ELSE v_plan_code END,
        'features', COALESCE(v_features, '{}'::jsonb)
    );
END;
$$;

REVOKE ALL ON FUNCTION public.get_user_entitlements() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_entitlements() TO authenticated, service_role;

COMMIT;
