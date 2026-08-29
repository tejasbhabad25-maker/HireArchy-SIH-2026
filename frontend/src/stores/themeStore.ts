import { create } from 'zustand'

export type ThemeMode = 'dark' | 'light'

interface ThemeState {
  mode: ThemeMode
  toggleMode: () => void
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  
  toggleMode: () => {
    set({ mode: get().mode === 'dark' ? 'light' : 'dark' })
  }
}))
