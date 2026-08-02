import { feature } from 'topojson-client'
import countriesTopo from 'world-atlas/countries-110m.json'

/**
 * Unwrap ring longitudes so consecutive points stay continuous
 * (no ±180° jumps).
 * @param {[number, number][]} ring
 */
function unwrapRing(ring) {
  const out = [[ring[0][0], ring[0][1]]]
  for (let i = 1; i < ring.length; i++) {
    let lon = ring[i][0]
    const lat = ring[i][1]
    const prev = out[out.length - 1][0]
    while (lon - prev > 180) lon -= 360
    while (prev - lon > 180) lon += 360
    out.push([lon, lat])
  }
  return out
}

/** @param {[number, number][]} ring */
function closeRing(ring) {
  if (ring.length < 3) return ring
  const a = ring[0]
  const b = ring[ring.length - 1]
  if (a[0] !== b[0] || a[1] !== b[1]) return ring.concat([[a[0], a[1]]])
  return ring
}

/**
 * Clip a ring to lon ∈ [lo, hi] (Sutherland–Hodgman on longitude).
 * @param {[number, number][]} ring
 * @param {number} lo
 * @param {number} hi
 */
function clipRingToLonWindow(ring, lo, hi) {
  const eps = 1e-9
  const intersect = (a, b, edgeLon) => {
    const t = (edgeLon - a[0]) / (b[0] - a[0] || 1e-12)
    return /** @type {[number, number]} */ ([edgeLon, a[1] + t * (b[1] - a[1])])
  }

  let poly = ring
  for (let pass = 0; pass < 2; pass++) {
    const edge = pass === 0 ? lo : hi
    const keep = pass === 0 ? (lon) => lon >= lo - eps : (lon) => lon <= hi + eps
    const out = []
    if (!poly.length) return []
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i]
      const prev = poly[(i + poly.length - 1) % poly.length]
      const curIn = keep(cur[0])
      const prevIn = keep(prev[0])
      if (curIn) {
        if (!prevIn) out.push(intersect(prev, cur, edge))
        out.push(cur)
      } else if (prevIn) {
        out.push(intersect(prev, cur, edge))
      }
    }
    poly = out
  }
  return poly.length >= 3 ? [poly] : []
}

/**
 * Split a ring that crosses the antimeridian into rings in [-180, 180].
 * @param {[number, number][]} ring
 * @returns {[number, number][][]}
 */
function cutRing(ring) {
  if (!ring?.length) return []
  const u = unwrapRing(ring)
  const min = Math.min(...u.map((p) => p[0]))
  const max = Math.max(...u.map((p) => p[0]))

  if (max - min < 180 && min >= -180 && max <= 180) {
    return [closeRing(ring.map((p) => /** @type {[number, number]} */ ([p[0], p[1]])))]
  }

  /** @type {[number, number][][]} */
  const pieces = []
  const startK = Math.floor((min + 180) / 360)
  const endK = Math.floor((max + 180) / 360)
  for (let k = startK; k <= endK; k++) {
    const lo = k * 360 - 180
    const hi = k * 360 + 180
    for (const part of clipRingToLonWindow(u, lo, hi)) {
      if (part.length < 3) continue
      const shifted = part.map(
        ([lon, lat]) => /** @type {[number, number]} */ ([lon - k * 360, lat]),
      )
      pieces.push(closeRing(shifted))
    }
  }
  return pieces.length
    ? pieces
    : [closeRing(ring.map((p) => /** @type {[number, number]} */ ([p[0], p[1]])))]
}

/** @param {[number, number][]} ring */
function ringArea(ring) {
  let sum = 0
  for (let i = 0, n = ring.length - 1; i < n; i++) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  }
  return sum / 2
}

/**
 * @param {GeoJSON.Position[][]} polygon
 * @returns {GeoJSON.Position[][][]}
 */
function cutPolygon(polygon) {
  const [outer, ...holes] = polygon
  const outers = cutRing(/** @type {[number, number][]} */ (outer)).filter(
    (ring) => ring.length >= 4 && Math.abs(ringArea(ring)) > 0.05,
  )
  return outers.map((o) => {
    /** @type {GeoJSON.Position[][]} */
    const poly = [o]
    for (const hole of holes) {
      const cutHoles = cutRing(/** @type {[number, number][]} */ (hole)).filter(
        (ring) => ring.length >= 4 && Math.abs(ringArea(ring)) > 0.01,
      )
      for (const h of cutHoles) poly.push(h)
    }
    return poly
  })
}

/**
 * @param {GeoJSON.Feature} feat
 * @returns {GeoJSON.Feature[]}
 */
function cutFeature(feat) {
  const geom = feat.geometry
  if (!geom || (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon')) {
    return [feat]
  }

  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  /** @type {GeoJSON.Position[][][]} */
  const cutPolys = []
  for (const poly of polys) {
    cutPolys.push(...cutPolygon(poly))
  }

  if (!cutPolys.length) return []
  return [
    {
      ...feat,
      geometry:
        cutPolys.length === 1
          ? { type: 'Polygon', coordinates: cutPolys[0] }
          : { type: 'MultiPolygon', coordinates: cutPolys },
    },
  ]
}

function shouldOmit(feat) {
  const id = String(feat.id ?? '')
  const name = feat.properties?.name ?? ''
  // Antarctica clutters the frame; tiny Fiji still wraps awkwardly at world scale
  return id === '010' || id === '242' || /antarctic/i.test(name)
}

const raw = feature(countriesTopo, countriesTopo.objects.countries)

/** Brand atlas countries with antimeridian cuts (no Leaflet wrap stripes). */
export const ATLAS_COUNTRIES = {
  type: 'FeatureCollection',
  features: raw.features.filter((f) => !shouldOmit(f)).flatMap(cutFeature),
}
