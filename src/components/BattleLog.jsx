import { useGame } from '../hooks/useGame'

const TYPE_STYLES = {
  victory: { icon: '⚔️', color: 'text-emerald-600' },
  hit: { icon: '💥', color: 'text-red-500' },
  purchase: { icon: '🛒', color: 'text-yellow-600' },
}

export default function BattleLog() {
  const { battleLog } = useGame()

  return (
    <div className="rounded-2xl border-4 border-slate-900 bg-white p-4 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)] sm:p-5">
      <h2 className="mb-3 text-lg font-extrabold text-slate-900">📜 Battle Log</h2>
      {battleLog.length === 0 ? (
        <p className="text-sm text-slate-400">Your adventure chronicle will appear here.</p>
      ) : (
        <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
          {battleLog.map((entry) => {
            const style = TYPE_STYLES[entry.type] ?? TYPE_STYLES.victory
            return (
              <li key={entry.id} className={`flex items-baseline gap-2 text-sm font-semibold ${style.color}`}>
                <span>{style.icon}</span>
                <span className="flex-1 truncate">{entry.message}</span>
                <span className="shrink-0 text-[10px] font-medium text-slate-400">
                  {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
