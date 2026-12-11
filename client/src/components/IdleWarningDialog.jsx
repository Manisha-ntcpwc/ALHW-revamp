import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Clock } from 'lucide-react'
import { primaryBg } from './styles'

const formatLeft = (ms) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

// Asks an idle user to confirm they are still there. deadline is when the
// automatic sign-out happens (ms since epoch).
export default function IdleWarningDialog({ deadline, onStay, onSignOut }) {
  const [now, setNow] = useState(Date.now)
  const stayRef = useRef(null)

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [])

  useEffect(() => {
    stayRef.current?.focus()
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onStay()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onStay])

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-title"
        aria-describedby="idle-message"
        className="w-full max-w-sm rounded-xl bg-ivory shadow-2xl"
      >
        <div className="flex flex-col items-center px-6 py-6 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15">
            <Clock size={20} className="text-amber-600" aria-hidden="true" />
          </div>
          <h3 id="idle-title" className="text-base font-semibold text-ink">
            Are you still there?
          </h3>
          <p id="idle-message" className="mt-1 text-sm text-ink-dim">
            You have been inactive for a while. For your security you will be signed out in
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-ink" aria-live="polite">
            {formatLeft(deadline - now)}
          </p>
        </div>
        <div className="flex justify-end gap-2 border-t border-ink/10 px-6 py-4">
          <button
            type="button"
            onClick={onSignOut}
            className="rounded border border-ink/15 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-slate"
          >
            Sign out now
          </button>
          <button
            ref={stayRef}
            type="button"
            onClick={onStay}
            className="rounded px-4 py-2 text-sm font-semibold text-cream transition-opacity hover:opacity-90"
            style={primaryBg}
          >
            Stay signed in
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
