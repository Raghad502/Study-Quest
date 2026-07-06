import { useState } from 'react'
import { useGame } from '../hooks/useGame'

export default function ShopItemCard({ item }) {
  const { gold, buyItem, editShopItem, deleteShopItem } = useGame()
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(item.name)
  const [cost, setCost] = useState(item.cost)

  const affordable = gold >= item.cost

  function handleSave(e) {
    e.preventDefault()
    const trimmed = name.trim()
    const parsedCost = Number(cost)
    if (!trimmed || !Number.isFinite(parsedCost) || parsedCost <= 0) return
    editShopItem(item.id, { name: trimmed, cost: parsedCost })
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <form onSubmit={handleSave} className="flex flex-col gap-2 rounded-xl border-2 border-slate-300 bg-slate-50 p-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border-2 border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <input
          type="number"
          min="1"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          className="rounded-lg border-2 border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg border-b-2 border-emerald-700 bg-emerald-500 px-2 py-1.5 text-xs font-bold text-white hover:bg-emerald-400"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="flex-1 rounded-lg border-2 border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100"
          >
            Cancel
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border-2 border-slate-300 bg-slate-50 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-slate-800">{item.name}</p>
          {item.type === 'powerup' && (
            <span className="text-[10px] font-extrabold uppercase tracking-wide text-violet-600">⚡ Power-up</span>
          )}
        </div>
        <div className="flex shrink-0 gap-1 text-sm">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            aria-label="Edit reward"
            className="text-slate-400 hover:text-violet-600"
          >
            ✎
          </button>
          <button
            type="button"
            onClick={() => deleteShopItem(item.id)}
            aria-label="Delete reward"
            className="text-slate-400 hover:text-red-500"
          >
            ✕
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-yellow-700">🪙 {item.cost}g</span>
        <button
          type="button"
          onClick={() => buyItem(item.id)}
          disabled={!affordable}
          className="rounded-lg border-b-2 border-yellow-700 bg-yellow-400 px-3 py-1 text-xs font-extrabold text-yellow-950 transition hover:bg-yellow-300 active:translate-y-0.5 active:border-b-0 disabled:cursor-not-allowed disabled:border-b-0 disabled:bg-slate-200 disabled:text-slate-400"
        >
          Buy
        </button>
      </div>
    </div>
  )
}
