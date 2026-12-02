import { Component, type ErrorInfo, type ReactNode } from 'react'
import { CloudOff, RotateCcw } from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

/** Prevents one broken widget (or a bad API payload) from taking down the app. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('SkySense UI error:', error, info)
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#070c18] px-4 text-white">
          <div className="mx-auto max-w-md rounded-[28px] border border-white/10 bg-white/[0.05] p-8 text-center backdrop-blur-xl">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-sky-400/10 text-sky-300">
              <CloudOff className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">A cloud drifted in</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Something unexpected happened while rendering SkySense. Reloading usually clears it up.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reload SkySense
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
