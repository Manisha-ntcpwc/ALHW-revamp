import { useSyncExternalStore } from 'react'

const subscribe = (onChange) => {
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}
const isFullscreen = () => !!document.fullscreenElement

// The whole page is shown, not one element, so dialogs stay visible. A browser
// that refuses leaves the page as it is.
const toggle = () => (isFullscreen() ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})

// Follows the browser, so leaving with Esc is noticed too. supported is false
// where pages cannot go full screen (iPhone).
export default function useFullscreen() {
  return { supported: !!document.fullscreenEnabled, fullscreen: useSyncExternalStore(subscribe, isFullscreen), toggle }
}
