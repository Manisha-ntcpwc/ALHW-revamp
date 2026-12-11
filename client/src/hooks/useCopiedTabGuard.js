import { useEffect, useRef } from 'react'

const TAB_ID_KEY = 'alhw-tab-id'
const CHANNEL = 'alhw:tabs'
const CHECK_MS = 2000

const newTabId = () => crypto.randomUUID()

/**
 * "Duplicate tab" copies sessionStorage, so the copy would share the original
 * tab's session. On start each tab announces its id; if another open tab
 * already owns it, this tab is the copy and onCopied runs (it must sign in on
 * its own, as in Sagarmanthan 3.0).
 */
export default function useCopiedTabGuard(onCopied) {
  const onCopiedRef = useRef(onCopied)

  useEffect(() => {
    onCopiedRef.current = onCopied
  })

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined

    let tabId = sessionStorage.getItem(TAB_ID_KEY)
    if (!tabId) {
      tabId = newTabId()
      sessionStorage.setItem(TAB_ID_KEY, tabId)
    }

    const channel = new BroadcastChannel(CHANNEL)
    let checking = true
    channel.onmessage = ({ data }) => {
      if (data?.tabId !== tabId) return
      if (data.type === 'hello') {
        channel.postMessage({ type: 'taken', tabId })
      } else if (data.type === 'taken' && checking) {
        checking = false
        tabId = newTabId()
        sessionStorage.setItem(TAB_ID_KEY, tabId)
        onCopiedRef.current()
      }
    }
    channel.postMessage({ type: 'hello', tabId })
    const timer = setTimeout(() => {
      checking = false
    }, CHECK_MS)

    return () => {
      clearTimeout(timer)
      channel.close()
    }
  }, [])
}
