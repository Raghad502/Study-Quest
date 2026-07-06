export const STORAGE_KEYS = {
  TASKS: 'gamified-productivity:tasks',
  TOTAL_XP: 'gamified-productivity:totalXp',
  HP: 'gamified-productivity:hp',
  GOLD: 'gamified-productivity:gold',
  APPEARANCE: 'gamified-productivity:appearance',
  WORLD_NUMBER: 'gamified-productivity:worldNumber',
  HIGHEST_WORLD_UNLOCKED: 'gamified-productivity:highestWorldUnlocked',
  SHOP_ITEMS: 'gamified-productivity:shopItems',
  BATTLE_LOG: 'gamified-productivity:battleLog',
  STREAK: 'gamified-productivity:streak',
  STREAK_DATE: 'gamified-productivity:streakDate',
  OWNED_OUTFITS: 'gamified-productivity:ownedOutfits',
  OWNED_HAIR_COLORS: 'gamified-productivity:ownedHairColors',
  OWNED_HAIR_STYLES: 'gamified-productivity:ownedHairStyles',
}

export const MAX_HP = 100
export const BATTLE_LOG_LIMIT = 30

export const DIFFICULTY_ORDER = ['easy', 'medium', 'hard']

export const DIFFICULTY_STYLES = {
  easy: {
    label: 'Easy',
    xp: 10,
    gold: 5,
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-400',
    badgeSelected: 'bg-emerald-500 text-white ring-emerald-600',
    border: 'border-l-emerald-500',
  },
  medium: {
    label: 'Medium',
    xp: 20,
    gold: 10,
    dot: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-700 ring-1 ring-amber-400',
    badgeSelected: 'bg-amber-500 text-white ring-amber-600',
    border: 'border-l-amber-500',
  },
  hard: {
    label: 'Hard',
    xp: 40,
    gold: 20,
    dot: 'bg-rose-500',
    badge: 'bg-rose-100 text-rose-700 ring-1 ring-rose-400',
    badgeSelected: 'bg-rose-500 text-white ring-rose-600',
    border: 'border-l-rose-500',
  },
}

export const DIFFICULTY_XP = Object.fromEntries(
  DIFFICULTY_ORDER.map((id) => [id, DIFFICULTY_STYLES[id].xp])
)

export const DIFFICULTY_GOLD = Object.fromEntries(
  DIFFICULTY_ORDER.map((id) => [id, DIFFICULTY_STYLES[id].gold])
)

export const SHOP_STARTER_ITEMS = [
  { id: 'starter-gaming', name: '30 min Gaming Break', cost: 50, type: 'reward' },
  { id: 'starter-episode', name: 'Watch an Episode', cost: 30, type: 'reward' },
  { id: 'starter-snack', name: 'Favorite Snack', cost: 40, type: 'reward' },
  { id: 'starter-movie', name: 'Movie Night', cost: 100, type: 'reward' },
  {
    id: 'starter-speed',
    name: 'Speed Boost (20s)',
    cost: 30,
    type: 'powerup',
    effect: 'speed',
    durationMs: 20000,
  },
  {
    id: 'starter-shield',
    name: 'Shield (15s)',
    cost: 40,
    type: 'powerup',
    effect: 'shield',
    durationMs: 15000,
  },
]

// --- Human avatar customizer ---

export const SKIN_TONES = ['#FFDBAC', '#F1C27D', '#E0AC69', '#C68642', '#8D5524', '#5A3825']
export const OUTFIT_COLORS = ['#E52521', '#1E90FF', '#00A83E', '#FBD000', '#9B59B6', '#FF7F27', '#2C2C2C', '#FFFFFF']
export const HAIR_COLORS = ['#2C1B0E', '#5A3825', '#8D5524', '#E8B923', '#B22222', '#4C4C4C', '#6B3FA0']
export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'long', label: 'Long' },
  { id: 'curly', label: 'Curly' },
]

export const DEFAULT_APPEARANCE = {
  skinTone: SKIN_TONES[0],
  outfitColor: OUTFIT_COLORS[0],
  hairStyle: 'short',
  hairColor: HAIR_COLORS[0],
}

// Premium customize-store options: unlocked with gold, then free to
// re-equip forever afterward (ownership persists, not a per-use purchase).
export const PREMIUM_OUTFIT_COLORS = [
  { color: '#39FF14', cost: 60 }, // Radioactive Green
  { color: '#FF10F0', cost: 60 }, // Hot Pink
  { color: '#00FFF7', cost: 80 }, // Cyber Cyan
  { color: '#FFD700', cost: 120 }, // Royal Gold
  { color: '#FF4500', cost: 70 }, // Blaze Orange
  { color: '#1A1A2E', cost: 90 }, // Obsidian
  { color: '#E0B0FF', cost: 100 }, // Amethyst
  { color: '#FF1493', cost: 150 }, // Deep Pink Legendary
]
export const PREMIUM_HAIR_COLORS = [
  { color: '#00FFF7', cost: 50 }, // Cyan
  { color: '#FF6EC7', cost: 50 }, // Bubblegum Pink
  { color: '#C0C0C0', cost: 90 }, // Silver
  { color: '#FFFFFF', cost: 130 }, // Platinum
  { color: '#39FF14', cost: 60 }, // Toxic Green
  { color: '#FFA500', cost: 60 }, // Sunset Orange
  { color: '#4B0082', cost: 100 }, // Indigo
  { color: '#FFD700', cost: 140 }, // Golden Legendary
]

// Premium hairstyles - same unlock-once-then-free-to-equip model as colors,
// but rendered via extra buildHairMarkup branches in sprites.js.
export const PREMIUM_HAIR_STYLES = [
  { id: 'mohawk', label: 'Mohawk', cost: 70 },
  { id: 'ponytail', label: 'Ponytail', cost: 70 },
  { id: 'afro', label: 'Afro', cost: 110 },
]

// --- 2D platformer world tuning ---

export const CANVAS_WIDTH = 896
export const CANVAS_HEIGHT = 448
export const GROUND_Y = 348
export const GROUND_HEIGHT = 100

export const GRAVITY = 1800 // px/s^2
// Base run/jump speed now lives in the per-world formulas further down
// (getMoveSpeedForWorld/getJumpVelocityForWorld) since both escalate with
// world number - the level object carries the resolved values per level.
export const SPEED_BOOST_MULTIPLIER = 1.5

export const PIT_FALL_DAMAGE = 10

export const COIN_GOLD = 5
export const CHEST_GOLD = 25

export const GOOMBA_DAMAGE = 10
export const GOOMBA_PATROL_RANGE = 60
export const GOOMBA_RESPAWN_MS = 6000
export const HIT_INVINCIBILITY_MS = 1200

export const SPIKE_DAMAGE = 15
export const WATER_DAMAGE = 12

// --- Per-world platform behavior tuning ---

export const OSCILLATE_AMPLITUDE = 18
export const OSCILLATE_SPEED = 800 // ms per cycle-ish (used inside a sine)

export const CRUMBLE_STAND_TIME = 0.6 // seconds standing before it gives way
export const CRUMBLE_RESPAWN_MS = 3000

export const WIND_CYCLE_MS = 1500 // period of the alternating gust sine wave

export const CAMERA_SMOOTH = 6 // higher = camera catches up to the player faster

// --- World/stage progression (difficulty scales with worldNumber, 1-indexed,
// forever - not just for the first few levels) ---

export const BASE_GOOMBA_SPEED = 55
export const GOOMBA_SPEED_PER_WORLD = 12
export const MAX_GOOMBA_SPEED = 220

export const BASE_TASKS_PER_UNLOCK = 3
export const TASKS_PER_UNLOCK_GROWTH = 1
export const MAX_TASKS_PER_UNLOCK = 7

export function getGoombaSpeedForWorld(worldNumber) {
  return Math.min(MAX_GOOMBA_SPEED, BASE_GOOMBA_SPEED + (worldNumber - 1) * GOOMBA_SPEED_PER_WORLD)
}

export function getUnlockThresholdForWorld(worldNumber) {
  return Math.min(MAX_TASKS_PER_UNLOCK, BASE_TASKS_PER_UNLOCK + (worldNumber - 1) * TASKS_PER_UNLOCK_GROWTH)
}

// The player's own run/jump speed also escalates with world number - higher
// levels don't just add harder geometry, they make you cover it faster.
export const BASE_MOVE_SPEED = 220 // px/s
export const MOVE_SPEED_PER_WORLD = 5
export const MAX_MOVE_SPEED = 340

export const BASE_JUMP_VELOCITY = -680 // px/s (negative = upward)
export const JUMP_VELOCITY_PER_WORLD = -3
export const MAX_JUMP_VELOCITY = -760

export function getMoveSpeedForWorld(worldNumber) {
  return Math.min(MAX_MOVE_SPEED, BASE_MOVE_SPEED + (worldNumber - 1) * MOVE_SPEED_PER_WORLD)
}

export function getJumpVelocityForWorld(worldNumber) {
  return Math.max(MAX_JUMP_VELOCITY, BASE_JUMP_VELOCITY + (worldNumber - 1) * JUMP_VELOCITY_PER_WORLD)
}

// How large a fraction of the player's own maximum jump distance/height the
// level generator is allowed to use for gaps and platform-height changes.
// Climbs toward (but never reaches) 1.0, so every level stays completable -
// jumps just get tighter and less forgiving as the world number climbs.
export const BASE_JUMP_TIGHTNESS = 0.55
export const JUMP_TIGHTNESS_PER_WORLD = 0.012
export const MAX_JUMP_TIGHTNESS = 0.86

export function getJumpTightnessForWorld(worldNumber) {
  return Math.min(MAX_JUMP_TIGHTNESS, BASE_JUMP_TIGHTNESS + (worldNumber - 1) * JUMP_TIGHTNESS_PER_WORLD)
}

// Physics-derived reach limits for the given world's move/jump speed -
// everything the generator places (pit widths, platform gaps, height
// changes) is sized as a fraction (jumpTightness) of these, so levels always
// stay jumpable no matter how fast the player has gotten.
export function getMaxJumpDistance(worldNumber) {
  const moveSpeed = getMoveSpeedForWorld(worldNumber)
  const jumpVelocity = getJumpVelocityForWorld(worldNumber)
  const airTime = (2 * Math.abs(jumpVelocity)) / GRAVITY
  return moveSpeed * airTime
}

export function getMaxJumpHeight(worldNumber) {
  const jumpVelocity = getJumpVelocityForWorld(worldNumber)
  return (jumpVelocity * jumpVelocity) / (2 * GRAVITY)
}

// Hazard/obstacle density and overall level length, both grow with world
// number so higher levels are not just faster but also busier and longer.
export const BASE_SPIKE_COUNT = 2
export const SPIKE_COUNT_PER_WORLD = 0.4
export const MAX_SPIKE_COUNT = 10

export const BASE_ENEMY_COUNT = 3
export const ENEMY_COUNT_PER_WORLD = 0.5
export const MAX_ENEMY_COUNT = 12

export const BASE_CHUNK_COUNT = 9
export const CHUNK_COUNT_PER_WORLD = 0.35
export const MAX_CHUNK_COUNT = 22

export function getSpikeCountForWorld(worldNumber) {
  return Math.min(MAX_SPIKE_COUNT, Math.round(BASE_SPIKE_COUNT + (worldNumber - 1) * SPIKE_COUNT_PER_WORLD))
}

export function getEnemyCountForWorld(worldNumber) {
  return Math.min(MAX_ENEMY_COUNT, Math.round(BASE_ENEMY_COUNT + (worldNumber - 1) * ENEMY_COUNT_PER_WORLD))
}

export function getChunkCountForWorld(worldNumber) {
  return Math.min(MAX_CHUNK_COUNT, Math.round(BASE_CHUNK_COUNT + (worldNumber - 1) * CHUNK_COUNT_PER_WORLD))
}

// Three hand-authored visual themes (each paired with its own level layout
// in levels.js), cycling forever as worldNumber climbs (world 4 reuses theme
// 0 at higher difficulty, world 5 reuses theme 1, ...).
// World 1 - Normal: static platforms, standard-speed Goomba.
// World 2 - Fast + Moving Platforms: speed scaling kicks in, platforms drift.
// World 3 - Tropical Island & Sea World: platforms crumble underfoot, sea
// breeze pushes the player side to side, and falling in a gap means the sea
// itself deals damage.
export const WORLD_THEMES = [
  {
    name: 'Sunny Overworld',
    sky: '#5C94FC',
    skyBottom: '#BFE0FF',
    showClouds: true,
    cloudColor: '#FFFFFF',
    brick: '#D84318',
    brickMortar: '#8E2E12',
    platform: '#E8A33D',
    platformOutline: '#A8621C',
    pipeGreen: '#00A83E',
    pipeGreenLight: '#1EC652',
    pipeOutline: '#00611F',
    mapIcon: '🌴',
    nodeColor: 'bg-emerald-500',
    nodeRing: 'ring-emerald-300',
    nodeBorder: 'border-emerald-700',
    enemyType: 'goomba',
    platformBehavior: 'static',
    decoration: 'sun',
    groundStyle: 'grass',
    platformStyle: 'wood',
  },
  {
    name: 'Underground Dungeon',
    sky: '#0B0B2A',
    skyBottom: '#1C1B3A',
    showClouds: false,
    cloudColor: '#1A1A3A',
    brick: '#2B4C7E',
    brickMortar: '#15253F',
    platform: '#3E6B9E',
    platformOutline: '#173151',
    pipeGreen: '#0F7A3D',
    pipeGreenLight: '#17A34E',
    pipeOutline: '#053018',
    mapIcon: '🦇',
    nodeColor: 'bg-indigo-600',
    nodeRing: 'ring-indigo-300',
    nodeBorder: 'border-indigo-800',
    enemyType: 'bat',
    platformBehavior: 'oscillate',
    decoration: 'stalactites',
    groundStyle: 'stone',
    platformStyle: 'stone',
  },
  {
    name: 'Tropical Island & Sea World',
    sky: '#3EC6E0',
    skyBottom: '#CFF7EA',
    showClouds: true,
    cloudColor: '#FFFFFF',
    brick: '#E8D48A',
    brickMortar: '#C9A227',
    platform: '#F5D76E',
    platformOutline: '#C9A227',
    pipeGreen: '#2E8B57',
    pipeGreenLight: '#3FAF6D',
    pipeOutline: '#1F5F3D',
    mapIcon: '🏝️',
    nodeColor: 'bg-yellow-400',
    nodeRing: 'ring-yellow-200',
    nodeBorder: 'border-yellow-600',
    enemyType: 'crab',
    platformBehavior: 'crumble',
    windForce: 45,
    hazardType: 'water',
    decoration: 'tropical',
    groundStyle: 'sand',
    platformStyle: 'sand',
  },
]

export function getThemeForWorld(worldNumber) {
  return WORLD_THEMES[(worldNumber - 1) % WORLD_THEMES.length]
}

// --- The Underworld: a hidden bonus sub-level reached via a special pipe on
// the surface. Its visual theme never cycles like the surface worlds do -
// it always looks like a dim, glowing cavern, no matter which surface
// world/theme the entrance was found in.
export const UNDERWORLD_THEME = {
  name: 'The Underworld',
  sky: '#020210',
  skyBottom: '#0A0A2E',
  showClouds: false,
  cloudColor: '#0A0A2E',
  brick: '#1C1730',
  brickMortar: '#3D2F6B',
  platform: '#2A2148',
  platformOutline: '#6B4FD8',
  pipeGreen: '#00A83E',
  pipeGreenLight: '#1EC652',
  pipeOutline: '#00611F',
  enemyType: 'bat',
  platformBehavior: 'crumble',
  decoration: 'crystals',
  groundStyle: 'stone',
  platformStyle: 'stone',
}

export const BONUS_COIN_GOLD = 25 // 5x a normal coin - the whole point of the detour
export const UNDERWORLD_RETURN_OFFSET = 80 // how far past the entrance pipe the player reappears
export const UNDERWORLD_ENTRANCE_WIDTH = 64

export function getDifficultyStars(worldNumber) {
  return Math.min(5, 1 + Math.floor((worldNumber - 1) / 2))
}

// --- Study Pet Companion (grows with lifetime XP, grants passive boosts) ---

export const PET_XP_THRESHOLDS = [0, 150, 400, 900, 1800, 3200, 5200, 8000]
export const PET_MAX_LEVEL = PET_XP_THRESHOLDS.length

export function getPetLevelForXp(totalXp) {
  let level = 1
  for (let i = 1; i < PET_XP_THRESHOLDS.length; i++) {
    if (totalXp >= PET_XP_THRESHOLDS[i]) level = i + 1
  }
  return level
}

// Coin magnet radius (px) - pulls nearby coins in without touching them.
const MAGNET_RADIUS_BY_LEVEL = [0, 30, 45, 60, 75, 90, 110, 135]
export function getCoinMagnetRadius(petLevel) {
  const idx = Math.max(0, Math.min(petLevel, MAGNET_RADIUS_BY_LEVEL.length) - 1)
  return MAGNET_RADIUS_BY_LEVEL[idx]
}

// Shield power-up duration multiplier - a well-fed pet extends your shield.
const SHIELD_MULTIPLIER_BY_LEVEL = [1, 1, 1, 1.25, 1.5, 1.75, 2, 2.5]
export function getShieldDurationMultiplier(petLevel) {
  const idx = Math.max(0, Math.min(petLevel, SHIELD_MULTIPLIER_BY_LEVEL.length) - 1)
  return SHIELD_MULTIPLIER_BY_LEVEL[idx]
}

// Which of the 5 hand-authored pet sprites (sprites.js) to draw at a given
// level - multiple levels can share a look, growing more elaborate over time.
export function getPetVisualTier(petLevel) {
  if (petLevel >= 8) return 5
  if (petLevel >= 7) return 4
  if (petLevel >= 5) return 3
  if (petLevel >= 3) return 2
  return 1
}

// --- Exam Boss Fight ---

export const BOSS_MAX_HP = 100
export const BOSS_SPELL_DAMAGE = 20 // correct answer -> 5 hits to win
export const BOSS_HIT_DAMAGE = 12 // incorrect answer + failed dodge
export const BOSS_DODGE_WINDOW_MS = 1500
export const BOSS_VICTORY_XP = 80
export const BOSS_VICTORY_GOLD = 60
