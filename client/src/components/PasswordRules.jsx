import { Check, X } from 'lucide-react'
import { PASSWORD_RULES } from '../lib/passwordPolicy'

export default function PasswordRules({ password, tone = 'default' }) {
  const muted = tone === 'glass' ? 'text-black/60' : 'text-ink-faint'
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-0.5 text-xs sm:grid-cols-2" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(password)
        return (
          <li key={rule.label} className={`flex items-center gap-1.5 ${ok ? 'text-green-700' : muted}`}>
            {ok ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
            {rule.label}
            <span className="sr-only">{ok ? '(met)' : '(not met)'}</span>
          </li>
        )
      })}
    </ul>
  )
}
