// Qlever mark: a "Q" whose ring is the sealed position and whose tail is a rising price line.
export function QleverLogo({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#1C1A17" />
      <circle cx="26" cy="29" r="13" fill="none" stroke="#2DD4BF" strokeWidth="6" />
      <path d="M34 38 L40 46 L46 40 L53 33" fill="none" stroke="#2DD4BF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="53" cy="33" r="4" fill="#FAF9F6" />
    </svg>
  );
}
