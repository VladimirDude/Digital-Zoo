import { UNIQUE_ANIMALS } from './animals.js'

/** Filter groups shown in search UI */
export const FILTER_GROUPS = [
  {
    id: 'personality',
    label: 'Personality',
    options: [
      { id: 'playful', label: 'Playful' },
      { id: 'fierce', label: 'Fierce' },
      { id: 'gentle', label: 'Gentle' },
      { id: 'shy', label: 'Shy' },
      { id: 'curious', label: 'Curious' },
      { id: 'majestic', label: 'Majestic' },
      { id: 'clever', label: 'Clever' },
      { id: 'social', label: 'Social' },
      { id: 'solitary', label: 'Solitary' },
      { id: 'mysterious', label: 'Mysterious' },
    ],
  },
  {
    id: 'habitat',
    label: 'Habitat',
    options: [
      { id: 'ocean', label: 'Ocean' },
      { id: 'forest', label: 'Forest' },
      { id: 'rainforest', label: 'Rainforest' },
      { id: 'desert', label: 'Desert' },
      { id: 'arctic', label: 'Arctic' },
      { id: 'savanna', label: 'Savanna' },
      { id: 'mountains', label: 'Mountains' },
      { id: 'wetlands', label: 'Wetlands' },
    ],
  },
  {
    id: 'size',
    label: 'Size',
    options: [
      { id: 'tiny', label: 'Tiny' },
      { id: 'small', label: 'Small' },
      { id: 'medium', label: 'Medium' },
      { id: 'large', label: 'Large' },
      { id: 'giant', label: 'Giant' },
    ],
  },
  {
    id: 'class',
    label: 'Type',
    options: [
      { id: 'mammal', label: 'Mammal' },
      { id: 'bird', label: 'Bird' },
      { id: 'reptile', label: 'Reptile' },
      { id: 'amphibian', label: 'Amphibian' },
      { id: 'fish', label: 'Fish' },
      { id: 'invertebrate', label: 'Invertebrate' },
    ],
  },
  {
    id: 'vibe',
    label: 'Vibe',
    options: [
      { id: 'cute', label: 'Cute' },
      { id: 'colorful', label: 'Colorful' },
      { id: 'weird', label: 'Weird' },
      { id: 'deadly', label: 'Deadly' },
      { id: 'ancient', label: 'Ancient' },
    ],
  },
]

const ALL_FILTER_IDS = new Set(
  FILTER_GROUPS.flatMap((g) => g.options.map((o) => o.id)),
)

/** Hand-tuned trait packs for well-known animals */
const CURATED = {
  'red panda': ['playful', 'cute', 'curious', 'forest', 'small', 'mammal', 'shy'],
  'giant panda': ['gentle', 'cute', 'curious', 'forest', 'large', 'mammal', 'solitary'],
  otter: ['playful', 'social', 'curious', 'cute', 'wetlands', 'small', 'mammal'],
  'sea otter': ['playful', 'social', 'clever', 'ocean', 'medium', 'mammal', 'cute'],
  meerkat: ['social', 'curious', 'playful', 'savanna', 'small', 'mammal'],
  dolphin: ['social', 'playful', 'clever', 'ocean', 'medium', 'mammal'],
  'bottlenose dolphin': ['social', 'playful', 'clever', 'ocean', 'medium', 'mammal'],
  orca: ['fierce', 'social', 'clever', 'majestic', 'ocean', 'giant', 'mammal'],
  'killer whale': ['fierce', 'social', 'clever', 'majestic', 'ocean', 'giant', 'mammal'],
  wolf: ['social', 'clever', 'fierce', 'forest', 'medium', 'mammal'],
  'gray wolf': ['social', 'clever', 'fierce', 'forest', 'medium', 'mammal'],
  fox: ['clever', 'curious', 'shy', 'forest', 'small', 'mammal'],
  'red fox': ['clever', 'curious', 'shy', 'forest', 'small', 'mammal'],
  'arctic fox': ['cute', 'shy', 'curious', 'arctic', 'small', 'mammal'],
  'fennec fox': ['cute', 'curious', 'shy', 'desert', 'tiny', 'mammal'],
  lion: ['majestic', 'fierce', 'social', 'savanna', 'large', 'mammal'],
  tiger: ['fierce', 'majestic', 'solitary', 'mysterious', 'forest', 'large', 'mammal'],
  cheetah: ['fierce', 'curious', 'savanna', 'large', 'mammal'],
  leopard: ['fierce', 'solitary', 'mysterious', 'forest', 'large', 'mammal'],
  'snow leopard': ['mysterious', 'shy', 'majestic', 'mountains', 'large', 'mammal'],
  jaguar: ['fierce', 'solitary', 'mysterious', 'rainforest', 'large', 'mammal'],
  elephant: ['gentle', 'clever', 'social', 'majestic', 'savanna', 'giant', 'mammal'],
  'african elephant': ['gentle', 'clever', 'social', 'majestic', 'savanna', 'giant', 'mammal'],
  giraffe: ['gentle', 'curious', 'majestic', 'savanna', 'giant', 'mammal'],
  zebra: ['social', 'playful', 'savanna', 'large', 'mammal'],
  hippopotamus: ['fierce', 'social', 'wetlands', 'giant', 'mammal'],
  rhinoceros: ['fierce', 'solitary', 'majestic', 'savanna', 'giant', 'mammal'],
  gorilla: ['gentle', 'social', 'clever', 'rainforest', 'large', 'mammal'],
  chimpanzee: ['social', 'clever', 'playful', 'curious', 'rainforest', 'medium', 'mammal'],
  orangutan: ['clever', 'solitary', 'gentle', 'curious', 'rainforest', 'large', 'mammal'],
  koala: ['gentle', 'shy', 'cute', 'forest', 'small', 'mammal'],
  kangaroo: ['curious', 'playful', 'savanna', 'large', 'mammal'],
  quokka: ['playful', 'cute', 'social', 'curious', 'small', 'mammal'],
  sloth: ['gentle', 'shy', 'mysterious', 'rainforest', 'small', 'mammal', 'weird'],
  axolotl: ['cute', 'weird', 'curious', 'gentle', 'tiny', 'amphibian', 'mysterious'],
  octopus: ['clever', 'mysterious', 'curious', 'solitary', 'ocean', 'medium', 'invertebrate', 'weird'],
  'cuttlefish': ['clever', 'mysterious', 'colorful', 'ocean', 'small', 'invertebrate'],
  penguin: ['social', 'playful', 'cute', 'curious', 'arctic', 'medium', 'bird'],
  'emperor penguin': ['social', 'majestic', 'gentle', 'arctic', 'large', 'bird'],
  flamingo: ['social', 'colorful', 'curious', 'wetlands', 'medium', 'bird'],
  peacock: ['majestic', 'colorful', 'curious', 'forest', 'medium', 'bird'],
  owl: ['mysterious', 'clever', 'solitary', 'shy', 'forest', 'small', 'bird'],
  eagle: ['majestic', 'fierce', 'solitary', 'mountains', 'large', 'bird'],
  raven: ['clever', 'curious', 'mysterious', 'social', 'forest', 'medium', 'bird'],
  parrot: ['playful', 'clever', 'social', 'colorful', 'curious', 'rainforest', 'small', 'bird'],
  macaw: ['playful', 'social', 'colorful', 'clever', 'rainforest', 'medium', 'bird'],
  hummingbird: ['curious', 'playful', 'colorful', 'tiny', 'bird', 'cute'],
  shark: ['fierce', 'mysterious', 'solitary', 'ocean', 'large', 'fish', 'deadly'],
  'great white shark': ['fierce', 'majestic', 'mysterious', 'ocean', 'giant', 'fish', 'deadly'],
  'whale shark': ['gentle', 'majestic', 'curious', 'ocean', 'giant', 'fish'],
  crocodile: ['fierce', 'solitary', 'mysterious', 'wetlands', 'large', 'reptile', 'ancient', 'deadly'],
  'komodo dragon': ['fierce', 'solitary', 'mysterious', 'large', 'reptile', 'ancient', 'deadly'],
  chameleon: ['mysterious', 'curious', 'colorful', 'shy', 'forest', 'small', 'reptile', 'weird'],
  tortoise: ['gentle', 'shy', 'ancient', 'solitary', 'medium', 'reptile'],
  'blue morpho': ['colorful', 'gentle', 'curious', 'rainforest', 'tiny', 'invertebrate', 'cute'],
  'mantis shrimp': ['fierce', 'colorful', 'weird', 'clever', 'ocean', 'tiny', 'invertebrate', 'deadly'],
  'poison dart frog': ['cute', 'deadly', 'colorful', 'tiny', 'amphibian', 'rainforest'],
  'golden poison frog': ['cute', 'deadly', 'colorful', 'tiny', 'amphibian', 'rainforest'],
  'blue poison dart frog': ['cute', 'deadly', 'colorful', 'tiny', 'amphibian', 'rainforest'],
  'blue-ringed octopus': ['cute', 'deadly', 'mysterious', 'ocean', 'tiny', 'invertebrate', 'weird'],
  'slow loris': ['cute', 'deadly', 'shy', 'mysterious', 'tiny', 'mammal', 'rainforest'],
  pufferfish: ['cute', 'deadly', 'weird', 'ocean', 'small', 'fish'],
  lionfish: ['colorful', 'deadly', 'fierce', 'ocean', 'small', 'fish'],
  stonefish: ['deadly', 'mysterious', 'ocean', 'small', 'fish', 'weird'],
  platypus: ['cute', 'deadly', 'weird', 'curious', 'wetlands', 'small', 'mammal'],
  capybara: ['gentle', 'social', 'cute', 'wetlands', 'medium', 'mammal'],
  beaver: ['clever', 'social', 'curious', 'wetlands', 'medium', 'mammal'],
  hedgehog: ['shy', 'cute', 'curious', 'small', 'mammal'],
  raccoon: ['clever', 'curious', 'playful', 'forest', 'small', 'mammal'],
}

/** Keyword → traits. First match patterns win extras. */
const RULES = [
  // Class
  { re: /\b(whale|dolphin|porpoise|seal|sea lion|walrus|manatee|dugong|otter|beaver|bear|wolf|fox|cat|lion|tiger|leopard|cheetah|jaguar|lynx|cougar|puma|hyena|mongoose|meerkat|civet|genet|badger|weasel|marten|mink|ferret|skunk|raccoon|coati|monkey|ape|gibbon|lemur|loris|tarsier|baboon|macaque|gorilla|chimpanzee|orangutan|bonobo|elephant|rhino|hippo|giraffe|deer|elk|moose|bison|buffalo|antelope|gazelle|ibex|goat|sheep|camel|llama|alpaca|horse|ass|donkey|boar|pig|peccary|tapir|aardvark|pangolin|hyrax|kangaroo|wallaby|koala|wombat|possum|glider|platypus|echidna|quoll|bilby|bandicoot|numbat|bat|flying fox|squirrel|chipmunk|prairie|marmot|groundhog|rabbit|hare|pika|hedgehog|mole|shrew|sloth|anteater|armadillo|capybara|agouti|paca|chinchilla|guinea|hamster|gerbil|jerboa|vole|lemming|mouse|rat)\b/, traits: ['mammal'] },
  { re: /\bzebra\b(?!\s+shark)/, traits: ['mammal', 'savanna', 'large'] },
  { re: /\b(eagle|hawk|falcon|kite|buzzard|vulture|condor|owl|osprey|secretarybird|penguin|albatross|petrel|shearwater|gull|tern|skua|auk|puffin|murre|loon|grebe|pelican|cormorant|booby|gannet|frigatebird|stork|heron|egret|ibis|spoonbill|flamingo|crane|swan|goose|duck|teal|mallard|eider|parrot|macaw|cockatoo|lorikeet|kakapo|kea|toucan|hornbill|woodpecker|kingfisher|kookaburra|bee-eater|roller|hoopoe|hummingbird|swift|swallow|martin|crow|raven|magpie|jay|chickadee|titmouse|nuthatch|wren|thrush|robin|bluebird|warbler|sparrow|finch|cardinal|bunting|oriole|blackbird|grackle|starling|dove|pigeon|cuckoo|roadrunner|nightjar|nighthawk|quail|pheasant|peacock|turkey|grouse|ptarmigan|ostrich|emu|cassowary|kiwi|rheas?|bird)\b/, traits: ['bird'] },
  { re: /\b(crocodile|alligator|caiman|gharial|lizard|gecko|iguana|chameleon|monitor|dragon|skink|tegu|snake|python|boa|anaconda|cobra|mamba|viper|rattlesnake|adder|krait|turtle|tortoise|terrapin|tuatara)\b/, traits: ['reptile'] },
  { re: /\b(frog|toad|salamander|newt|axolotl|caecilian|hellbender|olm)\b/, traits: ['amphibian'] },
  { re: /\b(shark|ray|skate|eel|tuna|salmon|trout|bass|catfish|piranha|seahorse|clownfish|tang|grouper|barracuda|swordfish|marlin|cod|halibut|sturgeon|coelacanth|lungfish|carp|koi|goldfish|betta|guppy|tetra|cichlid|sunfish|anglerfish|frogfish|mandarinfish|fish|gar|bowfin|lamprey|hagfish)\b/, traits: ['fish'] },
  { re: /\b(octopus|squid|cuttlefish|nautilus|jellyfish|coral|anemone|starfish|urchin|cucumber|crab|lobster|shrimp|prawn|krill|isopod|barnacle|snail|slug|clam|oyster|mussel|scallop|abalone|conch|nudibranch|butterfly|moth|bee|wasp|ant|beetle|spider|scorpion|dragonfly|grasshopper|cricket|mantis|fly|mosquito|termite|cicada|centipede|millipede|worm|leech|insect|arachnid)\b/, traits: ['invertebrate'] },

  // Habitat
  { re: /\b(whale|dolphin|porpoise|shark|ray|tuna|marlin|swordfish|sea lion|walrus|manatee|dugong|nautilus|jellyfish|coral|anemone|starfish|urchin|octopus|squid|cuttlefish|seahorse|clownfish|manta|moray|barracuda|krill|ocean|marine|sea otter|elephant seal|harbor seal|harp seal|weddell seal|leopard seal)\b/, traits: ['ocean'] },
  { re: /\b(otter|beaver|crocodile|alligator|caiman|heron|egret|ibis|spoonbill|flamingo|pelican|duck|swan|goose|frog|toad|hippo|capybara|muskrat|wetland|marsh|swamp)\b/, traits: ['wetlands'] },
  { re: /\b(arctic|polar|penguin|narwhal|beluga|walrus|reindeer|caribou|muskox|snowy|harp seal|weddell|adelie|emperor penguin)\b/, traits: ['arctic'] },
  { re: /\b(desert|fennec|dromedary|addax|oryx|jerboa|gila|horned lizard|sidewinder|camel|sand cat|thorny devil)\b/, traits: ['desert'] },
  { re: /\b(savanna|lion|cheetah|giraffe|wildebeest|gazelle|impala|hyena|warthog|meerkat|secretarybird|ostrich)\b/, traits: ['savanna'] },
  { re: /\b(mountain|ibex|markhor|tahr|serow|goral|pika|snow leopard|yak|argali|bighorn|chamois|condor|eagle)\b/, traits: ['mountains'] },
  { re: /\b(rainforest|jaguar|toucan|macaw|sloth|okapi|bongo|orangutan|poison|tree frog|quetzal|howler|spider monkey)\b/, traits: ['rainforest'] },
  { re: /\b(forest|deer|wolf|fox|bear|owl|woodpecker|squirrel|marten|badger|boar|lynx|raccoon|chipmunk|jay)\b/, traits: ['forest'] },

  // Size
  { re: /\b(blue whale|fin whale|sperm whale|elephant|giraffe|hippo|whale shark|basking shark|giant squid|colossal|komodo|saltwater crocodile|moose|bison|goliath)\b/, traits: ['giant'] },
  { re: /\b(lion|tiger|bear|gorilla|crocodile|shark|eagle|elk|horse|camel|kangaroo|leopard|jaguar|python|anaconda|manta|walrus|sea lion)\b/, traits: ['large'] },
  { re: /\b(hummingbird|bee|ant|mite|flea|pygmy|tiny|mouse lemur|brookesia|goldfish|newt|gecko|finch|sparrow|shrew|jerboa|pika)\b/, traits: ['tiny'] },
  { re: /\b(rabbit|hare|squirrel|fox|cat|otter|monkey|parrot|owl|duck|turtle|frog|hedgehog|meerkat|raccoon|marten|weasel|bat|snake|lizard)\b/, traits: ['small'] },

  // Personality / vibe heuristics
  { re: /\b(otter|dolphin|meerkat|raccoon|ferret|monkey|lemur|parrot|macaw|penguin|quokka|capybara)\b/, traits: ['playful', 'social'] },
  { re: /\b(shark|tiger|lion|wolf|crocodile|cobra|viper|mamba|eagle|hyena|orca|komodo|piranha|barracuda|tarantula|scorpion|wolverine)\b/, traits: ['fierce'] },
  { re: /\b(panda|deer|dove|sheep|manatee|dugong|tortoise|sloth|alpaca|llama|koala|manatee)\b/, traits: ['gentle'] },
  { re: /\b(owl|octopus|cuttlefish|chameleon|snow leopard|pangolin|aye-aye|tarsier|night|vampire|ghost)\b/, traits: ['mysterious'] },
  { re: /\b(raven|crow|magpie|octopus|dolphin|chimpanzee|orangutan|elephant|parrot|kea|border|raccoon|fox)\b/, traits: ['clever'] },
  { re: /\b(panda|koala|otter|penguin|quokka|red panda|fennec|hedgehog|axolotl|bunny|rabbit|seal|puppy|kitten|sloth|loris|platypus|puffer|dart frog|poison frog)\b/, traits: ['cute'] },
  { re: /\b(peacock|macaw|parrot|flamingo|mandarin|morpho|chameleon|cuttlefish|mandrill|toucan|bee-eater|bird-of-paradise|quetzal|coral|nudibranch)\b/, traits: ['colorful'] },
  { re: /\b(axolotl|platypus|echidna|blob|goblin shark|aye-aye|proboscis|naked|star-nosed|leafy seadragon|mantis shrimp|vampire squid|dumbo)\b/, traits: ['weird'] },
  { re: /\b(cobra|viper|mamba|rattlesnake|taipan|death adder|box jellyfish|stonefish|poison|black widow|funnel-web|blue-ringed|inland taipan|dart frog|puffer|lionfish|scorpionfish|cone snail|slow loris|platypus)\b/, traits: ['deadly'] },
  { re: /\b(tuatara|coelacanth|horseshoe crab|nautilus|alligator|crocodile|sturgeon|gar|ancient)\b/, traits: ['ancient'] },
  { re: /\b(wolf|dolphin|meerkat|penguin|flamingo|bee|ant|elephant|lion|hyena|baboon|macaque|goose|crow)\b/, traits: ['social'] },
  { re: /\b(tiger|leopard|jaguar|orangutan|octopus|eagle|cat|lynx|snow leopard|wolverine|bear)\b/, traits: ['solitary'] },
  { re: /\b(fox|raccoon|monkey|cat|otter|dolphin|crow|parrot|meerkat|squirrel)\b/, traits: ['curious'] },
  { re: /\b(lion|tiger|eagle|elephant|whale|giraffe|stag|elk|peacock|swan|horse|orca)\b/, traits: ['majestic'] },
  { re: /\b(deer|rabbit|hare|mouse|shy|gazelle|dik-dik|pika|loris|kiwi)\b/, traits: ['shy'] },
]

const cache = new Map()

export function getTraits(name) {
  const key = String(name || '').toLowerCase().trim()
  if (cache.has(key)) return cache.get(key)

  const traits = new Set()

  // Curated: exact match, then compound names inherit the trailing curated species
  // e.g. "marine otter" ← "otter", but not "zebra shark" ← "zebra"
  if (CURATED[key]) CURATED[key].forEach((t) => traits.add(t))
  for (const [k, vals] of Object.entries(CURATED)) {
    if (key === k) continue
    if (key.length <= k.length) continue
    const trailing = new RegExp(`(?:^|\\s)${escapeReg(k)}$`)
    if (trailing.test(key)) vals.forEach((t) => traits.add(t))
  }

  for (const rule of RULES) {
    if (rule.re.test(key)) rule.traits.forEach((t) => traits.add(t))
  }

  // Default size if none
  if (![...traits].some((t) => ['tiny', 'small', 'medium', 'large', 'giant'].includes(t))) {
    traits.add('medium')
  }

  // Soft defaults by class
  if (traits.has('mammal') && !traits.has('fierce') && !traits.has('gentle') && !traits.has('playful')) {
    traits.add('curious')
  }

  const list = [...traits].filter((t) => ALL_FILTER_IDS.has(t))
  cache.set(key, list)
  return list
}

export function traitLabel(id) {
  for (const group of FILTER_GROUPS) {
    const opt = group.options.find((o) => o.id === id)
    if (opt) return opt.label
  }
  return id
}

/**
 * Search with optional active filter ids.
 * Every selected filter must match (AND).
 */
export function searchWithFilters(query, activeFilters = [], limit = 10) {
  const q = String(query || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

  const filters = normalizeFilters(activeFilters)
  const hasFilters = filters.length > 0

  if (!q && !hasFilters) return []

  const scored = []
  for (const name of UNIQUE_ANIMALS) {
    const traits = getTraits(name)
    if (hasFilters && !matchesAllFilters(traits, filters)) continue

    const lower = name.toLowerCase()
    let score = 0
    if (q) {
      if (lower === q) score = 100
      else if (lower.startsWith(q)) score = 80
      else if (lower.split(/[\s\-']+/).some((w) => w.startsWith(q))) score = 60
      else if (lower.includes(q)) score = 40
      else if (traits.some((t) => traitLabel(t).toLowerCase().includes(q) || t.includes(q)))
        score = 25
      else continue
    } else {
      score = 20 + Math.min(traits.length, 8)
    }

    score += Math.max(0, 12 - name.length / 8)
    if (hasFilters) {
      const hit = filters.filter((f) => traits.includes(f)).length
      score += hit * 3
    }
    scored.push({ name, score, traits })
  }

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
  return scored.slice(0, limit)
}

export function resolveWithFilters(query, activeFilters = []) {
  const matches = searchWithFilters(query, activeFilters, 1)
  return matches[0]?.name || null
}

export function pickRandomWithFilters(activeFilters = [], exclude = null) {
  const filters = normalizeFilters(activeFilters)
  const pool = filters.length
    ? UNIQUE_ANIMALS.filter((name) => matchesAllFilters(getTraits(name), filters))
    : UNIQUE_ANIMALS
  if (!pool.length) return null
  let name
  let guard = 0
  do {
    name = pool[Math.floor(Math.random() * pool.length)]
    guard += 1
  } while (exclude && name === exclude && pool.length > 1 && guard < 40)
  return name
}

function normalizeFilters(activeFilters) {
  const allowed = ALL_FILTER_IDS
  return [...new Set((activeFilters || []).filter((id) => allowed.has(id)))]
}

function matchesAllFilters(traits, filters) {
  return filters.every((id) => traits.includes(id))
}

function escapeReg(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
