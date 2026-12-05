// Tema: JSON token dosyası. Değerler yalnız #rrggbb; eksik token şemanın yerleşik temasından gelir.
// radius: isteğe bağlı köşe yarıçapı tabanı (px, 0-16 tam sayı); verilmezse uygulamanınki kalır

export const THEME_TOKENS = [
  'bg0',
  'bg',
  'surface0',
  'surface',
  'surface2',
  'surface3',
  'surface4',
  'text-strong',
  'text',
  'text2',
  'mute',
  'dim',
  'faint',
  'accent',
  'accent-hover',
  'accent-t',
  'on-accent',
  'green',
  'red',
  'amber',
  'red-t',
  'amber-t',
] as const

export type ThemeToken = (typeof THEME_TOKENS)[number]
export type ThemeScheme = 'dark' | 'light'
export type ThemeColors = Record<ThemeToken, string>
export type ThemeResult = { ok: true; scheme: ThemeScheme; colors: ThemeColors; radius: number | null } | { ok: false; path: string }

// Ajan Masası paleti (docs/design/yon.md). Koyu dim ile açık mute ve dim, plan tablosundaki zinc tonundan
// 4,5:1 metin kontrastını geçen en yakın tona çekildi (koyu dim açılır ve menü yüzeyi surface3 üstünde de); faint türetildi.
export const BUILTIN_THEMES: Record<ThemeScheme, ThemeColors> = {
  dark: {
    bg0: '#09090b',
    bg: '#0f0f11',
    surface0: '#161618',
    surface: '#18181a',
    surface2: '#1f1f22',
    surface3: '#232326',
    surface4: '#2a2a2e',
    'text-strong': '#fafafa',
    text: '#fafafa',
    text2: '#d4d4d8',
    mute: '#a1a1aa',
    dim: '#8a8a93',
    faint: '#52525b',
    accent: '#4f5dff',
    'accent-hover': '#5c69ff',
    'accent-t': '#b4bbff',
    'on-accent': '#ffffff',
    green: '#4ade80',
    red: '#f87171',
    amber: '#fbbf24',
    'red-t': '#ff8a8a',
    'amber-t': '#f5c46b',
  },
  light: {
    bg0: '#ededef',
    bg: '#f6f6f7',
    surface0: '#ffffff',
    surface: '#ffffff',
    surface2: '#f1f1f3',
    surface3: '#ebebed',
    surface4: '#e4e4e7',
    'text-strong': '#18181b',
    text: '#18181b',
    text2: '#3f3f46',
    mute: '#52525b',
    dim: '#707079',
    faint: '#d4d4d8',
    accent: '#4f5dff',
    'accent-hover': '#4350f0',
    'accent-t': '#3c47c8',
    'on-accent': '#ffffff',
    green: '#16a34a',
    red: '#dc2626',
    amber: '#b45309',
    'red-t': '#c22f2f',
    'amber-t': '#8a5a00',
  },
}

const HEX = /^#[0-9a-fA-F]{6}$/
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export function parseTheme(raw: unknown): ThemeResult {
  if (!isObject(raw)) return { ok: false, path: '' }
  for (const k of Object.keys(raw)) if (k !== 'scheme' && k !== 'colors' && k !== 'radius') return { ok: false, path: k }
  const radius = raw['radius'] ?? null
  if (radius !== null && (typeof radius !== 'number' || !Number.isInteger(radius) || radius < 0 || radius > 16)) return { ok: false, path: 'radius' }
  const scheme = raw['scheme']
  if (scheme !== 'dark' && scheme !== 'light') return { ok: false, path: 'scheme' }
  const given = raw['colors'] ?? {}
  if (!isObject(given)) return { ok: false, path: 'colors' }
  for (const [k, v] of Object.entries(given)) {
    if (!(THEME_TOKENS as readonly string[]).includes(k) || typeof v !== 'string' || !HEX.test(v)) return { ok: false, path: `colors.${k}` }
  }
  const colors = { ...BUILTIN_THEMES[scheme] }
  for (const t of THEME_TOKENS) if (typeof given[t] === 'string') colors[t] = given[t] as string
  return { ok: true, scheme, colors, radius }
}

// WCAG göreli parlaklık kontrast oranı
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x! + 0.05) / (y! + 0.05)
}
