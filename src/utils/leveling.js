const BASE_XP = 100
const GROWTH_RATE = 1.15

export function xpRequiredForLevel(level) {
  return Math.round(BASE_XP * Math.pow(level, GROWTH_RATE))
}

// Derives level/progress from a single source of truth (total lifetime XP),
// so completing/uncompleting tasks never leaves level state inconsistent.
export function getLevelProgress(totalXp) {
  let level = 1
  let xpIntoLevel = totalXp
  let xpForNextLevel = xpRequiredForLevel(level)

  while (xpIntoLevel >= xpForNextLevel) {
    xpIntoLevel -= xpForNextLevel
    level += 1
    xpForNextLevel = xpRequiredForLevel(level)
  }

  return {
    level,
    currentXp: xpIntoLevel,
    xpForNextLevel,
    totalXp,
    progressPercent: Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100)),
  }
}
