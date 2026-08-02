import './style.css'
import {
  pickRandomAnimal,
  speciesCount,
} from './animals.js'
import { fetchAnimalMedia, probeAnimalVideos } from './media.js'
import { pickVideoRichAnimal, VIDEO_RICH_ANIMALS } from './videoAnimals.js'
import { loadSettings, saveSettings } from './settings.js'
import {
  FILTER_GROUPS,
  getTraits,
  traitLabel,
  searchWithFilters,
  resolveWithFilters,
  pickRandomWithFilters,
} from './traits.js'
import {
  describeLocation,
  pickAnimalNear,
  pickRandomLandOrSeaPoint,
  getAnimalLocations,
} from './geoAnimals.js'
import { regionForLocations, quizChoices } from './regions.js'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ATLAS_COUNTRIES } from './atlasGeo.js'

const app = document.querySelector('#app')
const SPECIES = speciesCount()
const VIDEO_FALLBACK_ATTEMPTS = 30

let settings = loadSettings()
let lastAnimal = null
let busy = false
let currentAnimal = null
let currentPhotos = []
let activePhotoIndex = 0
let lightboxIndex = 0
let visited = []
/** Session memory of names that returned playable video */
const videoConfirmed = new Set()
let searchHighlight = -1
let searchResults = []
/** @type {string[]} */
let activeFilters = Array.isArray(settings.filters) ? [...settings.filters] : []
/** Track if the last animal came from the map (for back navigation) */
let fromMap = false
let lastMapRegionId = null
/** @type {{ correct: number, total: number }} */
let gameScore = { correct: 0, total: 0 }
/** @type {{ animal: any, region: import('./regions.js').GameRegion, choices: import('./regions.js').GameRegion[], answered: boolean, pickedId: string | null } | null} */
let gameRound = null
/** @type {import('leaflet').Map | null} */
let leafletMap = null
/** @type {import('leaflet').Marker | null} */
let mapMarker = null

app.innerHTML = `
  <div class="sky" aria-hidden="true"></div>
  <div class="leaf-drift" aria-hidden="true" id="leaves"></div>

  <button class="settings-fab" id="open-settings" type="button" aria-label="Open settings" title="Settings">
    <span aria-hidden="true">⚙</span>
  </button>

  <div class="shell">
    <section class="hero" id="hero">
      <p class="eyebrow">A living archive of the wild</p>
      <h1 class="brand"><span>Digital Zoo</span></h1>
      <p class="tagline">Tap once. Meet a random creature. Explore photos full-screen, watch wild video, go again.</p>
      <div class="cta-row">
        <button class="discover-btn" id="discover" type="button">
          <span class="pulse" aria-hidden="true"></span>
          Meet a random animal
        </button>
        <button class="map-entry-btn" id="open-map" type="button">
          <span aria-hidden="true">◎</span>
          Explore the map
        </button>
        <button class="game-entry-btn" id="open-game" type="button">
          <span aria-hidden="true">◈</span>
          Guess the region
        </button>
        <span class="hint"><strong id="species-count">${SPECIES.toLocaleString()}</strong> species · Wikimedia photos &amp; video</span>
      </div>

      <form class="search-box" id="hero-search" autocomplete="off" role="search">
        <label class="search-label" for="hero-search-input">Search species</label>
        <div class="search-field">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input
            id="hero-search-input"
            class="search-input"
            type="search"
            name="q"
            placeholder="Search ${SPECIES.toLocaleString()} species…"
            aria-autocomplete="list"
            aria-controls="hero-search-results"
            aria-expanded="false"
          />
          <button class="search-submit" type="submit">Go</button>
        </div>
        <div class="filter-bar" id="hero-filters"></div>
        <ul class="search-results" id="hero-search-results" role="listbox" hidden></ul>
      </form>

      <p class="mode-pill" id="mode-pill"></p>
      <p class="keys-hint">Tip: <kbd>/</kbd> search · <kbd>M</kbd> map · <kbd>G</kbd> game · <kbd>R</kbd> another · <kbd>←</kbd><kbd>→</kbd> photos · <kbd>S</kbd> settings</p>
    </section>

    <section class="map-view" id="map-view" hidden aria-label="World map">
      <div class="map-topbar">
        <button class="map-back" id="map-back" type="button">← Home</button>
        <div class="map-heading">
          <p class="map-eyebrow">Field atlas</p>
          <h2 class="map-title">Pinpoint a place on Earth</h2>
        </div>
        <button class="map-random-btn" id="map-random" type="button">
          Random spot
        </button>
      </div>
      <p class="map-sub">Tap the living map — we’ll find a creature from that corner of the wild.</p>
      <div class="map-stage" id="map-stage">
        <div class="map-leaflet" id="map-leaflet" role="application" aria-label="Interactive world map"></div>
        <div class="map-atmosphere" aria-hidden="true"></div>
        <div class="map-float" id="map-float" hidden></div>
      </div>
      <p class="map-credit">Field atlas · land © Natural Earth</p>
    </section>

    <section class="game-view" id="game-view" hidden aria-label="Region guessing game">
      <div class="game-topbar">
        <button class="map-back" id="game-back" type="button">← Home</button>
        <div class="map-heading">
          <p class="map-eyebrow">Field quiz</p>
          <h2 class="map-title">Guess the region</h2>
        </div>
        <p class="game-score" id="game-score" aria-live="polite">0 / 0</p>
      </div>
      <p class="map-sub">A creature appears — pick which wild region it calls home. Not a country: think Caucasus, Amazon, open ocean…</p>
      <div class="game-stage" id="game-stage"></div>
    </section>

    <section class="exhibit" id="exhibit" aria-live="polite"></section>
  </div>

  <div class="loading-panel" id="loading" role="status" aria-hidden="true">
    <div class="loading-card">
      <div class="spinner" aria-hidden="true"></div>
      <p id="loading-text">Searching the wild…</p>
      <p class="loading-sub" id="loading-sub"></p>
    </div>
  </div>

  <div class="settings-overlay" id="settings-overlay" hidden>
    <div class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div class="settings-head">
        <h2 id="settings-title">Settings</h2>
        <button class="settings-close" id="close-settings" type="button" aria-label="Close settings">×</button>
      </div>

      <div class="settings-body">
        <p class="settings-label">Animal picker</p>
        <p class="settings-help">Choose what the random button can pull from the pool of ${SPECIES.toLocaleString()} species. Search always opens the animal you pick.</p>

        <div class="mode-options" role="radiogroup" aria-label="Animal picker mode">
          <label class="mode-option">
            <input type="radio" name="animal-mode" value="any" />
            <span class="mode-card">
              <span class="mode-title">Any animals</span>
              <span class="mode-desc">Completely random — photos always, video when Commons has it.</span>
            </span>
          </label>
          <label class="mode-option">
            <input type="radio" name="animal-mode" value="video" />
            <span class="mode-card">
              <span class="mode-title">Only with video</span>
              <span class="mode-desc">Keeps searching a video-rich list until Commons has a playable clip — it won’t stop on animals without video.</span>
            </span>
          </label>
        </div>
      </div>
    </div>
  </div>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Expanded photo" hidden>
    <button class="lightbox-close" id="lightbox-close" type="button" aria-label="Close">×</button>
    <button class="lightbox-nav prev" id="lightbox-prev" type="button" aria-label="Previous photo">‹</button>
    <button class="lightbox-nav next" id="lightbox-next" type="button" aria-label="Next photo">›</button>
    <div class="lightbox-stage">
      <img src="" alt="" id="lightbox-img" />
      <div class="lightbox-meta">
        <span id="lightbox-counter">1 / 1</span>
        <span id="lightbox-caption"></span>
      </div>
    </div>
  </div>
`

spawnLeaves()
syncSettingsUI()
renderAllFilterBars()
wireSearch(document.getElementById('hero-search'))

const hero = document.getElementById('hero')
const exhibit = document.getElementById('exhibit')
const mapView = document.getElementById('map-view')
const gameView = document.getElementById('game-view')
const gameStage = document.getElementById('game-stage')
const gameScoreEl = document.getElementById('game-score')
const loading = document.getElementById('loading')
const loadingText = document.getElementById('loading-text')
const loadingSub = document.getElementById('loading-sub')
const lightbox = document.getElementById('lightbox')
const lightboxImg = document.getElementById('lightbox-img')
const lightboxCounter = document.getElementById('lightbox-counter')
const lightboxCaption = document.getElementById('lightbox-caption')
const settingsOverlay = document.getElementById('settings-overlay')
const mapFloat = document.getElementById('map-float')

document.getElementById('discover').addEventListener('click', () => revealAnimal())
document.getElementById('open-map').addEventListener('click', () => openMap())
document.getElementById('open-game').addEventListener('click', () => openGame())
document.getElementById('map-back').addEventListener('click', () => closeMap({ toHero: true }))
document.getElementById('game-back').addEventListener('click', () => closeGame({ toHero: true }))
document.getElementById('map-random').addEventListener('click', () => dropRandomMapSpot())
document.getElementById('open-settings').addEventListener('click', openSettings)
document.getElementById('close-settings').addEventListener('click', closeSettings)
settingsOverlay.addEventListener('click', (e) => {
  if (e.target === settingsOverlay) closeSettings()
})
document.querySelectorAll('input[name="animal-mode"]').forEach((input) => {
  input.addEventListener('change', () => {
    if (!input.checked) return
    settings = saveSettings({ animalMode: input.value })
    syncSettingsUI()
  })
})

document.getElementById('lightbox-close').addEventListener('click', closeLightbox)
document.getElementById('lightbox-prev').addEventListener('click', (e) => {
  e.stopPropagation()
  stepLightbox(-1)
})
document.getElementById('lightbox-next').addEventListener('click', (e) => {
  e.stopPropagation()
  stepLightbox(1)
})

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) closeLightbox()
})

// Touch swipe on lightbox
let touchX = null
lightbox.addEventListener(
  'touchstart',
  (e) => {
    touchX = e.changedTouches[0].screenX
  },
  { passive: true },
)
lightbox.addEventListener(
  'touchend',
  (e) => {
    if (touchX == null || !lightbox.classList.contains('is-open')) return
    const dx = e.changedTouches[0].screenX - touchX
    if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1)
    touchX = null
  },
  { passive: true },
)

document.addEventListener('keydown', (e) => {
  if (settingsOverlay.classList.contains('is-open')) {
    if (e.key === 'Escape') closeSettings()
    return
  }
  if (lightbox.classList.contains('is-open')) {
    if (e.key === 'Escape') closeLightbox()
    if (e.key === 'ArrowLeft') stepLightbox(-1)
    if (e.key === 'ArrowRight') stepLightbox(1)
    return
  }
  if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag !== 'input' && tag !== 'textarea') {
      e.preventDefault()
      focusSearch()
      return
    }
  }
  if ((e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag !== 'input' && tag !== 'textarea') {
      e.preventDefault()
      openSettings()
      return
    }
  }
  if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag !== 'input' && tag !== 'textarea') {
      e.preventDefault()
      if (mapView.hidden) openMap()
      else closeMap({ toHero: !exhibit.classList.contains('is-visible') })
      return
    }
  }
  if ((e.key === 'g' || e.key === 'G') && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag !== 'input' && tag !== 'textarea') {
      e.preventDefault()
      if (gameView.hidden) openGame()
      else closeGame({ toHero: true })
      return
    }
  }
  if (busy) return
  if ((e.key === 'r' || e.key === 'R') && !gameView.hidden && gameRound?.answered) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag === 'input' || tag === 'textarea') return
    e.preventDefault()
    startGameRound()
    return
  }
  if ((e.key === 'r' || e.key === 'R') && exhibit.classList.contains('is-visible')) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag === 'input' || tag === 'textarea') return
    e.preventDefault()
    revealAnimal()
  }
  if (e.key === 'ArrowLeft' && currentPhotos.length) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag === 'input' || tag === 'textarea') return
    setActivePhoto((activePhotoIndex - 1 + currentPhotos.length) % currentPhotos.length)
  }
  if (e.key === 'ArrowRight' && currentPhotos.length) {
    const tag = (e.target?.tagName || '').toLowerCase()
    if (tag === 'input' || tag === 'textarea') return
    setActivePhoto((activePhotoIndex + 1) % currentPhotos.length)
  }
})

async function revealAnimal() {
  if (busy) return
  fromMap = false
  lastMapRegionId = null
  busy = true
  setButtonsDisabled(true)

  const requireVideo = settings.animalMode === 'video'
  let animal = null

  try {
    if (requireVideo) {
      animal = await findAnimalWithVideo()
    } else {
      const name =
        (activeFilters.length
          ? pickRandomWithFilters(activeFilters, lastAnimal)
          : null) || pickRandomAnimal(lastAnimal)
      if (!name) {
        throw new Error(
          'No animals match those filters. Clear a few filters and try again.',
        )
      }
      lastAnimal = name
      showLoading(true, pickLoadingPhrase(), name)
      animal = await fetchAnimalMedia(name)
    }

    if (!animal || (requireVideo && !(animal.videos && animal.videos.length))) {
      throw new Error(
        requireVideo
          ? 'Couldn’t find an animal with video right now. Try again in a moment.'
          : 'Couldn’t load an animal.',
      )
    }

    await presentAnimal(animal)
  } catch (err) {
    handleLoadError(err)
  } finally {
    showLoading(false)
    busy = false
    setButtonsDisabled(false)
  }
}

async function loadAnimalByName(name) {
  if (!name || busy) return
  fromMap = false
  lastMapRegionId = null
  busy = true
  setButtonsDisabled(true)
  closeAllSearchDropdowns()

  try {
    showLoading(true, 'Opening exhibit…', name)
    const animal = await fetchAnimalMedia(name)
    if (!animal) throw new Error(`Couldn’t load ${name}.`)
    await presentAnimal(animal)
  } catch (err) {
    handleLoadError(err)
  } finally {
    showLoading(false)
    busy = false
    setButtonsDisabled(false)
  }
}

async function presentAnimal(animal) {
  currentAnimal = animal
  lastAnimal = animal.name
  if (animal.videos?.length) {
    videoConfirmed.add(animal.name.toLowerCase())
  }
  visited = [animal.name, ...visited.filter((v) => v !== animal.name)].slice(0, 8)

  mapView.hidden = true
  mapView.classList.remove('is-visible')
  gameView.hidden = true
  gameView.classList.remove('is-visible')
  hero.classList.add('is-leaving')
  await wait(320)
  hero.style.display = 'none'
  renderExhibit(animal)
  exhibit.classList.add('is-visible')
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleLoadError(err) {
  console.error(err)
  const message =
    err?.message || 'Couldn’t load that animal. Try again for another one.'
  if (!exhibit.classList.contains('is-visible')) {
    hero.classList.remove('is-leaving')
    hero.style.display = ''
    showHeroNotice(message)
  } else {
    const banner = document.createElement('p')
    banner.className = 'error-banner'
    banner.textContent = message
    exhibit.prepend(banner)
    setTimeout(() => banner.remove(), 5000)
  }
}

/**
 * Prefer video-rich species, probe for Commons video, then load full media.
 * Keeps going until a real video is found (or the search budget is spent).
 */
async function findAnimalWithVideo() {
  const tried = new Set(lastAnimal ? [lastAnimal.toLowerCase()] : [])
  const maxAttempts = VIDEO_RICH_ANIMALS.length + VIDEO_FALLBACK_ATTEMPTS
  let attempt = 0

  while (attempt < maxAttempts) {
    attempt += 1

    let name = pickNextVideoCandidate(tried)
    tried.add(name.toLowerCase())
    lastAnimal = name

    showLoading(
      true,
      attempt === 1
        ? 'Hunting for video…'
        : `Still hunting for video… (${attempt})`,
      name,
    )

    // Fast probe first — skip full photo fetch until video exists
    const videos = await probeAnimalVideos(name)
    if (!videos.length) continue

    showLoading(true, 'Found video — loading exhibit…', name)
    const candidate = await fetchAnimalMedia(name, { videos })
    if (!candidate.videos?.length) candidate.videos = videos

    if (candidate.videos?.length) {
      videoConfirmed.add(name.toLowerCase())
      videoConfirmed.add(candidate.name.toLowerCase())
      return candidate
    }
  }

  return null
}

function pickNextVideoCandidate(tried) {
  // Prefer animals already confirmed to have video this session
  const confirmed = VIDEO_RICH_ANIMALS.filter(
    (n) => videoConfirmed.has(n.toLowerCase()) && !tried.has(n.toLowerCase()),
  )
  if (confirmed.length && Math.random() < 0.4) {
    return confirmed[Math.floor(Math.random() * confirmed.length)]
  }

  const rich = pickVideoRichAnimal(tried)
  if (rich) return rich

  // Exhausted curated list — fall back to the full species pool
  let name = pickRandomAnimal(lastAnimal)
  let guard = 0
  while (tried.has(name.toLowerCase()) && guard < 60) {
    name = pickRandomAnimal(name)
    guard += 1
  }
  return name
}

function renderExhibit(animal) {
  const photos = animal.photos || []
  const videos = animal.videos || []
  currentPhotos = photos
  activePhotoIndex = 0

  const stage = photos[0]
  const stageSrc = stage?.full || stage?.thumb || ''

  exhibit.innerHTML = `
    <div class="topbar">
      <div class="brand-mark">Digital Zoo</div>
      <form class="search-box search-box--bar" id="exhibit-search" autocomplete="off" role="search">
        <div class="search-field">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input
            id="exhibit-search-input"
            class="search-input"
            type="search"
            name="q"
            placeholder="Search species…"
            aria-autocomplete="list"
            aria-controls="exhibit-search-results"
            aria-expanded="false"
          />
        </div>
        <div class="filter-bar filter-bar--compact" id="exhibit-filters"></div>
        <ul class="search-results" id="exhibit-search-results" role="listbox" hidden></ul>
      </form>
      <div class="topbar-actions">
        <span class="visit-chip">${visited.length} discovered</span>
        <span class="visit-chip mode-chip" id="exhibit-mode-chip">${modeLabel()}</span>
        ${
          fromMap && lastMapRegionId
            ? `<span class="visit-chip map-chip">${escapeHtml(lastMapRegionId)}</span>`
            : ''
        }
        <button class="icon-btn" id="exhibit-map" type="button" aria-label="Open map" title="Map">◎</button>
        <button class="icon-btn" id="exhibit-settings" type="button" aria-label="Settings" title="Settings">⚙</button>
        <button class="again-btn" id="again" type="button">
          <span aria-hidden="true">↻</span>
          Another random animal
        </button>
      </div>
    </div>

    ${
      stageSrc
        ? `<div class="stage">
            <img class="stage-img" id="stage-img" src="${escapeAttr(stageSrc)}" alt="${escapeAttr(animal.name)}" />
            <div class="stage-veil" aria-hidden="true"></div>
            <button class="expand-fab" id="stage-expand" type="button" aria-label="Expand photo">
              <span aria-hidden="true">⛶</span>
              Expand
            </button>
            <div class="stage-copy">
              <div class="meta-row">
                <span class="type-pill">${escapeHtml(animal.type || 'Wildlife')}</span>
                <span class="photo-count-pill">${photos.length} photo${photos.length === 1 ? '' : 's'}${videos.length ? ` · ${videos.length} video${videos.length === 1 ? '' : 's'}` : ''}</span>
              </div>
              <h2 class="animal-name">${escapeHtml(animal.name)}</h2>
              <p class="animal-desc">${escapeHtml(animal.description)}</p>
              <div class="trait-row">${renderTraitPills(animal.name)}</div>
              <p class="animal-extract">${escapeHtml(animal.extract)}</p>
              ${
                animal.wikiUrl
                  ? `<a class="wiki-link" href="${escapeAttr(animal.wikiUrl)}" target="_blank" rel="noopener noreferrer">Read on Wikipedia ↗</a>`
                  : ''
              }
            </div>
          </div>`
        : `<header class="fallback-head">
            <span class="type-pill">${escapeHtml(animal.type || 'Wildlife')}</span>
            <h2 class="animal-name">${escapeHtml(animal.name)}</h2>
            <p class="animal-desc">${escapeHtml(animal.description)}</p>
            <p class="animal-extract">${escapeHtml(animal.extract)}</p>
            <p class="photo-empty">No photos found — try another animal.</p>
          </header>`
    }

    <div class="exhibit-body">
      ${
        photos.length
          ? `<div class="section-head">
              <p class="section-label">Photos · tap any to expand</p>
              <span class="scroll-hint">Drag · scroll · arrows</span>
            </div>
            <div class="gallery-wrap">
              <button type="button" class="gallery-side prev" id="gallery-prev" aria-label="Previous photos">‹</button>
              <button type="button" class="gallery-side next" id="gallery-next" aria-label="Next photos">›</button>
              <div class="gallery" id="gallery" tabindex="0" role="list" aria-label="Photo gallery">
                ${photos
                  .map(
                    (photo, i) => `
                  <button type="button" role="listitem" data-index="${i}" class="thumb ${i === 0 ? 'is-active' : ''}" aria-label="Expand photo ${i + 1} of ${photos.length}">
                    <img src="${escapeAttr(photo.thumb || photo.full)}" alt="${escapeAttr(animal.name)} ${i + 1}" loading="${i < 4 ? 'eager' : 'lazy'}" draggable="false" />
                    <span class="thumb-zoom" aria-hidden="true">⤢</span>
                  </button>`,
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }

      <div class="video-block">
        <p class="section-label">Video from the wild</p>
        ${
          videos.length
            ? `<div class="video-stack">${videos
                .map(
                  (v) => `
              <div class="video-frame">
                <video controls playsinline preload="metadata" src="${escapeAttr(v.url)}">
                  Sorry, your browser can’t play this video format.
                </video>
              </div>`,
                )
                .join('')}</div>`
            : `<p class="video-empty">No free video for ${escapeHtml(animal.name)} this time — photos still expand full-screen.</p>`
        }
      </div>

      ${
        visited.length > 1
          ? `<div class="trail">
              <p class="section-label">Your trail</p>
              <div class="trail-list">${visited.map((n) => `<span class="trail-item">${escapeHtml(n)}</span>`).join('')}</div>
            </div>`
          : ''
      }

      <p class="credit">Media via Wikimedia Commons &amp; Wikipedia · educational use · ${SPECIES.toLocaleString()} species in the pool</p>
    </div>
  `

  document.getElementById('again').addEventListener('click', () => revealAnimal())
  document.getElementById('exhibit-settings')?.addEventListener('click', openSettings)
  document.getElementById('exhibit-map')?.addEventListener('click', () => openMap())
  renderAllFilterBars()
  wireSearch(document.getElementById('exhibit-search'))

  const gallery = document.getElementById('gallery')
  const stageImg = document.getElementById('stage-img')
  const stageExpand = document.getElementById('stage-expand')
  const prevBtn = document.getElementById('gallery-prev')
  const nextBtn = document.getElementById('gallery-next')

  if (gallery) {
    gallery.querySelectorAll('.thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (gallery.dataset.suppressClick) return
        const index = Number(btn.dataset.index)
        setActivePhoto(index, { scrollThumb: true })
        openLightbox(index)
      })
    })
    enableDragScroll(gallery)
    gallery.addEventListener('scroll', () => updateNavState(gallery, prevBtn, nextBtn), {
      passive: true,
    })
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => scrollGallery(gallery, -1))
      nextBtn.addEventListener('click', () => scrollGallery(gallery, 1))
      updateNavState(gallery, prevBtn, nextBtn)
    }
  }

  const openStage = () => openLightbox(activePhotoIndex)
  stageImg?.addEventListener('click', openStage)
  stageExpand?.addEventListener('click', (e) => {
    e.stopPropagation()
    openStage()
  })
}

function setActivePhoto(index, { scrollThumb = true } = {}) {
  if (!currentPhotos.length) return
  activePhotoIndex = ((index % currentPhotos.length) + currentPhotos.length) % currentPhotos.length
  const photo = currentPhotos[activePhotoIndex]
  const stageImg = document.getElementById('stage-img')
  if (stageImg && photo) {
    stageImg.style.opacity = '0.35'
    const next = photo.full || photo.thumb
    const preload = new Image()
    preload.onload = () => {
      stageImg.src = next
      stageImg.style.opacity = '1'
    }
    preload.onerror = () => {
      stageImg.src = next
      stageImg.style.opacity = '1'
    }
    preload.src = next
    stageImg.alt = `${currentAnimal?.name || 'Animal'} photo ${activePhotoIndex + 1}`
  }

  const gallery = document.getElementById('gallery')
  if (!gallery) return
  gallery.querySelectorAll('.thumb').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.index) === activePhotoIndex)
  })
  if (scrollThumb) {
    gallery
      .querySelector(`.thumb[data-index="${activePhotoIndex}"]`)
      ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
}

function openLightbox(index = 0) {
  if (!currentPhotos.length) return
  lightboxIndex = index
  lightbox.hidden = false
  requestAnimationFrame(() => lightbox.classList.add('is-open'))
  renderLightbox()
  document.body.style.overflow = 'hidden'
}

function closeLightbox() {
  lightbox.classList.remove('is-open')
  document.body.style.overflow = ''
  setTimeout(() => {
    if (!lightbox.classList.contains('is-open')) {
      lightbox.hidden = true
      lightboxImg.removeAttribute('src')
    }
  }, 280)
}

function stepLightbox(dir) {
  if (!currentPhotos.length) return
  lightboxIndex = (lightboxIndex + dir + currentPhotos.length) % currentPhotos.length
  renderLightbox()
  setActivePhoto(lightboxIndex, { scrollThumb: true })
}

function renderLightbox() {
  const photo = currentPhotos[lightboxIndex]
  if (!photo) return
  lightboxImg.style.opacity = '0'
  const src = photo.full || photo.thumb
  const img = new Image()
  img.onload = () => {
    lightboxImg.src = src
    lightboxImg.style.opacity = '1'
  }
  img.onerror = () => {
    lightboxImg.src = src
    lightboxImg.style.opacity = '1'
  }
  img.src = src
  lightboxImg.alt = `${currentAnimal?.name || 'Animal'} photo ${lightboxIndex + 1}`
  lightboxCounter.textContent = `${lightboxIndex + 1} / ${currentPhotos.length}`
  lightboxCaption.textContent = currentAnimal?.name || ''
}

function scrollGallery(gallery, direction) {
  const card = gallery.querySelector('.thumb')
  const amount = card ? card.getBoundingClientRect().width + 14 : gallery.clientWidth * 0.75
  gallery.scrollBy({ left: direction * amount, behavior: 'smooth' })
}

function updateNavState(gallery, prevBtn, nextBtn) {
  if (!prevBtn || !nextBtn) return
  const max = gallery.scrollWidth - gallery.clientWidth - 4
  prevBtn.disabled = gallery.scrollLeft <= 4
  nextBtn.disabled = gallery.scrollLeft >= max
}

function enableDragScroll(el) {
  let down = false
  let startX = 0
  let scrollLeft = 0
  let moved = false

  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return
    down = true
    moved = false
    startX = e.clientX
    scrollLeft = el.scrollLeft
    el.setPointerCapture(e.pointerId)
    el.style.cursor = 'grabbing'
  })

  el.addEventListener('pointermove', (e) => {
    if (!down) return
    const dx = e.clientX - startX
    if (Math.abs(dx) > 6) moved = true
    el.scrollLeft = scrollLeft - dx
  })

  const end = () => {
    if (!down) return
    down = false
    el.style.cursor = ''
    if (moved) {
      el.dataset.suppressClick = '1'
      setTimeout(() => delete el.dataset.suppressClick, 0)
    }
  }

  el.addEventListener('pointerup', end)
  el.addEventListener('pointercancel', end)
}

function wireSearch(form) {
  if (!form || form.dataset.wired === '1') return
  form.dataset.wired = '1'

  const input = form.querySelector('.search-input')
  const list = form.querySelector('.search-results')
  if (!input || !list) return

  const renderList = () => {
    const q = input.value
    const matches = searchWithFilters(q, activeFilters, 10)
    searchResults = matches.map((m) => m.name)
    searchHighlight = searchResults.length ? 0 : -1

    const emptyQuery = !q.trim()
    const filtering = activeFilters.length > 0

    if (!searchResults.length) {
      list.hidden = false
      list.innerHTML = `<li class="search-empty">${
        emptyQuery && !filtering
          ? 'Type a name or pick filters below'
          : emptyQuery
            ? 'No species match these filters'
            : `No species match “${escapeHtml(q.trim())}”${filtering ? ' with these filters' : ''}`
      }</li>`
      input.setAttribute('aria-expanded', 'true')
      return
    }

    list.innerHTML = matches
      .map((m, i) => {
        const traitBits = m.traits
          .slice(0, 4)
          .map((t) => `<span class="result-trait">${escapeHtml(traitLabel(t))}</span>`)
          .join('')
        return `
        <li role="option" class="search-option ${i === searchHighlight ? 'is-active' : ''}" data-name="${escapeAttr(m.name)}" id="search-opt-${i}">
          <span class="search-option-name">${highlightMatch(m.name, q)}</span>
          <span class="search-option-traits">${traitBits}</span>
        </li>`
      })
      .join('')
    list.hidden = false
    input.setAttribute('aria-expanded', 'true')
  }

  form._renderSearchList = renderList

  const choose = (name) => {
    if (!name) return
    input.value = name
    list.hidden = true
    input.setAttribute('aria-expanded', 'false')
    loadAnimalByName(name)
  }

  input.addEventListener('input', () => {
    renderList()
  })

  input.addEventListener('focus', () => {
    if (input.value.trim() || activeFilters.length) renderList()
  })

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!searchResults.length) renderList()
      if (!searchResults.length) return
      searchHighlight = (searchHighlight + 1) % searchResults.length
      updateSearchHighlight(list)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!searchResults.length) return
      searchHighlight =
        (searchHighlight - 1 + searchResults.length) % searchResults.length
      updateSearchHighlight(list)
    } else if (e.key === 'Escape') {
      list.hidden = true
      input.setAttribute('aria-expanded', 'false')
      input.blur()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const picked =
        searchHighlight >= 0
          ? searchResults[searchHighlight]
          : resolveWithFilters(input.value, activeFilters)
      if (picked) choose(picked)
      else notifySearchMiss(input.value.trim())
    }
  })

  list.addEventListener('mousedown', (e) => {
    const opt = e.target.closest('.search-option')
    if (!opt) return
    e.preventDefault()
    choose(opt.dataset.name)
  })

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const picked =
      searchHighlight >= 0 && searchResults[searchHighlight]
        ? searchResults[searchHighlight]
        : resolveWithFilters(input.value, activeFilters)
    if (picked) choose(picked)
    else notifySearchMiss(input.value.trim())
  })
}

function notifySearchMiss(query) {
  const message = query
    ? `No species found for “${query}”.`
    : 'No species match these filters. Try clearing a few.'
  if (exhibit.classList.contains('is-visible') && hero.style.display === 'none') {
    const banner = document.createElement('p')
    banner.className = 'error-banner'
    banner.textContent = message
    exhibit.prepend(banner)
    setTimeout(() => banner.remove(), 4000)
  } else {
    showHeroNotice(message)
  }
}

document.addEventListener('click', (e) => {
  if (e.target.closest('.filter-bar') || e.target.closest('.search-option')) return
  document.querySelectorAll('.search-box').forEach((form) => {
    if (form.contains(e.target)) return
    const list = form.querySelector('.search-results')
    const input = form.querySelector('.search-input')
    if (list) list.hidden = true
    input?.setAttribute('aria-expanded', 'false')
  })
})

function updateSearchHighlight(list) {
  list.querySelectorAll('.search-option').forEach((el, i) => {
    el.classList.toggle('is-active', i === searchHighlight)
  })
  const active = list.querySelector('.search-option.is-active')
  active?.scrollIntoView({ block: 'nearest' })
}

function highlightMatch(name, query) {
  const q = query.trim()
  if (!q) return escapeHtml(name)
  const idx = name.toLowerCase().indexOf(q.toLowerCase())
  if (idx < 0) return escapeHtml(name)
  const before = escapeHtml(name.slice(0, idx))
  const match = escapeHtml(name.slice(idx, idx + q.length))
  const after = escapeHtml(name.slice(idx + q.length))
  return `${before}<mark>${match}</mark>${after}`
}

function closeAllSearchDropdowns() {
  document.querySelectorAll('.search-results').forEach((el) => {
    el.hidden = true
  })
  document.querySelectorAll('.search-input').forEach((el) => {
    el.setAttribute('aria-expanded', 'false')
  })
}

function focusSearch() {
  const input =
    document.getElementById('exhibit-search-input') ||
    document.getElementById('hero-search-input')
  if (!input) return
  input.focus()
  input.select()
}

function renderAllFilterBars() {
  document.querySelectorAll('.filter-bar').forEach((el) => {
    const compact = el.classList.contains('filter-bar--compact')
    el.innerHTML = buildFilterBarHtml(compact)
  })
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => toggleFilter(btn.dataset.filter))
  })
  document.querySelectorAll('[data-clear-filters]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilters = []
      persistFilters()
      renderAllFilterBars()
      refreshOpenSearchLists()
    })
  })
  wireFilterToggles()
}

function buildFilterBarHtml(compact) {
  const count = activeFilters.length
  const groups = FILTER_GROUPS.map((group) => {
    const chips = group.options
      .map((opt) => {
        const on = activeFilters.includes(opt.id)
        return `<button type="button" class="filter-chip ${on ? 'is-on' : ''}" data-filter="${opt.id}" aria-pressed="${on}">${escapeHtml(opt.label)}</button>`
      })
      .join('')
    return `
      <div class="filter-group">
        <span class="filter-group-label">${escapeHtml(group.label)}</span>
        <div class="filter-chips">${chips}</div>
      </div>`
  }).join('')

  const collapsed = Boolean(compact)
  return `
    <div class="filter-head">
      <button type="button" class="filter-toggle" aria-expanded="${collapsed ? 'false' : 'true'}">
        Filters${count ? ` · ${count}` : ''}
      </button>
      ${count ? `<button type="button" class="filter-clear" data-clear-filters>Clear</button>` : ''}
    </div>
    <div class="filter-panels ${collapsed ? 'is-collapsed' : ''}">${groups}</div>
  `
}

function toggleFilter(id) {
  if (activeFilters.includes(id)) {
    activeFilters = activeFilters.filter((f) => f !== id)
  } else {
    activeFilters = [...activeFilters, id]
  }
  persistFilters()
  renderAllFilterBars()
  refreshOpenSearchLists()
}

function persistFilters() {
  settings = saveSettings({ filters: activeFilters })
}

function refreshOpenSearchLists() {
  document.querySelectorAll('.search-box').forEach((form) => {
    if (typeof form._renderSearchList === 'function') {
      const input = form.querySelector('.search-input')
      if (input && (document.activeElement === input || activeFilters.length || input.value.trim())) {
        form._renderSearchList()
      }
    }
  })
}

function wireFilterToggles() {
  document.querySelectorAll('.filter-toggle').forEach((btn) => {
    if (btn.dataset.wired === '1') return
    btn.dataset.wired = '1'
    btn.addEventListener('click', () => {
      const bar = btn.closest('.filter-bar')
      const panels = bar?.querySelector('.filter-panels')
      if (!panels) return
      panels.classList.toggle('is-collapsed')
      btn.setAttribute('aria-expanded', panels.classList.contains('is-collapsed') ? 'false' : 'true')
    })
  })
}

function renderTraitPills(name) {
  const traits = getTraits(name).slice(0, 8)
  if (!traits.length) return ''
  return traits
    .map((t) => `<button type="button" class="trait-pill" data-apply-filter="${t}">${escapeHtml(traitLabel(t))}</button>`)
    .join('')
}

// Trait pills on exhibit apply that filter and open search
document.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-apply-filter]')
  if (!pill) return
  const id = pill.dataset.applyFilter
  if (!activeFilters.includes(id)) {
    activeFilters = [...activeFilters, id]
    persistFilters()
    renderAllFilterBars()
  }
  // Expand filter panels so the new chip is visible
  document.querySelectorAll('.filter-panels').forEach((p) => {
    p.classList.remove('is-collapsed')
    const toggle = p.closest('.filter-bar')?.querySelector('.filter-toggle')
    toggle?.setAttribute('aria-expanded', 'true')
  })
  focusSearch()
  const form =
    document.getElementById('exhibit-search') || document.getElementById('hero-search')
  form?._renderSearchList?.()
})

function syncSettingsUI() {
  document.querySelectorAll('input[name="animal-mode"]').forEach((input) => {
    input.checked = input.value === settings.animalMode
  })
  const pill = document.getElementById('mode-pill')
  if (pill) {
    pill.innerHTML =
      settings.animalMode === 'video'
        ? 'Mode: <strong>only animals with video</strong> · change in Settings ⚙'
        : 'Mode: <strong>any animals</strong> · change in Settings ⚙'
  }
  const chip = document.getElementById('exhibit-mode-chip')
  if (chip) chip.textContent = modeLabel()
}

function modeLabel() {
  return settings.animalMode === 'video' ? 'Video only' : 'Any animals'
}

function openMap() {
  closeAllSearchDropdowns()
  closeLightbox()
  closeGame({ toHero: false })
  exhibit.classList.remove('is-visible')
  exhibit.innerHTML = ''
  hero.style.display = 'none'
  hero.classList.remove('is-leaving')
  mapView.hidden = false
  requestAnimationFrame(() => {
    mapView.classList.add('is-visible')
    ensureLeafletMap()
    setTimeout(() => {
      if (leafletMap) fitAtlasFrame(leafletMap)
    }, 80)
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function closeMap({ toHero = true } = {}) {
  mapView.classList.remove('is-visible')
  mapView.hidden = true
  if (mapFloat) mapFloat.hidden = true
  if (toHero) {
    exhibit.classList.remove('is-visible')
    exhibit.innerHTML = ''
    hero.style.display = ''
    hero.classList.remove('is-leaving')
  }
}

function openGame() {
  closeAllSearchDropdowns()
  closeLightbox()
  closeMap({ toHero: false })
  exhibit.classList.remove('is-visible')
  exhibit.innerHTML = ''
  hero.style.display = 'none'
  hero.classList.remove('is-leaving')
  gameView.hidden = false
  requestAnimationFrame(() => {
    gameView.classList.add('is-visible')
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
  if (!gameRound || gameRound.answered) startGameRound()
  else renderGameRound()
}

function closeGame({ toHero = true } = {}) {
  gameView.classList.remove('is-visible')
  gameView.hidden = true
  if (toHero) {
    exhibit.classList.remove('is-visible')
    exhibit.innerHTML = ''
    hero.style.display = ''
    hero.classList.remove('is-leaving')
  }
}

function syncGameScore() {
  if (gameScoreEl) {
    gameScoreEl.textContent = `${gameScore.correct} / ${gameScore.total}`
  }
}

async function startGameRound() {
  if (busy) return
  busy = true
  setButtonsDisabled(true)
  gameRound = null
  if (gameStage) {
    gameStage.innerHTML = `<div class="game-loading"><div class="spinner" aria-hidden="true"></div><p>Finding a mystery creature…</p></div>`
  }

  try {
    let name =
      (activeFilters.length ? pickRandomWithFilters(activeFilters, lastAnimal) : null) ||
      pickRandomAnimal(lastAnimal)
    if (!name) throw new Error('No animals match those filters.')

    // Prefer animals with a clearer regional signal (skip pure “Widespread” when possible)
    let locs = getAnimalLocations(name)
    let region = regionForLocations(locs, name)
    let tries = 0
    while (tries < 12 && locs[0]?.label === 'Widespread') {
      name = pickRandomAnimal(name)
      locs = getAnimalLocations(name)
      region = regionForLocations(locs, name)
      tries += 1
    }

    lastAnimal = name
    showLoading(true, 'Mystery creature incoming…', 'Region quiz')
    const animal = await fetchAnimalMedia(name)
    if (!animal?.photos?.length) {
      // Retry once without photo → still playable with empty stage
      const retry = pickRandomAnimal(name)
      const again = await fetchAnimalMedia(retry)
      if (again) {
        lastAnimal = again.name
        locs = getAnimalLocations(again.name)
        region = regionForLocations(locs, again.name)
        gameRound = {
          animal: again,
          region,
          choices: quizChoices(region, 6),
          answered: false,
          pickedId: null,
        }
      } else {
        throw new Error('Couldn’t load a quiz animal.')
      }
    } else {
      gameRound = {
        animal,
        region,
        choices: quizChoices(region, 6),
        answered: false,
        pickedId: null,
      }
    }
    renderGameRound()
  } catch (err) {
    handleLoadError(err)
    if (gameStage) {
      gameStage.innerHTML = `<p class="game-error">${escapeHtml(err?.message || 'Quiz failed.')} <button type="button" class="game-next-btn" id="game-retry">Try again</button></p>`
      document.getElementById('game-retry')?.addEventListener('click', () => startGameRound())
    }
  } finally {
    showLoading(false)
    busy = false
    setButtonsDisabled(false)
  }
}

function renderGameRound() {
  if (!gameStage || !gameRound) return
  syncGameScore()
  const { animal, region, choices, answered, pickedId } = gameRound
  const photo = animal.photos?.[0]
  const src = photo?.full || photo?.thumb || ''
  const locs = getAnimalLocations(animal.name)
  const placeLabel = locs[0]?.label || region.name

  gameStage.innerHTML = `
    <div class="game-card">
      <div class="game-photo-wrap">
        ${
          src
            ? `<img class="game-photo" src="${escapeAttr(src)}" alt="${answered ? escapeAttr(animal.name) : 'Mystery animal'}" />`
            : `<div class="game-photo game-photo--empty">No photo — still guess from the name once revealed.</div>`
        }
        <div class="game-photo-veil" aria-hidden="true"></div>
        ${
          answered
            ? `<div class="game-reveal">
                <p class="game-reveal-eyebrow">${escapeHtml(region.name)}</p>
                <h3 class="game-reveal-name">${escapeHtml(animal.name)}</h3>
                <p class="game-reveal-place">${escapeHtml(placeLabel)}</p>
              </div>`
            : `<p class="game-prompt">Where does this wild creature live?</p>`
        }
      </div>
      <div class="game-choices" role="group" aria-label="Region choices">
        ${choices
          .map((c) => {
            let cls = 'game-choice'
            if (answered) {
              if (c.id === region.id) cls += ' is-correct'
              else if (c.id === pickedId) cls += ' is-wrong'
            }
            return `<button type="button" class="${cls}" data-region="${escapeAttr(c.id)}" ${answered ? 'disabled' : ''}>
              <strong>${escapeHtml(c.name)}</strong>
              <span>${escapeHtml(c.blurb)}</span>
            </button>`
          })
          .join('')}
      </div>
      ${
        answered
          ? `<div class="game-footer">
              <p class="game-result ${pickedId === region.id ? 'is-win' : 'is-miss'}">
                ${pickedId === region.id ? 'Correct — sharp eyes.' : `Not quite — it’s ${escapeHtml(region.name)}.`}
              </p>
              <div class="game-footer-actions">
                <button type="button" class="game-next-btn" id="game-next">Next creature</button>
                <button type="button" class="game-exhibit-btn" id="game-open-exhibit">Open exhibit</button>
              </div>
            </div>`
          : ''
      }
    </div>
  `

  gameStage.querySelectorAll('.game-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-region')
      if (!id || !gameRound || gameRound.answered) return
      submitGameGuess(id)
    })
  })
  document.getElementById('game-next')?.addEventListener('click', () => startGameRound())
  document.getElementById('game-open-exhibit')?.addEventListener('click', async () => {
    if (!gameRound?.animal) return
    fromMap = false
    lastMapRegionId = gameRound.region.name
    await presentAnimal(gameRound.animal)
  })
}

function submitGameGuess(regionId) {
  if (!gameRound || gameRound.answered) return
  gameRound.answered = true
  gameRound.pickedId = regionId
  gameScore.total += 1
  if (regionId === gameRound.region.id) gameScore.correct += 1
  syncGameScore()
  renderGameRound()
}

/** Zoom so the world fills the stage width (no letterbox side panels). */
function fitAtlasFrame(map) {
  map.invalidateSize()
  const size = map.getSize()
  if (!size.x || !size.y) return

  // Web Mercator world width at zoom 0 is 256px — fill the stage edge-to-edge.
  const zoom = Math.min(
    map.getMaxZoom(),
    Math.max(map.getMinZoom(), Math.log2(size.x / 256) + 0.08),
  )
  map.setView([18, 8], zoom, { animate: false })
}

function ensureLeafletMap() {
  const el = document.getElementById('map-leaflet')
  if (!el) return

  const MAP_STYLE_VERSION = 'canopy-v15'

  if (leafletMap && el.dataset.mapStyle !== MAP_STYLE_VERSION) {
    leafletMap.remove()
    leafletMap = null
    mapMarker = null
  }

  if (leafletMap) {
    fitAtlasFrame(leafletMap)
    return
  }

  leafletMap = L.map(el, {
    worldCopyJump: false,
    maxBounds: [
      [-85, -180],
      [85, 180],
    ],
    maxBoundsViscosity: 1,
    minZoom: 1,
    maxZoom: 8,
    zoomSnap: 0.1,
    zoomDelta: 0.5,
    zoomControl: false,
    attributionControl: false,
  })

  L.control.zoom({ position: 'topright' }).addTo(leafletMap)

  // Brand atlas: moss seas + amber land. Antimeridian already cut in atlasGeo.
  L.geoJSON(ATLAS_COUNTRIES, {
    interactive: false,
    style: {
      fillColor: '#e0c65a',
      fillOpacity: 1,
      color: '#163d2c',
      weight: 0.7,
      opacity: 0.85,
    },
  }).addTo(leafletMap)

  fitAtlasFrame(leafletMap)
  el.dataset.mapStyle = MAP_STYLE_VERSION

  leafletMap.on('click', (e) => {
    revealFromCoordinates(e.latlng.lat, e.latlng.lng)
  })
}

function makePinIcon() {
  return L.divIcon({
    className: 'zoo-map-pin',
    html: '<span class="zoo-map-pin-inner"><span class="zoo-map-pin-dot"></span><span class="zoo-map-pin-ring"></span></span>',
    iconSize: [28, 36],
    iconAnchor: [14, 34],
  })
}

async function revealFromCoordinates(lat, lng) {
  if (busy || !leafletMap) return

  if (mapMarker) mapMarker.remove()
  mapMarker = L.marker([lat, lng], { icon: makePinIcon() }).addTo(leafletMap)
  leafletMap.panTo([lat, lng], { animate: true })

  if (mapFloat) {
    mapFloat.hidden = false
    mapFloat.innerHTML = `<strong>Locating…</strong><span>${lat.toFixed(2)}°, ${lng.toFixed(2)}°</span>`
  }

  busy = true
  setButtonsDisabled(true)

  try {
    const place = await describeLocation(lat, lng)
    if (mapFloat) {
      mapFloat.innerHTML = `<strong>${escapeHtml(place.label)}</strong><span>${escapeHtml(place.detail)}</span>`
    }

    const picked = pickAnimalNear(lat, lng, {
      exclude: lastAnimal,
      oceanHint: place.isOcean,
    })

    if (!picked?.name) {
      throw new Error('No animals found near that spot. Try another place.')
    }

    fromMap = true
    lastMapRegionId = place.label
    const distanceNote =
      picked.km < 50
        ? 'right around here'
        : picked.inRange
          ? 'native to this region'
          : `about ${Math.round(picked.km)} km from typical range`

    await wait(320)
    showLoading(true, `${picked.name}`, `${place.label} · ${distanceNote}`)
    const animal = await fetchAnimalMedia(picked.name)
    if (!animal) throw new Error(`Couldn’t load ${picked.name}.`)

    const placeLine = picked.label
      ? `Often found near ${picked.label}.`
      : `Matched from ${place.label}.`
    animal.description = `${placeLine} Pinned at ${lat.toFixed(1)}°, ${lng.toFixed(1)}° — ${distanceNote}.`
    if (!animal.type || animal.type === 'Wildlife') {
      animal.type = place.label
    }

    await presentAnimal(animal)
  } catch (err) {
    handleLoadError(err)
    openMap()
  } finally {
    showLoading(false)
    busy = false
    setButtonsDisabled(false)
  }
}

function dropRandomMapSpot() {
  ensureLeafletMap()
  const spot = pickRandomLandOrSeaPoint()
  if (leafletMap) {
    leafletMap.setView([spot.lat, spot.lng], 4, { animate: true })
  }
  revealFromCoordinates(spot.lat, spot.lng)
}

function openSettings() {
  settingsOverlay.hidden = false
  requestAnimationFrame(() => settingsOverlay.classList.add('is-open'))
  document.body.style.overflow = 'hidden'
}

function closeSettings() {
  settingsOverlay.classList.remove('is-open')
  if (!lightbox.classList.contains('is-open')) document.body.style.overflow = ''
  setTimeout(() => {
    if (!settingsOverlay.classList.contains('is-open')) settingsOverlay.hidden = true
  }, 250)
}

function showHeroNotice(message) {
  let notice = document.getElementById('hero-notice')
  if (!notice) {
    notice = document.createElement('p')
    notice.id = 'hero-notice'
    notice.className = 'hero-notice'
    hero.appendChild(notice)
  }
  notice.textContent = message
  notice.classList.add('is-on')
  clearTimeout(showHeroNotice._t)
  showHeroNotice._t = setTimeout(() => notice.classList.remove('is-on'), 6000)
}

function showLoading(on, text, sub) {
  if (text) loadingText.textContent = text
  loadingSub.textContent = sub ? `Looking up ${sub}…` : ''
  loading.classList.toggle('is-on', on)
  loading.setAttribute('aria-hidden', on ? 'false' : 'true')
}

function setButtonsDisabled(disabled) {
  document.querySelectorAll('.discover-btn, .again-btn, .map-entry-btn, .game-entry-btn, .map-random-btn, .game-next-btn').forEach((btn) => {
    btn.disabled = disabled
  })
}

function spawnLeaves() {
  const root = document.getElementById('leaves')
  for (let i = 0; i < 16; i++) {
    const leaf = document.createElement('span')
    leaf.className = 'leaf'
    leaf.style.left = `${Math.random() * 100}%`
    leaf.style.animationDuration = `${12 + Math.random() * 18}s`
    leaf.style.animationDelay = `${-Math.random() * 20}s`
    leaf.style.opacity = String(0.1 + Math.random() * 0.22)
    leaf.style.transform = `scale(${0.55 + Math.random() * 1.2})`
    root.appendChild(leaf)
  }
}

function pickLoadingPhrase() {
  const phrases = [
    'Searching the wild…',
    'Opening a random enclosure…',
    'Tracking footprints…',
    'Shuffling the menagerie…',
    'Calling a creature forward…',
    'Dusting off field notes…',
    'Following a distant call…',
  ]
  return phrases[Math.floor(Math.random() * phrases.length)]
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;')
}
