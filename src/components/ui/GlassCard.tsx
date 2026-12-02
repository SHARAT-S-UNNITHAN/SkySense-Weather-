import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function GlassCard({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('glass-card relative rounded-[26px]', className)} {...props}>
      {children}
    </div>
  )
}

interface CardHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function CardHeader({ eyebrow, title, description, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <div className="flex items-center gap-2">
          <h2 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-[var(--text)]">{title}</h2>
        </div>
        {description && <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function LiveDot({ className, color = '#34d399' }: { className?: string; color?: string }) {
  return (
    <span className={cn('relative inline-flex h-2 w-2 shrink-0', className)}>
      <span
        className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
        style={{ backgroundColor: color }}
      />
      <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
    </span>
  )
}
