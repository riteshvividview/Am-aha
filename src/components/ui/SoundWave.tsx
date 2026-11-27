/** The logo's wave line, animated like a sound wave. Decorative. */
const segs = Array.from({ length: 14 }, (_, i) => `Q${i * 20 + 10} ${i % 2 ? 18 : 2} ${(i + 1) * 20} 10`).join(" ");
const path = `M0 10 ${segs}`;

export default function SoundWave({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden className={`overflow-hidden ${className}`}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke">
        <animateTransform attributeName="transform" type="translate" values="0 0;-40 0" dur="2.4s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}
