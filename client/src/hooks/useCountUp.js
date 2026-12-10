import { useEffect, useRef, useState } from 'react'

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

export default function useCountUp(target, { duration = 1200, decimals = 0, start = true } = {}) {
  const [value, setValue] = useState(0)
  const frame = useRef(null)

  useEffect(() => {
    if (!start) return undefined
    const startTime = performance.now()
    const from = 0

    const tick = (now) => {
      const elapsed = now - startTime
      const t = Math.min(elapsed / duration, 1)
      const eased = easeOutExpo(t)
      setValue(from + (target - from) * eased)
      if (t < 1) {
        frame.current = requestAnimationFrame(tick)
      } else {
        setValue(target)
      }
    }

    frame.current = requestAnimationFrame(tick)
    return () => frame.current && cancelAnimationFrame(frame.current)
  }, [target, duration, start])

  return decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value)
}
