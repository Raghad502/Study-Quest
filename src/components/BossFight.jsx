import { useEffect, useRef, useState } from 'react'
import { useGame } from '../hooks/useGame'
import { getRandomQuestion } from '../utils/examQuestions'
import { playCoinSound, playFailSound, playTaskCompleteJingle } from '../utils/sound'
import { BOSS_MAX_HP, BOSS_SPELL_DAMAGE, BOSS_HIT_DAMAGE, BOSS_DODGE_WINDOW_MS } from '../utils/constants'

// Full-screen quiz-battle overlay: answer correctly to cast a spell at the
// boss, answer incorrectly and a dodge window opens - miss it and the boss's
// counterattack lands on the player's real HP via the shared damagePlayer
// action, so a bad run genuinely costs something.
export default function BossFight({ onClose }) {
  const { hp, isDefeated, damagePlayer, awardBossVictory } = useGame()
  const [bossHp, setBossHp] = useState(BOSS_MAX_HP)
  const [question, setQuestion] = useState(() => getRandomQuestion())
  const [phase, setPhase] = useState('question') // 'question' | 'dodge' | 'transition' | 'won'
  const [feedback, setFeedback] = useState(null)
  const [dodgeMsLeft, setDodgeMsLeft] = useState(BOSS_DODGE_WINDOW_MS)
  const dodgeResolvedRef = useRef(false)

  useEffect(() => {
    if (phase !== 'dodge') return
    dodgeResolvedRef.current = false
    const start = Date.now()
    const interval = setInterval(() => {
      const remaining = BOSS_DODGE_WINDOW_MS - (Date.now() - start)
      if (remaining <= 0) {
        clearInterval(interval)
        if (!dodgeResolvedRef.current) {
          dodgeResolvedRef.current = true
          playFailSound()
          damagePlayer(BOSS_HIT_DAMAGE, `🪨 The boss's counterattack hit you! -${BOSS_HIT_DAMAGE} HP`)
          setFeedback({ type: 'wrong', text: `💥 Too slow! -${BOSS_HIT_DAMAGE} HP` })
          advanceQuestion()
        }
      } else {
        setDodgeMsLeft(remaining)
      }
    }, 50)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Blocks input during the brief pause between resolving an answer/dodge
  // and the next question appearing - without this, the question buttons
  // (or the dodge button) stay clickable during that gap and a fast double
  // click could double-apply the same answer.
  function advanceQuestion() {
    setPhase('transition')
    setDodgeMsLeft(BOSS_DODGE_WINDOW_MS)
    setTimeout(() => {
      setQuestion((prev) => getRandomQuestion(prev.question))
      setPhase('question')
      setFeedback(null)
    }, 900)
  }

  function handleAnswer(index) {
    if (phase !== 'question') return
    if (index === question.answerIndex) {
      playCoinSound()
      const next = Math.max(0, bossHp - BOSS_SPELL_DAMAGE)
      setBossHp(next)
      setFeedback({ type: 'correct', text: '✨ Correct! Spell cast!' })
      if (next <= 0) {
        playTaskCompleteJingle()
        awardBossVictory()
        setPhase('won')
      } else {
        advanceQuestion()
      }
    } else {
      setFeedback({ type: 'wrong', text: '❌ Wrong! Incoming attack!' })
      setPhase('dodge')
    }
  }

  function handleDodge() {
    if (phase !== 'dodge' || dodgeResolvedRef.current) return
    dodgeResolvedRef.current = true
    setFeedback({ type: 'correct', text: '✅ Dodged!' })
    advanceQuestion()
  }

  const bossHpPercent = Math.round((bossHp / BOSS_MAX_HP) * 100)
  const hpPercent = Math.round((hp / 100) * 100)
  const dodgePercent = Math.round((dodgeMsLeft / BOSS_DODGE_WINDOW_MS) * 100)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border-4 border-purple-900 bg-gradient-to-b from-purple-950 to-slate-900 p-6 text-center shadow-2xl">
        <h2 className="text-2xl font-extrabold text-purple-200">🎓 Exam Boss</h2>

        <div className="mt-4 space-y-1 text-left">
          <div className="flex justify-between text-[11px] font-bold text-purple-300">
            <span>BOSS HP</span>
            <span>
              {bossHp} / {BOSS_MAX_HP}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-purple-700 bg-purple-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-400 transition-all duration-500"
              style={{ width: `${bossHpPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-3 space-y-1 text-left">
          <div className="flex justify-between text-[11px] font-bold text-red-300">
            <span>YOUR HP</span>
            <span>{hp} / 100</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-red-800 bg-red-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-400 transition-all duration-500"
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        {phase === 'won' && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <p className="animate-game-over-in text-xl font-extrabold text-yellow-300">🏆 Victory!</p>
            <p className="text-sm text-purple-200/90">The Exam Boss has been defeated. Bonus rewards claimed!</p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-b-4 border-yellow-700 bg-yellow-400 px-5 py-2 text-sm font-extrabold text-yellow-950 transition hover:bg-yellow-300 active:translate-y-0.5 active:border-b-2"
            >
              ▶ Continue
            </button>
          </div>
        )}

        {isDefeated && phase !== 'won' && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <p className="text-xl font-extrabold text-red-400">💀 You were overwhelmed...</p>
            <p className="text-sm text-red-200/80">Rest up on the main dashboard, then try again.</p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-b-4 border-slate-500 bg-slate-300 px-5 py-2 text-sm font-extrabold text-slate-900 transition hover:bg-slate-200 active:translate-y-0.5 active:border-b-2"
            >
              Retreat
            </button>
          </div>
        )}

        {phase === 'question' && !isDefeated && (
          <div className="mt-6">
            <p className="text-lg font-bold text-white">{question.question}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {question.choices.map((choice, i) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleAnswer(i)}
                  className="rounded-lg border-2 border-purple-400 bg-purple-800/60 px-3 py-2 text-sm font-bold text-white transition hover:bg-purple-700 active:scale-95"
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'dodge' && !isDefeated && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <p className="animate-skull-shake text-4xl">🪨</p>
            <p className="text-sm font-bold text-red-300">An obstacle is incoming - dodge now!</p>
            <div className="h-2 w-full overflow-hidden rounded-full border border-red-700 bg-red-950">
              <div className="h-full bg-red-500" style={{ width: `${dodgePercent}%`, transition: 'width 50ms linear' }} />
            </div>
            <button
              type="button"
              onClick={handleDodge}
              className="animate-retry-pulse rounded-lg border-b-4 border-emerald-800 bg-emerald-500 px-6 py-3 text-base font-extrabold text-white transition hover:bg-emerald-400 active:translate-y-0.5 active:border-b-2"
            >
              🛡️ DODGE!
            </button>
          </div>
        )}

        {feedback && (phase === 'question' || phase === 'transition') && (
          <p className={`mt-3 text-sm font-bold ${feedback.type === 'correct' ? 'text-emerald-400' : 'text-red-400'}`}>
            {feedback.text}
          </p>
        )}

        {phase !== 'won' && !isDefeated && (
          <button type="button" onClick={onClose} className="mt-5 text-xs font-semibold text-purple-300/70 hover:text-purple-200">
            Flee the fight
          </button>
        )}
      </div>
    </div>
  )
}
