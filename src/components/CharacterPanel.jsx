import { useEffect, useRef, useState } from 'react'
import { useGame } from '../hooks/useGame'
import { drawPlayerSprite } from '../utils/sprites'
import { DEFAULT_APPEARANCE, getThemeForWorld } from '../utils/constants'
import CharacterCreator from './CharacterCreator'
import BossFight from './BossFight'

const AVATAR_CANVAS_SIZE = 80

export default function CharacterPanel() {
  const {
    appearance,
    level,
    currentXp,
    xpForNextLevel,
    progressPercent,
    hp,
    maxHp,
    isDefeated,
    restHp,
    gold,
    worldNumber,
    streak,
    hasActiveHardQuest,
  } = useGame()
  const [customizing, setCustomizing] = useState(false)
  const [showBossFight, setShowBossFight] = useState(false)
  const canvasRef = useRef(null)

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, AVATAR_CANVAS_SIZE, AVATAR_CANVAS_SIZE)
    drawPlayerSprite(ctx, 20, 4, 40, 66, appearance ?? DEFAULT_APPEARANCE)
  }, [appearance])

  const hpPercent = Math.round((hp / maxHp) * 100)
  const theme = getThemeForWorld(worldNumber)

  return (
    <div className="relative overflow-hidden rounded-2xl border-4 border-slate-900 bg-white p-6 text-slate-800 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)] sm:p-8">
      <div className="relative flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative shrink-0">
          <canvas
            ref={canvasRef}
            width={AVATAR_CANVAS_SIZE}
            height={AVATAR_CANVAS_SIZE}
            className="rounded-2xl border-2 border-slate-900 bg-sky-100"
          />
          <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-yellow-400 text-sm font-extrabold text-slate-900">
            {level}
          </div>
        </div>

        <div className="w-full flex-1">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
            <div className="text-center sm:text-left">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
                World {worldNumber} · {theme.name}
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900">Level {level}</h2>
            </div>
            <div className="flex items-center gap-2">
              {streak > 0 && (
                <span className="flex items-center gap-1 rounded-full border-2 border-orange-500 bg-orange-100 px-3 py-1 text-sm font-bold text-orange-700">
                  <span className="animate-streak-glow">🔥</span> {streak}
                </span>
              )}
              <span className="rounded-full border-2 border-yellow-600 bg-yellow-300 px-3 py-1 text-sm font-bold text-yellow-900">
                🪙 {gold}g
              </span>
              <button
                type="button"
                onClick={() => setCustomizing((v) => !v)}
                className="rounded-full border-2 border-red-600 bg-red-500 px-3 py-1 text-xs font-bold text-white transition hover:bg-red-400 active:scale-95"
              >
                🎨 Customize
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <div className="mb-1 flex justify-between text-[11px] font-bold text-red-600">
                <span>HP</span>
                <span>
                  {hp} / {maxHp}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-400 transition-all duration-500 ease-out"
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[11px] font-bold text-emerald-600">
                <span>XP</span>
                <span>
                  {currentXp} / {xpForNextLevel}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-yellow-400 transition-all duration-700 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {customizing && (
        <div className="relative mt-5 border-t-4 border-dashed border-slate-200 pt-4">
          <CharacterCreator onSelect={() => setCustomizing(false)} />
        </div>
      )}

      {isDefeated && (
        <div className="relative mt-5 flex flex-col items-center gap-2 rounded-xl border-2 border-red-500 bg-red-50 p-4 text-center">
          <p className="text-lg font-extrabold text-red-600">💀 Defeated</p>
          <p className="text-sm text-red-500/80">Your HP has run out. Rest to recover and continue your quest.</p>
          <button
            type="button"
            onClick={restHp}
            className="mt-1 rounded-lg border-b-4 border-red-800 bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-500 active:translate-y-0.5 active:border-b-2"
          >
            🛌 Rest &amp; Recover
          </button>
        </div>
      )}

      {hasActiveHardQuest && !isDefeated && (
        <div className="relative mt-5 flex flex-col items-center gap-2 rounded-xl border-2 border-purple-500 bg-purple-50 p-4 text-center">
          <p className="animate-pulse text-lg font-extrabold text-purple-700">🎓 Exam Boss Incoming!</p>
          <p className="text-sm text-purple-600/80">A hard quest has summoned the Exam Boss. Defeat it for bonus rewards!</p>
          <button
            type="button"
            onClick={() => setShowBossFight(true)}
            className="mt-1 rounded-lg border-b-4 border-purple-800 bg-purple-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-purple-500 active:translate-y-0.5 active:border-b-2"
          >
            ⚔️ Face the Exam Boss
          </button>
        </div>
      )}

      {showBossFight && <BossFight onClose={() => setShowBossFight(false)} />}
    </div>
  )
}
