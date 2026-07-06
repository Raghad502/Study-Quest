import {
  GROUND_Y,
  GROUND_HEIGHT,
  GRAVITY,
  getMoveSpeedForWorld,
  getJumpVelocityForWorld,
  getJumpTightnessForWorld,
  getMaxJumpDistance,
  getMaxJumpHeight,
  getGoombaSpeedForWorld,
  getSpikeCountForWorld,
  getEnemyCountForWorld,
  getChunkCountForWorld,
  getUnlockThresholdForWorld,
  getThemeForWorld,
  UNDERWORLD_THEME,
  UNDERWORLD_ENTRANCE_WIDTH,
} from './constants'
import { LEVEL_CHUNKS } from './levels'
import { mulberry32, seedFromWorldNumber, chance } from './rng'

// Procedurally assembles a level by seeding a PRNG from worldNumber and
// stitching together randomly-chosen chunks (levels.js) end to end. Every
// world number produces its own layout forever - there's no fixed set of
// blueprints to cycle back through. The seed is deterministic per
// worldNumber so revisiting a level (reload, respawn, replay from the map)
// never reshuffles it out from under the player, but no two world numbers
// ever produce the same coordinates. getUndergroundLevel() reuses the same
// chunk pool/assembler for the hidden bonus sub-level reached through the
// surface level's entrance pipe.

const LEAD_IN_WIDTH = 220 // guaranteed safe flat ground at spawn
const LEAD_OUT_WIDTH = 260 // guaranteed safe flat ground before the goal
const ENTRANCE_CHUNK_WIDTH = 200
const ENTRANCE_OFFSET = 90
const SPIKE_HEIGHT = 20

function pickChunkType(rng, ctx, previousType, spikesRemaining, enemiesRemaining) {
  const candidates = LEVEL_CHUNKS.filter((c) => c.type !== previousType || LEVEL_CHUNKS.length === 1)
  const weighted = candidates.map((chunk) => {
    let weight = chunk.weight(ctx)
    if (chunk.type === 'spikeGauntlet' || chunk.type === 'elevatedSpikePlatform') {
      weight *= spikesRemaining > 0 ? 1.6 : 0.2
    }
    if (chunk.type === 'enemyPatrolZone') {
      weight *= enemiesRemaining > 0 ? 1.6 : 0.2
    }
    return { chunk, weight: Math.max(0.05, weight) }
  })
  const total = weighted.reduce((sum, w) => sum + w.weight, 0)
  let roll = rng() * total
  for (const { chunk, weight } of weighted) {
    roll -= weight
    if (roll <= 0) return chunk
  }
  return weighted[weighted.length - 1].chunk
}

function countSpikesAndEnemies(chunk) {
  return { spikes: chunk.spikes.length, enemies: chunk.enemySpawns.length }
}

// Shared per-chunk translation logic (chunk-local offsets -> absolute
// coordinates) used by both the surface level and the underworld - keeps a
// single place that understands how a chunk turns into real level data.
function createAssembler(theme) {
  const groundSegments = []
  const platforms = []
  const pipes = []
  const coins = []
  const spikes = []
  const goombaSpawns = []
  let cursor = 0
  let groundStart = 0
  let undergroundEntrance = null

  function closeGroundSegment(endX) {
    if (endX > groundStart) groundSegments.push({ x: groundStart, width: endX - groundStart })
  }

  function placeChunk(chunk) {
    const isPit = chunk.terrain === 'pit'
    if (isPit) closeGroundSegment(cursor)

    for (const p of chunk.platforms ?? []) {
      const x = cursor + p.offset
      platforms.push({
        id: `platform-${platforms.length}`,
        x,
        y: p.y,
        baseX: x,
        baseY: p.y,
        width: p.width,
        height: p.height,
        behavior: theme.platformBehavior,
        hidden: false,
        standTimer: 0,
        respawnAt: 0,
      })
    }
    for (const c of chunk.coins ?? []) {
      coins.push({ id: `coin-${coins.length}`, x: cursor + c.offset, y: c.y, collected: false, bonus: !!c.bonus })
    }
    for (const s of chunk.spikes ?? []) {
      spikes.push({ id: `spike-${spikes.length}`, x: cursor + s.offset, y: s.y, width: s.width, height: SPIKE_HEIGHT })
    }
    for (const e of chunk.enemySpawns ?? []) {
      goombaSpawns.push(cursor + e)
    }
    if (chunk.pipe) {
      pipes.push({
        x: cursor + chunk.pipe.offset,
        y: GROUND_Y - chunk.pipe.height,
        width: chunk.pipe.width,
        height: chunk.pipe.height,
      })
    }
    if (chunk.entrance) {
      undergroundEntrance = {
        x: cursor + chunk.entrance.offset,
        y: GROUND_Y - chunk.entrance.height,
        width: chunk.entrance.width,
        height: chunk.entrance.height,
      }
    }

    cursor += chunk.width
    if (isPit) groundStart = cursor
  }

  return {
    placeChunk,
    finish: () => closeGroundSegment(cursor),
    get cursor() {
      return cursor
    },
    groundSegments,
    platforms,
    pipes,
    coins,
    spikes,
    goombaSpawns,
    get undergroundEntrance() {
      return undergroundEntrance
    },
  }
}

function assembleRandomChunks(assembler, rng, ctx, chunkCount, spikeTarget, enemyTarget, bonusCoinChance = 0) {
  let spikesPlaced = 0
  let enemiesPlaced = 0
  let previousType = null

  for (let i = 0; i < chunkCount; i++) {
    const chunkDef = pickChunkType(rng, ctx, previousType, spikeTarget - spikesPlaced, enemyTarget - enemiesPlaced)
    const chunk = chunkDef.generate(rng, ctx)
    if (bonusCoinChance > 0) {
      chunk.coins = (chunk.coins ?? []).map((c) => ({ ...c, bonus: chance(rng, bonusCoinChance) }))
    }
    const { spikes: sc, enemies: ec } = countSpikesAndEnemies(chunk)
    spikesPlaced += sc
    enemiesPlaced += ec
    previousType = chunkDef.type
    assembler.placeChunk(chunk)
  }
}

function buildDifficultyContext(worldNumber) {
  return {
    worldNumber,
    groundY: GROUND_Y,
    moveSpeed: getMoveSpeedForWorld(worldNumber),
    jumpVelocity: getJumpVelocityForWorld(worldNumber),
    gravity: GRAVITY,
    jumpTightness: getJumpTightnessForWorld(worldNumber),
    maxJumpDistance: getMaxJumpDistance(worldNumber),
    maxJumpHeight: getMaxJumpHeight(worldNumber),
  }
}

export function getLevel(worldNumber = 1) {
  const rng = mulberry32(seedFromWorldNumber(worldNumber))
  const theme = getThemeForWorld(worldNumber)
  const ctx = buildDifficultyContext(worldNumber)
  const assembler = createAssembler(theme)

  // Guaranteed safe landing at spawn - fixed width/coins so nothing spills
  // past this deliberately-fixed boundary.
  assembler.placeChunk({
    width: LEAD_IN_WIDTH,
    terrain: 'ground',
    coins: [
      { offset: LEAD_IN_WIDTH * 0.4, y: GROUND_Y - 40 },
      { offset: LEAD_IN_WIDTH * 0.7, y: GROUND_Y - 40 },
    ],
  })

  // The Underworld entrance - a special glowing pipe every surface level
  // guarantees exactly one of, always on solid, hazard-free ground.
  assembler.placeChunk({
    width: ENTRANCE_CHUNK_WIDTH,
    terrain: 'ground',
    entrance: { offset: ENTRANCE_OFFSET, width: UNDERWORLD_ENTRANCE_WIDTH, height: 90 },
  })

  assembleRandomChunks(
    assembler,
    rng,
    ctx,
    getChunkCountForWorld(worldNumber),
    getSpikeCountForWorld(worldNumber),
    getEnemyCountForWorld(worldNumber)
  )

  // Guaranteed safe approach to the gate/flagpole.
  assembler.placeChunk({ width: LEAD_OUT_WIDTH, terrain: 'ground' })
  assembler.finish()

  const worldWidth = assembler.cursor + 150
  const gate = { x: assembler.cursor - LEAD_OUT_WIDTH / 2, y: GROUND_Y - 100, width: 20, height: 100 }
  const flagpole = { x: gate.x + 50, y: GROUND_Y - 160, width: 12, height: 160 }

  return {
    worldNumber,
    worldWidth,
    groundY: GROUND_Y,
    groundHeight: GROUND_HEIGHT,
    groundSegments: assembler.groundSegments,
    platforms: assembler.platforms,
    pipes: assembler.pipes,
    coins: assembler.coins,
    spikes: assembler.spikes,
    goombaSpawns: assembler.goombaSpawns,
    goombaSpeed: getGoombaSpeedForWorld(worldNumber),
    moveSpeed: ctx.moveSpeed,
    jumpVelocity: ctx.jumpVelocity,
    unlockThreshold: getUnlockThresholdForWorld(worldNumber),
    theme,
    gate,
    flagpole,
    undergroundEntrance: assembler.undergroundEntrance,
  }
}

// The hidden bonus sub-level behind a surface level's entrance pipe: shorter,
// hazard-dense, high-value coins, no gate/flagpole - just an exit portal at
// the far end that sends the player back to the surface.
export function getUndergroundLevel(worldNumber = 1) {
  const rng = mulberry32(seedFromWorldNumber(worldNumber) ^ 0x5eed5eed)
  const theme = UNDERWORLD_THEME
  const ctx = buildDifficultyContext(worldNumber)
  const assembler = createAssembler(theme)

  assembler.placeChunk({
    width: LEAD_IN_WIDTH,
    terrain: 'ground',
    coins: [{ offset: LEAD_IN_WIDTH * 0.5, y: GROUND_Y - 40 }],
  })

  const chunkCount = Math.max(4, Math.round(getChunkCountForWorld(worldNumber) * 0.5))
  assembleRandomChunks(
    assembler,
    rng,
    ctx,
    chunkCount,
    getSpikeCountForWorld(worldNumber) + 2, // trickier than the surface
    getEnemyCountForWorld(worldNumber),
    0.4 // ~40% of coins down here are high-value bonus coins
  )

  assembler.placeChunk({ width: LEAD_OUT_WIDTH, terrain: 'ground' })
  assembler.finish()

  const worldWidth = assembler.cursor + 150
  const exitPortal = { x: assembler.cursor - LEAD_OUT_WIDTH / 2, y: GROUND_Y - 90, width: UNDERWORLD_ENTRANCE_WIDTH, height: 90 }

  return {
    worldNumber,
    worldWidth,
    groundY: GROUND_Y,
    groundHeight: GROUND_HEIGHT,
    groundSegments: assembler.groundSegments,
    platforms: assembler.platforms,
    pipes: assembler.pipes,
    coins: assembler.coins,
    spikes: assembler.spikes,
    goombaSpawns: assembler.goombaSpawns,
    goombaSpeed: getGoombaSpeedForWorld(worldNumber),
    moveSpeed: ctx.moveSpeed,
    jumpVelocity: ctx.jumpVelocity,
    unlockThreshold: Infinity, // no gate down here
    theme,
    gate: null,
    flagpole: null,
    exitPortal,
  }
}

export function isOverGround(level, x) {
  return level.groundSegments.some((seg) => x >= seg.x && x <= seg.x + seg.width)
}
