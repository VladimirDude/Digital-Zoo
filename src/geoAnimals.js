import { UNIQUE_ANIMALS } from './animals.js'
import { getTraits } from './traits.js'

/** @typedef {{ lat: number, lng: number, r?: number, label?: string }} GeoPoint */

/** Hand-tuned home ranges for well-known species */
const CURATED = {
  'red panda': [{ lat: 27.5, lng: 88.5, r: 900, label: 'Eastern Himalayas' }],
  'giant panda': [{ lat: 30.5, lng: 103.5, r: 700, label: 'Sichuan, China' }],
  otter: [
    { lat: 54, lng: -2, r: 1500, label: 'Europe' },
    { lat: 45, lng: -80, r: 1800, label: 'North America' },
  ],
  'sea otter': [{ lat: 55, lng: -145, r: 2500, label: 'North Pacific' }],
  meerkat: [{ lat: -24, lng: 22, r: 1200, label: 'Southern Africa' }],
  dolphin: [{ lat: 25, lng: -40, r: 5000, label: 'Warm oceans' }],
  'bottlenose dolphin': [{ lat: 30, lng: -50, r: 4500, label: 'Warm oceans' }],
  orca: [{ lat: 50, lng: -130, r: 4000, label: 'Cold oceans' }],
  'killer whale': [{ lat: 50, lng: -130, r: 4000, label: 'Cold oceans' }],
  wolf: [{ lat: 55, lng: -110, r: 2500, label: 'Northern forests' }],
  'gray wolf': [{ lat: 55, lng: -110, r: 2500, label: 'Northern forests' }],
  fox: [{ lat: 50, lng: 10, r: 3000, label: 'Eurasia' }],
  'red fox': [{ lat: 50, lng: 10, r: 3000, label: 'Eurasia' }],
  'arctic fox': [{ lat: 70, lng: -40, r: 2500, label: 'Arctic' }],
  'fennec fox': [{ lat: 25, lng: 10, r: 1800, label: 'Sahara' }],
  lion: [{ lat: -2, lng: 35, r: 2200, label: 'Sub-Saharan Africa' }],
  tiger: [
    { lat: 22, lng: 80, r: 1500, label: 'India' },
    { lat: 48, lng: 135, r: 900, label: 'Russian Far East' },
  ],
  cheetah: [{ lat: 0, lng: 35, r: 2500, label: 'African savanna' }],
  leopard: [{ lat: 5, lng: 30, r: 3500, label: 'Africa & Asia' }],
  'snow leopard': [{ lat: 35, lng: 80, r: 1800, label: 'Central Asia mountains' }],
  jaguar: [{ lat: -5, lng: -60, r: 2500, label: 'Amazon basin' }],
  elephant: [{ lat: 0, lng: 30, r: 3000, label: 'Africa' }],
  'african elephant': [{ lat: 0, lng: 30, r: 3000, label: 'Africa' }],
  'asian elephant': [{ lat: 15, lng: 100, r: 2000, label: 'South & Southeast Asia' }],
  giraffe: [{ lat: 0, lng: 35, r: 2500, label: 'African savanna' }],
  zebra: [{ lat: -5, lng: 35, r: 2500, label: 'African savanna' }],
  hippopotamus: [{ lat: 0, lng: 25, r: 2500, label: 'African rivers' }],
  rhinoceros: [{ lat: -20, lng: 30, r: 2000, label: 'Southern Africa' }],
  gorilla: [{ lat: 0, lng: 15, r: 1200, label: 'Central Africa' }],
  chimpanzee: [{ lat: 5, lng: 10, r: 2000, label: 'West & Central Africa' }],
  orangutan: [{ lat: 0, lng: 113, r: 900, label: 'Borneo & Sumatra' }],
  koala: [{ lat: -28, lng: 148, r: 1500, label: 'Eastern Australia' }],
  kangaroo: [{ lat: -25, lng: 135, r: 2200, label: 'Australia' }],
  quokka: [{ lat: -32, lng: 115.5, r: 200, label: 'Rottnest Island' }],
  sloth: [{ lat: 5, lng: -75, r: 2000, label: 'Central & South America' }],
  axolotl: [{ lat: 19.3, lng: -99.1, r: 80, label: 'Mexico City lakes' }],
  octopus: [{ lat: 20, lng: -150, r: 5000, label: 'World oceans' }],
  penguin: [{ lat: -65, lng: -45, r: 3000, label: 'Southern Ocean' }],
  'emperor penguin': [{ lat: -75, lng: 0, r: 2000, label: 'Antarctica' }],
  flamingo: [{ lat: -15, lng: 30, r: 3000, label: 'Africa & Americas' }],
  peacock: [{ lat: 20, lng: 78, r: 1500, label: 'India' }],
  owl: [{ lat: 45, lng: 10, r: 4000, label: 'Temperate forests' }],
  eagle: [{ lat: 40, lng: -110, r: 3000, label: 'Mountains & open country' }],
  raven: [{ lat: 50, lng: -100, r: 3500, label: 'Northern Hemisphere' }],
  parrot: [{ lat: -5, lng: -60, r: 3000, label: 'Tropics' }],
  macaw: [{ lat: -5, lng: -60, r: 2200, label: 'South America' }],
  hummingbird: [{ lat: 10, lng: -80, r: 3000, label: 'Americas' }],
  shark: [{ lat: 0, lng: -40, r: 6000, label: 'World oceans' }],
  'great white shark': [{ lat: -30, lng: 25, r: 4000, label: 'Temperate coasts' }],
  'whale shark': [{ lat: 10, lng: 80, r: 4500, label: 'Tropical oceans' }],
  crocodile: [{ lat: 0, lng: 30, r: 3500, label: 'Tropics' }],
  'komodo dragon': [{ lat: -8.5, lng: 119.5, r: 250, label: 'Komodo, Indonesia' }],
  chameleon: [{ lat: -18, lng: 47, r: 1500, label: 'Madagascar' }],
  tortoise: [{ lat: 0, lng: 35, r: 4000, label: 'Warm continents' }],
  capybara: [{ lat: -10, lng: -55, r: 2500, label: 'South America' }],
  beaver: [{ lat: 50, lng: -90, r: 2500, label: 'North America & Eurasia' }],
  hedgehog: [{ lat: 50, lng: 15, r: 2000, label: 'Europe' }],
  raccoon: [{ lat: 40, lng: -90, r: 2500, label: 'North America' }],
  'poison dart frog': [{ lat: 5, lng: -75, r: 1800, label: 'Central & South America' }],
  'blue-ringed octopus': [{ lat: -25, lng: 135, r: 2000, label: 'Indo-Pacific' }],
  'slow loris': [{ lat: 10, lng: 105, r: 1800, label: 'Southeast Asia' }],
  platypus: [{ lat: -30, lng: 150, r: 1200, label: 'Eastern Australia' }],
  'polar bear': [{ lat: 75, lng: -40, r: 2500, label: 'Arctic' }],
  moose: [{ lat: 60, lng: -100, r: 2500, label: 'Boreal North America' }],
  bison: [{ lat: 45, lng: -105, r: 1500, label: 'North American plains' }],
  'american bison': [{ lat: 45, lng: -105, r: 1500, label: 'North American plains' }],
  llama: [{ lat: -15, lng: -70, r: 1500, label: 'Andes' }],
  alpaca: [{ lat: -15, lng: -70, r: 1200, label: 'Andes' }],
  camel: [{ lat: 25, lng: 45, r: 2500, label: 'Middle East & North Africa' }],
  'dromedary': [{ lat: 25, lng: 45, r: 2500, label: 'Middle East & North Africa' }],
  kangaroo: [{ lat: -25, lng: 135, r: 2200, label: 'Australia' }],
  wombat: [{ lat: -35, lng: 145, r: 1200, label: 'Australia' }],
  emu: [{ lat: -25, lng: 135, r: 2000, label: 'Australia' }],
  kiwi: [{ lat: -41, lng: 174, r: 600, label: 'New Zealand' }],
  tuatara: [{ lat: -41, lng: 174, r: 500, label: 'New Zealand' }],
  'mantis shrimp': [{ lat: 0, lng: 120, r: 4000, label: 'Indo-Pacific reefs' }],
}

/**
 * Name-pattern → geographic hubs.
 * First matching rule(s) accumulate points.
 */
const GEO_RULES = [
  // Explicit continent / demonym first
  { re: /\bafrican\b/, points: [{ lat: 0, lng: 25, r: 3200, label: 'Africa' }] },
  { re: /\basian\b/, points: [{ lat: 25, lng: 95, r: 3000, label: 'Asia' }] },
  { re: /\bamerican\b|\bnorth american\b/, points: [{ lat: 42, lng: -100, r: 2800, label: 'North America' }] },
  { re: /\bsouth american\b|\bamazon\b/, points: [{ lat: -5, lng: -60, r: 2200, label: 'South America' }] },
  { re: /\beuropean\b/, points: [{ lat: 50, lng: 15, r: 2200, label: 'Europe' }] },
  { re: /\baustralian\b/, points: [{ lat: -25, lng: 134, r: 2200, label: 'Australia' }] },

  // Australia / NZ / Oceania
  { re: /\b(kangaroo(?!\s+rat)|wallaby|koala|wombat|quokka|emu|cassowary|platypus|echidna|dingo|tasmanian|quoll|bilby|numbat|bandicoot|kookaburra|cockatoo|galah|thorny devil|frilled)\b/, points: [{ lat: -25, lng: 134, r: 2200, label: 'Australia' }] },
  { re: /\b(kiwi|tuatara|kea|kakapo|takahe|moa|new zealand)\b/, points: [{ lat: -41, lng: 174, r: 700, label: 'New Zealand' }] },
  { re: /\b(hawaiian|hawaii)\b/, points: [{ lat: 20.5, lng: -157, r: 400, label: 'Hawaii' }] },

  // Madagascar
  { re: /\b(lemur|fossa|tenrec|madagascar|aye-aye|sifaka|indri)\b/, points: [{ lat: -19, lng: 47, r: 600, label: 'Madagascar' }] },
  { re: /\b(panther|carpet|veiled)?\s*chameleon\b|\bchameleon\b/, points: [{ lat: -19, lng: 47, r: 800, label: 'Madagascar / Africa' }] },

  // Africa
  { re: /\b((?<!sea )(?<!mountain )lion|cheetah|giraffe|zebra|wildebeest|gazelle|impala|hyena|warthog|meerkat|secretarybird|ostrich|hippo|rhino|gorilla|chimpanzee|bonobo|okapi|bongo|mandrill|baboon|gelada|addax|oryx|springbok|kudu|eland|caracal|serval|aardvark|secretary)\b/, points: [{ lat: 0, lng: 25, r: 3200, label: 'Africa' }] },
  { re: /\b(sahara|fennec|dromedary|scimitar)\b/, points: [{ lat: 24, lng: 10, r: 1800, label: 'Sahara' }] },
  { re: /\b(congo|okapi|bonobo)\b/, points: [{ lat: 0, lng: 18, r: 1200, label: 'Congo basin' }] },

  // Amazon / South America
  { re: /\b(jaguar|capybara|anaconda|toucan|macaw|sloth|piranha|tapir|agouti|paca|llama|alpaca|vicuña|guanaco|condor|caiman|howler|tamarin|marmoset|maned wolf|giant anteater|armadillo)\b/, points: [{ lat: -8, lng: -58, r: 2800, label: 'South America' }] },
  { re: /\b(andes|andean|vicuña|guanaco)\b/, points: [{ lat: -15, lng: -70, r: 1800, label: 'Andes' }] },
  { re: /\b(galapagos)\b/, points: [{ lat: -0.5, lng: -90.5, r: 300, label: 'Galápagos' }] },

  // Central America / Mexico
  { re: /\b(quetzal|axolotl|jaguarundi|ocelot|kinkajou)\b/, points: [{ lat: 15, lng: -90, r: 1500, label: 'Central America' }] },

  // North America
  { re: /\b(cougar|puma|mountain lion|bobcat|wolverine|grizzly|black bear|bald eagle|roadrunner|prairie|chipmunk|groundhog|turkey|kangaroo rat)\b/, points: [{ lat: 42, lng: -100, r: 2800, label: 'North America' }] },
  { re: /\b(bison|moose|elk|pronghorn|coyote|raccoon|skunk|opossum|alligator)\b/, points: [{ lat: 42, lng: -100, r: 2800, label: 'North America' }] },
  { re: /\b(polar bear|muskox|caribou|narwhal|beluga|walrus|snowy owl)\b/, points: [{ lat: 70, lng: -90, r: 2800, label: 'Arctic North America' }] },

  // Europe
  { re: /\b(red deer|roe deer|badger|hedgehog|wild boar|chamois|mouflon|capercaillie)\b/, points: [{ lat: 50, lng: 15, r: 2200, label: 'Europe' }] },

  // Asia
  { re: /\b(tiger|panda|orangutan|gibbon|langur|macaque|proboscis|binturong|sun bear|clouded leopard|snow leopard|markhor|tahr|yak|saiga|takhi|peafowl|peacock|king cobra|komodo|slow loris|tarsier)\b/, points: [{ lat: 25, lng: 95, r: 2800, label: 'Asia' }] },
  { re: /\b(siberian|amur|baikal)\b/, points: [{ lat: 55, lng: 110, r: 2000, label: 'Siberia' }] },
  { re: /\b(himalayan|himalaya|red panda)\b/, points: [{ lat: 30, lng: 85, r: 1500, label: 'Himalayas' }] },
  { re: /\b(japanese|japan|tanuki|serow)\b/, points: [{ lat: 36, lng: 138, r: 800, label: 'Japan' }] },
  { re: /\b(borneo|sumatran|sumatra|javan|bali|malayan|proboscis)\b/, points: [{ lat: 0, lng: 113, r: 1000, label: 'Maritime Southeast Asia' }] },
  { re: /\b(bengal|gharial|mugger|nilgai|blackbuck|chital)\b/, points: [{ lat: 22, lng: 78, r: 1500, label: 'Indian subcontinent' }] },
  { re: /\b(chinese|giant panda|golden snub)\b/, points: [{ lat: 32, lng: 110, r: 1800, label: 'China' }] },

  // Middle East
  { re: /\b(arabian|persian|onager|sand cat)\b/, points: [{ lat: 28, lng: 45, r: 1800, label: 'Middle East' }] },

  // Marine / oceans by keyword
  { re: /\b(whale|dolphin|porpoise|seal|sea lion|walrus|manatee|dugong|shark|ray|tuna|marlin|swordfish|nautilus|jellyfish|coral|anemone|starfish|urchin|octopus|squid|cuttlefish|seahorse|clownfish|manta|moray|barracuda|orca|narwhal|beluga|penguin|albatross|puffin|krill|lobster|crab|shrimp)\b/, points: null, marine: true },

  // Antarctica / Southern Ocean
  { re: /\b(emperor penguin|adelie|chinstrap|gentoo|leopard seal|weddell|crabeater|antarctic)\b/, points: [{ lat: -70, lng: 20, r: 2800, label: 'Antarctica / Southern Ocean' }] },
]

/** Trait → default hubs when name rules miss */
const TRAIT_HUBS = {
  arctic: [{ lat: 72, lng: -40, r: 2800, label: 'Arctic' }],
  ocean: [{ lat: 5, lng: -160, r: 5000, label: 'Open ocean' }],
  rainforest: [
    { lat: -5, lng: -60, r: 2200, label: 'Amazon' },
    { lat: 0, lng: 110, r: 1800, label: 'Southeast Asian rainforest' },
    { lat: 0, lng: 15, r: 1500, label: 'Congo rainforest' },
  ],
  desert: [
    { lat: 24, lng: 10, r: 2000, label: 'Sahara' },
    { lat: -25, lng: 130, r: 1500, label: 'Australian desert' },
    { lat: 33, lng: -110, r: 1200, label: 'Sonoran Desert' },
  ],
  savanna: [{ lat: -5, lng: 35, r: 2500, label: 'African savanna' }],
  forest: [
    { lat: 50, lng: -80, r: 2500, label: 'Boreal / temperate forest' },
    { lat: 55, lng: 40, r: 2200, label: 'Eurasian forest' },
  ],
  mountains: [
    { lat: 35, lng: 75, r: 1800, label: 'Asian mountains' },
    { lat: 40, lng: -110, r: 1500, label: 'Rockies' },
    { lat: -15, lng: -70, r: 1500, label: 'Andes' },
  ],
  wetlands: [
    { lat: 30, lng: -90, r: 1500, label: 'Wetlands' },
    { lat: 0, lng: 30, r: 2000, label: 'African wetlands' },
  ],
}

/** Ocean basin centers for marine species / ocean clicks */
const OCEAN_BASINS = [
  { id: 'north-pacific', lat: 35, lng: -160, r: 4500, label: 'North Pacific' },
  { id: 'south-pacific', lat: -25, lng: -140, r: 4500, label: 'South Pacific' },
  { id: 'north-atlantic', lat: 40, lng: -40, r: 3500, label: 'North Atlantic' },
  { id: 'south-atlantic', lat: -25, lng: -15, r: 3500, label: 'South Atlantic' },
  { id: 'indian', lat: -15, lng: 75, r: 3500, label: 'Indian Ocean' },
  { id: 'southern', lat: -55, lng: 20, r: 4000, label: 'Southern Ocean' },
  { id: 'arctic-ocean', lat: 80, lng: 0, r: 2500, label: 'Arctic Ocean' },
]

const cache = new Map()

function haversineKm(aLat, aLng, bLat, bLng) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)))
}

function nearestOceanBasin(lat, lng) {
  let best = OCEAN_BASINS[0]
  let bestD = Infinity
  for (const b of OCEAN_BASINS) {
    const d = haversineKm(lat, lng, b.lat, b.lng)
    if (d < bestD) {
      bestD = d
      best = b
    }
  }
  return best
}

/**
 * Resolve geographic hubs for a species name.
 * @returns {GeoPoint[]}
 */
export function getAnimalLocations(name) {
  const key = String(name || '').toLowerCase().trim()
  if (cache.has(key)) return cache.get(key)

  /** @type {GeoPoint[]} */
  const points = []

  // Curated exact, then compound names inherit trailing curated species
  // e.g. "marine otter" ← "otter" — but not when a demonym overrides (african grey parrot ≠ parrot tropics)
  if (CURATED[key]) CURATED[key].forEach((t) => points.push({ ...t }))
  const hasDemonym = /\b(african|asian|european|australian|american|indian|chinese|japanese|himalayan|siberian|amazonian)\b/.test(key)
  if (!hasDemonym) {
    for (const [k, vals] of Object.entries(CURATED)) {
      if (key === k) continue
      if (key.length <= k.length) continue
      // Avoid "sea lion" / "mountain lion" inheriting "lion"
      const trailing = new RegExp(`(?:^|\\s)(?<!sea )(?<!mountain )${escapeReg(k)}$`)
      if (trailing.test(key)) vals.forEach((p) => points.push({ ...p }))
    }
  }


  let marine = false
  for (const rule of GEO_RULES) {
    if (!rule.re.test(key)) continue
    if (rule.marine) {
      marine = true
      continue
    }
    rule.points?.forEach((p) => points.push({ ...p }))
  }

  if (marine) {
    // Marine names win over land inheritance (e.g. "sea lion" ≠ lion)
    const marinePoints = []
    const traits = getTraits(name)
    if (traits.includes('arctic') || /\b(polar|arctic|weddell|harp|leopard seal|narwhal|beluga)\b/.test(key)) {
      marinePoints.push({ lat: 75, lng: -40, r: 2800, label: 'Arctic seas' })
      marinePoints.push({ lat: -65, lng: 30, r: 2800, label: 'Southern Ocean' })
    } else if (/\b(galapagos)\b/.test(key)) {
      marinePoints.push({ lat: -0.5, lng: -90.5, r: 800, label: 'Galápagos waters' })
    } else {
      OCEAN_BASINS.forEach((b) => {
        marinePoints.push({ lat: b.lat, lng: b.lng, r: b.r, label: b.label })
      })
    }
    points.length = 0
    marinePoints.forEach((p) => points.push(p))
  }

  if (!points.length) {
    const traits = getTraits(name)
    for (const t of ['arctic', 'ocean', 'rainforest', 'desert', 'savanna', 'mountains', 'wetlands', 'forest']) {
      if (traits.includes(t) && TRAIT_HUBS[t]) {
        TRAIT_HUBS[t].forEach((p) => points.push({ ...p }))
        break
      }
    }
  }

  if (!points.length) {
    // Soft global fallback — temperate lands
    points.push({ lat: 30, lng: 0, r: 5000, label: 'Widespread' })
  }

  // Deduplicate near-identical hubs
  const deduped = []
  for (const p of points) {
    if (deduped.some((q) => haversineKm(p.lat, p.lng, q.lat, q.lng) < 200)) continue
    deduped.push(p)
  }

  cache.set(key, deduped)
  return deduped
}

/**
 * Find animals living at or near a map pin.
 * Prefers species whose range covers the point; otherwise nearest hubs.
 */
export function findAnimalsNear(lat, lng, { exclude = null, limit = 24, oceanHint = false } = {}) {
  const scored = []

  for (const name of UNIQUE_ANIMALS) {
    if (exclude && name === exclude) continue
    const locs = getAnimalLocations(name)
    let best = Infinity
    let bestLabel = ''
    let inRange = false

    for (const loc of locs) {
      const d = haversineKm(lat, lng, loc.lat, loc.lng)
      const radius = loc.r ?? 2000
      if (d <= radius) inRange = true
      // Distance past the edge of the range (0 if inside)
      const outside = Math.max(0, d - radius * 0.35)
      if (outside < best) {
        best = outside
        bestLabel = loc.label || ''
      }
    }

    if (!Number.isFinite(best)) continue

    // Soft preference: marine animals when clicking ocean
    const traits = getTraits(name)
    let score = best
    if (oceanHint) {
      if (traits.includes('ocean') || traits.includes('arctic')) score *= 0.45
      else score *= 1.8
    } else if (traits.includes('ocean') && best > 800) {
      score *= 1.35
    }

  // Prefer nearer matches more strongly when many species are "in range"
  if (inRange) {
    const raw = locs.reduce((min, loc) => Math.min(min, haversineKm(lat, lng, loc.lat, loc.lng)), Infinity)
    score = raw * 0.25
  }

    scored.push({ name, km: best, score, label: bestLabel, inRange })
  }

  scored.sort((a, b) => a.score - b.score || a.name.localeCompare(b.name))
  return scored.slice(0, limit)
}

/** Weighted random pick among nearest matches */
export function pickAnimalNear(lat, lng, { exclude = null, oceanHint = false } = {}) {
  const nearby = findAnimalsNear(lat, lng, { exclude, limit: 28, oceanHint })
  if (!nearby.length) return null

  // Prefer the closest cluster; weight by inverse score
  const top = nearby.slice(0, 14)
  const weights = top.map((n) => 1 / (0.35 + n.score / 900))
  const sum = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * sum
  for (let i = 0; i < top.length; i++) {
    r -= weights[i]
    if (r <= 0) return top[i]
  }
  return top[0]
}

export function pickRandomLandOrSeaPoint() {
  // Bias toward landmasses with wildlife interest + some ocean
  const spots = [
    { lat: -1, lng: 37, label: 'East Africa' },
    { lat: -3, lng: -60, label: 'Amazon' },
    { lat: 28, lng: 87, label: 'Himalayas' },
    { lat: -25, lng: 135, label: 'Australia' },
    { lat: 55, lng: -105, label: 'Canada' },
    { lat: 0, lng: 112, label: 'Borneo' },
    { lat: 20, lng: -156, label: 'Pacific' },
    { lat: -64, lng: -45, label: 'Antarctic waters' },
    { lat: 25, lng: 45, label: 'Arabian Peninsula' },
    { lat: 45, lng: 10, label: 'Europe' },
    { lat: 10, lng: -84, label: 'Central America' },
    { lat: -34, lng: 18, label: 'South Africa' },
    { lat: 35, lng: 139, label: 'Japan' },
    { lat: 64, lng: -20, label: 'Iceland / North Atlantic' },
  ]
  const base = spots[Math.floor(Math.random() * spots.length)]
  return {
    lat: base.lat + (Math.random() - 0.5) * 8,
    lng: base.lng + (Math.random() - 0.5) * 12,
    hint: base.label,
  }
}

/**
 * Reverse-geocode a pin via Nominatim (OpenStreetMap).
 * Falls back to ocean-basin labeling offline.
 */
export async function describeLocation(lat, lng) {
  const fallback = () => {
    // Crude land vs sea: if far from all major land hubs, call it ocean
    const landHubs = [
      [40, -100], [10, -70], [-15, -60], [50, 10], [20, 20], [10, 80], [35, 105], [-25, 135], [-40, 170],
    ]
    const nearLand = landHubs.some(([a, b]) => haversineKm(lat, lng, a, b) < 2200)
    if (!nearLand || Math.abs(lat) > 62) {
      const basin = nearestOceanBasin(lat, lng)
      return {
        label: basin.label,
        detail: `${lat.toFixed(1)}°, ${lng.toFixed(1)}°`,
        isOcean: true,
        country: null,
      }
    }
    return {
      label: 'Wild country',
      detail: `${lat.toFixed(1)}°, ${lng.toFixed(1)}°`,
      isOcean: false,
      country: null,
    }
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=5&addressdetails=1`
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    })
    if (!res.ok) return fallback()
    const data = await res.json()
    const addr = data.address || {}
    const isOcean =
      data.category === 'waterway' ||
      data.category === 'natural' && /sea|ocean|bay/.test(data.type || '') ||
      /ocean|sea|gulf|bay/i.test(data.name || '') ||
      (!addr.country && /ocean|sea/i.test(data.display_name || ''))

    const label =
      addr.country ||
      data.name ||
      addr.state ||
      (isOcean ? nearestOceanBasin(lat, lng).label : null) ||
      'This place'

    const detail = [addr.state, addr.country].filter(Boolean).join(', ') ||
      `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`

    return {
      label,
      detail,
      isOcean: Boolean(isOcean),
      country: addr.country || null,
      countryCode: addr.country_code || null,
    }
  } catch {
    return fallback()
  }
}

function escapeReg(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
