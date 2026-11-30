-- Security hardening found by the 2026-11-30 agent review (see specs/security-review-2026-11-30.md).
-- Applied directly to the live Lovable Cloud database on 2026-11-30 through the Lovable database
-- connector, because the app code can only be republished from Lovable. Kept outside drizzle/migrations
-- so it does not break Lovable's migration journal. Every statement is idempotent.

-- S1. Free view cap (3 homes) enforced atomically in the database, so parallel requests cannot
--     unlock more homes. openListing already turns an insert error into "Could not record view.".
CREATE OR REPLACE FUNCTION public.enforce_view_cap() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int; p text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('views:' || NEW.user_id::text));
  SELECT plan INTO p FROM public.profiles WHERE user_id = NEW.user_id;
  IF coalesce(p, 'free') = 'premium' THEN RETURN NEW; END IF;
  IF EXISTS (SELECT 1 FROM public.listing_views WHERE user_id = NEW.user_id AND property_code = NEW.property_code) THEN
    RETURN NEW; -- re-opening a home already unlocked; the unique key handles the duplicate
  END IF;
  SELECT count(*) INTO n FROM public.listing_views WHERE user_id = NEW.user_id;
  IF n >= 3 THEN RAISE EXCEPTION 'free view cap reached' USING ERRCODE = '23514'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enforce_view_cap() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS listing_views_cap ON public.listing_views;
CREATE TRIGGER listing_views_cap BEFORE INSERT ON public.listing_views
  FOR EACH ROW EXECUTE FUNCTION public.enforce_view_cap();

-- S4. AI question caps (free: 3 in total; premium: 25 a day, 200 a month) enforced atomically
--     inside the existing usage counter, so parallel questions cannot exceed them.
CREATE OR REPLACE FUNCTION public.bump_agent_usage(_user uuid, _day date) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p text; tot int; d int; m int; r int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('agent:' || _user::text));
  SELECT plan INTO p FROM public.profiles WHERE user_id = _user;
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
REVOKE ALL ON FUNCTION public.bump_agent_usage(uuid, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_agent_usage(uuid, date) TO service_role;

-- S5. Free favourites cap (5) enforced in the database, not only in the browser.
CREATE OR REPLACE FUNCTION public.favourites_fill_code() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c text; p text; n int;
BEGIN
  IF NEW.listing_id IS NULL THEN RAISE EXCEPTION 'listing_id required' USING ERRCODE = '23502'; END IF;
  SELECT property_code INTO c FROM public.listings WHERE public_id = NEW.listing_id;
  IF c IS NULL THEN RAISE EXCEPTION 'unknown listing' USING ERRCODE = '23503'; END IF;
  NEW.property_code := c;
  PERFORM pg_advisory_xact_lock(hashtext('fav:' || NEW.user_id::text));
  SELECT plan INTO p FROM public.profiles WHERE user_id = NEW.user_id;
  IF coalesce(p,'free') <> 'premium' THEN
    SELECT count(*) INTO n FROM public.favourites WHERE user_id = NEW.user_id;
    IF n >= 5 THEN RAISE EXCEPTION 'free favourites cap reached' USING ERRCODE = '23514'; END IF;
  END IF;
  RETURN NEW;
END $$;

-- S13. The keyword feature extractor is internal; browsers must not call it over RPC.
REVOKE EXECUTE ON FUNCTION public.listing_features FROM PUBLIC, anon, authenticated;

-- S8. Bound the size of saved answers (they are sent to the AI). Largest today: 380 bytes.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_answers_size;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_answers_size CHECK (pg_column_size(answers) < 8192);
