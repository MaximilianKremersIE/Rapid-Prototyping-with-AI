// Pure neighbourhood-feel classifier (shared by the idealista sync and one-off reclassifications).
export type FeelKey = "lively" | "student" | "upscale" | "quiet" | "outer";

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const N_LIVELY = ["palacio", "sol", "embajadores", "lavapies", "cortes", "justicia", "chueca", "universidad", "malasana", "la latina"];
const N_STUDENT = ["arguelles", "ciudad universitaria", "gaztambide", "vallehermoso", "moncloa"];
const N_UPSCALE = ["recoletos", "goya", "lista", "castellana", "fuente del berro", "guindalera", "almagro", "el viso", "jeronimos", "ibiza", "nino jesus"];
const N_QUIET = ["aravaca", "trafalgar", "arapiles", "rios rosas", "castilla", "hispanoamerica", "nueva espana", "prosperidad", "ciudad jardin"];

const D_LIVELY = ["centro"];
const D_STUDENT = ["moncloa"];
const D_UPSCALE = ["salamanca"];
const D_QUIET = ["chamberi", "chamartin", "retiro", "tetuan", "arganzuela"];
const D_OUTER = [
  "usera", "latina", "carabanchel", "villaverde", "puente de vallecas", "villa de vallecas", "vallecas", "moratalaz",
  "vicalvaro", "san blas", "hortaleza", "barajas", "ciudad lineal", "fuencarral",
];

const has = (hay: string, list: string[]) =>
  list.some((k) => new RegExp(`(^|[^a-z])${k}([^a-z]|$)`).test(hay));

export function classifyFeel(neighborhood?: string | null, district?: string | null, municipality?: string | null): FeelKey {
  if (municipality && norm(municipality) !== "madrid") return "outer";
  const n = neighborhood ? norm(neighborhood) : "";
  const d = district ? norm(district) : "";
  if (n) {
    if (has(n, N_QUIET)) return "quiet";
    if (has(n, N_STUDENT)) return "student";
    if (has(n, N_UPSCALE)) return "upscale";
    if (has(n, N_LIVELY)) return "lively";
  }
  if (has(d, D_LIVELY)) return "lively";
  if (has(d, D_STUDENT)) return "student";
  if (has(d, D_UPSCALE)) return "upscale";
  if (has(d, D_QUIET)) return "quiet";
  if (has(d, D_OUTER)) return "outer";
  return "outer";
}
