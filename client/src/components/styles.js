// Shared class strings and inline styles for form controls and buttons
export const inputCls =
  'h-9 w-full rounded border border-ink/15 bg-white px-3 text-sm text-ink placeholder-ink-faint focus:border-seal focus:outline-none focus:ring-1 focus:ring-seal/40 disabled:cursor-not-allowed disabled:bg-slate disabled:text-ink-dim'

export const textareaCls = `${inputCls} h-auto min-h-[88px] py-2`

export const primaryBg = { background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }

// Input style for the glass card of the public pages
export const authInputCls =
  'h-11 w-full rounded-lg pl-9 pr-4 text-sm text-black placeholder-black/40 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40 bg-white/15 border border-white/30'
