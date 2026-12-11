import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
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
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem('alhw-auth') === '1')
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('alhw-user') || 'null') } catch { return null }
  })
  const [speaking, setSpeaking] = useState(false)
  const speakingRef = useRef(false)
  const navigate = useNavigate()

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

  const login = (user) => {
    sessionStorage.setItem('alhw-auth', '1')
    sessionStorage.setItem('alhw-user', JSON.stringify(user))
    setCurrentUser(user)
    setIsLoggedIn(true)
    navigate('/', { replace: true })
  }

  const logout = () => {
    sessionStorage.removeItem('alhw-auth')
    sessionStorage.removeItem('alhw-user')
    setCurrentUser(null)
    setIsLoggedIn(false)
    window.speechSynthesis?.cancel()
    navigate('/login', { replace: true })
  }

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
    <AppContext.Provider value={{ textSize, setTextSize, theme, setTheme, lang, setLang, speaking, toggleTTS, isLoggedIn, currentUser, login, logout }}>
      {children}
    </AppContext.Provider>
  )
}
