import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useSettings } from '@/context/SettingsContext'

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useSettings()
  const isDark = resolvedTheme === 'dark'
  const nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="header-control relative h-10 w-10 overflow-hidden rounded-full p-0"
      aria-label={nextLabel}
      title={nextLabel}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={resolvedTheme}
          initial={{ y: isDark ? 16 : -16, opacity: 0, rotate: isDark ? -35 : 35 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: isDark ? -16 : 16, opacity: 0, rotate: isDark ? 35 : -35 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="grid place-items-center"
        >
          {isDark ? (
            <Moon className="h-[17px] w-[17px] text-indigo-200" aria-hidden="true" />
          ) : (
            <Sun className="h-[17px] w-[17px] text-amber-500" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
