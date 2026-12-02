import { Loader2, LocateFixed } from 'lucide-react'
import type { Location } from '@/types/weather'
import { SearchBar } from '@/components/layout/SearchBar'
import { UnitsMenu } from '@/components/layout/UnitsMenu'
import { ThemeToggle } from '@/components/layout/ThemeToggle'

interface HeaderProps {
  onLocationSelect: (location: Location) => void
  onLocate: () => Promise<void>
  isLocating: boolean
}

export function Header({ onLocationSelect, onLocate, isLocating }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50">
      <div className="header-surface absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1480px] px-4 pb-3 pt-3 md:px-6 md:pb-3 md:pt-4 xl:px-8">
        <div className="flex items-center gap-3 md:gap-5">
          <a
            href="/"
            className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
            aria-label="SkySense home"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={38}
              height={38}
              className="h-[38px] w-[38px] rounded-[12px] shadow-[0_8px_24px_-8px_rgba(56,189,248,0.55)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-[1.03]"
            />
            <span className="leading-none">
              <span className="block text-[20px] font-extrabold tracking-[-0.045em] text-[var(--text)]">
                Sky<span className="text-[var(--accent)]">Sense</span>
              </span>
              <span className="mt-1 hidden text-[9.5px] font-semibold uppercase tracking-[0.19em] text-[var(--muted)] sm:block">
                Weather, clearly
              </span>
            </span>
          </a>

          <div className="ml-1 hidden min-w-0 flex-1 justify-center md:flex lg:ml-4">
            <div className="w-full max-w-[470px]">
              <SearchBar onSelect={onLocationSelect} onLocate={onLocate} isLocating={isLocating} />
            </div>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={() => void onLocate()}
              disabled={isLocating}
              aria-label={isLocating ? 'Finding your location' : 'Use my location'}
              title={isLocating ? 'Finding your location…' : 'Use my location'}
              className="header-control hidden h-10 w-10 rounded-full p-0 sm:grid"
            >
              {isLocating ? (
                <Loader2 className="h-[17px] w-[17px] animate-spin text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <LocateFixed className="h-[17px] w-[17px]" aria-hidden="true" />
              )}
            </button>
            <UnitsMenu />
            <ThemeToggle />
          </div>
        </div>

        <div className="mt-3 md:hidden">
          <SearchBar onSelect={onLocationSelect} onLocate={onLocate} isLocating={isLocating} />
        </div>
      </div>
    </header>
  )
}
