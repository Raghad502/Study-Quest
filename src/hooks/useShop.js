import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { STORAGE_KEYS, SHOP_STARTER_ITEMS } from '../utils/constants'

let idCounter = 0
function createItemId() {
  idCounter += 1
  return `shop-${Date.now()}-${idCounter}`
}

export function useShop() {
  const [items, setItems] = useLocalStorage(STORAGE_KEYS.SHOP_ITEMS, SHOP_STARTER_ITEMS)

  const addItem = useCallback(
    (name, cost) => {
      const trimmed = name.trim()
      if (!trimmed || cost <= 0) return
      setItems((prev) => [...prev, { id: createItemId(), name: trimmed, cost }])
    },
    [setItems]
  )

  const editItem = useCallback(
    (id, changes) => {
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)))
    },
    [setItems]
  )

  const deleteItem = useCallback(
    (id) => {
      setItems((prev) => prev.filter((item) => item.id !== id))
    },
    [setItems]
  )

  return { items, addItem, editItem, deleteItem }
}
