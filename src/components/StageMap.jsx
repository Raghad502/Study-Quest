import { useGame } from '../hooks/useGame'
import { getThemeForWorld, getDifficultyStars } from '../utils/constants'

const ALIGN_CLASSES = ['justify-start pl-6', 'justify-center', 'justify-end pr-6']

export default function StageMap({ onEnterStage }) {
  const { worldNumber, highestWorldUnlocked, selectWorld } = useGame()
  const stageCount = Math.max(9, highestWorldUnlocked + 3)
  const stages = Array.from({ length: stageCount }, (_, i) => i + 1)

  function handlePick(n) {
    if (n > highestWorldUnlocked) return
    selectWorld(n)
    onEnterStage?.()
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border-4 border-slate-900 bg-gradient-to-b from-emerald-700 via-emerald-600 to-emerald-500 p-6 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)] sm:p-8">
      <span className="pointer-events-none absolute -left-4 -top-4 animate-sway text-6xl opacity-90">🌿</span>
      <span className="pointer-events-none absolute -right-6 -top-2 animate-sway text-6xl opacity-90" style={{ animationDelay: '0.8s' }}>
        🌿
      </span>
      <span className="pointer-events-none absolute left-10 top-16 animate-drift text-3xl opacity-70">☁️</span>
      <span className="pointer-events-none absolute right-16 top-32 animate-drift text-2xl opacity-60" style={{ animationDelay: '2s' }}>
        ☁️
      </span>

      <div className="relative mb-8 text-center">
        <h2 className="text-3xl font-extrabold text-white drop-shadow-[2px_2px_0_rgba(0,0,0,0.3)]">🗺️ Adventure Map</h2>
        <p className="mt-1 text-sm font-semibold text-emerald-50/90">Pick a stage to begin your quest!</p>
      </div>

      <div className="relative mx-auto flex max-w-md flex-col gap-6">
        <div className="pointer-events-none absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 border-l-4 border-dashed border-white/40" />

        {stages.map((n, i) => {
          const theme = getThemeForWorld(n)
          const stars = getDifficultyStars(n)
          const locked = n > highestWorldUnlocked
          const isCurrent = n === highestWorldUnlocked
          const isSelected = n === worldNumber

          return (
            <div key={n} className={`flex ${ALIGN_CLASSES[i % 3]}`}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => handlePick(n)}
                  disabled={locked}
                  className={`relative flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 text-white shadow-md transition ${
                    locked
                      ? 'cursor-not-allowed border-slate-500 bg-slate-400 grayscale'
                      : `${theme.nodeColor} ${theme.nodeBorder} hover:scale-110 active:scale-95`
                  } ${isCurrent && !locked ? `${theme.nodeRing} animate-pulse ring-4` : ''} ${
                    isSelected ? 'ring-4 ring-yellow-300' : ''
                  }`}
                >
                  {locked ? (
                    <span className="text-2xl">🔒</span>
                  ) : (
                    <>
                      <span className="absolute -top-2 -right-1 text-lg">{theme.mapIcon}</span>
                      <span className="text-xl font-extrabold leading-none">{n}</span>
                      <span className="mt-1 text-[10px] leading-none">{'⭐'.repeat(stars)}</span>
                    </>
                  )}
                </button>

                {isCurrent && !locked && (
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce text-2xl">👇</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
