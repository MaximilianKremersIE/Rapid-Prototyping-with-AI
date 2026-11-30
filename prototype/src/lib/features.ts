// Shared (browser-safe) feature keys. Values are computed in the database (listing_features)
// from idealista fields and description keywords.
export type FeatureSource = "idealista" | "description" | "none";
export type Features = Partial<Record<FeatureKey, { has: boolean; source: FeatureSource }>>;

export const FEATURE_KEYS = [
  "washer",
  "dishwasher",
  "ac",
  "heating",
  "furnished",
  "terrace",
  "pool",
  "storage",
  "doorman",
  "pets",
  "bills",
  "lift",
  "exterior",
  "parking",
  "goodCondition",
  "video",
  "tour3d",
  "floorPlan",
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];

/** Features a student can require in the filters (homes with has=false are excluded). */
export const FILTER_FEATURES = ["washer", "ac", "furnished", "dishwasher", "heating", "terrace", "lift", "parking", "pets", "bills"] as const;
export type Amenity = (typeof FILTER_FEATURES)[number];
