import { useEffect, useRef, useState } from 'react'
import { useGame } from '../hooks/useGame'
import { drawPlayerSprite } from '../utils/sprites'
import {
  SKIN_TONES,
  OUTFIT_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  DEFAULT_APPEARANCE,
  PREMIUM_OUTFIT_COLORS,
  PREMIUM_HAIR_COLORS,
  PREMIUM_HAIR_STYLES,
} from '../utils/constants'

const PREVIEW_WIDTH = 120
const PREVIEW_HEIGHT = 160

export default function CharacterCreator({ onSelect }) {
  const {
    appearance,
    setAppearance,
    gold,
    ownedOutfits,
    ownedHairColors,
    ownedHairStyles,
    buyOutfitColor,
    buyHairColor,
    buyHairStyle,
  } = useGame()
  const [draft, setDraft] = useState(appearance ?? DEFAULT_APPEARANCE)
  const canvasRef = useRef(null)

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT)
    const avatarWidth = 60
    const avatarHeight = 90
    drawPlayerSprite(
      ctx,
      (PREVIEW_WIDTH - avatarWidth) / 2,
      (PREVIEW_HEIGHT - avatarHeight) / 2,
      avatarWidth,
      avatarHeight,
      draft
    )
  }, [draft])

  function update(partial) {
    setDraft((prev) => ({ ...prev, ...partial }))
  }

  function handleConfirm() {
    setAppearance(draft)
    onSelect?.()
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <canvas
        ref={canvasRef}
        width={PREVIEW_WIDTH}
        height={PREVIEW_HEIGHT}
        className="rounded-xl border-4 border-slate-900 bg-sky-100"
      />

      <SwatchRow label="Skin Tone" colors={SKIN_TONES} selected={draft.skinTone} onPick={(c) => update({ skinTone: c })} />
      <SwatchRow
        label="Outfit Color"
        colors={OUTFIT_COLORS}
        premiumColors={PREMIUM_OUTFIT_COLORS}
        owned={ownedOutfits}
        gold={gold}
        selected={draft.outfitColor}
        onPick={(c) => update({ outfitColor: c })}
        onBuy={(c, cost) => buyOutfitColor(c, cost)}
      />

      <div className="w-full">
        <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">Hairstyle</p>
        <div className="flex flex-wrap gap-2">
          {HAIR_STYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => update({ hairStyle: style.id })}
              className={`flex-1 rounded-lg border-2 px-3 py-2 text-sm font-bold transition active:scale-95 ${
                draft.hairStyle === style.id
                  ? 'border-red-600 bg-red-500 text-white shadow-md'
                  : 'border-slate-300 bg-white text-slate-600 hover:border-red-300'
              }`}
            >
              {style.label}
            </button>
          ))}
          {PREMIUM_HAIR_STYLES.map((style) => {
            const isOwned = ownedHairStyles?.includes(style.id)
            const canAfford = gold >= style.cost
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => (isOwned ? update({ hairStyle: style.id }) : canAfford && buyHairStyle(style.id, style.cost))}
                title={isOwned ? style.label : `${style.cost}g to unlock`}
                className={`relative flex-1 rounded-lg border-2 px-3 py-2 text-sm font-bold transition active:scale-95 ${
                  draft.hairStyle === style.id
                    ? 'border-red-600 bg-red-500 text-white shadow-md'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-red-300'
                } ${!isOwned && !canAfford ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                {style.label}
                {!isOwned && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-slate-900 bg-yellow-300 px-0.5 text-[8px] font-extrabold text-slate-900">
                    {canAfford ? style.cost : '🔒'}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <SwatchRow
        label="Hair Color"
        colors={HAIR_COLORS}
        premiumColors={PREMIUM_HAIR_COLORS}
        owned={ownedHairColors}
        gold={gold}
        selected={draft.hairColor}
        onPick={(c) => update({ hairColor: c })}
        onBuy={(c, cost) => buyHairColor(c, cost)}
      />

      <button
        type="button"
        onClick={handleConfirm}
        className="w-full rounded-xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-emerald-400 active:translate-y-0.5 active:border-b-2"
      >
        ▶ Start Adventure!
      </button>
    </div>
  )
}

function SwatchRow({ label, colors, premiumColors = [], owned, gold = 0, selected, onPick, onBuy }) {
  return (
    <div className="w-full">
      <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onPick(color)}
            aria-label={color}
            style={{ backgroundColor: color }}
            className={`h-8 w-8 rounded-full border-2 transition active:scale-95 ${
              selected === color ? 'scale-110 border-slate-900' : 'border-slate-300 hover:scale-105'
            }`}
          />
        ))}
        {premiumColors.map(({ color, cost }) => {
          const isOwned = owned?.includes(color)
          const canAfford = gold >= cost
          return (
            <button
              key={color}
              type="button"
              onClick={() => (isOwned ? onPick(color) : canAfford && onBuy(color, cost))}
              aria-label={isOwned ? color : `Buy ${color} for ${cost} gold`}
              title={isOwned ? color : `${cost}g to unlock`}
              style={{ backgroundColor: color }}
              className={`relative h-8 w-8 rounded-full border-2 transition active:scale-95 ${
                selected === color ? 'scale-110 border-slate-900' : 'border-slate-300 hover:scale-105'
              } ${!isOwned && !canAfford ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {!isOwned && (
                <span className="absolute -bottom-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-slate-900 bg-yellow-300 px-0.5 text-[8px] font-extrabold text-slate-900">
                  {canAfford ? cost : '🔒'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
