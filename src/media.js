const JUNK_TITLE =
  /map|logo|icon|flag|coat of arms|diagram|chart|graph|skeleton|skull|fossil|cladogram|phylogen|range map|distribution|habitat map|location map|sign\b|plaque|stamp|coin|banknote|qr code|barcode|screenshot|svg|vector|drawing of|illustration of anatomy|anatomical|x-ray|ct scan|mri |dissection|taxidermy mount label|wikidata|commons-logo|edit[- ]button|symbol|emblem|seal of|badge of/i

/**
 * Fetch animal summary + photo gallery + videos from Wikipedia / Wikimedia Commons.
 */
export async function fetchAnimalMedia(name, { videos: preloadedVideos = null } = {}) {
  const summaryPromise = wikiFetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${titlePath(name)}`,
  ).catch(() => null)

  const videosPromise =
    preloadedVideos != null ? Promise.resolve(preloadedVideos) : fetchAnimalVideos(name)
  const photosPromise = fetchCommons(name, 'bitmap', 24)

  const [summary, photos, videos] = await Promise.all([
    summaryPromise,
    photosPromise,
    videosPromise,
  ])

  const heroFromSummary =
    summary?.originalimage?.source || summary?.thumbnail?.source || null

  const photoItems = []

  if (heroFromSummary) {
    photoItems.push({
      thumb: heroFromSummary,
      full: summary?.originalimage?.source || heroFromSummary,
      title: summary?.title || name,
    })
  }

  for (const p of photos) {
    if (isJunkTitle(p.title)) continue
    photoItems.push({
      thumb: p.thumb || p.url,
      full: p.url,
      title: p.title,
    })
  }

  const photosClean = dedupePhotos(photoItems).slice(0, 16)
  const type = guessType(summary?.description || '', name)

  return {
    name: summary?.title || name,
    description: summary?.description || 'A wild animal from around the world',
    extract: summary?.extract || 'No description available for this animal.',
    wikiUrl: summary?.content_urls?.desktop?.page || null,
    photos: photosClean,
    videos,
    type,
    hasVideo: videos.length > 0,
  }
}

/** Lightweight video-only probe for video mode searching. */
export async function probeAnimalVideos(name) {
  return fetchAnimalVideos(name)
}

async function fetchAnimalVideos(name) {
  // Try several query shapes — Commons coverage varies a lot by title wording
  const queries = [
    `"${name}" filetype:video`,
    `${name} filetype:video`,
    `${baseName(name)} filetype:video`,
    `${name} zoo filetype:video`,
  ]

  const seen = new Set()
  const collected = []

  for (const q of queries) {
    const batch = await fetchCommonsQuery(q, 10)
    for (const item of batch) {
      if (!isPlayableVideo(item)) continue
      if (isJunkTitle(item.title)) continue
      const key = item.url.split('?')[0].toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      collected.push(item)
    }
    if (collected.length >= 2) break
  }

  return collected
    .sort((a, b) => videoScore(a.mime) - videoScore(b.mime))
    .slice(0, 4)
}

function baseName(name) {
  return name.replace(/\s*\([^)]*\)\s*/g, ' ').trim().split(',')[0].trim()
}

function isPlayableVideo(item) {
  if (!item?.url) return false
  if (item.size > 100_000_000) return false
  const mime = (item.mime || '').toLowerCase()
  return (
    mime.includes('webm') ||
    mime.includes('mp4') ||
    mime.includes('ogg') ||
    /\.(webm|mp4|ogv)(\?|$)/i.test(item.url)
  )
}

function videoScore(mime = '') {
  const m = mime.toLowerCase()
  if (m.includes('webm') || m.includes('mp4')) return 0
  if (m.includes('ogg')) return 1
  return 2
}

async function fetchCommons(name, filetype, limit) {
  const search = `"${name}" filetype:${filetype}`
  let pages = await fetchCommonsQuery(search, limit)

  if (pages.length < 3) {
    pages = await fetchCommonsQuery(`${name} filetype:${filetype}`, limit)
  }

  return pages.filter((item) => {
    if (filetype === 'video') return isPlayableVideo(item)
    const mime = item.mime.toLowerCase()
    return mime.startsWith('image/') && !mime.includes('svg') && !mime.includes('gif')
  })
}

async function fetchCommonsQuery(gsrsearch, limit) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch,
    gsrlimit: String(limit),
    gsrnamespace: '6',
    prop: 'imageinfo',
    iiprop: 'url|mime|size',
    format: 'json',
    origin: '*',
  })

  if (!/filetype:video/i.test(gsrsearch)) {
    params.set('iiurlwidth', '1400')
  }

  try {
    const data = await wikiFetch(
      `https://commons.wikimedia.org/w/api.php?${params}`,
    )
    return Object.values(data?.query?.pages || {})
      .map((page) => {
        const info = page.imageinfo?.[0]
        if (!info?.url) return null
        return {
          title: page.title || '',
          url: info.url,
          thumb: info.thumburl || info.url,
          mime: info.mime || '',
          size: info.size || 0,
        }
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

function wikiFetch(url) {
  return fetch(url, { headers: { Accept: 'application/json' } }).then((res) => {
    if (!res.ok) throw new Error(`Request failed (${res.status})`)
    return res.json()
  })
}

function titlePath(name) {
  return encodeURIComponent(name.replace(/ /g, '_'))
}

function isJunkTitle(title = '') {
  return JUNK_TITLE.test(title)
}

function dedupePhotos(items) {
  const seen = new Set()
  const out = []
  for (const item of items) {
    if (!item?.full && !item?.thumb) continue
    const key = (item.full || item.thumb)
      .replace(/\/\d+px-/g, '/')
      .split('?')[0]
      .toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
}

function guessType(description, name) {
  const text = `${description} ${name}`.toLowerCase()
  const has = (re) => re.test(text)

  if (
    has(
      /\b(bird|eagle|owl|penguin|parrot|hawk|falcon|duck|goose|swan|crane|heron|stork|toucan|sparrow|finch|warbler|albatross|pelican|flamingo|vulture|condor|kite|raven|crow|jay|humming|woodpecker|kingfisher|puffin|tern|gull|loon|grebe|cassowary|ostrich|emu|kiwi|peacock|pheasant|turkey|quail|dove|pigeon|cuckoo|nightjar|swift|swallow|starling|myna|oriole|tanager|cardinal|bluebird|robin|thrush|blackbird|magpie|cockatoo|macaw|lorikeet|kakapo|kea|bowerbird|lyrebird|frigatebird|booby|gannet|cormorant|sandpiper|curlew|avocet|oystercatcher|plover|crossbill|waxwing|quetzal|bird-of-paradise|secretarybird|shoebill|hoatzin|hamerkop|guillemot|auk|razorbill|avian)\b/,
    )
  )
    return 'Bird'
  if (
    has(
      /\b(shark|ray|eel|fish|tuna|salmon|trout|bass|catfish|piranha|seahorse|clownfish|tang|grouper|barracuda|swordfish|marlin|cod|halibut|flounder|sturgeon|coelacanth|lungfish|carp|koi|goldfish|betta|guppy|tetra|cichlid|sunfish|anglerfish|frogfish|mandarinfish|remora)\b/,
    )
  )
    return 'Fish'
  if (
    has(
      /\b(snake|lizard|crocodile|alligator|caiman|gharial|turtle|tortoise|gecko|iguana|chameleon|monitor|python|boas?\b|anaconda|cobra|mamba|viper|rattlesnake|tuatara|skink|tegu|reptile)\b/,
    )
  )
    return 'Reptile'
  if (has(/\b(frog|toad|salamander|newt|axolotl|amphibian|caecilian|hellbender|olm)\b/))
    return 'Amphibian'
  if (
    has(
      /\b(insect|butterfly|moth|bee|wasp|ant|beetle|spider|scorpion|dragonfly|grasshopper|cricket|mantis|fly|mosquito|termite|cicada|ladybug|firefly|centipede|millipede|tick|mite|arthropod)\b/,
    )
  )
    return 'Invertebrate'
  if (
    has(
      /\b(octopus|squid|cuttlefish|jellyfish|coral|starfish|urchin|crab|lobster|shrimp|snail|clam|oyster|mussel|nautilus|anemone|sponge|worm|krill|isopod|barnacle|nudibranch|mollusc|cephalopod|crustacean)\b/,
    )
  )
    return 'Marine invertebrate'
  if (
    has(
      /\b(mammal|whale|dolphin|seal|sea lion|walrus|manatee|dugong|bat|primate|monkey|ape|lemur|cat|dog|bear|wolf|fox|deer|antelope|elephant|rhino|hippo|giraffe|zebra|horse|camel|pig|boar|rodent|marsupial|kangaroo|koala|wombat|platypus|echidna|sloth|anteater|armadillo|pangolin|aardvark|ungulate|carnivor)\b/,
    )
  )
    return 'Mammal'
  return 'Wildlife'
}
