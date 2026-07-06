import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { STORAGE_KEYS, BATTLE_LOG_LIMIT } from '../utils/constants'

let idCounter = 0
function createLogId() {
  idCounter += 1
  return `log-${Date.now()}-${idCounter}`
}

export function useBattleLog() {
  const [entries, setEntries] = useLocalStorage(STORAGE_KEYS.BATTLE_LOG, [])

  const addLogEntry = useCallback(
    (type, message) => {
      setEntries((prev) =>
        [{ id: createLogId(), type, message, timestamp: new Date().toISOString() }, ...prev].slice(
          0,
          BATTLE_LOG_LIMIT
        )
      )
    },
    [setEntries]
  )

  return { entries, addLogEntry }
}
