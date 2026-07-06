// Deterministic seeded PRNG (mulberry32) - the same worldNumber always
// produces the same layout on every visit (so respawns/reloads don't
// reshuffle a level out from under the player), while different world
// numbers produce genuinely different sequences forever, not a repeating
// cycle of a handful of fixed blueprints.
export function mulberry32(seed) {
  let a = seed >>> 0
  return function rng() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function seedFromWorldNumber(worldNumber) {
  // A simple multiplicative hash so consecutive world numbers don't produce
  // visibly-correlated seeds (which would make e.g. level 4 feel like a
  // subtle remix of level 3).
  return Math.imul(worldNumber, 2654435761) >>> 0
}

export function randRange(rng, min, max) {
  return min + rng() * (max - min)
}

export function randInt(rng, min, max) {
  return Math.floor(randRange(rng, min, max + 1))
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)]
}

export function chance(rng, probability) {
  return rng() < probability
}
