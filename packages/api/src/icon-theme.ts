// Dosya ikonu teması: SVG'ler tek JSON dosyasında gömülü (paket dosya sınırına takılmaz), eşlemeler VS Code ikon
// teması biçimindedir. Ad aramaları küçük harfle yapılır; anahtarlar küçük harfe çevrilerek saklanır
export type IconThemeMaps = {
  fileExtensions?: Record<string, string>
  fileNames?: Record<string, string>
  folderNames?: Record<string, string>
  folderNamesExpanded?: Record<string, string>
  languageIds?: Record<string, string>
}

export type IconTheme = IconThemeMaps & {
  icons: Record<string, string>
  file: string
  folder?: string
  folderExpanded?: string
  // Açık şemada üstüne yazılan eşlemeler
  light?: IconThemeMaps
}

export type IconThemeResult = { ok: true; theme: IconTheme } | { ok: false; path: string }

export const ICON_THEME_LIMITS = { icons: 4000, svg: 64 * 1024, total: 8 * 1024 * 1024, entries: 20000, key: 120 } as const

const MAPS = ['fileExtensions', 'fileNames', 'folderNames', 'folderNamesExpanded', 'languageIds'] as const
const TOP = new Set(['icons', 'file', 'folder', 'folderExpanded', 'light', ...MAPS])
const NAME = /^[A-Za-z0-9_.-]{1,80}$/
// <img> içinde betik çalışmaz; yine de etkin içerik, dış bağlantı ve varlık tanımı taşıyan SVG kabul edilmez
const ACTIVE = /<script|<foreignobject|<!entity|<!doctype|<iframe|<embed|<object|\bon[a-z]+\s*=|javascript:|@import|url\(\s*['"]?(?!#)/i
const HREF = /\b(?:xlink:)?href\s*=\s*(["'])(.*?)\1/gi

class Bad extends Error {}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function svg(v: unknown): string {
  if (typeof v !== 'string' || v.length > ICON_THEME_LIMITS.svg) throw new Bad()
  const s = v.trim()
  if (!/^<svg[\s>]/i.test(s) || !/<\/svg>$/i.test(s) || ACTIVE.test(s)) throw new Bad()
  for (const m of s.matchAll(HREF)) if (!m[2]!.startsWith('#')) throw new Bad()
  return s
}

function map(v: unknown, path: string, icons: Record<string, string>): Record<string, string> {
  if (!isObject(v)) throw new Bad(path)
  const keys = Object.keys(v)
  if (keys.length > ICON_THEME_LIMITS.entries) throw new Bad(path)
  const out: Record<string, string> = {}
  for (const k of keys) {
    const name = v[k]
    if (!k || k.length > ICON_THEME_LIMITS.key || /[\0-\x1f\\]/.test(k)) throw new Bad(`${path}.${k}`)
    if (typeof name !== 'string' || !Object.hasOwn(icons, name)) throw new Bad(`${path}.${k}`)
    out[k.toLowerCase()] = name
  }
  return out
}

function maps(raw: Record<string, unknown>, path: string, icons: Record<string, string>): IconThemeMaps {
  const out: IconThemeMaps = {}
  for (const m of MAPS) if (raw[m] !== undefined) out[m] = map(raw[m], path ? `${path}.${m}` : m, icons)
  return out
}

function iconRef(v: unknown, path: string, icons: Record<string, string>): string {
  if (typeof v !== 'string' || !Object.hasOwn(icons, v)) throw new Bad(path)
  return v
}

function parse(raw: unknown): IconTheme {
  if (!isObject(raw)) throw new Bad('')
  for (const k of Object.keys(raw)) if (!TOP.has(k)) throw new Bad(k)
  if (!isObject(raw['icons'])) throw new Bad('icons')
  const names = Object.keys(raw['icons'])
  if (!names.length || names.length > ICON_THEME_LIMITS.icons) throw new Bad('icons')
  const icons: Record<string, string> = {}
  let total = 0
  for (const n of names) {
    if (!NAME.test(n)) throw new Bad(`icons.${n}`)
    try {
      icons[n] = svg(raw['icons'][n])
    } catch {
      throw new Bad(`icons.${n}`)
    }
    total += icons[n].length
  }
  if (total > ICON_THEME_LIMITS.total) throw new Bad('icons')
  const theme: IconTheme = { icons, file: iconRef(raw['file'], 'file', icons), ...maps(raw, '', icons) }
  if (raw['folder'] !== undefined) theme.folder = iconRef(raw['folder'], 'folder', icons)
  if (raw['folderExpanded'] !== undefined) theme.folderExpanded = iconRef(raw['folderExpanded'], 'folderExpanded', icons)
  if (raw['light'] !== undefined) {
    if (!isObject(raw['light'])) throw new Bad('light')
    for (const k of Object.keys(raw['light'])) if (!(MAPS as readonly string[]).includes(k)) throw new Bad(`light.${k}`)
    theme.light = maps(raw['light'], 'light', icons)
  }
  return theme
}

// İkon teması dosyasını doğrular; hata, sorunlu alanın yolunu verir (ör. icons.react, fileNames.package.json)
export function parseIconTheme(raw: unknown): IconThemeResult {
  try {
    return { ok: true, theme: parse(raw) }
  } catch (err) {
    if (err instanceof Bad) return { ok: false, path: err.message }
    throw err
  }
}
