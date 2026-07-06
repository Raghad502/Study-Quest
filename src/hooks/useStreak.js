import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { STORAGE_KEYS } from '../utils/constants'

function todayKey() {
  return new Date().toISOString().slice(0, 10) // YYYY-MM-DD, local calendar day is close enough here
}

function isYesterday(dateKey, today) {
  const prev = new Date(today)
  prev.setDate(prev.getDate() - 1)
  return dateKey === prev.toISOString().slice(0, 10)
}

// Tracks consecutive daily study activity. Completing at least one quest on
// a given day counts that day; missing a day resets the streak to 1 on the
// next completion rather than continuing from where it left off.
export function useStreak() {
  const [streak, setStreak] = useLocalStorage(STORAGE_KEYS.STREAK, 0)
  const [lastActiveDate, setLastActiveDate] = useLocalStorage(STORAGE_KEYS.STREAK_DATE, null)

  const recordActivityToday = useCallback(() => {
    const today = todayKey()
    if (lastActiveDate === today) return // already counted today

    setStreak((current) => (lastActiveDate && isYesterday(lastActiveDate, today) ? current + 1 : 1))
    setLastActiveDate(today)
  }, [lastActiveDate, setStreak, setLastActiveDate])

  return { streak, recordActivityToday }
}
