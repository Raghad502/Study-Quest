import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { getLevelProgress } from '../utils/leveling'
import { STORAGE_KEYS, MAX_HP, OUTFIT_COLORS, HAIR_COLORS, HAIR_STYLES } from '../utils/constants'

const DEFAULT_OWNED_HAIR_STYLES = HAIR_STYLES.map((s) => s.id)

export function useCharacter() {
  const [appearance, setAppearance] = useLocalStorage(STORAGE_KEYS.APPEARANCE, null)
  const [hp, setHp] = useLocalStorage(STORAGE_KEYS.HP, MAX_HP)
  const [gold, setGold] = useLocalStorage(STORAGE_KEYS.GOLD, 0)
  const [totalXp, setTotalXp] = useLocalStorage(STORAGE_KEYS.TOTAL_XP, 0)
  const [ownedOutfits, setOwnedOutfits] = useLocalStorage(STORAGE_KEYS.OWNED_OUTFITS, OUTFIT_COLORS)
  const [ownedHairColors, setOwnedHairColors] = useLocalStorage(STORAGE_KEYS.OWNED_HAIR_COLORS, HAIR_COLORS)
  const [ownedHairStyles, setOwnedHairStyles] = useLocalStorage(STORAGE_KEYS.OWNED_HAIR_STYLES, DEFAULT_OWNED_HAIR_STYLES)

  const applyDamage = useCallback((amount) => setHp((current) => Math.max(0, current - amount)), [setHp])

  const restHp = useCallback(() => setHp(MAX_HP), [setHp])

  const addGold = useCallback(
    (amount) => setGold((current) => Math.max(0, current + amount)),
    [setGold]
  )

  const addXp = useCallback(
    (amount) => setTotalXp((current) => Math.max(0, current + amount)),
    [setTotalXp]
  )

  // Customize-store purchases: unlock a color forever, then it's free to
  // re-equip any time afterward - gold is only spent once, on first buy.
  const buyOutfitColor = useCallback(
    (color, cost) => {
      if (ownedOutfits.includes(color) || gold < cost) return
      setGold((current) => Math.max(0, current - cost))
      setOwnedOutfits((prev) => [...prev, color])
    },
    [ownedOutfits, gold, setGold, setOwnedOutfits]
  )

  const buyHairColor = useCallback(
    (color, cost) => {
      if (ownedHairColors.includes(color) || gold < cost) return
      setGold((current) => Math.max(0, current - cost))
      setOwnedHairColors((prev) => [...prev, color])
    },
    [ownedHairColors, gold, setGold, setOwnedHairColors]
  )

  const buyHairStyle = useCallback(
    (styleId, cost) => {
      if (ownedHairStyles.includes(styleId) || gold < cost) return
      setGold((current) => Math.max(0, current - cost))
      setOwnedHairStyles((prev) => [...prev, styleId])
    },
    [ownedHairStyles, gold, setGold, setOwnedHairStyles]
  )

  const levelProgress = useMemo(() => getLevelProgress(totalXp), [totalXp])

  return {
    appearance,
    setAppearance,
    hp,
    maxHp: MAX_HP,
    isDefeated: hp <= 0,
    applyDamage,
    restHp,
    gold,
    addGold,
    addXp,
    ownedOutfits,
    ownedHairColors,
    ownedHairStyles,
    buyOutfitColor,
    buyHairColor,
    buyHairStyle,
    ...levelProgress,
  }
}
