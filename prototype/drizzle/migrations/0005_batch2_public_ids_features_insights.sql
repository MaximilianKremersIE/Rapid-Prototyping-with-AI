-- 1. Opaque listing ids
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS public_id uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE public.listings ADD CONSTRAINT listings_public_id_key UNIQUE (public_id);

-- 3. Features
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS features jsonb;

-- Favourites reference public_id; property_code is filled server-side by a trigger.
ALTER TABLE public.favourites ADD COLUMN IF NOT EXISTS listing_id uuid;
UPDATE public.favourites f SET listing_id = l.public_id FROM public.listings l WHERE l.property_code = f.property_code AND f.listing_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS favourites_user_listing_idx ON public.favourites (user_id, listing_id);

CREATE OR REPLACE FUNCTION public.favourites_fill_code()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c text;
BEGIN
  IF NEW.listing_id IS NULL THEN RAISE EXCEPTION 'listing_id required' USING ERRCODE = '23502'; END IF;
  SELECT property_code INTO c FROM public.listings WHERE public_id = NEW.listing_id;
  IF c IS NULL THEN RAISE EXCEPTION 'unknown listing' USING ERRCODE = '23503'; END IF;
  NEW.property_code := c;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.favourites_fill_code() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS favourites_fill_code ON public.favourites;
CREATE TRIGGER favourites_fill_code BEFORE INSERT ON public.favourites FOR EACH ROW EXECUTE FUNCTION public.favourites_fill_code();

-- The browser may never read property_code.
REVOKE SELECT, INSERT, UPDATE ON public.favourites FROM authenticated;
GRANT SELECT (user_id, listing_id, created_at) ON public.favourites TO authenticated;
GRANT INSERT (user_id, listing_id) ON public.favourites TO authenticated;
GRANT DELETE ON public.favourites TO authenticated;
GRANT ALL ON public.favourites TO service_role;

-- listing_views becomes fully server-only.
DROP POLICY IF EXISTS "Own views read" ON public.listing_views;
REVOKE SELECT ON public.listing_views FROM authenticated, anon;

-- Feature extraction (single implementation, used by sync and backfill).
CREATE OR REPLACE FUNCTION public.listing_features(_desc text, _lift boolean, _exterior boolean, _ac boolean, _status text, _prev jsonb)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE
  d text := ' ' || translate(lower(coalesce(_desc, '')), 'áàéèíìóòúüñç', 'aaeeiioouunc') || ' ';
  r jsonb;
  negp text := '(sin|no|without|not|no tiene|no dispone de|no hay|no incluye)\s+(de\s+|a\s+|an?\s+|any\s+)?';
  defs text[] := ARRAY[
    'washer', 'lavadora|washing machine|washer', '',
    'dishwasher', 'lavavajillas|lava vajillas|dishwasher', '',
    'ac', 'aire acondicionado|a/c|air conditioning|air-conditioning|air conditioner|climatizacion|bomba de calor', '',
    'heating', 'calefaccion|heating|radiadores|suelo radiante', '',
    'furnished', 'amueblad[oa]s?|furnished|totalmente equipado', 'sin amueblar|sin muebles|unfurnished|no amueblad|not furnished',
    'terrace', 'terraza|terrazas|balcon|balcones|balcony|balconies|terrace', '',
    'pool', 'piscina|swimming pool|pool', '',
    'storage', 'trastero|storage room|storeroom', '',
    'doorman', 'portero|conserje|conserjeria|porteria|doorman|concierge', '',
    'pets', 'se admiten mascotas|admite mascotas|mascotas permitidas|acepta mascotas|se aceptan mascotas|pets allowed|pet friendly|pet-friendly|pets welcome|pets are allowed', 'no se admiten mascotas|no admite mascotas|no se aceptan mascotas|no acepta mascotas|no mascotas|sin mascotas|no pets|pets not allowed|pets are not allowed',
    'bills', 'gastos incluidos|suministros incluidos|facturas incluidas|bills included|utilities included|all bills', 'gastos no incluidos|suministros no incluidos|bills not included|bills are not included|utilities not included|no incluye gastos'
  ];
  i int; k text; pos text; neg text; hit boolean;
  api text;
BEGIN
  r := jsonb_build_object(
    'lift', jsonb_build_object('has', coalesce(_lift, false), 'source', CASE WHEN _lift IS NULL THEN 'none' ELSE 'idealista' END),
    'exterior', jsonb_build_object('has', coalesce(_exterior, false), 'source', CASE WHEN _exterior IS NULL THEN 'none' ELSE 'idealista' END),
    'goodCondition', jsonb_build_object('has', coalesce(_status IN ('good', 'newdevelopment'), false), 'source', CASE WHEN _status IS NULL THEN 'none' ELSE 'idealista' END)
  );
  FOREACH api IN ARRAY ARRAY['parking', 'video', 'tour3d', 'floorPlan'] LOOP
    r := r || jsonb_build_object(api, coalesce(_prev -> api, jsonb_build_object('has', false, 'source', 'none')));
  END LOOP;
  i := 1;
  WHILE i <= array_length(defs, 1) LOOP
    k := defs[i]; pos := defs[i + 1]; neg := defs[i + 2];
    hit := d ~ ('\m(' || pos || ')') AND NOT (d ~ (negp || '(' || pos || ')') OR (neg <> '' AND d ~ ('\m(' || neg || ')')));
    IF k = 'ac' AND coalesce(_ac, false) THEN
      r := r || jsonb_build_object(k, jsonb_build_object('has', true, 'source', 'idealista'));
    ELSE
      r := r || jsonb_build_object(k, jsonb_build_object('has', hit, 'source', CASE WHEN hit THEN 'description' ELSE 'none' END));
    END IF;
    i := i + 3;
  END LOOP;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION public.refresh_listing_features(_codes text[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int;
BEGIN
  UPDATE public.listings SET features = public.listing_features(description, has_lift, exterior, ac_confirmed, status, features)
  WHERE _codes IS NULL OR property_code = ANY(_codes);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.refresh_listing_features(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_listing_features(text[]) TO service_role;

-- Backfill features for existing rows.
UPDATE public.listings SET features = public.listing_features(description, has_lift, exterior, ac_confirmed, status, features);

-- 4. Neighbourhood data, server-only.
CREATE TABLE public.listing_insights (
  property_code text PRIMARY KEY REFERENCES public.listings(property_code) ON DELETE CASCADE,
  metro jsonb,
  bus jsonb,
  gym jsonb,
  supermarket jsonb,
  commute_tower_min integer,
  commute_molina_min integer,
  commute_done boolean NOT NULL DEFAULT false,
  lat double precision,
  lng double precision,
  computed_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.listing_insights TO service_role;
ALTER TABLE public.listing_insights ENABLE ROW LEVEL SECURITY;