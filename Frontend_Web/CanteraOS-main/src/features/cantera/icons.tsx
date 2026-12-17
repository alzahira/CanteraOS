export function PitchMark({ className = 'brand-mark' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 40" fill="none" aria-hidden="true"><rect x="2" y="2" width="28" height="36" rx="3" stroke="currentColor" strokeWidth="1.7"/><path d="M2 20h28M10 2v7h12V2M10 38v-7h12v7" stroke="currentColor" strokeWidth="1.4"/><circle cx="16" cy="20" r="5" stroke="currentColor" strokeWidth="1.4"/><circle cx="16" cy="20" r="1" fill="currentColor"/></svg>;
}
export function PitchLines() {
  return <svg className="pitch-svg" viewBox="0 0 500 420" preserveAspectRatio="none" fill="none" aria-hidden="true"><rect x="1" y="1" width="498" height="418" stroke="currentColor" strokeWidth="2"/><path d="M0 210h500M140 0v65h220V0M195 0v25h110V0M140 420v-65h220v65M195 420v-25h110v25" stroke="currentColor" strokeWidth="2"/><circle cx="250" cy="210" r="45" stroke="currentColor" strokeWidth="2"/><circle cx="250" cy="210" r="3" fill="currentColor"/><path d="M220 65q30 28 60 0M220 355q30-28 60 0" stroke="currentColor" strokeWidth="2"/></svg>;
}
