import Link from 'next/link'

type Size = 'sm' | 'md' | 'lg'

const sizeClasses: Record<Size, string> = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-xl md:text-2xl',
}

export default function BrandLogo({
  size = 'md',
  className = '',
  href = '/',
}: {
  size?: Size
  className?: string
  /** Omit or pass `null` to render a non-link wordmark */
  href?: string | null
}) {
  const mark = (
    <span
      className={`inline-flex items-baseline gap-0 select-none leading-none ${sizeClasses[size]} ${className}`}
      aria-label="ap13"
    >
      <span className="font-semibold tracking-[-0.05em] text-zinc-50">ap</span>
      <span className="font-[family-name:var(--font-ap13-mono)] text-[0.68em] translate-y-[0.06em] font-semibold tracking-wide text-brand tabular-nums">
        13
      </span>
    </span>
  )

  if (href == null) {
    return mark
  }

  return (
    <Link
      href={href}
      className="inline-flex rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/45 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
    >
      {mark}
    </Link>
  )
}
