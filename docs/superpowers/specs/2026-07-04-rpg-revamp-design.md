# RPG Revamp Design

Date: 2026-07-04

## Goal

Transform the existing "gamified todo list" (tasks, XP, levels) into a true RPG
experience: a character with HP and Gold in addition to XP/Level, a Gold Shop
for spending earned currency on real-world rewards, and a Battle Zone where
tasks are framed as monsters to defeat or flee from.

## 1. Data & Architecture

`GameProvider` remains the single source of truth and the only place that
coordinates actions touching multiple concerns at once (e.g. completing a
task must update gold, XP, task state, and the battle log together). Internally
it composes focused hooks, each owning one slice of persisted state:

- `useCharacter` — `characterClass`, `hp` (0–100, fixed max), `gold`, plus the
  existing `totalXp`/level derivation (`getLevelProgress`)
- `useShop` — array of shop items `{ id, name, cost }`. Seeded once with 4
  starter presets if no saved items exist yet; fully user-editable afterward
  (add/edit/delete), same CRUD pattern as tasks
- `useBattleLog` — capped list (most recent 30) of
  `{ id, type: 'victory' | 'flee' | 'purchase', message, timestamp }`

Tasks gain a `monster: { name, icon }` field. It's chosen randomly from a
per-difficulty pool **once**, at task creation time, and stored on the task
object (so it stays stable across re-renders and reloads).

All state persists via the existing `useLocalStorage` hook, following the
current project's pattern (namespaced keys, JSON-serialized).

## 2. Character Panel (replaces StatsPanel)

Shows:
- Avatar: a class icon in a colored frame. Class is chosen once (Warrior ⚔️
  amber, Mage 🔮 blue, Archer 🏹 purple, Rogue 🗡️ emerald) via a picker, changeable
  later from the panel.
- Level badge (existing logic, unchanged).
- HP bar: red/pink gradient, `hp / 100`.
- XP bar: existing purple/gold gradient, unchanged values.
- Gold counter: a small chip (e.g. "🪙 120g").

When `hp` reaches 0, the panel switches to a "Defeated" banner with an
instant, free **Rest & Recover** button that sets `hp` back to 100. No cost,
no cooldown — this is a wake-up call, not a punishment mechanic. XP, Gold,
and Level are never affected by HP.

## 3. Battle Zone (replaces TaskBoard / TaskCard)

Tabs renamed:
- "Active Battles" (was "Active Tasks")
- "Victory Log" (was "Completed")

Each task renders as a **MonsterCard**:
- Monster icon + name (from the task's stored `monster` field)
- Task title as a subtitle/flavor line
- XP/Gold reward preview based on difficulty
- **"⚔️ Defeat"** button — completes the task (same toggle-completion logic
  as today: awards XP + Gold, reversible by un-completing, no HP effect)
- **"🏳️ Flee"** button — shown only on active (incomplete) tasks, replaces the
  plain delete action. Deletes the task **and** deals HP damage scaled to
  difficulty (see balance table below).

Cards in the Victory Log tab have no Flee option — just a plain delete
(no HP effect, since the fight is already won; this only reverses XP/Gold,
consistent with current `deleteTask` behavior for completed tasks).

## 4. Rewards & Damage Balance

| Difficulty | XP (existing) | Gold | HP damage on Flee |
|---|---|---|---|
| Easy | 10 | 5 | 5 |
| Medium | 20 | 10 | 10 |
| Hard | 40 | 20 | 20 |

Monster pools (one picked at random per task, per difficulty tier):
- Easy: Slime 🟢, Rat 🐀, Bat 🦇
- Medium: Goblin 👺, Skeleton 💀, Wolf 🐺
- Hard: Dragon 🐉, Demon 👹, Troll 🧌

## 5. Gold Shop

A shop section with item cards (name + Gold cost + Buy button, disabled when
Gold is insufficient). Starter presets (seeded once):
- 30 min Gaming Break — 50g
- Watch an Episode — 30g
- Favorite Snack — 40g
- Movie Night — 100g

Purchases are **repeatable** — no "owned" state, items stay available as long
as the user has enough Gold. Users can add their own custom items (name +
cost), and edit/delete any item (preset or custom). Buying an item deducts
Gold and logs a battle-log entry ("🛒 Bought Gaming Break for 50 Gold").

## 6. Feedback: Toast + Battle Log

Both mechanisms fire together on every event:
- **Toast** (top-right, auto-dismiss ~3s): e.g. "⚔️ Goblin Defeated! +20 XP +10
  Gold" or "💥 Fled Dragon! -20 HP"
- **Battle Log panel**: persistent, scrollable section beneath the Battle
  Zone, showing the same events permanently (capped at last 30 via
  `useBattleLog`)

Events logged: victory (complete task), flee (delete active task), purchase
(buy shop item).

## 7. Visual Theme

Dark fantasy, extending the existing purple hero gradient rather than
replacing it:
- Deep violet/near-black backgrounds (`#0d0b14`, `#1a1628`, `#241c38` range)
- Gold/amber accents (`#c9a24e` / `#f2d98d`) for headings and highlights
- Serif headings (Georgia) for character/section titles
- Soft glows on borders, gradient HP/XP bars
- Existing difficulty color coding (emerald/amber/rose) carries over to
  monster card accents

## Out of scope for this pass

- Sound effects / animations beyond CSS transitions
- Time-based HP regeneration
- Max HP growth with level (fixed at 100)
- Multiplayer or backend sync (still localStorage-only, single character)
- Task deadlines/due dates (not part of "faltering" — only explicit Flee
  triggers HP damage)
