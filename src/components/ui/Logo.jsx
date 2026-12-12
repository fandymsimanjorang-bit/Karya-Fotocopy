export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 1v9M16 22v9M1 16h9M22 16h9" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}