import { useApp } from '../context/useApp'
import { t } from '../data/i18n'

export default function HeroBanner() {
  const { lang } = useApp()

  return (
    <div className="relative w-full overflow-hidden" style={{ height: 'clamp(140px, 25vw, 220px)' }}>
      <img
        src="/Tropical Coastal Harbor Aerial View.png"
        alt="Tropical Coastal Harbor Aerial View"
        className="h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(27,67,50,0.45) 0%, rgba(27,67,50,0.15) 60%, rgba(27,67,50,0.55) 100%)',
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <h2
          className="text-2xl font-semibold tracking-tight text-white md:text-3xl"
          style={{ textShadow: '0 4px 24px rgba(0,0,0,0.9), 0 2px 8px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.5)' }}
        >
          {t(lang, 'heroBrand')}
        </h2>
        <p
          className="mt-2 text-sm text-white/90"
          style={{ textShadow: '0 3px 16px rgba(0,0,0,0.9), 0 1px 6px rgba(0,0,0,0.8)' }}
        >
          {t(lang, 'heroSubtitle')}
        </p>
      </div>
    </div>
  )
}
