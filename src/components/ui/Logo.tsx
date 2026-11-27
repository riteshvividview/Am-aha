/**
 * The real AM AHA wordmark (అం అః with the wave-and-dot motif).
 * variant "light" = white letters, for dark backgrounds · "dark" = brown letters, for light backgrounds.
 * Plain <img> with srcset (not next/image) so it can paint inside the server-rendered loader immediately.
 */
const SRC = {
  light: { w: 1821, h: 624 },
  dark: { w: 1904, h: 627 },
} as const;

export default function Logo({
  variant,
  className = "",
  alt = "AM AHA",
  priority = false,
  sizes = "200px",
}: {
  variant: keyof typeof SRC;
  className?: string;
  alt?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const base = `/assets/logo/amaha-logo-${variant}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- must render in SSR loader with no JS
    <img
      src={`${base}-480.webp`}
      srcSet={`${base}-480.webp 480w, ${base}.webp 1400w`}
      sizes={sizes}
      width={SRC[variant].w}
      height={SRC[variant].h}
      alt={alt}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      loading={priority ? "eager" : "lazy"}
      className={`h-auto select-none ${className}`}
      draggable={false}
    />
  );
}
