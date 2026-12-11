// When the user last interacted with this tab (ms). Per tab, like the session.
const LAST_ACTIVITY_KEY = 'alhw-last-activity'

export function getLastActivity() {
  const at = Number(sessionStorage.getItem(LAST_ACTIVITY_KEY))
  return at > 0 ? at : null
}

export function markActivity(at = Date.now()) {
  sessionStorage.setItem(LAST_ACTIVITY_KEY, String(at))
}

export function clearActivity() {
  sessionStorage.removeItem(LAST_ACTIVITY_KEY)
}
