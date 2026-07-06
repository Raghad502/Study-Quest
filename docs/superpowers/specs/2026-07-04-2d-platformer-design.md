# 2D Side-Scroller Pivot Design

Date: 2026-07-04

## Goal

Replace the static "Battle Zone" task-card list with an actual 2D side-scrolling
arcade game (Mario-style) rendered on an HTML5 Canvas. Tasks become enemies
roaming a scrolling level; the player physically stomps them to complete tasks,
and can take HP damage from contact or falling into pits. Character stats,
Shop, and Battle Log remain as surrounding UI.

## 1. Architecture: raw Canvas 2D + hand-rolled game loop

A `GameCanvas` component owns a `<canvas>` at a fixed logical resolution
(768×384), scaled responsively via CSS. A `requestAnimationFrame` loop drives
the simulation. All fast-changing state — player position/velocity, enemy
positions/patrol state, camera offset, power-up timers — lives in a mutable
`ref` (`world.current`), **not** React state, since 60fps updates would fight
React's render cycle.

The loop only calls back into the existing `GameContext` actions at discrete
moments, not every frame:
- Stomp → `toggleTaskCompletion(taskId)` (unchanged: awards XP/Gold, fires
  toast + battle log entry)
- Contact damage / pit fall → a new `damagePlayer(amount, message)` context
  action (wraps `character.applyDamage`, fires a toast + battle log entry of
  type `'hit'`)
- Power-up purchase → handled by the existing `buyItem`, which now also
  activates the power-up timer inside `world.current` via a small callback

A `useEffect` watching the active (incomplete) `tasks` array reconciles the
local enemies list each time it changes: adds an enemy for any active task id
not yet represented, removes enemies whose task id is no longer active
(stomped or cleaned up). This is the only sync point between React state and
the game loop's internal world.

No new dependencies (no Phaser/Matter.js) — chosen over library-based
approaches because a simple walk/jump/stomp game doesn't need a general rigid
body physics engine, and keeping the loop hand-written keeps it transparent
and easy to tune for that specific "snappy platformer" feel.

## 2. World & Level

- One long ground strip at a fixed y-coordinate, with a handful of gaps
  (pits) to jump over. World width scales with the number of active tasks
  (base width + N × spacing) so enemies have room to spread out.
- Layout (pit positions, enemy spawn slots) is regenerated whenever the
  component mounts or the active task count grows enough to need more space.
  Not persisted — only character stats (HP/Gold/XP/Level) persist across
  reloads, as before.
- Two-layer parallax background: a gradient sky (static) + a silhouette
  hills layer that scrolls slower than the ground, for a "moving background"
  feel without needing art assets.
- Camera follows the player horizontally, clamped to `[0, worldWidth -
  canvasWidth]`.

## 3. Player

- Left/Right arrow keys move; Space or Up jumps.
- Standard gravity + ground/pit collision (AABB against the ground rects).
- On touch-capable devices, on-screen ◀ ▶ and JUMP buttons render below the
  canvas and feed the same input-state object the keyboard handler writes to
  (no separate input path).
- Rendered as the player's chosen class emoji (⚔️/🔮/🏹/🗡️), drawn via
  `ctx.fillText` at a fixed size — reuses `CHARACTER_CLASSES`, no new assets.

## 4. Enemies = Tasks

- Every active (incomplete) task spawns exactly one enemy, positioned at an
  evenly-spread slot along the world, patrolling back and forth within a
  small range around its spawn point (turns around at range edges or before
  walking off a pit).
- Enemy appearance reuses the task's existing `monster` field (`{name,
  icon}`, chosen randomly per difficulty at task creation — unchanged from
  the RPG-dashboard phase).
- Patrol speed scales with difficulty: slower for Easy, faster for Hard.
- The task title renders as a small floating label above the enemy, with a
  slim XP/Gold reward preview bar underneath (visual only, mirrors the old
  MonsterCard reward chip).

## 5. Combat Rules & Balance

| Event | Effect |
|---|---|
| Stomp (land on top of enemy) | Task completes: same XP/Gold/toast/battle-log as the existing `toggleTaskCompletion` flow. Enemy removed from the world. |
| Side/bottom contact with enemy | HP damage scaled by difficulty (Easy 5 / Medium 10 / Hard 20 — reuses `DIFFICULTY_FLEE_DAMAGE`), ~1.2s invincibility window (player sprite flashes), small knockback away from the enemy. **Enemy is not removed** — it must still be stomped later, same as a real Goomba. |
| Falling into a pit | Flat 15 HP damage, respawn at the last safe ground position (not level start). |
| HP reaches 0 | Existing "Defeated" banner + free instant "Rest & Recover" overlay, shown on top of the canvas, freezing input until rested. Unchanged from the RPG-dashboard phase. |

**Behavior change from the previous phase:** the old "Flee" action (delete an
active task, take HP damage on purpose) is removed. There is no more
deliberate abandon-for-damage mechanic — the only ways a task leaves the
world are getting stomped (reward) or explicit cleanup (below, no reward, no
penalty). Un-completing / deleting a *completed* task also goes away, since
there's no more Victory Log tab to delete from — once stomped, XP/Gold are
permanent, and the Battle Log is the historical record.

## 6. Task Cleanup

A small row of chips (task title + ×) beneath the Add Quest form, for
removing a mistakenly-added task (e.g. a typo). Free — no HP cost, no
reward, no monster-defeat semantics. This is the only surviving piece of the
old card-list UI; everything else (Defeat/Flee buttons, tabs) is removed.

## 7. Power-Ups (new Shop items)

Two new purchasable items alongside the existing real-world rewards (Gaming
Break, etc.):
- **Speed Boost** — +50% player move speed for 20 seconds
- **Shield** — full immunity to contact and pit-fall damage for 15 seconds

Both **activate instantly on purchase** (consistent with the existing
instant/free Rest & Recover philosophy — no inventory or manual-activation
key). Buying the same power-up while it's already active refreshes/extends
the duration rather than stacking multiple timers. A small HUD indicator
(icon + countdown) shows on the canvas while a power-up is active.

## 8. Layout: what stays, what's replaced

- **Replaced:** the old `BattleZone`/`MonsterCard` tabbed list (Active
  Battles / Victory Log) is removed entirely.
- **Unchanged, remain around the canvas:** `CharacterPanel` (HP/Gold/XP/Level
  + class + Rest & Recover), `TaskForm` (still adds tasks — now spawning
  enemies instead of cards), `ShopPanel` (gains the two power-up items),
  `BattleLog` (still the persistent chronicle of victories/hits/purchases),
  `ToastStack` (still fires on every event).
- **New:** `GameCanvas` becomes the centerpiece where the old task list used
  to be. Task cleanup chip row sits directly under the Add Quest form.

## Out of scope for this pass

- Multi-height platforming (flat ground + pits only, per approved design)
- Multiple levels / world progression / level select
- Persisting exact enemy/player positions across reloads (world regenerates
  each load from the current active task set; only character stats persist)
- Sound effects / music
- Sprite walk-cycle animation (static emoji sprites, per approved design)
- Inventory-based power-up activation (instant-on-purchase only)
