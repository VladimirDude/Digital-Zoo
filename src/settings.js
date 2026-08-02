const STORAGE_KEY = 'digital-zoo-settings'

const defaults = {
  /** 'any' | 'video' */
  animalMode: 'any',
  /** Active search filter ids */
  filters: [],
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaults, filters: [] }
    const parsed = JSON.parse(raw)
    return {
      ...defaults,
      ...parsed,
      filters: Array.isArray(parsed.filters) ? parsed.filters : [],
    }
  } catch {
    return { ...defaults, filters: [] }
  }
}

export function saveSettings(partial) {
  const next = { ...loadSettings(), ...partial }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}
