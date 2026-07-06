import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GRAVITY,
  SPEED_BOOST_MULTIPLIER,
  PIT_FALL_DAMAGE,
  COIN_GOLD,
  CHEST_GOLD,
  GOOMBA_DAMAGE,
  GOOMBA_PATROL_RANGE,
  GOOMBA_RESPAWN_MS,
  HIT_INVINCIBILITY_MS,
  SPIKE_DAMAGE,
  WATER_DAMAGE,
  OSCILLATE_AMPLITUDE,
  OSCILLATE_SPEED,
  CRUMBLE_STAND_TIME,
  CRUMBLE_RESPAWN_MS,
  WIND_CYCLE_MS,
  CAMERA_SMOOTH,
  getCoinMagnetRadius,
  getPetVisualTier,
  BONUS_COIN_GOLD,
} from './constants'
import { playJumpSound, playCoinSound, playFailSound } from './sound'
import {
  drawPlayerSprite,
  drawEnemySprite,
  drawGroundStrip,
  drawPlatformStrip,
  drawPipeSprite,
  drawCoinSprite,
  drawSpikeSprite,
  drawCloudSprite,
  drawPetSprite,
} from './sprites'

export const PLAYER_WIDTH = 30
export const PLAYER_HEIGHT = 40
const COIN_SIZE = 20
const CHEST_SIZE = 28
const ENEMY_SIZE = 28

const ENEMY_BASE_Y_OFFSET = {
  goomba: ENEMY_SIZE, // ground level
  bat: 110, // flies above the ground
  puff: 140, // floats near platform height
  crab: ENEMY_SIZE, // scuttles along the sand, ground level
}

const CONFETTI_EMOJI = ['🎉', '✨', '⭐', '🌟']

function aabbOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

function playerRect(player) {
  return { x: player.x, y: player.y, width: PLAYER_WIDTH, height: PLAYER_HEIGHT }
}

const RESPAWN_EDGE_MARGIN = 50

// Only treat a ground position as a safe respawn point if it's well clear of
// a pit edge - otherwise a respawn can land the player right back at the
// lip of the same pit, causing a fall/respawn/fall loop while a direction
// key is held.
function isSafeRespawnSpot(level, player) {
  const feetX = player.x + PLAYER_WIDTH / 2
  return level.groundSegments.some(
    (seg) => feetX - seg.x >= RESPAWN_EDGE_MARGIN && seg.x + seg.width - feetX >= RESPAWN_EDGE_MARGIN
  )
}

export function buildSolids(level, gateOpen) {
  const solids = [
    ...level.groundSegments.map((seg) => ({
      x: seg.x,
      y: level.groundY,
      width: seg.width,
      height: level.groundHeight,
    })),
    ...level.platforms.filter((p) => !p.hidden),
    ...level.pipes,
  ]
  if (level.gate && !gateOpen) solids.push(level.gate)
  // The entrance must be solid/steppable (stand on top, press Down) - but
  // the exit is a walk-through trigger like the flagpole: if it were solid,
  // collision resolution would keep the player permanently flush-adjacent
  // and touching-overlap would never actually register.
  if (level.undergroundEntrance) solids.push(level.undergroundEntrance)
  return solids
}

export function createGoombas(level) {
  const kind = level.theme.enemyType
  const baseY = level.groundY - ENEMY_BASE_Y_OFFSET[kind]
  return level.goombaSpawns.map((spawnX, i) => ({
    id: `goomba-${i}`,
    kind,
    x: spawnX,
    y: baseY,
    baseY,
    width: ENEMY_SIZE,
    height: ENEMY_SIZE,
    spawnX,
    speed: level.goombaSpeed,
    dir: i % 2 === 0 ? 1 : -1,
    alive: true,
    respawnAt: 0,
  }))
}

function moveAndCollideX(player, solids, dx) {
  player.x += dx
  const rect = playerRect(player)
  for (const s of solids) {
    if (!aabbOverlap(rect, s)) continue
    if (dx > 0) player.x = s.x - PLAYER_WIDTH
    else if (dx < 0) player.x = s.x + s.width
    rect.x = player.x
  }
}

function moveAndCollideY(player, solids, dy) {
  player.y += dy
  player.onGround = false
  const rect = playerRect(player)
  for (const s of solids) {
    if (!aabbOverlap(rect, s)) continue
    if (dy > 0) {
      player.y = s.y - PLAYER_HEIGHT
      player.vy = 0
      player.onGround = true
    } else if (dy < 0) {
      player.y = s.y + s.height
      player.vy = 0
    }
    rect.y = player.y
  }
}

export function triggerShake(world, magnitude = 8, duration = 0.25) {
  world.shake = { time: duration, magnitude }
}

// Sky Castle platforms drift up/down like floating islands; Dungeon
// platforms crumble away a moment after the player lands on them, then
// respawn - both give each theme a genuinely different platforming feel,
// not just a different color.
function updatePlatforms(world, dt, now) {
  const { level, player } = world
  let needsRebuild = false

  for (const p of level.platforms) {
    if (p.behavior === 'oscillate') {
      p.y = p.baseY + Math.sin(now / OSCILLATE_SPEED + p.baseX) * OSCILLATE_AMPLITUDE
      continue
    }

    if (p.behavior !== 'crumble') continue

    if (p.hidden) {
      if (now >= p.respawnAt) {
        p.hidden = false
        p.standTimer = 0
        needsRebuild = true
      }
      continue
    }

    const feetRect = { x: player.x, y: player.y + PLAYER_HEIGHT - 1, width: PLAYER_WIDTH, height: 3 }
    const platformRect = { x: p.x, y: p.y, width: p.width, height: p.height }
    const standingOnThis = player.onGround && aabbOverlap(feetRect, platformRect)

    if (standingOnThis) {
      p.standTimer += dt
      if (p.standTimer >= CRUMBLE_STAND_TIME) {
        p.hidden = true
        p.respawnAt = now + CRUMBLE_RESPAWN_MS
        needsRebuild = true
      }
    } else {
      p.standTimer = Math.max(0, p.standTimer - dt * 2)
    }
  }

  if (needsRebuild) {
    world.solids = buildSolids(level, world.gateOpen)
  }
}

export function updatePhysics(world, dt, powerUps, actions, petLevel = 1) {
  if (world.worldClear) return

  const { player, level, input } = world
  const now = Date.now()
  const speedBoosted = powerUps.speedUntil > now
  const shielded = powerUps.shieldUntil > now
  const wasOnGround = player.onGround

  if (now < player.knockbackUntil) {
    player.vx = player.knockbackVx
  } else {
    let moveDir = 0
    if (input.left) moveDir -= 1
    if (input.right) moveDir += 1
    player.vx = moveDir * level.moveSpeed * (speedBoosted ? SPEED_BOOST_MULTIPLIER : 1)
    if (moveDir !== 0) player.facing = moveDir

    // Windy worlds push the player side to side in alternating gusts -
    // layered on top of normal movement rather than replacing it, so the
    // player still has full control, just has to fight the wind a little.
    if (level.theme.windForce) {
      player.vx += Math.sin(now / WIND_CYCLE_MS) * level.theme.windForce
    }
  }

  if (input.jump && player.onGround) {
    player.vy = level.jumpVelocity
    player.onGround = false
    player.squash = 1.3
    playJumpSound()
  }

  player.vy = Math.min(player.vy + GRAVITY * dt, 1200)

  moveAndCollideX(player, world.solids, player.vx * dt)
  player.x = Math.max(0, Math.min(player.x, level.worldWidth - PLAYER_WIDTH))
  const prevBottom = player.y + PLAYER_HEIGHT
  moveAndCollideY(player, world.solids, player.vy * dt)

  if (!wasOnGround && player.onGround) {
    player.squash = 0.7
  }

  if (player.onGround && isSafeRespawnSpot(level, player)) {
    player.respawnX = player.x
    player.respawnY = player.y
  }

  if (player.y > CANVAS_HEIGHT) {
    if (!shielded && now >= player.pitGraceUntil) {
      const isWater = level.theme.hazardType === 'water'
      const dmg = isWater ? WATER_DAMAGE : PIT_FALL_DAMAGE
      const message = isWater ? `🌊 Swept away by the sea! -${dmg} HP` : `💀 You fell into a pit! -${dmg} HP`
      actions.damagePlayer(dmg, message)
      player.pitGraceUntil = now + 800
      playFailSound()
      triggerShake(world)
    }
    player.x = player.respawnX
    player.y = player.respawnY
    player.vx = 0
    player.vy = 0
    player.onGround = true
  }

  const pRect = playerRect(player)

  // Underworld entrance/exit portals - press Down while standing on the
  // entrance pipe to descend; simply touching the underworld's exit portal
  // sends you back up (no keypress needed there, matching a classic pipe
  // exit). Edge-detected so holding Down doesn't retrigger every frame.
  const downJustPressed = input.down && !player.wasDownPressed
  player.wasDownPressed = input.down

  if (level.undergroundEntrance) {
    const entrance = level.undergroundEntrance
    const standingOnEntrance =
      player.onGround &&
      pRect.x + pRect.width > entrance.x &&
      pRect.x < entrance.x + entrance.width &&
      Math.abs(pRect.y + pRect.height - entrance.y) < 4
    world.canEnterUnderworld = standingOnEntrance
    if (standingOnEntrance && downJustPressed) {
      world.pendingTransition = 'enter'
    }
  } else {
    world.canEnterUnderworld = false
  }

  if (level.exitPortal && aabbOverlap(pRect, level.exitPortal)) {
    world.pendingTransition = 'exit'
  }

  // A leveled-up study pet pulls in nearby coins without the player needing
  // to touch them directly - a passive collection radius on top of the
  // normal overlap check.
  const magnetRadius = getCoinMagnetRadius(petLevel)
  const playerCenterX = player.x + PLAYER_WIDTH / 2
  const playerCenterY = player.y + PLAYER_HEIGHT / 2

  for (const coin of level.coins) {
    if (coin.collected) continue
    const coinSize = coin.bonus ? COIN_SIZE * 1.6 : COIN_SIZE
    const coinRect = { x: coin.x - coinSize / 2, y: coin.y - coinSize / 2, width: coinSize, height: coinSize }
    const withinMagnet =
      magnetRadius > 0 && Math.hypot(coin.x - playerCenterX, coin.y - playerCenterY) <= magnetRadius
    if (aabbOverlap(pRect, coinRect) || withinMagnet) {
      coin.collected = true
      const amount = coin.bonus ? BONUS_COIN_GOLD : COIN_GOLD
      actions.collectCoin(amount)
      spawnPopup(world, coin.x, coin.y, `+${amount}`)
      playCoinSound()
    }
  }

  for (const chest of world.chests) {
    if (chest.collected) continue
    if (aabbOverlap(pRect, chest)) {
      chest.collected = true
      actions.collectChest()
      spawnPopup(world, chest.x, chest.y, `+${CHEST_GOLD}`)
      spawnConfetti(world, chest.x, chest.y)
      playCoinSound()
    }
  }
  if (world.chests.some((c) => c.collected)) {
    world.chests = world.chests.filter((c) => !c.collected)
  }

  for (const g of world.goombas) {
    if (!g.alive) {
      if (now >= g.respawnAt) {
        g.alive = true
        g.x = g.spawnX
        g.dir = 1
      }
      continue
    }

    g.x += g.dir * g.speed * dt
    if (g.x > g.spawnX + GOOMBA_PATROL_RANGE) {
      g.x = g.spawnX + GOOMBA_PATROL_RANGE
      g.dir = -1
    } else if (g.x < g.spawnX - GOOMBA_PATROL_RANGE) {
      g.x = g.spawnX - GOOMBA_PATROL_RANGE
      g.dir = 1
    }

    // Goombas stay grounded; bats and puffs bob/fly on a sine wave layered
    // over their base height, so each theme's enemy actually moves differently.
    if (g.kind === 'bat') {
      g.y = g.baseY + Math.sin(now / 300 + g.spawnX) * 24
    } else if (g.kind === 'puff') {
      g.y = g.baseY + Math.sin(now / 500 + g.spawnX) * 10
    }

    if (!aabbOverlap(pRect, g)) continue

    const isStomp = player.vy > 0 && prevBottom <= g.y + g.height * 0.5
    if (isStomp) {
      g.alive = false
      g.respawnAt = now + GOOMBA_RESPAWN_MS
      player.vy = level.jumpVelocity * 0.5
      player.squash = 1.2
      actions.collectCoin()
      spawnPopup(world, g.x, g.y, `+${COIN_GOLD}`)
      playCoinSound()
    } else if (!shielded && now >= player.invincibleUntil) {
      player.invincibleUntil = now + HIT_INVINCIBILITY_MS
      player.knockbackUntil = now + 200
      player.knockbackVx = (player.x < g.x ? -1 : 1) * level.moveSpeed * 1.2
      player.vy = level.jumpVelocity * 0.3
      actions.damagePlayer(GOOMBA_DAMAGE, `🍄 A Goomba got you! -${GOOMBA_DAMAGE} HP`)
      playFailSound()
      triggerShake(world)
    }
  }

  for (const spike of level.spikes) {
    if (!aabbOverlap(pRect, spike)) continue
    if (shielded || now < player.invincibleUntil) continue
    player.invincibleUntil = now + HIT_INVINCIBILITY_MS
    player.knockbackUntil = now + 200
    player.knockbackVx = (player.x < spike.x ? -1 : 1) * level.moveSpeed * 1.2
    player.vy = level.jumpVelocity * 0.3
    actions.damagePlayer(SPIKE_DAMAGE, `🔺 Ouch! Spikes! -${SPIKE_DAMAGE} HP`)
    playFailSound()
    triggerShake(world)
  }

  updatePlatforms(world, dt, now)

  if (level.flagpole && world.gateOpen && aabbOverlap(pRect, level.flagpole)) {
    world.worldClear = true
    spawnConfetti(world, player.x, player.y)
    actions.worldClear()
  }

  player.squash += (1 - player.squash) * Math.min(1, 12 * dt)

  if (world.shake.time > 0) {
    world.shake.time = Math.max(0, world.shake.time - dt)
    if (world.shake.time === 0) world.shake.magnitude = 0
  }

  // Smoothly "look at" the player rather than snapping the camera straight
  // to their position - keeps longer, scrollable levels (like the tropical
  // island) feeling cinematic instead of jittery.
  const targetCameraX = Math.max(
    0,
    Math.min(player.x - CANVAS_WIDTH / 2 + PLAYER_WIDTH / 2, Math.max(0, level.worldWidth - CANVAS_WIDTH))
  )
  world.camera.x += (targetCameraX - world.camera.x) * Math.min(1, CAMERA_SMOOTH * dt)

  // Fades from black right after (re)spawning into this world - the visual
  // half of a "smooth" pipe transition (the swap itself is instant).
  if (world.transitionAlpha > 0) {
    world.transitionAlpha = Math.max(0, world.transitionAlpha - dt / 0.35)
  }

  updateParticles(world, dt)
}

export function spawnPopup(world, x, y, text) {
  world.popups.push({ x, y, text, life: 0, maxLife: 0.9 })
}

export function spawnConfetti(world, x, y) {
  for (let i = 0; i < 14; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 80 + Math.random() * 140
    world.particles.push({
      kind: 'confetti',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 100,
      life: 0,
      maxLife: 1 + Math.random() * 0.4,
      emoji: CONFETTI_EMOJI[Math.floor(Math.random() * CONFETTI_EMOJI.length)],
    })
  }
}

export function spawnCoinRain(world, x) {
  for (let i = 0; i < 8; i++) {
    world.particles.push({
      kind: 'coinRain',
      x: x + (Math.random() - 0.5) * 160,
      y: -20 - Math.random() * 120,
      vx: 0,
      vy: 260 + Math.random() * 80,
      life: 0,
      maxLife: 2,
      emoji: '🪙',
    })
  }
}

function updateParticles(world, dt) {
  for (const p of world.popups) {
    p.life += dt
    p.y -= 30 * dt
  }
  world.popups = world.popups.filter((p) => p.life < p.maxLife)

  for (const p of world.particles) {
    p.life += dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (p.kind === 'confetti') p.vy += 260 * dt
  }
  world.particles = world.particles.filter((p) => p.life < p.maxLife)
}

export function triggerTaskCompletionCelebration(world) {
  const { player, level } = world
  spawnConfetti(world, player.x + PLAYER_WIDTH / 2, player.y)
  spawnCoinRain(world, player.x + PLAYER_WIDTH / 2)

  const chestX = Math.min(player.x + 90, level.worldWidth - CHEST_SIZE - 10)
  world.chests.push({
    id: `chest-${Date.now()}`,
    x: chestX,
    y: level.groundY - CHEST_SIZE,
    width: CHEST_SIZE,
    height: CHEST_SIZE,
    collected: false,
  })

  world.tasksCompletedSinceClear += 1
  const gateJustOpened = !world.gateOpen && world.tasksCompletedSinceClear >= level.unlockThreshold
  if (gateJustOpened) {
    world.gateOpen = true
    world.solids = buildSolids(level, true)
  }
  return gateJustOpened
}

// Builds a fresh world for the given level - used both for the very first
// mount and for advancing to the next world, so there's only one place that
// defines what a "clean slate" world looks like.
export function createWorld(level) {
  const startX = 60
  const startY = level.groundY - PLAYER_HEIGHT
  return {
    level,
    solids: buildSolids(level, false),
    goombas: createGoombas(level),
    gateOpen: false,
    tasksCompletedSinceClear: 0,
    worldClear: false,
    chests: [],
    particles: [],
    popups: [],
    shake: { time: 0, magnitude: 0 },
    camera: { x: 0 },
    input: { left: false, right: false, jump: false, down: false },
    pendingTransition: null,
    canEnterUnderworld: false,
    transitionAlpha: 1, // fades from black to 0 right after (re)spawning into this world
    player: {
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      onGround: true,
      facing: 1,
      respawnX: startX,
      respawnY: startY,
      pitGraceUntil: 0,
      invincibleUntil: 0,
      knockbackUntil: 0,
      knockbackVx: 0,
      squash: 1,
      wasDownPressed: false,
    },
  }
}

function drawSun(ctx, x, y) {
  ctx.fillStyle = '#FFD54A'
  ctx.strokeStyle = '#FFD54A'
  ctx.lineWidth = 4
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
    ctx.beginPath()
    ctx.moveTo(x + Math.cos(a) * 32, y + Math.sin(a) * 32)
    ctx.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(x, y, 26, 0, Math.PI * 2)
  ctx.fill()
}

function drawStalactites(ctx, camera) {
  ctx.fillStyle = '#12172E'
  const offset = -(camera.x * 0.5) % 140
  for (let i = -1; i < 8; i++) {
    const x = offset + i * 140
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 22, 0)
    ctx.lineTo(x + 11, 36)
    ctx.closePath()
    ctx.fill()
  }
}

function drawCastleSilhouette(ctx, camera) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  const offset = -(camera.x * 0.2) % 260
  for (let i = -1; i < 5; i++) {
    const x = offset + i * 260 + 40
    ctx.fillRect(x, 60, 70, 55)
    ctx.fillRect(x + 8, 38, 14, 24)
    ctx.fillRect(x + 48, 38, 14, 24)
  }
}

function drawWindStreaks(ctx, camera) {
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.lineWidth = 3
  const t = Date.now() / 40
  for (let i = 0; i < 6; i++) {
    const y = 30 + i * 55
    const x = ((camera.x * 0.6 + t + i * 150) % (CANVAS_WIDTH + 200)) - 100
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 50, y - 8)
    ctx.stroke()
  }
}

function drawPalmTrees(ctx, camera) {
  const offset = -(camera.x * 0.25) % 300
  for (let i = -1; i < 5; i++) {
    const x = offset + i * 300 + 50
    ctx.fillStyle = 'rgba(90,58,20,0.4)'
    ctx.fillRect(x - 4, 45, 9, 65)
    ctx.fillStyle = 'rgba(20,110,60,0.45)'
    for (const [dx, dy, rot] of [
      [-22, -6, -0.6],
      [22, -8, 0.6],
      [0, -18, 0],
      [-14, -20, -0.3],
      [16, -18, 0.3],
    ]) {
      ctx.save()
      ctx.translate(x + dx, 45 + dy)
      ctx.rotate(rot)
      ctx.beginPath()
      ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
}

// Renders an animated, gradient-filled block of sea water spanning the gap
// between two ground segments (i.e. what would otherwise be an empty pit),
// with a wavy crest highlight - purely visual, the actual damage-on-fall
// logic lives in updatePhysics.
function drawWaterZone(ctx, x, width, groundY) {
  if (width <= 0) return
  const t = Date.now() / 400
  const waveY = groundY + Math.sin(t) * 3

  const grad = ctx.createLinearGradient(0, waveY, 0, CANVAS_HEIGHT)
  grad.addColorStop(0, '#7FE3E8')
  grad.addColorStop(0.4, '#2FA8D8')
  grad.addColorStop(1, '#0E5FA8')
  ctx.fillStyle = grad
  ctx.fillRect(x, waveY, width, CANVAS_HEIGHT - waveY)

  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let wx = 0; wx <= width; wx += 10) {
    const wy = waveY + Math.sin((x + wx) / 30 + t * 2) * 4
    if (wx === 0) ctx.moveTo(x + wx, wy)
    else ctx.lineTo(x + wx, wy)
  }
  ctx.stroke()
}

function drawWaterZones(ctx, level) {
  const segs = level.groundSegments
  for (let i = 0; i < segs.length - 1; i++) {
    const gapX = segs[i].x + segs[i].width
    const gapWidth = segs[i + 1].x - gapX
    drawWaterZone(ctx, gapX, gapWidth, level.groundY)
  }
}

// A cavern full of glowing crystal clusters embedded in the background,
// scattered at varying heights and gently pulsing - the Underworld's
// signature look, distinct from the Dungeon's ground-level stalactites.
function drawGlowingCrystals(ctx, camera) {
  const now = Date.now()
  const offset = -(camera.x * 0.4) % 180
  const palette = ['rgba(168,85,247,ALPHA)', 'rgba(56,189,248,ALPHA)', 'rgba(236,72,153,ALPHA)']
  for (let i = -1; i < 9; i++) {
    const x = offset + i * 180 + 30
    const y = 40 + ((i * 53) % 140)
    const pulse = 0.5 + Math.sin(now / 500 + i) * 0.5
    // (i % palette.length) alone breaks for negative i (loop starts at -1) -
    // JS modulo keeps the operand's sign, so -1 % 3 is -1, not 2.
    const paletteIndex = ((i % palette.length) + palette.length) % palette.length
    const color = palette[paletteIndex].replace('ALPHA', String(0.35 + pulse * 0.35))
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 22)
    glow.addColorStop(0, color)
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(x, y, 22, 0, Math.PI * 2)
    ctx.fill()
  }
}

// Pulsing radial glow marking a portal (underworld entrance/exit) as
// special/interactive, distinct from purely decorative pipes.
function drawPortalGlow(ctx, rect, rgb) {
  const now = Date.now()
  const pulse = 0.5 + Math.sin(now / 300) * 0.5
  const cx = rect.x + rect.width / 2
  const cy = rect.y
  const radius = rect.width * 1.3
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
  glow.addColorStop(0, `rgba(${rgb},${0.55 + pulse * 0.25})`)
  glow.addColorStop(1, `rgba(${rgb},0)`)
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()
}

function drawCrystals(ctx, level) {
  for (const seg of level.groundSegments) {
    for (let x = seg.x + 40; x < seg.x + seg.width - 40; x += 130) {
      const glow = ctx.createRadialGradient(x, level.groundY - 8, 0, x, level.groundY - 8, 12)
      glow.addColorStop(0, 'rgba(120,200,255,0.9)')
      glow.addColorStop(1, 'rgba(120,200,255,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, level.groundY - 8, 12, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

// Sky/background-space decoration, drawn before the shake+camera translate
// block so it isn't affected by hit-shake, only its own parallax.
function drawThemeDecoration(ctx, theme, camera) {
  if (theme.decoration === 'sun') {
    drawSun(ctx, 70, 60)
  } else if (theme.decoration === 'stalactites') {
    drawStalactites(ctx, camera)
  } else if (theme.decoration === 'castle') {
    drawCastleSilhouette(ctx, camera)
    drawWindStreaks(ctx, camera)
  } else if (theme.decoration === 'tropical') {
    drawSun(ctx, 70, 55)
    drawPalmTrees(ctx, camera)
    drawWindStreaks(ctx, camera)
  } else if (theme.decoration === 'crystals') {
    drawGlowingCrystals(ctx, camera)
  }
}

// Flies alongside the player, bobbing gently and trailing on whichever side
// the player isn't facing (so it reads as "following" rather than "leading").
function drawPetCompanion(ctx, player, petLevel) {
  const tier = getPetVisualTier(petLevel)
  const now = Date.now()
  const bob = Math.sin(now / 260) * 6
  const size = 26 + tier * 6
  const offsetX = player.facing >= 0 ? -size + 6 : PLAYER_WIDTH + size - 6
  const px = player.x + offsetX
  const py = player.y - 12 + bob

  // Top-tier pets get a soft glow halo - a small extra flourish that reads
  // as "this pet is special" at a glance, on top of the sprite's own aura ring.
  if (tier >= 4) {
    const glowColor = tier >= 5 ? 'rgba(197,107,255,0.5)' : 'rgba(255,201,74,0.45)'
    const glow = ctx.createRadialGradient(px, py, 0, px, py, size * 0.9)
    glow.addColorStop(0, glowColor)
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(px, py, size * 0.9, 0, Math.PI * 2)
    ctx.fill()
  }

  drawPetSprite(ctx, px, py, size, tier)
}

export function render(ctx, world, gameState, appearance) {
  const { player, level, camera, chests, particles, popups, goombas, shake } = world
  const theme = level.theme

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
  sky.addColorStop(0, theme.sky)
  sky.addColorStop(1, theme.skyBottom)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  if (theme.showClouds) {
    const cloudOffset = -(camera.x * 0.3) % 320
    for (let i = -1; i < 6; i++) {
      drawCloudSprite(ctx, cloudOffset + i * 320 + 20, 70, theme.cloudColor)
      drawCloudSprite(ctx, cloudOffset + i * 320 + 180, 130, theme.cloudColor)
    }
  }

  drawThemeDecoration(ctx, theme, camera)

  const shakeX = shake.time > 0 ? (Math.random() - 0.5) * 2 * shake.magnitude : 0
  const shakeY = shake.time > 0 ? (Math.random() - 0.5) * 2 * shake.magnitude : 0

  ctx.save()
  ctx.translate(shakeX - camera.x, shakeY)

  if (theme.hazardType === 'water') {
    drawWaterZones(ctx, level)
  }

  for (const seg of level.groundSegments) {
    drawGroundStrip(ctx, theme, seg.x, level.groundY, seg.width, level.groundHeight)
  }

  if (theme.decoration === 'stalactites') {
    drawCrystals(ctx, level)
  }

  for (const p of level.platforms) {
    if (p.hidden) continue
    const dangerRatio = p.behavior === 'crumble' ? p.standTimer / CRUMBLE_STAND_TIME : 0
    const jitter = dangerRatio > 0.6 ? (Math.random() - 0.5) * 3 : 0
    drawPlatformStrip(ctx, theme, p.x + jitter, p.y, p.width, p.height, dangerRatio)
  }

  for (const pipe of level.pipes) {
    drawPipeSprite(ctx, pipe, theme)
  }

  for (const spike of level.spikes) {
    drawSpikeSprite(ctx, spike.x, spike.y, spike.width, spike.height)
  }

  ctx.textAlign = 'center'
  for (const coin of level.coins) {
    if (coin.collected) continue
    drawCoinSprite(ctx, coin.x, coin.y, coin.bonus ? COIN_SIZE * 1.6 : COIN_SIZE)
  }

  for (const chest of chests) {
    ctx.font = `${CHEST_SIZE}px sans-serif`
    ctx.fillText('🧰', chest.x + chest.width / 2, chest.y + chest.height)
  }

  for (const g of goombas) {
    if (!g.alive) continue
    drawEnemySprite(ctx, g.kind, g.x, g.y, g.width, g.height)
  }

  if (level.gate && !world.gateOpen) {
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(level.gate.x, level.gate.y, level.gate.width, level.gate.height)
    ctx.font = 'bold 11px Georgia, serif'
    ctx.fillStyle = '#3a2a10'
    const remaining = Math.max(0, level.unlockThreshold - world.tasksCompletedSinceClear)
    ctx.fillText(`🔒 ${remaining} more`, level.gate.x + level.gate.width / 2, level.gate.y - 8)
  }

  if (level.flagpole) {
    ctx.font = '34px sans-serif'
    ctx.fillText('🚩', level.flagpole.x + level.flagpole.width / 2, level.flagpole.y)
    ctx.font = '46px sans-serif'
    ctx.fillText('🏰', level.flagpole.x + 70, level.groundY)
  }

  if (level.undergroundEntrance) {
    drawPortalGlow(ctx, level.undergroundEntrance, '168,85,247')
    drawPipeSprite(ctx, level.undergroundEntrance, theme)
    if (world.canEnterUnderworld) {
      ctx.font = 'bold 13px Georgia, serif'
      ctx.fillStyle = '#E9D5FF'
      ctx.fillText('⬇ Press Down', level.undergroundEntrance.x + level.undergroundEntrance.width / 2, level.undergroundEntrance.y - 12)
    }
  }

  if (level.exitPortal) {
    drawPortalGlow(ctx, level.exitPortal, '56,189,248')
    drawPipeSprite(ctx, level.exitPortal, theme)
  }

  const now = Date.now()
  const flashing = now < player.invincibleUntil && Math.floor(now / 100) % 2 === 0
  ctx.globalAlpha = flashing ? 0.4 : 1

  const cx = player.x + PLAYER_WIDTH / 2
  const cy = player.y + PLAYER_HEIGHT
  const sy = player.squash
  const sx = 1 + (1 - sy) * 0.6
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(player.facing < 0 ? -sx : sx, sy)
  ctx.translate(-cx, -cy)
  drawPlayerSprite(ctx, player.x, player.y, PLAYER_WIDTH, PLAYER_HEIGHT, appearance)
  ctx.restore()
  ctx.globalAlpha = 1

  if (gameState.petLevel) {
    drawPetCompanion(ctx, player, gameState.petLevel)
  }

  if (gameState.powerUps.shieldUntil > now) {
    ctx.beginPath()
    ctx.arc(cx, player.y + PLAYER_HEIGHT / 2, 26, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(56,189,248,0.8)'
    ctx.lineWidth = 3
    ctx.stroke()
  }

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife)
    ctx.font = '20px sans-serif'
    ctx.fillText(p.emoji, p.x, p.y)
  }
  ctx.globalAlpha = 1

  for (const p of popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife)
    ctx.font = 'bold 14px Georgia, serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.strokeStyle = '#00000066'
    ctx.lineWidth = 3
    ctx.strokeText(p.text, p.x, p.y)
    ctx.fillText(p.text, p.x, p.y)
  }
  ctx.globalAlpha = 1

  ctx.restore()

  drawProgressHud(ctx, world)
  drawPowerUpHud(ctx, gameState.powerUps, theme)

  if (world.transitionAlpha > 0) {
    ctx.fillStyle = `rgba(0,0,0,${world.transitionAlpha})`
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, h / 2, Math.max(w, 0) / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

// Translucent quest-progress bar pinned to the top of the viewport: fill
// ratio is the player's x position over the level's total world width, with
// a mini avatar marker sliding along it and a flag pinned at the goal end.
function drawProgressHud(ctx, world) {
  const { player, level } = world
  const barX = 16
  const barY = 10
  const barWidth = CANVAS_WIDTH - 64
  const barHeight = 10
  const progress = Math.max(0, Math.min(1, (player.x + PLAYER_WIDTH / 2) / level.worldWidth))

  ctx.save()
  ctx.textAlign = 'center'

  ctx.fillStyle = 'rgba(15,15,30,0.4)'
  roundRect(ctx, barX, barY, barWidth, barHeight, 5)
  ctx.fill()

  const fillWidth = Math.max(barHeight, barWidth * progress)
  const fillGrad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0)
  fillGrad.addColorStop(0, 'rgba(74,222,128,0.9)')
  fillGrad.addColorStop(1, 'rgba(250,204,21,0.9)')
  ctx.fillStyle = fillGrad
  roundRect(ctx, barX, barY, fillWidth, barHeight, 5)
  ctx.fill()

  ctx.strokeStyle = 'rgba(255,255,255,0.65)'
  ctx.lineWidth = 1.5
  roundRect(ctx, barX, barY, barWidth, barHeight, 5)
  ctx.stroke()

  ctx.font = '18px sans-serif'
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText('🚩', barX + barWidth + 18, barY + barHeight)

  const markerX = Math.min(barX + barWidth, barX + fillWidth)
  ctx.font = '16px sans-serif'
  ctx.fillText('🏃', markerX, barY + barHeight + 16)

  ctx.restore()
}

function drawPowerUpHud(ctx, powerUps, theme) {
  const now = Date.now()
  let y = 44
  if (theme.windForce) {
    const gust = Math.sin(now / WIND_CYCLE_MS)
    const arrow = gust >= 0 ? '➡️' : '⬅️'
    drawBadge(ctx, `💨 Windy ${arrow}`, y)
    y += 24
  }
  if (powerUps.speedUntil > now) {
    drawBadge(ctx, `⚡ Speed ${Math.ceil((powerUps.speedUntil - now) / 1000)}s`, y)
    y += 24
  }
  if (powerUps.shieldUntil > now) {
    drawBadge(ctx, `🛡️ Shield ${Math.ceil((powerUps.shieldUntil - now) / 1000)}s`, y)
  }
}

function drawBadge(ctx, text, y) {
  ctx.font = '13px Georgia, serif'
  ctx.textAlign = 'left'
  const paddingX = 8
  const width = ctx.measureText(text).width + paddingX * 2
  ctx.fillStyle = 'rgba(20,15,34,0.85)'
  ctx.fillRect(CANVAS_WIDTH - width - 12, y - 14, width, 22)
  ctx.fillStyle = '#f2d98d'
  ctx.fillText(text, CANVAS_WIDTH - width - 12 + paddingX, y + 2)
  ctx.textAlign = 'center'
}
