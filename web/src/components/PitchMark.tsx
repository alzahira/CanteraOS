export function PitchMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 40" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="28" height="36" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M2 20h28M10 2v7h12V2M10 38v-7h12v7"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="16" cy="20" r="5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="16" cy="20" r="1" fill="currentColor" />
    </svg>
  );
}
