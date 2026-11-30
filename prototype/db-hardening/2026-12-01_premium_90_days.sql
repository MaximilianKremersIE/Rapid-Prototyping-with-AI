-- Premium lasts 90 days from unlocking (decision 13, 2026-12-01). Apply BEFORE publishing the code
-- that reads premium_until. Every statement is idempotent. premium_until NULL = unlocked before
-- this change, treated as no expiry, so existing demo accounts keep working.

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS premium_until timestamptz;

-- Browsers cannot change premium_until either (same rule as plan and plan_source).
CREATE OR REPLACE FUNCTION public.guard_profile_plan()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.plan := 'free';
      NEW.plan_source := NULL;
      NEW.premium_until := NULL;
    ELSIF NEW.plan IS DISTINCT FROM OLD.plan OR NEW.plan_source IS DISTINCT FROM OLD.plan_source
       OR NEW.premium_until IS DISTINCT FROM OLD.premium_until THEN
      RAISE EXCEPTION 'plan can only be changed by the server' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END $$;

-- Effective plan: 'premium' only while premium_until is empty or in the future.
CREATE OR REPLACE FUNCTION public.effective_plan(_user uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN plan = 'premium' AND (premium_until IS NULL OR premium_until > now())
              THEN 'premium' ELSE 'free' END
  FROM public.profiles WHERE user_id = _user
$$;
REVOKE ALL ON FUNCTION public.effective_plan(uuid) FROM PUBLIC, anon, authenticated;

-- The three caps from 2026-11-30_security_caps.sql, now using the effective plan.
CREATE OR REPLACE FUNCTION public.enforce_view_cap() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int; p text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('views:' || NEW.user_id::text));
  p := public.effective_plan(NEW.user_id);
  IF coalesce(p, 'free') = 'premium' THEN RETURN NEW; END IF;
  IF EXISTS (SELECT 1 FROM public.listing_views WHERE user_id = NEW.user_id AND property_code = NEW.property_code) THEN
    RETURN NEW;
  END IF;
  SELECT count(*) INTO n FROM public.listing_views WHERE user_id = NEW.user_id;
  IF n >= 3 THEN RAISE EXCEPTION 'free view cap reached' USING ERRCODE = '23514'; END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.bump_agent_usage(_user uuid, _day date) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p text; tot int; d int; m int; r int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('agent:' || _user::text));
  p := public.effective_plan(_user);
  SELECT coalesce(sum(count),0),
         coalesce(sum(count) FILTER (WHERE day = _day),0),
         coalesce(sum(count) FILTER (WHERE date_trunc('month', day) = date_trunc('month', _day)),0)
    INTO tot, d, m FROM public.agent_usage WHERE user_id = _user;
  IF coalesce(p,'free') = 'premium' THEN
    IF d >= 25 OR m >= 200 THEN RAISE EXCEPTION 'assistant cap reached' USING ERRCODE = '23514'; END IF;
  ELSIF tot >= 3 THEN
    RAISE EXCEPTION 'assistant cap reached' USING ERRCODE = '23514';
  END IF;
  INSERT INTO public.agent_usage(user_id, day, count) VALUES (_user, _day, 1)
  ON CONFLICT (user_id, day) DO UPDATE SET count = public.agent_usage.count + 1
  RETURNING count INTO r;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION public.favourites_fill_code() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c text; p text; n int;
BEGIN
  IF NEW.listing_id IS NULL THEN RAISE EXCEPTION 'listing_id required' USING ERRCODE = '23502'; END IF;
  SELECT property_code INTO c FROM public.listings WHERE public_id = NEW.listing_id;
  IF c IS NULL THEN RAISE EXCEPTION 'unknown listing' USING ERRCODE = '23503'; END IF;
  NEW.property_code := c;
  PERFORM pg_advisory_xact_lock(hashtext('fav:' || NEW.user_id::text));
  p := public.effective_plan(NEW.user_id);
  IF coalesce(p,'free') <> 'premium' THEN
    SELECT count(*) INTO n FROM public.favourites WHERE user_id = NEW.user_id;
    IF n >= 5 THEN RAISE EXCEPTION 'free favourites cap reached' USING ERRCODE = '23514'; END IF;
  END IF;
  RETURN NEW;
END $$;
