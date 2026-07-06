// Procedural level chunk library. Instead of a handful of hand-authored
// blueprints that eventually repeat, levelGenerator.js seeds a PRNG per
// worldNumber and randomly assembles a sequence of these chunks end to end -
// every world number produces a genuinely fresh arrangement, forever, while
// each individual chunk stays internally consistent with the current
// world's move/jump physics (so nothing is ever un-jumpable).
import { randRange, randInt, chance } from './rng'

const SPIKE_HEIGHT = 20
const PLATFORM_HEIGHT = 16
const MAX_PLATFORM_RISE = 220 // keep platforms on-screen regardless of jump budget

// A player launching from (0, 0) at the given move/jump speed traces this
// parabola - used to scatter coins along the *actual* trajectory a jump
// would follow, so they read as a natural arc rather than a straight line.
function arcPoints(distance, moveSpeed, jumpVelocity, gravity, count = 3) {
  const direction = Math.sign(distance) || 1
  const travelTime = Math.abs(distance) / moveSpeed
  const points = []
  for (let i = 1; i <= count; i++) {
    const t = (travelTime * i) / (count + 1)
    points.push({
      dx: direction * moveSpeed * t,
      dy: jumpVelocity * t + 0.5 * gravity * t * t,
    })
  }
  return points
}

function flatStretch(rng, ctx) {
  const width = randRange(rng, 200, 340)
  const coins = []
  const coinCount = randInt(rng, 2, 4)
  for (let i = 0; i < coinCount; i++) {
    coins.push({ offset: (width / (coinCount + 1)) * (i + 1), y: ctx.groundY - 40 })
  }
  // Purely decorative solid obstacle - occasionally breaks up an otherwise
  // empty stretch, same jump-over solid it's always been.
  const pipe = chance(rng, 0.25) ? { offset: width * 0.55, width: 56, height: randRange(rng, 60, 100) } : null
  return { width, terrain: 'ground', platforms: [], coins, spikes: [], enemySpawns: [], pipe }
}

// A ground pit sized as a safe fraction of the player's own max jump
// distance - real fall risk (pit damage) if misjudged, with coins tracing
// the actual jump arc across the gap and an occasional bonus platform. The
// chunk is the gap itself (no built-in lead-in/landing ground) - whatever
// ground chunk comes before/after supplies the runway and landing.
function singleGapHop(rng, ctx) {
  const gap = ctx.maxJumpDistance * ctx.jumpTightness * randRange(rng, 0.55, 0.88)
  const coins = arcPoints(gap, ctx.moveSpeed, ctx.jumpVelocity, ctx.gravity, 3).map((p) => ({
    offset: p.dx,
    y: ctx.groundY - 20 - p.dy,
  }))
  const platforms = []
  if (chance(rng, 0.3 + ctx.worldNumber * 0.01)) {
    const midY = ctx.groundY - randRange(rng, 60, 120)
    platforms.push({ offset: gap / 2 - 30, y: midY, width: 60, height: PLATFORM_HEIGHT })
    coins.push({ offset: gap / 2, y: midY - 26 })
  }
  return {
    width: gap,
    terrain: 'pit',
    platforms,
    coins,
    spikes: [],
    enemySpawns: [],
  }
}

// Platforms floating above solid ground (missing a jump just drops you back
// to the floor, no fall damage) - the challenge is pure platforming/coin
// collection, tracing a staircase up or down.
function staircase(rng, ctx, direction) {
  const stepCount = randInt(rng, 2, 4)
  const stepGap = ctx.maxJumpDistance * ctx.jumpTightness * randRange(rng, 0.4, 0.65)
  const stepRise = Math.min(MAX_PLATFORM_RISE, ctx.maxJumpHeight * ctx.jumpTightness * randRange(rng, 0.35, 0.6))
  const platforms = []
  const coins = []
  let x = randRange(rng, 90, 150)
  let y = ctx.groundY - randRange(rng, 50, 90)
  let prevX = 0
  let prevY = 0
  for (let i = 0; i < stepCount; i++) {
    const width = randRange(rng, 70, 110)
    platforms.push({ offset: x, y, width, height: PLATFORM_HEIGHT })
    const arc = arcPoints(x - prevX, ctx.moveSpeed, ctx.jumpVelocity, ctx.gravity, 2)
    for (const p of arc) coins.push({ offset: prevX + p.dx, y: prevY - 24 - p.dy })
    coins.push({ offset: x + width / 2, y: y - 26 })
    prevX = x
    prevY = y
    x += width + stepGap
    y += direction * stepRise * (i % 2 === 0 ? 1 : 0.6)
    y = Math.min(y, ctx.groundY - 40)
  }
  return {
    width: x + 60,
    terrain: 'ground',
    platforms,
    coins,
    spikes: [],
    enemySpawns: [],
  }
}

// A short run of ground spikes, each cleared with a small hop - trickier
// than a single spike since the landing window between them is tight.
function spikeGauntlet(rng, ctx) {
  const spikeCount = randInt(rng, 1, ctx.worldNumber >= 6 ? 3 : 2)
  const hopGap = ctx.maxJumpDistance * ctx.jumpTightness * randRange(rng, 0.3, 0.5)
  const spikes = []
  const coins = []
  let x = randRange(rng, 100, 160)
  for (let i = 0; i < spikeCount; i++) {
    const spikeWidth = 40
    spikes.push({ offset: x, width: spikeWidth, y: ctx.groundY - SPIKE_HEIGHT })
    coins.push({ offset: x + spikeWidth / 2, y: ctx.groundY - 70 })
    x += spikeWidth + hopGap
  }
  return { width: x + 100, terrain: 'ground', platforms: [], coins, spikes, enemySpawns: [] }
}

// A platform with a spike occupying part of it - always leaves at least
// half the platform clear so it's a precision-landing challenge, never a
// guaranteed hit.
function elevatedSpikePlatform(rng, ctx) {
  const platformWidth = randRange(rng, 130, 170)
  const platformY = ctx.groundY - randRange(rng, 70, 140)
  const leadIn = randRange(rng, 90, 150)
  const spikeWidth = platformWidth * 0.4
  const spikeOnLeft = chance(rng, 0.5)
  const spikeOffset = spikeOnLeft ? leadIn : leadIn + platformWidth - spikeWidth
  const safeLandingOffset = spikeOnLeft ? leadIn + spikeWidth + platformWidth * 0.15 : leadIn + platformWidth * 0.15
  const arc = arcPoints(leadIn + platformWidth / 2, ctx.moveSpeed, ctx.jumpVelocity, ctx.gravity, 2)
  const coins = arc.map((p) => ({ offset: p.dx, y: ctx.groundY - 20 - p.dy }))
  coins.push({ offset: safeLandingOffset, y: platformY - 26 })
  return {
    width: leadIn + platformWidth + 80,
    terrain: 'ground',
    platforms: [{ offset: leadIn, y: platformY, width: platformWidth, height: PLATFORM_HEIGHT }],
    coins,
    spikes: [{ offset: spikeOffset, width: spikeWidth, y: platformY - SPIKE_HEIGHT }],
    enemySpawns: [],
  }
}

// Flat ground with a patrolling enemy in the middle - the theme (goomba,
// bat, crab, ...) decides what actually gets drawn/how it moves.
function enemyPatrolZone(rng, ctx) {
  const width = randRange(rng, 260, 380)
  return {
    width,
    terrain: 'ground',
    platforms: [],
    coins: [
      { offset: width * 0.15, y: ctx.groundY - 40 },
      { offset: width * 0.85, y: ctx.groundY - 40 },
    ],
    spikes: [],
    enemySpawns: [width / 2],
  }
}

export const LEVEL_CHUNKS = [
  { type: 'flatStretch', weight: () => 3, generate: flatStretch },
  { type: 'singleGapHop', weight: () => 4, generate: singleGapHop },
  { type: 'staircaseUp', weight: () => 3, generate: (rng, ctx) => staircase(rng, ctx, -1) },
  { type: 'staircaseDown', weight: () => 2, generate: (rng, ctx) => staircase(rng, ctx, 1) },
  { type: 'spikeGauntlet', weight: (ctx) => 2 + ctx.worldNumber * 0.15, generate: spikeGauntlet },
  { type: 'elevatedSpikePlatform', weight: (ctx) => 1.5 + ctx.worldNumber * 0.1, generate: elevatedSpikePlatform },
  { type: 'enemyPatrolZone', weight: (ctx) => 2 + ctx.worldNumber * 0.1, generate: enemyPatrolZone },
]
