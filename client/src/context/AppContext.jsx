import { useState, useEffect, useRef } from 'react'
import { AppContext } from './AppContextBase'

export function AppProvider({ children }) {
  const [textSize, setTextSizeState] = useState(() =>
    parseInt(localStorage.getItem('a11y-textSize') || '0')
  )
  const [theme, setThemeState] = useState(
    () => localStorage.getItem('a11y-theme') || 'light'
  )
  const [lang, setLangState] = useState(
    () => localStorage.getItem('a11y-lang') || 'en'
  )
  const [page, setPage] = useState('dashboard')
  const [speaking, setSpeaking] = useState(false)
  const speakingRef = useRef(false)

  useEffect(() => {
    const sizes = ['100%', '112.5%', '125%']
    document.documentElement.style.fontSize = sizes[textSize]
    localStorage.setItem('a11y-textSize', textSize)
  }, [textSize])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('a11y-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang === 'hi' ? 'hi' : 'en')
    localStorage.setItem('a11y-lang', lang)
  }, [lang])

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel() }
  }, [])

  const setTextSize = (size) => setTextSizeState(size)
  const setTheme = (val) => setThemeState(val)
  const setLang = (val) => setLangState(val)

  const toggleTTS = () => {
    if (!window.speechSynthesis) return
    if (speakingRef.current) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      speakingRef.current = false
      return
    }
    const main = document.getElementById('main-content')
    const text = (main ? main.innerText : document.body.innerText).slice(0, 3000)
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.rate = 0.9
    utterance.onend = () => { setSpeaking(false); speakingRef.current = false }
    utterance.onerror = () => { setSpeaking(false); speakingRef.current = false }
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
    speakingRef.current = true
  }

  return (
    <AppContext.Provider value={{ textSize, setTextSize, theme, setTheme, lang, setLang, speaking, toggleTTS, page, setPage }}>
      {children}
    </AppContext.Provider>
  )
}
