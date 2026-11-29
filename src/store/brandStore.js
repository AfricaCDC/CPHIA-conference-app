import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Until the API answers (or offline before the first visit), the app uses the website's default palette.
export const DEFAULT_THEME = {
  primary: '#5cbc95',
  secondary: '#f5e403',
  tertiary: '#1a6d54',
  surface: '#f8f5ec',
  ink: '#06241c',
  destructive: '#782c2d',
}

const hex = (value) => {
  const clean = value.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const n = Number.parseInt(full, 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

/** Writes the event's colours into CSS variables (as "r g b" so Tailwind can add opacity). */
export function applyTheme(theme) {
  const merged = { ...DEFAULT_THEME, ...(theme ?? {}) }
  const root = document.documentElement.style
  for (const [key, value] of Object.entries(merged)) {
    if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value ?? '')) root.setProperty(`--c-${key}`, hex(value))
  }
  // The browser's own toolbar colour (Android and iOS home-screen apps) follows the event.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', merged.primary)
}

/**
 * Which look to use: Material (Android and computers) or iOS (iPhone and iPad). "auto" picks from the device.
 * iOS styling is applied on any device when chosen in More → Appearance.
 */
export function detectStyle() {
  const ua = navigator.userAgent
  const iPadOnMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return /iPhone|iPad|iPod/.test(ua) || iPadOnMac ? 'ios' : 'material'
}

/** Platform map settings for in-app embeds (provider persisted; API key stays in memory). */
export const DEFAULT_MAPS = {
  provider: 'google',
  googleKey: null,
  language: 'en',
}

/** The event's theme and logo, from /events/{slug}; kept on the device so the app opens in the right colours. */
export const useBrandStore = create(
  persist(
    (set) => ({
      theme: DEFAULT_THEME,
      logoUrl: null,
      styleMode: 'auto',
      maps: { ...DEFAULT_MAPS },
      startDate: null,
      endDate: null,
      // Which sign-in option opens first: "password" (default) or "email_code". Set per event by the admins.
      signInDefault: 'password',
      // The conference is over: show the closed banner and drop the register links.
      closed: false,
      setBrand: ({ theme, logoUrl, maps, startDate, endDate, signInDefault, closed }) => set((state) => ({
        closed: typeof closed === 'boolean' ? closed : state.closed ?? false,
        theme: { ...DEFAULT_THEME, ...(theme ?? {}) },
        logoUrl: logoUrl ?? null,
        signInDefault: signInDefault === 'email_code' || signInDefault === 'password' ? signInDefault : state.signInDefault ?? 'password',
        startDate: startDate ?? state.startDate ?? null,
        endDate: endDate ?? state.endDate ?? null,
        maps: maps
          ? {
              provider: maps.provider || state.maps?.provider || DEFAULT_MAPS.provider,
              googleKey: maps.google_key ?? maps.googleKey ?? null,
              language: maps.language || state.maps?.language || DEFAULT_MAPS.language,
            }
          : state.maps,
      })),
      setStyleMode: (styleMode) => set({ styleMode }),
    }),
    {
      name: 'cphia-pwa-brand',
      // Do not persist map API keys on device storage.
      partialize: ({ theme, logoUrl, styleMode, maps, startDate, endDate, signInDefault, closed }) => ({
        closed,
        theme,
        logoUrl,
        styleMode,
        startDate,
        endDate,
        signInDefault,
        maps: { provider: maps?.provider || DEFAULT_MAPS.provider, language: maps?.language || DEFAULT_MAPS.language, googleKey: null },
      }),
    },
  ),
)

/** The look in use right now: the user's choice, or what the device suggests. */
export function resolvedStyle(styleMode) {
  return styleMode === 'auto' ? detectStyle() : styleMode
}
