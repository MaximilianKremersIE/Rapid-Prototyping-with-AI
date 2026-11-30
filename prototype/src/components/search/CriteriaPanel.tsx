import * as SliderPrimitive from "@radix-ui/react-slider";
import type { ReactNode } from "react";
import type { Feel } from "@/data/listings";
import type { Amenity, Campus, Criteria, Near } from "@/lib/match";
import { defaultCriteria } from "@/lib/match";
import { FILTER_FEATURES } from "@/lib/features";
import type { SearchDict } from "@/i18n/search";
import { cn } from "@/lib/utils";

function Section({ label, children, note }: { label: string; children: ReactNode; note?: string }) {
  return (
    <div className="border-b border-border py-6 first:pt-0">
      <p className="label mb-4">{label}</p>
      {children}
      {note && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{note}</p>}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "border px-3 py-2 text-xs tracking-wide transition-all duration-300",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Range({
  value,
  min,
  max,
  step,
  onChange,
  label,
}: {
  value: number[];
  min: number;
  max: number;
  step: number;
  onChange: (v: number[]) => void;
  label: string;
}) {
  return (
    <SliderPrimitive.Root
      className="relative flex h-6 w-full touch-none select-none items-center"
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={onChange}
      minStepsBetweenThumbs={1}
    >
      <SliderPrimitive.Track className="relative h-px w-full grow bg-border">
        <SliderPrimitive.Range className="absolute h-full bg-foreground" />
      </SliderPrimitive.Track>
      {value.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={label}
          className="block h-4 w-4 rounded-full border border-foreground bg-background transition-transform duration-300 hover:scale-125 focus-visible:scale-125 focus-visible:outline-none"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function CriteriaPanel({
  c,
  set,
  s,
}: {
  c: Criteria;
  set: (c: Criteria) => void;
  s: SearchDict;
}) {
  const up = (p: Partial<Criteria>) => set({ ...c, ...p });
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="font-serif text-xl text-foreground">{s.filters}</p>
        <button onClick={() => set({ ...defaultCriteria, moveIn: c.moveIn, months: c.months, campus: c.campus })} className="link-underline text-xs text-muted-foreground hover:text-foreground">
          {s.reset}
        </button>
      </div>

      <Section label={s.budget}>
        <p className="mb-4 font-serif text-lg text-foreground">
          €{c.budget[0].toLocaleString("en")} – €{c.budget[1].toLocaleString("en")}
        </p>
        <Range label={s.budget} value={c.budget} min={500} max={4000} step={50} onChange={(v) => up({ budget: [v[0] ?? 500, v[1] ?? 4000] })} />
      </Section>

      <Section label={s.moveIn}>
        <input
          type="date"
          value={c.moveIn}
          onChange={(e) => up({ moveIn: e.target.value })}
          className="w-full border border-border bg-transparent px-3 py-2 text-sm text-foreground [color-scheme:dark] focus:border-foreground focus:outline-none"
        />
        <p className="label mb-3 mt-5">{s.stay}</p>
        <select
          value={c.months}
          onChange={(e) => up({ months: Number(e.target.value) })}
          className="w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {s.months(n)}
            </option>
          ))}
        </select>
      </Section>

      <Section label={s.bedrooms}>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4].map((n) => (
            <Chip key={n} active={c.bedrooms.includes(n)} onClick={() => up({ bedrooms: toggle(c.bedrooms, n) })}>
              {n === 0 ? s.studio : n === 4 ? "4+" : n}
            </Chip>
          ))}
        </div>
        <p className="label mb-3 mt-5">{s.baths}</p>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3].map((n) => (
            <Chip key={n} active={c.baths.includes(n)} onClick={() => up({ baths: toggle(c.baths, n) })}>
              {n === 3 ? "3+" : n}
            </Chip>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{s.bathsRoomNote}</p>
      </Section>

      <Section label={s.feel.label}>
        <div className="flex flex-wrap gap-2">
          {(["lively", "student", "upscale", "quiet", "outer"] as Feel[]).map((f) => (
            <Chip key={f} active={c.feels.includes(f)} onClick={() => up({ feels: toggle(c.feels, f) })}>
              {s.feel[f]}
            </Chip>
          ))}
        </div>
      </Section>

      <Section label={s.near.label}>
        <div className="flex flex-wrap gap-2">
          {(["gym", "supermarket", "metro"] as Near[]).map((n) => (
            <Chip key={n} active={c.near.includes(n)} onClick={() => up({ near: toggle(c.near, n) })}>
              {s.near[n]}
            </Chip>
          ))}
        </div>
      </Section>

      <Section label={s.amen.label} note={s.amenNote}>
        <div className="flex flex-wrap gap-2">
          {(FILTER_FEATURES as readonly Amenity[]).map((a) => (
            <Chip key={a} active={c.amenities.includes(a)} onClick={() => up({ amenities: toggle(c.amenities, a) })}>
              {s.amen[a]}
            </Chip>
          ))}
        </div>
      </Section>

      <Section label={s.campus.label}>
        <div className="flex flex-wrap gap-2">
          {(["tower", "molina", "both"] as Campus[]).map((k) => (
            <Chip key={k} active={c.campus === k} onClick={() => up({ campus: k })}>
              {s.campus[k]}
            </Chip>
          ))}
        </div>
      </Section>

      <Section label={s.maxCommute}>
        <p className="mb-4 font-serif text-lg text-foreground">{c.maxCommute} min</p>
        <Range label={s.maxCommute} value={[c.maxCommute]} min={10} max={60} step={5} onChange={(v) => up({ maxCommute: v[0] ?? 60 })} />
      </Section>
    </div>
  );
}
