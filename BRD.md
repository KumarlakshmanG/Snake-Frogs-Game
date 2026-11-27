# Business Requirements Document (BRD)
## Project Name: Hungry Viper

---

### Document Control
| Field | Value |
| :--- | :--- |
| **Document Title** | Business Requirements Document (BRD) — Hungry Viper |
| **Product Name** | Hungry Viper (Title Menu) |
| **Version** | 2.0.0 |
| **Date** | November 27, 2026 |
| **Status** | Approved / Complete Feature Baseline |
| **Target Platforms** | Responsive Web (Mobile, Tablet, Desktop) & Android (Android 10 / API 29 through Latest) |
| **Shared App URL** | https://ais-pre-n63crsg2yvtjjxci2gsqko-946271645006.europe-west2.run.app |
| **Development App URL** | https://ais-dev-n63crsg2yvtjjxci2gsqko-946271645006.europe-west2.run.app |
| **Target Audience** | Product Managers, Game Designers, Engineers, QA Testers |

---

## 1. Executive Summary

### 1.1 Product Overview
**Hungry Viper** is a fast-paced, grid-based 2D arcade action game playable across mobile phones, tablets, desktops, and Android devices. Across **5 progressive levels**, the player steers a serpent of **strictly fixed 5-segment length** through evolving aquatic lotus ponds and earthen garden terrains to hunt moving prey waves before the match timer expires.

Unlike traditional snake games where the snake grows indefinitely, **Hungry Viper maintains a constant 5-segment snake across every level**. The strategic challenge comes from rapid directional steering (via direct screen click/touch/stylus or keyboard), inward wall bouncing without wall death, avoiding fatal self-bites, managing timed enemy waves scaled by level and difficulty, catching bonus targets, and using strawberry speed boosts on ground levels.

### 1.2 Level-by-Level Overview
| Level | Environment / Flora | Prey Type | Prey Per Wave | Auto Snake Color | Special Mechanics |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1** | Lotus Pond (Water Lilies & Pads) | **Frogs** (🐸) | **4** | Warm Brown | Baseline hunt; unlocks Level 2 |
| **2** | Lotus Pond (Water Lilies & Pads) | **Ducklings** (🦆) — Yellow, White & Black | **5** | Golden Yellow | 1 special **15-second bonus duckling** per wave (+25 pts) |
| **3** | Rose Garden (Small Rose Plants) | **Chicks** (🐥) | **6** | Vibrant Purple | Small thorny rose bushes with blooming red roses |
| **4** | Ground Garden (Rose & Strawberry Plants) | **White Mice / Rats** (🐭) | **7** | Cobalt Blue | Earthen ground soil + **Strawberry 2-Block Speed Boost** |
| **5** | Ground Garden (Rose & Strawberry Plants) | **Tortoises** (🐢) — Green & Brown | **8** | Crimson Red | Earthen ground soil + **Strawberry 2-Block Speed Boost** |

---

## 2. Platform, Display & Technical Specifications

| Parameter | Specification | Notes |
| :--- | :--- | :--- |
| **Web Stack** | React 19, TypeScript, Vite, Tailwind CSS v4, HTML5 Canvas 2D, Web Audio API | Pure client-side execution; zero backend required |
| **Android Compatibility** | **Android 10 (API 29) to Android 15 (API 35)+** | Native PWA WebAPK installation + Capacitor Android (`minSdkVersion: 29`, `targetSdkVersion: 34`) |
| **Playfield Grid** | **24 Tiles (Width) × 18 Tiles (Height)** | Fixed **4:3** aspect ratio |
| **Screen Size Modes** | **Mobile (1×: 400×300px)**, **Tab (2×: 800×600px)**, **Desktop (2×: 800×600px)** | Switchable directly on the game screen; saved in `localStorage` |
| **High-DPI Rendering** | Dynamic DPR scaling (up to `2×` `devicePixelRatio`) | Crisp graphics with 60 FPS smooth movement interpolation |
| **Offline Support** | Workbox Service Worker + Web App Manifest | Precaches scripts, CSS, HTML, artwork, and icons for 100% offline play |
| **Persistence** | Browser `localStorage` | Saves unlocked level, difficulty, screen size mode, and 2-min / 5-min high scores |

---

## 3. Functional Requirements & Game Rules

### FR-1: Title Menu & Pre-Game Configuration
* **FR-1.1 (Branding & Artwork)**:
  * Displays the title **HUNGRY VIPER** prominently at the top of the Title Menu.
  * Displays a clean, high-definition emblem featuring **only the snake** (`/src/assets/images/hungry_snake_title_1794333493778.jpg`), with no overlay badge text (such as "Lotus Pond") covering the picture and no redundant system snake-color assignment card.
* **FR-1.2 (Level Summary Bar)**: Displays a quick-reference overview of all 5 levels (`Lvl 1: Frogs 🐸 • Lvl 2: Ducklings 🦆 • Lvl 3: Chicks 🐥 • Lvl 4: White Mice 🐭 • Lvl 5: Tortoises 🐢`) and the Levels 4 & 5 strawberry 2-block speed boost tip.
* **FR-1.3 (Keyboard Quick Start)**: Pressing `Enter` or `Space` on the Title Menu immediately starts the game with the selected configuration.
* **FR-1.4 (Android App Install CTA)**: Includes an **"Install on Android Phone / Tablet (Android 10+)"** button opening the guided Android WebAPK & Capacitor APK modal.

### FR-2: Level Progression & Unlock Rules
* **FR-2.1 (5 Progressive Levels)**: The game consists of Levels 1 through 5.
* **FR-2.2 (Sequential Unlocking)**: New players begin at **Level 1** with Levels 2–5 locked. Winning Level *N* automatically unlocks Level *N + 1* (up to Level 5).
* **FR-2.3 (Replayability & Persistence)**: Players can freely select and replay any unlocked level. Unlocked progress persists in `localStorage` under `viper_unlocked_level`.
* **FR-2.4 (Automatic Level-Assigned Snake Color)**:
  * Level 1: **Brown** (`#b45309` / `#92400e`)
  * Level 2: **Yellow** (`#fef08a` / `#facc15`)
  * Level 3: **Purple** (`#d8b4fe` / `#a855f7`)
  * Level 4: **Blue** (`#93c5fd` / `#3b82f6`)
  * Level 5: **Red** (`#fca5a5` / `#ef4444`)

### FR-3: Difficulty Selection Rules
The Title Menu provides **3 Difficulty Modes** controlling snake base movement speed and enemy wave spawn frequency (persisted under `viper_difficulty`):

| Difficulty | Badge | Snake Step Interval | Enemy Wave Interval | Waves (2-Min Mode) | Waves (5-Min Mode) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Easy** | 🐢 Easy | **180 ms / step** | **Every 40 seconds** | 3 waves | 8 waves |
| **Normal** *(Default)* | 🐍 Normal | **140 ms / step** | **Every 30 seconds** | 4 waves | 10 waves |
| **Hard** | ⚡ Hard | **105 ms / step** | **Every 22 seconds** | 6 waves | 14 waves |

### FR-4: Game Duration Modes
Players select between two match timers on the Title Menu:
1. **2 Min Sprint** (`120 seconds`) — High score persisted under `viper_highscore_2min`.
2. **5 Min Marathon** (`300 seconds`) — High score persisted under `viper_highscore_5min`.

Total waves per match are computed dynamically as:
$$\text{MaxWaves} = \left\lceil \frac{\text{DurationSeconds}}{\text{WaveIntervalSeconds}} \right\rceil$$

### FR-5: Snake Movement, Length, Collision & Boundary Rules
* **FR-5.1 (Strictly Fixed Length — 5 Segments)**: From the start of Level 1 and across every level, the snake is always **strictly 5 segments (5 points) long**. Eating prey or strawberries **never** increases snake length.
* **FR-5.2 (Initial Spawn)**: Snake starts horizontally centered on the 24×18 grid moving `RIGHT`: `(12,9), (11,9), (10,9), (9,9), (8,9)`.
* **FR-5.3 (No 180° Reversal)**: Instant opposite direction inputs (e.g., `LEFT` while moving `RIGHT`) are rejected by `isValidDirectionChange()`.
* **FR-5.4 (Inward Boundary Bouncing — No Wall Death)**:
  * The snake never leaves the arena and never dies on walls.
  * When the snake hits any of the 4 outer edges, it automatically turns perpendicular inward (towards the arena interior, or along the open edge at corners) and continues slithering inside the bounds.
* **FR-5.5 (Self-Bite Instant Defeat)**: If the snake's next head tile collides with any segment of its own body (`checkSnakeSelfBite`), the game immediately ends in defeat (`defeatReason: 'self_bite'`).

### FR-6: Steering & Input Controls
* **FR-6.1 (Direct Screen Click / Touch / Stylus / S Pen / Apple Pencil Steering)**:
  * Obstructive on-screen directional arrow buttons are removed.
  * Clicking, tapping, or dragging anywhere on the game canvas with a **mouse, finger touch, Samsung S Pen, or Apple Pencil** steers the snake toward that side relative to the snake's head position.
  * Dragging continuously steers the snake in real time.
  * If a click occurs directly behind the snake (which would be a 180° reversal), the steering engine automatically rounds the turn into an open perpendicular lane instead of ignoring the click or triggering a self-bite.
  * Each click/tap produces an expanding glowing water/earth ripple on the canvas for immediate visual confirmation.
* **FR-6.2 (Keyboard Controls)**:
  * Arrow Keys (`↑`, `↓`, `←`, `→`) and `W / A / S / D` steer the snake.
  * `Escape` or `P` toggles Pause / Resume during active gameplay.

### FR-7: Game Screen Size Selector (Mobile / Tab / Desktop)
* **FR-7.1 (Three Compact Buttons on Game Screen)**: The game screen displays 3 small toggle buttons directly beneath the arena:
  * **Mobile** (`📱 Mobile`) — Base 1× game screen size (**400px × 300px**).
  * **Tab** (`📟 Tab`) — Doubled **2×** game screen size (**800px × 600px**).
  * **Desktop** (`🖥️ Desktop`) — Doubled **2×** game screen size (**800px × 600px**).
* **FR-7.2 (Responsive 4:3 Guard)**: Both 1× and 2× sizes enforce a strict `4:3` aspect ratio and gracefully clamp to viewport dimensions (`min(800px, 96vw, calc((100vh - 130px) * 4 / 3))` for Tab/Desktop; `min(400px, 94vw, calc((100vh - 140px) * 4 / 3))` for Mobile) so HUD and controls are never clipped.
* **FR-7.3 (Dynamic Canvas & Effect Scaling)**: `GameCanvas` observes container resizing via `ResizeObserver`, updates its DPR-scaled backing resolution automatically, and scales catch particles, floating score texts, and pointer steering coordinates proportionally.
* **FR-7.4 (Persistence)**: Selected screen size mode is saved in `localStorage` under `viper_screen_size`.

### FR-8: Prey Wave Spawning & Level-Specific Mechanics
* **FR-8.1 (Wave Scaling Formula)**:
  $$\text{PreyPerWave} = 4 + (\text{Level} - 1)$$
  * Level 1: **4 Frogs** per wave
  * Level 2: **5 Ducklings** per wave
  * Level 3: **6 Chicks** per wave
  * Level 4: **7 White Mice** per wave
  * Level 5: **8 Tortoises** per wave
* **FR-8.2 (Safe Unoccupied Spawning)**: Prey spawn only on unoccupied grid tiles (never overlapping the snake or other prey).
* **FR-8.3 (Prey Movement Rule)**: Every `1.0 second`, each prey moves exactly **1 step** (cardinal or diagonal) to a valid in-bounds adjacent tile, interpolated smoothly over `0.26s`.
* **FR-8.4 (Level 1 — Frogs in Lotus Pond)**:
  * Green frogs hopping across aquatic water with ripples and 4 lotus flower-and-pad clusters.
  * Move SFX: `playHop()`. Catch reward: **+10 points**.
* **FR-8.5 (Level 2 — Ducklings in Lotus Pond + 15s Bonus Target)**:
  * Ducklings rendered in cycling **Yellow**, **White**, and **Black** plumage.
  * Exactly **1 duckling per wave** (when none is active) spawns as a special **15-second bonus target** with a pulsating indicator and countdown timer.
  * Catching the bonus duckling before its 15s timer expires awards **+25 points** (instead of +10) and triggers a bonus banner & burst particles. If time expires, the bonus duckling swims away.
  * Move SFX: `playQuack()`.
* **FR-8.6 (Level 3 — Baby Chicks in Rose Garden)**:
  * Fluffy golden baby chicks hopping among **small rose plants** (thorny stems, serrated foliage, blooming red roses).
  * Move SFX: `playChirp()`. Catch reward: **+10 points**.
* **FR-8.7 (Level 4 — Pure White Mice / Rats in Ground Garden)**:
  * Environment shifts to rich earthen soil with granules and pebbles, decorated with **small rose plants** and **strawberry plants**.
  * Prey are **pure white mice / rats** rendered with pearlescent white fur (`#ffffff` / silver pearl shading), rounded white ears with rosy pink interiors (`#fbcfe8`), a wagging curved pink tail (`#f472b6`), scampering pink paws, pink nose, white whiskers, and glossy black bead eyes.
  * Move SFX: `playSqueak()` (chirpy high-frequency rodent squeak, 2100Hz–2700Hz).
  * Catch particles: white/pearl/pink burst (`#ffffff`, `#f8fafc`, `#fbcfe8`) with white `+10` floating text.
* **FR-8.8 (Level 5 — Green & Brown Tortoises in Ground Garden)**:
  * Environment is the earthen **Ground Garden** with rose plants and strawberry plants.
  * Prey are domed **Tortoises** alternating between **Green** (jade/emerald hexagonal scutes) and **Brown** (amber/terracotta hexagonal scutes), with stumpy plodding legs and gentle eyes.
  * Move SFX: `playPlod()`. Catch reward: **+10 points**.

### FR-9: Strawberry Speed Boost Power-Up (Levels 4 & 5)
* **FR-9.1 (Spawning & Replenishment)**: On Ground levels (Levels 4 & 5), **2 edible strawberries** spawn at match start on unoccupied tiles and replenish back up to 2 on subsequent waves.
* **FR-9.2 (Boost Activation)**: When the snake eats a strawberry:
  * Awards **+15 points** (`STRAWBERRY_POINTS = 15`), red/pink sparkle particles, `+15 ⚡SPEED!` floating text, and `playPowerUp()` chime.
  * Activates **2-Block Speed Boost** for **12 seconds** (`STRAWBERRY_SPEED_BOOST_SECONDS = 12`).
* **FR-9.3 (2-Block Movement Execution)**: While boosted, the snake advances **2 consecutive grid blocks per movement tick**, sequentially checking wall bounces, self-bites, strawberries, and prey catches on each block.
* **FR-9.4 (Visual Feedback)**: Snake emits an energized red/amber speed aura and motion streaks; HUD displays a pulsing `⚡ 2-Block Speed` badge with live remaining seconds.

### FR-10: Scoring, Win & Loss Conditions
* **FR-10.1 (Scoring Table)**:
  * Standard Prey Catch: **+10 points**
  * Level 2 Special 15s Bonus Duckling Catch: **+25 points**
  * Level 4 & 5 Strawberry Pickup: **+15 points**
* **FR-10.2 (Victory Conditions)**:
  * **Early Clear Victory**: All waves for the match have spawned (`waveIndex >= maxWaves`) AND `0` prey remain on the board.
  * **Timer-End Victory**: Match timer reaches `00:00` AND `0` prey remain on the board.
  * Upon victory: plays `playVictory()`, unlocks next level (if `level < 5`), saves new high score for the selected duration mode, and shows `VictoryModal` (with Next Level / Play Again / Title Menu actions).
* **FR-10.3 (Defeat Conditions)**:
  * **Self-Bite Loss**: Immediate game over (`self_bite`) if snake collides with its own body.
  * **Time-Up Loss**: Match timer reaches `00:00` with `≥ 1` prey still remaining on screen (`time_up`).
  * Upon defeat: plays `playDefeat()`, displays `DefeatModal` explaining the cause with Try Again / Title Menu actions.
* **FR-10.4 (Uninterrupted Wave Flow)**: Clearing a wave early smoothly continues toward the next scheduled wave without disruptive full-screen hissing overlays.

### FR-11: Heads-Up Display (HUD) & Tactile Feedback
* **Top Left**:
  * **Countdown Timer** (`MM:SS`, pulses red when `≤ 15s` remaining).
  * **Level & Wave Indicator**: Current level, prey spawn rate (`+N prey/Xs`), wave counter (`Wave X/Y`), and live countdown to next wave (`Next in Zs` or `Final Wave!`).
  * **Difficulty Badge**: `🐢 Easy`, `🐍 Normal`, or `⚡ Hard`.
* **Center**:
  * **Prey Remaining Counter** with animated prey emoji (`🐸`, `🦆`, `🐥`, `🐭`, `🐢`).
  * **Active Snake Color Indicator** (read-only badge displaying level-assigned color).
  * **Active Speed Boost Badge** (`⚡ 2-Block Speed Xs`, shown when active on Levels 4 & 5).
  * **Music Toggle** & **Mute Toggle** buttons featuring a **subtle bounce animation** (`animate-subtle-bounce`) on click for tactile feedback.
  * **Android Install Icon Button** & **Pause / Resume Button**.
* **Top Right**:
  * **Live Score Display** (`Score (+10/Target)`).
* **Floating Banner**: Animated notification banner for level start, wave arrivals, bonus catches, escapes, and strawberry power-ups.

### FR-12: Procedural Web Audio Engine
All sound effects and background ambience are synthesized via the browser's Web Audio API (zero external audio file dependencies, works 100% offline):
* `playHop()` — Damp frog leap (Level 1)
* `playQuack()` — Formant-filtered duckling quack (Level 2)
* `playChirp()` — High-frequency baby chick chirp (Level 3)
* `playSqueak()` — Chirpy rodent squeak & scamper (Level 4 White Mice)
* `playPlod()` — Sturdy low-pitched tortoise step (Level 5)
* `playWaterSplash()` — Subtle slither / swimming sound per snake step
* `playChomp()` — Prey catch crunch
* `playPowerUp()` — Ascending arpeggio chime on strawberry pickup
* `playWaveAlert()` — New wave arrival chime
* `playVictory()` / `playDefeat()` — End-of-match fanfare / defeat tone
* `startWaterAmbienceAndMusic()` — Toggleable generative ambient soundscape

### FR-13: Android App Packaging & Offline PWA (Android 10+ to Latest)
* **FR-13.1 (PWA / WebAPK Engine)**: Configured via `vite-plugin-pwa` with `registerType: 'autoUpdate'`, Workbox precaching, standalone fullscreen display, and adaptive maskable icons (`192×192`, `512×512`, `512×512 maskable`, `180×180` Apple Touch).
* **FR-13.2 (In-App Android Install Modal)**: Accessible from both Title Menu and HUD; supports 1-tap `beforeinstallprompt` native WebAPK minting on Android 10–15+ phones and tablets, plus manual Chrome install steps.
* **FR-13.3 (Capacitor Standalone APK Support)**: Pre-configured `capacitor.config.json` targeting `minSdkVersion: 29` (Android 10) through `targetSdkVersion: 34` (Android 14/15+) for compiling standalone `.apk` / `.aab` packages via Android Studio.

---

## 4. Local Storage Data Schema

| Storage Key | Type / Values | Purpose |
| :--- | :--- | :--- |
| `viper_unlocked_level` | `'1'` – `'5'` | Highest unlocked level (defaults to `1`) |
| `viper_difficulty` | `'easy' \| 'normal' \| 'hard'` | Selected difficulty preset (defaults to `'normal'`) |
| `viper_screen_size` | `'mobile' \| 'tab' \| 'desktop'` | Selected game screen size mode (defaults to `'mobile'`) |
| `viper_highscore_2min` | Integer string | Best score in 2-Minute Sprint mode |
| `viper_highscore_5min` | Integer string | Best score in 5-Minute Marathon mode |

---

## 5. Quality Assurance & Automated Test Coverage
Core game rules are verified via Node's native test runner (`npx tsx --test src/game/rules.test.ts` — **20 unit tests passing**):
1. Level-based automatic snake color mapping (Levels 1–5).
2. Prey names and emojis per level (Frogs, Ducklings, Chicks, White Mice, Tortoises).
3. Flora & terrain environment mapping (Lotus Pond, Rose Garden, Ground Garden) and ground-level identification.
4. Self-bite collision detection.
5. Wave prey scaling (`4` to `8` per wave).
6. Scoring calculation and `MM:SS` timer formatting.
7. Difficulty speed intervals (`180ms`, `140ms`, `105ms`), wave frequencies (`40s`, `30s`, `22s`), max waves, and dynamic wave spawn triggers.
8. 180° reversal prevention and inward screen-boundary bouncing (including corner bounces).
9. 1-step in-bounds prey movement and collision-free spawn generation.
10. Early-clear victory, timer-end victory, and timer-end loss evaluation.
