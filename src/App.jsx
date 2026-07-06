import { useState } from 'react'
import { GameProvider } from './context/GameContext'
import { useGame } from './hooks/useGame'
import CharacterCreator from './components/CharacterCreator'
import CharacterPanel from './components/CharacterPanel'
import StageMap from './components/StageMap'
import GameCanvas from './components/GameCanvas'
import QuestSidebar from './components/QuestSidebar'
import ShopPanel from './components/ShopPanel'
import BattleLog from './components/BattleLog'
import ToastStack from './components/ToastStack'

function CreatorIntro() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-16 text-center">
      <h1 className="text-3xl font-extrabold text-slate-900">Create Your Character</h1>
      <p className="text-sm font-medium text-slate-500">
        Design your look before the adventure begins. You can customize it anytime.
      </p>
      <div className="w-full rounded-2xl border-4 border-slate-900 bg-white p-6 shadow-[4px_4px_0_0_rgba(15,23,42,0.15)]">
        <CharacterCreator />
      </div>
    </div>
  )
}

function MapScreen({ onEnterStage }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-8 sm:py-12">
      <h1 className="text-center text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        <span className="text-red-600">Study</span> <span className="text-emerald-600">Quest</span>
      </h1>
      <StageMap onEnterStage={onEnterStage} />
    </div>
  )
}

function Dashboard({ onOpenMap }) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:py-12">
      <div className="flex items-center justify-center gap-3">
        <h1 className="text-center text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          <span className="text-red-600">Study</span> <span className="text-emerald-600">Quest</span>
        </h1>
        <button
          type="button"
          onClick={onOpenMap}
          className="rounded-full border-2 border-slate-900 bg-white px-3 py-1.5 text-sm font-bold text-slate-700 shadow-[2px_2px_0_0_rgba(15,23,42,0.15)] transition hover:bg-slate-50 active:scale-95"
        >
          🗺️ Map
        </button>
      </div>
      <CharacterPanel />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <GameCanvas />
        <QuestSidebar />
      </div>
      <ShopPanel />
      <BattleLog />
    </div>
  )
}

function AppShell() {
  const { appearance } = useGame()
  const [view, setView] = useState('map')

  if (!appearance) return <CreatorIntro />
  if (view === 'map') return <MapScreen onEnterStage={() => setView('play')} />
  return <Dashboard onOpenMap={() => setView('map')} />
}

function App() {
  return (
    <GameProvider>
      <div className="min-h-screen bg-gradient-to-b from-sky-100 via-sky-50 to-white text-slate-800">
        <AppShell />
        <ToastStack />
      </div>
    </GameProvider>
  )
}

export default App
