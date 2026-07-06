import { useCallback, useRef, useState } from 'react'

let idCounter = 0
function createToastId() {
  idCounter += 1
  return `toast-${Date.now()}-${idCounter}`
}

export function useToasts() {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const addToast = useCallback(
    (message, variant = 'info') => {
      const id = createToastId()
      setToasts((prev) => [...prev, { id, message, variant }])
      const timer = setTimeout(() => dismissToast(id), 3500)
      timers.current.set(id, timer)
    },
    [dismissToast]
  )

  return { toasts, addToast, dismissToast }
}
