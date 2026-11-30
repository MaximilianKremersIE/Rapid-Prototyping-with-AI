WITH x AS (
  SELECT property_code,
    lower(translate(coalesce(neighborhood,''),'ÁÉÍÓÚÑÜáéíóúñü','AEIOUNUaeiounu')) AS n,
    lower(translate(coalesce(district,''),'ÁÉÍÓÚÑÜáéíóúñü','AEIOUNUaeiounu')) AS d,
    lower(translate(coalesce(municipality,'madrid'),'ÁÉÍÓÚÑÜáéíóúñü','AEIOUNUaeiounu')) AS m
  FROM public.listings
)
UPDATE public.listings l SET feel = CASE
  WHEN x.m <> 'madrid' THEN 'outer'
  WHEN x.n ~ '(^|[^a-z])(aravaca|trafalgar|arapiles|rios rosas|castilla|hispanoamerica|nueva espana|prosperidad|ciudad jardin)([^a-z]|$)' THEN 'quiet'
  WHEN x.n ~ '(^|[^a-z])(arguelles|ciudad universitaria|gaztambide|vallehermoso|moncloa)([^a-z]|$)' THEN 'student'
  WHEN x.n ~ '(^|[^a-z])(recoletos|goya|lista|castellana|fuente del berro|guindalera|almagro|el viso|jeronimos|ibiza|nino jesus)([^a-z]|$)' THEN 'upscale'
  WHEN x.n ~ '(^|[^a-z])(palacio|sol|embajadores|lavapies|cortes|justicia|chueca|universidad|malasana|la latina)([^a-z]|$)' THEN 'lively'
  WHEN x.d ~ '(^|[^a-z])centro([^a-z]|$)' THEN 'lively'
  WHEN x.d ~ '(^|[^a-z])moncloa([^a-z]|$)' THEN 'student'
  WHEN x.d ~ '(^|[^a-z])salamanca([^a-z]|$)' THEN 'upscale'
  WHEN x.d ~ '(^|[^a-z])(chamberi|chamartin|retiro|tetuan|arganzuela)([^a-z]|$)' THEN 'quiet'
  ELSE 'outer' END
FROM x WHERE x.property_code = l.property_code;