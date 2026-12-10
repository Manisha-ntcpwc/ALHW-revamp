import { useContext } from 'react'
import { AppContext } from './AppContextBase'

export function useApp() {
  return useContext(AppContext)
}
