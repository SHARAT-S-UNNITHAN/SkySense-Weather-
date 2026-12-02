import { CloudOff, RefreshCw } from 'lucide-react'

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  isRetrying?: boolean
}

export function ErrorState({
  title = 'The sky went quiet',
  message = 'We could not load the latest forecast. Check your connection and try again.',
  onRetry,
  isRetrying = false,
}: ErrorStateProps) {
  return (
    <div className="glass-card flex min-h-[360px] flex-col items-center justify-center rounded-[26px] px-6 py-14 text-center">
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-[22px] border border-white/10 bg-white/[0.06] text-[var(--accent)]">
        <CloudOff className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="max-w-md text-xl font-bold tracking-tight text-[var(--text)]">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg-base)] transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          <RefreshCw className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} aria-hidden="true" />
          {isRetrying ? 'Trying again…' : 'Try again'}
        </button>
      )}
    </div>
  )
}
