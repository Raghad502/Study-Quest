import { useGame } from '../hooks/useGame'

const VARIANT_STYLES = {
  victory: 'border-emerald-500 text-emerald-700',
  hit: 'border-red-500 text-red-600',
  purchase: 'border-yellow-500 text-yellow-700',
  info: 'border-violet-500 text-violet-700',
}

export default function ToastStack() {
  const { toasts, dismissToast } = useGame()

  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismissToast(toast.id)}
          className={`pointer-events-auto max-w-xs rounded-lg border-2 bg-white/95 px-4 py-2.5 text-left text-sm font-bold shadow-[3px_3px_0_0_rgba(15,23,42,0.15)] backdrop-blur-sm transition ${
            VARIANT_STYLES[toast.variant] ?? VARIANT_STYLES.info
          }`}
        >
          {toast.message}
        </button>
      ))}
    </div>
  )
}
