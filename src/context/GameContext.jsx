import { createContext, useCallback, useMemo, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useCharacter } from '../hooks/useCharacter'
import { useShop } from '../hooks/useShop'
import { useBattleLog } from '../hooks/useBattleLog'
import { useToasts } from '../hooks/useToasts'
import { useStreak } from '../hooks/useStreak'
import {
  STORAGE_KEYS,
  DIFFICULTY_XP,
  DIFFICULTY_GOLD,
  COIN_GOLD,
  CHEST_GOLD,
  getShieldDurationMultiplier,
  getPetLevelForXp,
  BOSS_VICTORY_XP,
  BOSS_VICTORY_GOLD,
} from '../utils/constants'

export const GameContext = createContext(null)

let idCounter = 0
function createTaskId() {
  idCounter += 1
  return `${Date.now()}-${idCounter}`
}

export function GameProvider({ children }) {
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.TASKS, [])
  const [worldNumber, setWorldNumber] = useLocalStorage(STORAGE_KEYS.WORLD_NUMBER, 1)
  const [highestWorldUnlocked, setHighestWorldUnlocked] = useLocalStorage(STORAGE_KEYS.HIGHEST_WORLD_UNLOCKED, 1)
  const [powerUps, setPowerUps] = useState({ speedUntil: 0, shieldUntil: 0 })
  const [completionPulse, setCompletionPulse] = useState(0)
  const [tasksSinceUnlock, setTasksSinceUnlock] = useState(0)
  const [gateUnlocked, setGateUnlocked] = useState(false)
  const character = useCharacter()
  const shop = useShop()
  const battleLog = useBattleLog()
  const { toasts, addToast, dismissToast } = useToasts()
  const { streak, recordActivityToday } = useStreak()
  const petLevel = getPetLevelForXp(character.totalXp)
  const hasActiveHardQuest = tasks.some((t) => t.difficulty === 'hard')

  const addTask = useCallback(
    (title, difficulty = 'medium') => {
      const trimmed = title.trim()
      if (!trimmed) return
      setTasks((prev) => [
        ...prev,
        {
          id: createTaskId(),
          title: trimmed,
          difficulty,
          createdAt: new Date().toISOString(),
        },
      ])
    },
    [setTasks]
  )

  // Checking a task "Done" in the Quest Log: awards XP/Gold and pulses a
  // counter the game canvas reacts to (celebration, coin rain, chest spawn,
  // gate-unlock progress).
  const completeTask = useCallback(
    (id) => {
      const task = tasks.find((t) => t.id === id)
      if (!task) return
      const xpReward = DIFFICULTY_XP[task.difficulty] ?? 0
      const goldReward = DIFFICULTY_GOLD[task.difficulty] ?? 0

      setTasks((prev) => prev.filter((t) => t.id !== id))
      character.addXp(xpReward)
      character.addGold(goldReward)
      setCompletionPulse((p) => p + 1)
      setTasksSinceUnlock((n) => n + 1)
      recordActivityToday()

      const message = `✅ ${task.title} complete! +${xpReward} XP · +${goldReward} Gold`
      addToast(message, 'victory')
      battleLog.addLogEntry('victory', message)
    },
    [tasks, setTasks, character, addToast, battleLog, recordActivityToday]
  )

  // Free cleanup for a mistakenly-added task - no reward, no penalty.
  const removeTask = useCallback(
    (id) => {
      setTasks((prev) => prev.filter((t) => t.id !== id))
    },
    [setTasks]
  )

  // Falling into a pit in the platformer world.
  const damagePlayer = useCallback(
    (amount, message) => {
      character.applyDamage(amount)
      addToast(message, 'hit')
      battleLog.addLogEntry('hit', message)
    },
    [character, addToast, battleLog]
  )

  const collectCoin = useCallback(
    (amount = COIN_GOLD) => {
      character.addGold(amount)
    },
    [character]
  )

  const collectChest = useCallback(() => {
    character.addGold(CHEST_GOLD)
    const message = `🧰 Found a treasure chest! +${CHEST_GOLD} Gold`
    addToast(message, 'purchase')
    battleLog.addLogEntry('purchase', message)
  }, [character, addToast, battleLog])

  const worldClear = useCallback(() => {
    character.addXp(50)
    character.addGold(50)
    const message = '🏰 World Clear! +50 XP · +50 Gold'
    addToast(message, 'victory')
    battleLog.addLogEntry('victory', message)
  }, [character, addToast, battleLog])

  const unlockGate = useCallback(() => setGateUnlocked(true), [])

  const advanceWorld = useCallback(() => {
    setWorldNumber((n) => {
      const next = n + 1
      setHighestWorldUnlocked((h) => Math.max(h, next))
      return next
    })
    setTasksSinceUnlock(0)
    setGateUnlocked(false)
  }, [setWorldNumber, setHighestWorldUnlocked])

  // Jumping to any already-unlocked stage from the map (replay or continue).
  const selectWorld = useCallback(
    (n) => {
      setWorldNumber(n)
      setTasksSinceUnlock(0)
      setGateUnlocked(false)
    },
    [setWorldNumber]
  )

  const buyItem = useCallback(
    (itemId) => {
      const item = shop.items.find((i) => i.id === itemId)
      if (!item || character.gold < item.cost) return
      character.addGold(-item.cost)

      if (item.type === 'powerup') {
        // A well-fed study pet extends shield duration - speed is unaffected.
        const durationMultiplier = item.effect === 'shield' ? getShieldDurationMultiplier(petLevel) : 1
        const expiry = Date.now() + item.durationMs * durationMultiplier
        setPowerUps((prev) => ({
          ...prev,
          [item.effect === 'shield' ? 'shieldUntil' : 'speedUntil']: expiry,
        }))
      }

      const message = `🛒 Bought ${item.name} for ${item.cost} Gold`
      addToast(message, 'purchase')
      battleLog.addLogEntry('purchase', message)
    },
    [shop, character, addToast, battleLog, petLevel]
  )

  // Defeating the Exam Boss - a bonus payout on top of whatever the active
  // hard quest itself will reward once marked done in the Quest Log.
  const awardBossVictory = useCallback(() => {
    character.addXp(BOSS_VICTORY_XP)
    character.addGold(BOSS_VICTORY_GOLD)
    const message = `🎓 Exam Boss defeated! +${BOSS_VICTORY_XP} XP · +${BOSS_VICTORY_GOLD} Gold`
    addToast(message, 'victory')
    battleLog.addLogEntry('victory', message)
  }, [character, addToast, battleLog])

  const value = useMemo(
    () => ({
      tasks,
      addTask,
      completeTask,
      removeTask,
      damagePlayer,
      collectCoin,
      collectChest,
      worldClear,
      worldNumber,
      highestWorldUnlocked,
      advanceWorld,
      selectWorld,
      powerUps,
      completionPulse,
      tasksSinceUnlock,
      gateUnlocked,
      unlockGate,
      ...character,
      shopItems: shop.items,
      addShopItem: shop.addItem,
      editShopItem: shop.editItem,
      deleteShopItem: shop.deleteItem,
      buyItem,
      battleLog: battleLog.entries,
      toasts,
      dismissToast,
      streak,
      petLevel,
      hasActiveHardQuest,
      awardBossVictory,
    }),
    [
      tasks,
      addTask,
      completeTask,
      removeTask,
      damagePlayer,
      collectCoin,
      collectChest,
      worldClear,
      worldNumber,
      highestWorldUnlocked,
      advanceWorld,
      selectWorld,
      powerUps,
      streak,
      petLevel,
      hasActiveHardQuest,
      awardBossVictory,
      completionPulse,
      tasksSinceUnlock,
      gateUnlocked,
      unlockGate,
      character,
      shop,
      buyItem,
      battleLog,
      toasts,
      dismissToast,
    ]
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
