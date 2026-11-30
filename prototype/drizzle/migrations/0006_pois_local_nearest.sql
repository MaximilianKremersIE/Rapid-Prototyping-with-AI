CREATE TABLE public.pois (
  id bigserial PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('metro','bus','gym','supermarket')),
  name text NOT NULL DEFAULT '',
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  osm_id text NOT NULL UNIQUE,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.pois TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.pois_id_seq TO service_role;
ALTER TABLE public.pois ENABLE ROW LEVEL SECURITY;
CREATE INDEX pois_kind_idx ON public.pois (kind);
CREATE INDEX pois_lat_lng_idx ON public.pois (lat, lng);

CREATE OR REPLACE FUNCTION public.nearest_pois(_lat double precision, _lng double precision, _radius double precision DEFAULT 2000)
RETURNS TABLE(kind text, name text, lat double precision, lng double precision, dist_m double precision)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH box AS (
    SELECT _radius / 111320.0 AS dlat, _radius / (111320.0 * cos(radians(_lat))) AS dlng
  ), c AS (
    SELECT p.kind, p.name, p.lat, p.lng,
      2 * 6371000 * asin(sqrt(
        power(sin(radians(p.lat - _lat) / 2), 2) +
        cos(radians(_lat)) * cos(radians(p.lat)) * power(sin(radians(p.lng - _lng) / 2), 2)
      )) AS dist_m
    FROM public.pois p, box
    WHERE p.lat BETWEEN _lat - box.dlat AND _lat + box.dlat
      AND p.lng BETWEEN _lng - box.dlng AND _lng + box.dlng
  )
  SELECT DISTINCT ON (c.kind) c.kind, c.name, c.lat, c.lng, c.dist_m
  FROM c WHERE c.dist_m <= _radius
  ORDER BY c.kind, c.dist_m;
$$;
REVOKE ALL ON FUNCTION public.nearest_pois(double precision, double precision, double precision) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.nearest_pois(double precision, double precision, double precision) TO service_role;