import { useEffect, useRef, useState } from 'react'
import { useGame } from '../hooks/useGame'
import { getLevel, getUndergroundLevel } from '../utils/levelGenerator'
import { updatePhysics, render, createWorld, triggerTaskCompletionCelebration, PLAYER_HEIGHT } from '../utils/gameEngine'
import { unlockAudio, playTaskCompleteJingle, playGameOverJingle, playCrashFx } from '../utils/sound'
import { CANVAS_WIDTH, CANVAS_HEIGHT, UNDERWORLD_RETURN_OFFSET } from '../utils/constants'

function isTouchDevice() {
  if (typeof window === 'undefined') return false
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

export default function GameCanvas() {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const lastTimeRef = useRef(null)
  const didMountRef = useRef(false)
  const gameStateRef = useRef({
    isDefeated: false,
    powerUps: { speedUntil: 0, shieldUntil: 0 },
    appearance: null,
    petLevel: 1,
  })
  const actionsRef = useRef({
    damagePlayer: () => {},
    collectCoin: () => {},
    collectChest: () => {},
    worldClear: () => {},
  })

  const {
    completionPulse,
    damagePlayer,
    collectCoin,
    collectChest,
    worldClear,
    unlockGate,
    worldNumber,
    advanceWorld,
    isDefeated,
    powerUps,
    appearance,
    petLevel,
  } = useGame()

  // The surface world persists across trips to the Underworld and back (so
  // collected coins/defeated enemies/gate progress never reset), while the
  // underworld world is created lazily on first entry and then reused for
  // the rest of this world number. worldRef always points at whichever of
  // the two is currently active/being rendered.
  const surfaceWorldRef = useRef(null)
  const underworldWorldRef = useRef(null)
  const worldRef = useRef(null)
  if (surfaceWorldRef.current === null) {
    surfaceWorldRef.current = createWorld(getLevel(worldNumber))
    worldRef.current = surfaceWorldRef.current
  }

  const [showTouchControls] = useState(isTouchDevice)
  const [showWorldClear, setShowWorldClear] = useState(false)
  const [inUnderworld, setInUnderworld] = useState(false)
  const wasDefeatedRef = useRef(false)

  // Fire the game-over sting exactly once on the false -> true transition,
  // not on every render while HP sits at 0 (isDefeated is derived state, not
  // an event, so a ref is needed to detect the edge).
  useEffect(() => {
    if (isDefeated && !wasDefeatedRef.current) {
      playCrashFx()
      playGameOverJingle()
    }
    wasDefeatedRef.current = isDefeated
  }, [isDefeated])

  // Advancing to a new world rebuilds the whole world (new theme, harder
  // Goombas, wider pits) - but skip on the very first mount, since the lazy
  // ref init above already built the correct world for the persisted number.
  // The underworld is tied to this same world number, so it's discarded too
  // (re-entering it next time lazily rebuilds it for the new number).
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    surfaceWorldRef.current = createWorld(getLevel(worldNumber))
    underworldWorldRef.current = null
    worldRef.current = surfaceWorldRef.current
    setInUnderworld(false)
  }, [worldNumber])

  useEffect(() => {
    gameStateRef.current.isDefeated = isDefeated
    gameStateRef.current.powerUps = powerUps
    gameStateRef.current.appearance = appearance
    gameStateRef.current.petLevel = petLevel
    actionsRef.current.damagePlayer = damagePlayer
    actionsRef.current.collectCoin = collectCoin
    actionsRef.current.collectChest = collectChest
    actionsRef.current.worldClear = () => {
      worldClear()
      setShowWorldClear(true)
    }
  }, [isDefeated, powerUps, appearance, petLevel, damagePlayer, collectCoin, collectChest, worldClear])

  // Checking a task "Done" pulses this counter - react with a celebration,
  // a spawned treasure chest, and unlock-progress toward the gate.
  useEffect(() => {
    if (completionPulse > 0) {
      const gateJustOpened = triggerTaskCompletionCelebration(worldRef.current)
      playTaskCompleteJingle()
      if (gateJustOpened) unlockGate()
    }
  }, [completionPulse, unlockGate])

  useEffect(() => {
    function handleKeyDown(e) {
      unlockAudio()
      const input = worldRef.current.input
      if (e.code === 'ArrowLeft') input.left = true
      else if (e.code === 'ArrowRight') input.right = true
      else if (e.code === 'Space' || e.code === 'ArrowUp') input.jump = true
      else if (e.code === 'ArrowDown') input.down = true
      else return
      e.preventDefault()
    }
    function handleKeyUp(e) {
      const input = worldRef.current.input
      if (e.code === 'ArrowLeft') input.left = false
      else if (e.code === 'ArrowRight') input.right = false
      else if (e.code === 'Space' || e.code === 'ArrowUp') input.jump = false
      else if (e.code === 'ArrowDown') input.down = false
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')

    function tick(now) {
      if (lastTimeRef.current === null) lastTimeRef.current = now
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05)
      lastTimeRef.current = now

      const world = worldRef.current
      if (!gameStateRef.current.isDefeated) {
        updatePhysics(world, dt, gameStateRef.current.powerUps, actionsRef.current, gameStateRef.current.petLevel)
      }

      // Underworld entrance/exit: the swap itself is instant, the black
      // fade (world.transitionAlpha, set below and decayed in updatePhysics)
      // is what makes it read as a smooth transition rather than a jump-cut.
      if (world.pendingTransition === 'enter') {
        world.pendingTransition = null
        if (!underworldWorldRef.current) {
          underworldWorldRef.current = createWorld(getUndergroundLevel(worldNumber))
        }
        underworldWorldRef.current.transitionAlpha = 1
        worldRef.current = underworldWorldRef.current
        setInUnderworld(true)
      } else if (world.pendingTransition === 'exit') {
        world.pendingTransition = null
        const surface = surfaceWorldRef.current
        const entrance = surface.level.undergroundEntrance
        surface.player.x = entrance.x + UNDERWORLD_RETURN_OFFSET
        surface.player.y = surface.level.groundY - PLAYER_HEIGHT
        surface.player.vx = 0
        surface.player.vy = 0
        surface.player.onGround = true
        surface.transitionAlpha = 1
        worldRef.current = surface
        setInUnderworld(false)
      }

      render(ctx, worldRef.current, gameStateRef.current, gameStateRef.current.appearance)

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      lastTimeRef.current = null
    }
  }, [])

  function setTouchInput(key, value) {
    unlockAudio()
    worldRef.current.input[key] = value
  }

  function handleNextLevel() {
    advanceWorld()
    setShowWorldClear(false)
  }

  return (
    <div className="min-w-0 flex-1 rounded-2xl border-4 border-slate-900 bg-white p-3 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)] sm:p-4">
      <div
        className="relative mx-auto w-full max-w-[896px]"
        style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="h-full w-full rounded-xl border-2 border-slate-900"
        />

        {inUnderworld && !isDefeated && (
          <span className="absolute bottom-3 left-3 rounded-full border-2 border-purple-400 bg-purple-950/80 px-3 py-1 text-xs font-extrabold text-purple-200 shadow-md">
            🕳️ The Underworld
          </span>
        )}

        {isDefeated && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-black/80 text-center backdrop-blur-sm">
            <div className="animate-game-over-in flex flex-col items-center gap-3">
              <p className="animate-skull-shake text-6xl">💀</p>
              <p className="text-3xl font-extrabold tracking-widest text-red-500 [text-shadow:_0_0_12px_rgba(248,113,113,0.7)]">
                GAME OVER
              </p>
              <p className="max-w-xs text-sm text-red-100/90">
                Your HP has run out. Rest to recover and continue your quest.
              </p>
              <RestButton />
            </div>
          </div>
        )}

        {!isDefeated && showWorldClear && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-black/70 text-center backdrop-blur-sm">
            <p className="text-3xl font-extrabold text-yellow-300">🏰 World Clear!</p>
            <p className="max-w-xs text-sm text-yellow-100/90">
              Onward to World {worldNumber + 1} - it's about to get harder!
            </p>
            <button
              type="button"
              onClick={handleNextLevel}
              className="rounded-lg border-b-4 border-yellow-700 bg-yellow-400 px-4 py-2 text-sm font-extrabold text-yellow-950 transition hover:bg-yellow-300 active:translate-y-0.5 active:border-b-2"
            >
              ▶ Next Level
            </button>
          </div>
        )}
      </div>

      {showTouchControls && (
        <div className="mt-3 flex items-center justify-between px-2">
          <div className="flex gap-2">
            <TouchButton label="◀" onDown={() => setTouchInput('left', true)} onUp={() => setTouchInput('left', false)} />
            <TouchButton
              label="▶"
              onDown={() => setTouchInput('right', true)}
              onUp={() => setTouchInput('right', false)}
            />
            <TouchButton
              label="▼"
              onDown={() => setTouchInput('down', true)}
              onUp={() => setTouchInput('down', false)}
            />
          </div>
          <TouchButton
            label="JUMP"
            wide
            onDown={() => setTouchInput('jump', true)}
            onUp={() => setTouchInput('jump', false)}
          />
        </div>
      )}

      <p className="mt-2 text-center text-xs font-semibold text-slate-500">
        ← → to move · Space / ↑ to jump · ↓ on a glowing pipe for the Underworld · Complete quests to unlock the castle
      </p>
    </div>
  )
}

function RestButton() {
  const { restHp } = useGame()
  return (
    <button
      type="button"
      onClick={restHp}
      className="animate-retry-pulse rounded-lg border-b-4 border-red-800 bg-red-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-red-500 active:translate-y-0.5 active:border-b-2"
    >
      🔁 Retry
    </button>
  )
}

function TouchButton({ label, onDown, onUp, wide }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault()
        onDown()
      }}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      className={`select-none rounded-lg border-2 border-slate-900 bg-emerald-400 text-sm font-extrabold text-emerald-950 transition active:scale-95 active:bg-emerald-500 ${
        wide ? 'h-12 w-20' : 'h-12 w-12'
      }`}
    >
      {label}
    </button>
  )
}
