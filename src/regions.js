/**
 * Broad biogeographic regions for the guessing game.
 * Not countries — coarse wildlife regions (e.g. Caucasus).
 */

/** @typedef {{ id: string, name: string, blurb: string }} GameRegion */

/** @type {GameRegion[]} */
export const GAME_REGIONS = [
  {
    id: 'caucasus',
    name: 'Caucasus',
    blurb: 'Mountains between the Black & Caspian Seas',
  },
  {
    id: 'mediterranean',
    name: 'Europe & Med',
    blurb: 'Europe and the Mediterranean basin',
  },
  {
    id: 'sahara',
    name: 'Sahara & Sahel',
    blurb: 'Hot deserts and dry scrub of North Africa',
  },
  {
    id: 'africa-wilds',
    name: 'African wilds',
    blurb: 'Savanna, bushveld & Congo rainforest',
  },
  {
    id: 'madagascar',
    name: 'Madagascar',
    blurb: 'Island of lemurs and chameleons',
  },
  {
    id: 'himalayas',
    name: 'Himalayas & Tibet',
    blurb: 'High Asia — roof of the world',
  },
  {
    id: 'indo-malaya',
    name: 'Indo-Malaya',
    blurb: 'India through Southeast Asia & Sunda',
  },
  {
    id: 'neotropics',
    name: 'Neotropics',
    blurb: 'Amazon, Andes, Cerrado & Caribbean edge',
  },
  {
    id: 'nearctic',
    name: 'Nearctic North',
    blurb: 'North America from tundra to desert',
  },
  {
    id: 'australasia',
    name: 'Australasia',
    blurb: 'Australia, New Zealand & nearby isles',
  },
  {
    id: 'oceans',
    name: 'Open ocean',
    blurb: 'Seas, reefs, coasts & polar waters',
  },
]

/** Label / keyword → region id */
const LABEL_MAP = [
  [/caucas|caspian|anatolia|levant|zagros|armenia|georgia|azerbaijan|persian plateau/i, 'caucasus'],
  [/\bsub[- ]?saharan\b|\bsavanna\b|\bcongo\b|\bserengeti\b|\bokavango\b|\bkalahari\b|\bethiopia\b|\bkenya\b|\btanzania\b|\bafrican\b/i, 'africa-wilds'],
  [/\bsahara\b|\bsahel\b|\bfennec\b|\bnorth africa\b|\bmaghreb\b/i, 'sahara'],
  [/mediterranean|iberia|greece|italy|balkan|aegean|scandinavia|\balps\b|carpathian|\beurope\b|\bbritain\b/i, 'mediterranean'],
  [/madagascar|lemur|aye-aye|fossa|sifaka|indri/i, 'madagascar'],
  [/himalay|tibet|sichuan|qinghai|pamir|karakoram|central asia mountains/i, 'himalayas'],
  [/borneo|sumatra|java|malay|indo-pacific|southeast asia|indochina|sunda|philippines|thailand|vietnam|\bindia\b|russian far east|\basia\b/i, 'indo-malaya'],
  [/amazon|andes|patagonia|galápagos|galapagos|cerrado|pantanal|south america|central america|neotrop/i, 'neotropics'],
  [/north america|boreal|rocky|great plains|\bcanada\b|\balaska\b/i, 'nearctic'],
  [/australia|new zealand|oceania|tasmania|papua|melanesia|aborigin|rottnest/i, 'australasia'],
  [/arctic|antarctic|southern ocean|\bocean\b|pacific|atlantic|indian ocean|marine|reef|\bseas?\b|coast/i, 'oceans'],
]

/**
 * Point-in-region using lat/lng (primary) + label hints.
 * @param {{ lat: number, lng: number, label?: string }} point
 * @param {{ marine?: boolean }} [opts]
 * @returns {string} region id
 */
export function regionIdFromPoint(point, opts = {}) {
  const lat = point?.lat ?? 0
  const lng = point?.lng ?? 0
  const label = point?.label || ''

  if (opts.marine) return 'oceans'

  for (const [re, id] of LABEL_MAP) {
    if (re.test(label)) {
      // Don't let weak Europe→mediterranean steal African labels
      if (id === 'mediterranean' && /africa|savanna|congo/i.test(label)) continue
      return id
    }
  }

  // Coordinate boxes (coarse biogeography)
  // Madagascar
  if (lat > -26 && lat < -11 && lng > 42 && lng < 51) return 'madagascar'

  // Caucasus
  if (lat > 38 && lat < 45.5 && lng > 36 && lng < 51) return 'caucasus'

  // Sahara & Sahel
  if (lat > 10 && lat < 36 && lng > -18 && lng < 40) {
    if (lat > 15) return 'sahara'
  }

  // Sub-Saharan Africa (excl. Madagascar)
  if (lat > -36 && lat < 18 && lng > -20 && lng < 52) {
    if (!(lat > -26 && lat < -11 && lng > 42 && lng < 51)) return 'africa-wilds'
  }

  // Himalayas & Tibet
  if (lat > 26 && lat < 40 && lng > 70 && lng < 105) return 'himalayas'

  // Indo-Malaya (South & SE Asia)
  if (lat > -12 && lat < 36 && lng > 68 && lng < 150) {
    if (lat < 26 || lng > 95) return 'indo-malaya'
    if (lng > 68 && lng < 95 && lat < 36) return 'indo-malaya'
  }

  // Mediterranean rim
  if (lat > 30 && lat < 48 && lng > -10 && lng < 40) return 'mediterranean'

  // Europe north of Med (fold into Mediterranean for few-region quiz)
  if (lat > 44 && lat < 72 && lng > -12 && lng < 60) return 'mediterranean'

  // Australasia
  if (lat > -50 && lat < -8 && lng > 110 && lng < 180) return 'australasia'
  if (lat > -48 && lat < -33 && lng > 165 && lng < 180) return 'australasia' // NZ

  // Neotropics
  if (lat > -56 && lat < 28 && lng > -120 && lng < -30) return 'neotropics'

  // Nearctic
  if (lat > 15 && lat < 85 && lng > -170 && lng < -50) return 'nearctic'

  // Open ocean / polar leftovers
  if (Math.abs(lat) > 60) return 'oceans'
  if (Math.abs(lng) > 0 && Math.abs(lat) < 5 && (lng < -140 || lng > 160)) return 'oceans'

  // East Asia temperate → Indo-Malaya / Himalayas edge
  if (lat > 20 && lat < 55 && lng > 100 && lng < 150) return 'indo-malaya'

  return 'oceans'
}

/**
 * @param {import('./geoAnimals.js').GeoPoint[] | { lat: number, lng: number, label?: string }[]} locations
 * @param {string} [animalName]
 */
export function regionForLocations(locations, animalName = '') {
  const name = String(animalName || '').toLowerCase()
  if (/\b(whale|dolphin|porpoise|shark|ray|tuna|marlin|swordfish|jellyfish|coral|seal|sea lion|walrus|manatee|dugong|penguin|albatross|petrel|orca|narwhal|beluga)\b/.test(name)) {
    return regionById('oceans')
  }
  if (/\b(lemur|aye-aye|fossa|sifaka|indri|tenrec)\b/.test(name)) {
    return regionById('madagascar')
  }

  const pts = Array.isArray(locations) && locations.length ? locations : [{ lat: 20, lng: 0, label: 'Widespread' }]
  const primary = pts[0]
  const id = regionIdFromPoint(primary, {
    marine: /ocean|sea|pacific|atlantic|marine|reef/i.test(primary.label || ''),
  })
  return regionById(id)
}

/** @param {string} id */
export function regionById(id) {
  return GAME_REGIONS.find((r) => r.id === id) || GAME_REGIONS[GAME_REGIONS.length - 1]
}

/**
 * Shuffle and return multiple-choice options including the correct region.
 * @param {GameRegion} correct
 * @param {number} [count]
 */
export function quizChoices(correct, count = 6) {
  const others = GAME_REGIONS.filter((r) => r.id !== correct.id)
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[others[i], others[j]] = [others[j], others[i]]
  }
  const picks = others.slice(0, Math.max(0, count - 1))
  const all = [...picks, correct]
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  return all
}
