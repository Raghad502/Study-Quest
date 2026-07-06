import { useState } from 'react'
import { useGame } from '../hooks/useGame'
import ShopItemCard from './ShopItemCard'

export default function ShopPanel() {
  const { shopItems, addShopItem } = useGame()
  const [name, setName] = useState('')
  const [cost, setCost] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const parsedCost = Number(cost)
    if (!name.trim() || !Number.isFinite(parsedCost) || parsedCost <= 0) return
    addShopItem(name, parsedCost)
    setName('')
    setCost('')
  }

  return (
    <div className="rounded-2xl border-4 border-slate-900 bg-white p-4 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)] sm:p-5">
      <h2 className="mb-3 text-lg font-extrabold text-slate-900">
        🏪 <span className="text-yellow-600">Gold</span> Shop
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shopItems.map((item) => (
          <ShopItemCard key={item.id} item={item} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 border-t-4 border-dashed border-slate-200 pt-4 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New reward name..."
          className="flex-1 rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
        <input
          type="number"
          min="1"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          placeholder="Cost"
          className="w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 sm:w-24"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white transition hover:bg-emerald-400 active:translate-y-0.5 active:border-b-2"
        >
          + Add Reward
        </button>
      </form>
    </div>
  )
}
