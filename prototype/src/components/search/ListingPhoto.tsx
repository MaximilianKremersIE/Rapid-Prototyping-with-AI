import { useState } from "react";
import type { Listing } from "@/data/listings";
import { photoSrc } from "@/lib/photo";
import { cn } from "@/lib/utils";

/**
 * Real idealista photo. Tries a larger rendition first; if the image is still
 * low-resolution it's shown framed on a dark matte (never stretched beyond 1.5×).
 * Homes without a real photo (locked on the free plan) show a plain panel, never a stand-in photo.
 */
export function ListingPhoto({ l, className, imgClassName, illustrativeLabel }: { l: Listing; className?: string; imgClassName?: string; illustrativeLabel: string }) {
  const [src, setSrc] = useState(photoSrc(l));
  const [natural, setNatural] = useState<number | null>(null);
  if (!src)
    return (
      <div className={cn("relative flex items-center justify-center overflow-hidden bg-card", className)}>
        <span className="px-6 text-center text-[11px] tracking-wider text-muted-foreground">{illustrativeLabel}</span>
      </div>
    );
  const framed = !!l.thumbnail && natural !== null && natural < 600;

  return (
    <div className={cn("relative overflow-hidden bg-card", className)}>
      {framed && (
        <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl" />
      )}
      <div className={cn("relative flex h-full w-full items-center justify-center", framed && "p-4")}>
        <img
          src={src}
          alt=""
          loading="lazy"
          onLoad={(e) => setNatural(e.currentTarget.naturalWidth)}
          onError={() => {
            if (l.thumbnail && src !== l.thumbnail) setSrc(l.thumbnail);
          }}
          style={framed && natural ? { maxWidth: natural * 1.5 } : undefined}
          className={cn(
            framed ? "max-h-full w-auto border border-border object-contain shadow-2xl" : "h-full w-full object-cover",
            imgClassName,
          )}
        />
      </div>
    </div>
  );
}
