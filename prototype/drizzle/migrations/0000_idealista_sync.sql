CREATE TABLE public.listings (
  property_code text PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('room','flat')),
  price numeric NOT NULL,
  size_m2 numeric,
  bedrooms int,
  baths int,
  floor text,
  exterior boolean,
  has_lift boolean,
  status text,
  lat double precision,
  lng double precision,
  address text,
  show_address boolean DEFAULT true,
  district text,
  neighborhood text,
  municipality text,
  thumbnail text,
  num_photos int,
  url text,
  price_by_area numeric,
  ac_confirmed boolean NOT NULL DEFAULT false,
  tenant_gender text,
  smoking_allowed boolean,
  description text,
  feel text NOT NULL DEFAULT 'quiet',
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  last_seen_sync bigint,
  active boolean NOT NULL DEFAULT true,
  source text NOT NULL DEFAULT 'idealista'
);
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active listings" ON public.listings FOR SELECT TO anon, authenticated USING (active = true);

CREATE TABLE public.api_usage (
  month text PRIMARY KEY,
  requests_count int NOT NULL DEFAULT 0
);
GRANT ALL ON public.api_usage TO service_role;
ALTER TABLE public.api_usage ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.sync_log (
  id bigserial PRIMARY KEY,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  requests_used int NOT NULL DEFAULT 0,
  listings_found int,
  listings_new int,
  listings_inactive int,
  success boolean NOT NULL DEFAULT false,
  error text,
  trigger text
);
GRANT ALL ON public.sync_log TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.sync_log_id_seq TO service_role;
ALTER TABLE public.sync_log ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.idealista_token (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  access_token text NOT NULL,
  expires_at timestamptz NOT NULL
);
GRANT ALL ON public.idealista_token TO service_role;
ALTER TABLE public.idealista_token ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.reserve_idealista_request(_cap int)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m text := to_char(now() AT TIME ZONE 'Europe/Madrid', 'YYYY-MM'); c int;
BEGIN
  INSERT INTO api_usage(month, requests_count) VALUES (m, 0) ON CONFLICT (month) DO NOTHING;
  UPDATE api_usage SET requests_count = requests_count + 1
    WHERE month = m AND requests_count < _cap RETURNING requests_count INTO c;
  RETURN COALESCE(c, -1);
END $$;
REVOKE ALL ON FUNCTION public.reserve_idealista_request(int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_idealista_request(int) TO service_role;