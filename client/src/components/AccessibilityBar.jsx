import { Sun, Moon, Volume2, VolumeX } from 'lucide-react'
import { useApp } from '../context/useApp'
import { t } from '../data/i18n'

const TEXT_LABELS = ['A', 'A+', 'A++']

export default function AccessibilityBar() {
  const { textSize, setTextSize, theme, setTheme, lang, setLang, speaking, toggleTTS } = useApp()

  return (
    <div
      className="w-full border-b border-cream/10 bg-brown-deep"
      role="toolbar"
      aria-label="Accessibility tools"
    >
      <div className="flex w-full flex-wrap items-center gap-3 px-4 py-1 md:px-6 lg:px-8">
        {/* Skip to main content — visible only on keyboard focus */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded focus:bg-brass-light focus:px-3 focus:py-1 focus:text-sm focus:font-semibold focus:text-brown-deep focus:outline-none"
        >
          {t(lang, 'skipToMain')}
        </a>

        {/* Govt label */}
        <span className="hidden text-[11px] font-medium tracking-wide text-cream-dim/70 sm:inline">
          {t(lang, 'govtLabel')}
        </span>

        {/* Spacer */}
        <div className="ml-auto flex items-center gap-1 text-[11px]">
          {/* Text size: A / A+ / A++ */}
          <span className="mr-1 hidden text-cream-dim/60 xs:inline">{t(lang, 'textSize')}:</span>
          {TEXT_LABELS.map((label, i) => (
            <button
              key={label}
              onClick={() => setTextSize(i)}
              aria-pressed={textSize === i}
              aria-label={`Text size ${label}`}
              style={{ fontSize: `${10 + i * 2}px` }}
              className={`rounded px-2 py-0.5 font-semibold transition-colors leading-tight ${
                textSize === i
                  ? 'bg-cream/15 text-cream'
                  : 'text-cream-dim hover:bg-cream/8 hover:text-cream'
              }`}
            >
              {label}
            </button>
          ))}

          <span className="mx-2 h-3 w-px bg-cream/20" aria-hidden="true" />

          {/* Language toggle */}
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            aria-label={t(lang, 'language')}
            className="rounded px-2 py-0.5 font-medium text-cream-dim transition-colors hover:bg-cream/8 hover:text-cream"
          >
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>

          <span className="mx-2 h-3 w-px bg-cream/20" aria-hidden="true" />

          {/* Dark / light theme */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={theme === 'light' ? t(lang, 'darkMode') : t(lang, 'lightMode')}
            className="rounded p-1 text-cream-dim transition-colors hover:bg-cream/8 hover:text-cream"
          >
            {theme === 'light'
              ? <Moon size={13} strokeWidth={1.8} />
              : <Sun size={13} strokeWidth={1.8} />}
          </button>

          <span className="mx-2 h-3 w-px bg-cream/20" aria-hidden="true" />

          {/* Text-to-speech */}
          <button
            onClick={toggleTTS}
            aria-pressed={speaking}
            aria-label={speaking ? t(lang, 'stopSpeak') : t(lang, 'speak')}
            className={`rounded p-1 transition-colors ${
              speaking
                ? 'text-brass-light hover:text-cream'
                : 'text-cream-dim hover:bg-cream/8 hover:text-cream'
            }`}
          >
            {speaking
              ? <VolumeX size={13} strokeWidth={1.8} />
              : <Volume2 size={13} strokeWidth={1.8} />}
          </button>
        </div>
      </div>
    </div>
  )
}
