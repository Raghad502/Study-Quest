import { useState } from 'react'
import { useGame } from '../hooks/useGame'
import { DIFFICULTY_ORDER, DIFFICULTY_STYLES, getUnlockThresholdForWorld } from '../utils/constants'

export default function QuestSidebar() {
  const { tasks, addTask, completeTask, removeTask, tasksSinceUnlock, gateUnlocked, worldNumber } = useGame()
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState('medium')

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    addTask(title, difficulty)
    setTitle('')
  }

  const threshold = getUnlockThresholdForWorld(worldNumber)
  const progress = Math.min(tasksSinceUnlock, threshold)

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl border-4 border-slate-900 bg-white p-4 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)] sm:w-72 sm:shrink-0">
      <div>
        <h2 className="text-lg font-extrabold text-slate-900">📜 Quest Log</h2>
        <p className="mt-1 text-xs font-semibold text-slate-500">
          {gateUnlocked
            ? '🔓 Castle gate is open — reach the flagpole!'
            : `🔒 ${progress}/${threshold} quests to unlock the castle gate`}
        </p>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-emerald-500 transition-all duration-500"
            style={{ width: gateUnlocked ? '100%' : `${(progress / threshold) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New study quest..."
          className="rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <div className="flex flex-wrap gap-1.5">
          {DIFFICULTY_ORDER.map((id) => {
            const style = DIFFICULTY_STYLES[id]
            const selected = difficulty === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setDifficulty(id)}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset transition active:scale-95 ${
                  selected ? `${style.badgeSelected} ring-2` : 'bg-slate-50 text-slate-500 ring-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${selected ? 'bg-white' : style.dot}`} />
                {style.label}
              </button>
            )
          })}
        </div>
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-lg border-b-4 border-red-700 bg-red-600 px-3 py-2 text-sm font-extrabold text-white transition hover:bg-red-500 active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          + Add Quest
        </button>
      </form>

      <ul className="flex flex-col gap-2">
        {tasks.length === 0 && <p className="text-sm text-slate-400">No quests yet. Add one above!</p>}
        {tasks.map((task) => {
          const style = DIFFICULTY_STYLES[task.difficulty]
          return (
            <li
              key={task.id}
              className={`flex items-center gap-2 rounded-lg border-l-4 bg-slate-50 px-2.5 py-2 ${style.border}`}
            >
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700">{task.title}</span>
              <button
                type="button"
                onClick={() => completeTask(task.id)}
                className="shrink-0 rounded-md border-b-2 border-emerald-800 bg-emerald-500 px-2 py-1 text-[11px] font-extrabold text-white transition hover:bg-emerald-400 active:translate-y-0.5 active:border-b-0"
              >
                ✓ Done
              </button>
              <button
                type="button"
                onClick={() => removeTask(task.id)}
                aria-label={`Remove ${task.title}`}
                className="shrink-0 text-lg font-bold text-slate-400 hover:text-red-500"
              >
                ×
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
