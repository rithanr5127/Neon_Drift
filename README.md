# G0051 – NEON DRIFT

A futuristic 2D top-down neon arcade racing game built with **vanilla HTML5 Canvas, CSS3, and JavaScript** — zero frameworks, libraries, or external dependencies.

## Project Files

The application consists strictly of three source files plus documentation:

- `index.html` — Two-screen responsive experience featuring the **NEON DRIFT Gaming Profile Home Page** (`#home-screen` with **PLAY NOW** entry) followed by the full game interface (`#app-shell`: telemetry HUD, title menu, level selection, garage, records, trophies, replays, and overlays).
- `style.css` — Full-screen dark futuristic neon theme with cyan (`#00f5ff`), electric blue (`#0088ff`), purple (`#9d4edd`), and magenta (`#ff00cc`) accents.
- `game.js` — Modular 2D game engine featuring a `requestAnimationFrame` delta-time loop, spline track geometry, drift physics, collision detection, particle effects, and state machine (`MENU`, `CHAMP_INTRO`, `PLAYING`, `PAUSED`, `LEVEL_COMPLETE`, `WIN`, `GAME_OVER`, `REPLAY`).

## Controls

| Key | Action |
| --- | --- |
| `W` / `Arrow Up` | Accelerate |
| `S` / `Arrow Down` | Brake / Reverse |
| `A` / `Arrow Left` | Steer Left |
| `D` / `Arrow Right` | Steer Right |
| `Space` | Activate Boost (or Ignite Overdrive when Ready) |
| `E` | Ignite Eclipse Overdrive (Level 05 when Ready) |
| `Esc` / `P` | Pause or Resume |
| `R` | Quick Restart (active level) |
| `M` | Mute / Unmute Procedural Audio |

### Procedural Audio Engine
Built purely with the browser **Web Audio API** (zero audio files or external dependencies):
- Speed-reactive dual-oscillator synth engine + throttle load and regenerative brake feedback
- Filtered noise drift tire screech, nitro ignition whoosh, and boost turbine loop
- Procedural SFX for energy core pickups, wall scrapes, blocker impacts, UI clicks, and win/loss cues
- HUD Mute toggle (`Sound On` / `Muted`) and Volume slider with browser autoplay-restriction handling

### Adaptive Difficulty Selection
Selectable from the **Main Menu** and **Level Selection** (`Easy`, `Normal`, `Hard`), saved in `localStorage` and displayed in the HUD:
- **Easy**: `0.72x` blocker speed, `95s` Level 2 countdown, `4` lives, centered core placement, `+30%` boost per core, and stronger stability assist.
- **Normal (Default)**: Original balanced gameplay (`1.0x` blocker speed, `75s` countdown, `3` lives, `+25%` boost per core).
- **Hard**: `1.32x` blocker speed, `55s` countdown, `2` lives, wider corner core placement, `+20%` boost per core, and raw responsive handling.

### Interactive Driving Tutorial
Accessible from the Main Menu (`Driving Tutorial`) on Level 1's single-screen circuit without affecting regular level objectives:
1. **Acceleration & Braking** (`W`/`S`, Touch, or Controller)
2. **Left & Right Steering**
3. **Controlled Drifting**
4. **Nitro Boost Activation**
5. **Energy Core Collection**
6. **Obstacle Avoidance** (2 demo moving blockers)

Includes contextual live instructions reflecting custom keybindings, **Skip Tutorial** (jumps straight into Level 1), and **Replay Tutorial**.

### Settings & Accessibility
Accessible from both the **Main Menu** and the **Pause Menu** (`Settings`), with preferences saved locally in `localStorage`:
- **Audio**: Independent Master Volume and Sound Effects (SFX) Volume sliders
- **Visual Effects Intensity**: Adjustable `0%–100%` particle, glow, and vignette scaling
- **Screen Shake**: Toggle camera shake on wall and blocker impacts
- **Reduced Motion Mode**: Disables shake, strobe/flash effects, menu camera orbit, and UI transitions (also auto-detects OS `prefers-reduced-motion`)
- **High-Contrast HUD Mode**: High-opacity dark panels, solid crisp borders, and high-visibility telemetry colors
- **Keyboard Control Remapping**: Rebind Accelerate, Brake, Steer Left/Right, Nitro Boost, Pause, and Quick Restart with conflict swapping and Reset Defaults

### Mobile Touch Controls
On touchscreens and mobile/tablet viewports, on-screen Pointer Event controls appear during gameplay:
- **Left Cluster**: `LEFT` and `RIGHT` virtual steering pads
- **Right Cluster**: `GAS` (accelerate), `BRAKE` (brake/reverse), `NITRO` (boost), and contextual `OVERDRIVE` trigger when charged on Level 05
- Supports simultaneous multi-touch holds (e.g., steering + throttle + nitro) without interfering with keyboard input.

### Gamepad Controller Support
Supports standard browser Gamepad API controllers simultaneously with keyboard and touch:
- **Left Analog Stick / D-Pad**: Steer (with `0.16` analog deadzone)
- **RT (`R2`) / `A` / D-Pad Up**: Accelerate
- **LT (`L2`) / `X` / D-Pad Down**: Brake / Reverse
- **`B` / `RB` (`R1`) / `LB` (`L1`)**: Nitro Boost
- **`Start` / `Menu`**: Pause or Resume
- **`Back` / `Select` / `Y`**: Restart Active Level

### Dynamic Multi-Layer Track Environment
Every circuit features a 5-layer depth environment kept strictly separated from collision geometry so track rails stay crisp:
- **Layer 0 (Parallax Horizon)**: Distant megastructure towers scrolling with camera parallax depth and rooftop beacons
- **Layer 1 (Sub-Deck Grid & Light Panels)**: Animated shoulder light bars (`chevron`, `equalizer`, `wave`, and `conduit` motifs per track)
- **Layer 2 (2.5D Futuristic Architecture)**: Extruded rooftop structures unique to each sector (Training hangars/pylons, Cyber towers/helipads, Pulse spires/arrays, Storm towers/capacitors, Eclipse silos/capacitors)
- **Layer 3 & 4 (Track Rails & Gameplay Plane)**: Clear outer/inner neon track boundaries, gameplay cores, blockers, and drift particles
- **Layer 5 (Holograms & Neon Ads)**: Floating wireframe holograms and animated marquee roadside billboards tailored per circuit (`DRIFT // LAB`, `NEON CORP`, `PULSE // SYNC`, `CYBERSTORM`, `ECLIPSE // 05`)

### Weather & Road Condition System
Optional atmospheric weather and predictable surface-grip conditions configured per level or overridden in Settings (`Auto`, `Clear / Dry`, `Neon Fog`, `Cyber Rain`, `Ion Storm`):
- **Road Grip & Handling**: `Dry (100%)`, `Neon Fog (94%)`, `Cyber Rain (86%)`, and `Ion Storm (82%)` subtly tune lateral grip and cornering sustain while keeping steering fair and responsive.
- **Rain, Fog & Wet Asphalt**: Pooled diagonal rain streaks, ground splash ripples, subtle road specular sheen, and outer-perimeter atmospheric fog gradients keep obstacles and cores unobstructed.
- **Optional Lightning & Change Alerts**: Ion Storm sectors trigger optional lightning flashes/bolts (disabled automatically in Reduced Motion mode), while mid-sector weather shifts trigger HUD Condition badge updates and on-screen road-condition banners.

### Advanced Power-Up System
Collectible track power-ups spawn cleanly alongside Energy Cores on balanced cooldowns (`14.5s–16s`) using a single mutually exclusive active slot (preventing overlapping effect stacking):
- **Shield** (`#00ff9d` Hex Crest, `7.0s`): Absorbs 1 moving blocker impact without losing a life.
- **2X Score Multiplier** (`#ffd60a` Gold Starburst, `8.0s`): Doubles points earned from drifting and Energy Core pickups (`+300`).
- **Core Magnet** (`#b366ff` Violet Magnet, `7.5s`): Pulls active Energy Cores within `255px` toward the vehicle.
- **Overdrive / Speed Surge** (`#ff6b00` Orange Chevrons, `5.5s`): Raises top speed (`670` normal / `860` boosting) and acceleration without draining Boost Energy.
- Active power-up name, color-coded progress bar, and countdown timer appear in both the top HUD and on-canvas telemetry.

### Ghost Racing System
Race against your previous completed run per level, recorded at `20 Hz` and stored locally in `localStorage` (`neonDriftGhostRuns`):
- **Automatic Recording**: Completed runs save vehicle position, rotation, and finish duration without touching tutorial runs.
- **Synchronized Translucent Playback**: Replays as a non-colliding wireframe cyan-white hologram locked directly to `elapsedTime` (pauses/resumes cleanly with the game timer).
- **Settings Toggle & Safe Fallback**: Enable or disable **Ghost Racer Replay** in Settings (`#setting-ghost-enabled`); tracks without a prior completed run gracefully fall back to recording-only mode.

### Personal Best & Racing Records
Accessible from the **Main Menu** and **Pause Menu** (`Records`), stored locally in `localStorage` (`neonDriftRecords`) and kept strictly separate from live session scores:
- **Per-Level Metrics**: Tracks Best Completion Time, Highest Level Score, Best Drift Combo, and Clear Count independently for all 5 circuits.
- **Global Highlights**: Tracks Best Single Drift Combo, Total Clears, and Fastest Successful Completion across the campaign.
- **New Record Highlights**: Gold popups announce mid-run Drift Combo records, while `LEVEL_COMPLETE` and `VICTORY` overlays display achievement badges (`NEW BEST TIME`, `NEW HIGH SCORE`, `NEW DRIFT RECORD`, `FASTEST OVERALL CLEAR`).
- **Confirmed Reset**: Clearing saved records requires an explicit two-step inline confirmation dialog before deleting stored telemetry.

### Achievement & Trophy System
Unlock 12 persistent trophies stored locally in `localStorage` (`neonDriftAchievements`) and viewable anytime from the **Main Menu** or **Pause Menu** (`Trophies`):
- **First Victory** (`Bronze`): Clear your first Neon Drift sector.
- **Perfect Drift** (`Silver`): Finish a clean `250+` point drift combo with no wall collisions.
- **Core Collector** (`Silver`): Collect `25` Energy Cores across real races.
- **Untouchable** (`Gold`): Clear any obstacle challenge sector (Levels 02–05) with `0` collisions.
- **Boost Master** (`Silver`): Sustain Nitro Boost for `10.0s` cumulative in real races.
- **Overdrive Surge** (`Gold`): Ignite Eclipse Overdrive during Level 05 (`ECLIPSE OVERDRIVE`).
- **Sector Completion & Mastery Trophies**: `Training Graduate` (L01), `Neon Challenger` (L02), `Pulse Striker` (L03), `Storm Survivor` (L04), `Eclipse Champion` (L05), and `Neon Grandmaster` (all 5 sectors cleared).
- **Live Toast Queue**: Queued gold achievement notification banners announce unlocks in real time without unlocking during tutorials or invalid runs.

### Vehicle Garage & Customization
Accessible from the **Main Menu** (`Garage`), letting you customize vehicle appearance locally in `localStorage` (`neonDriftSettings.vehicle`) with a live rotating 2D preview canvas (`#garage-preview-canvas`):
- **4 Chassis Designs**: `Interceptor MK-I` (original default), `Apex GT-R`, `Viper Proto`, and `Phantom V8`.
- **5 Neon Paint Schemes**: `Circuit Cyan` (default), `Hyper Magenta`, `Solar Flare`, `Venom Mint`, and `Ion Cobalt`.
- **4 Wheel Styles**: `Sleek Slicks` (default), `Turbine Rotors`, `Aero Discs`, and `Split Tracks`.
- **4 Glow Effects**: `Pulse Halo` (default), `Chassis Underglow`, `Thruster Crown`, and `Orbital Circuit`.
- **Fairness Guarantee**: All customization is strictly visual — vehicle hitbox (`radius = 17`), boundary clamping, and physics remain identical across all builds, with a one-click **Restore Default** button.

### Alternative Game Modes
Accessible from the **Main Menu** and **Pause Menu** (`Game Modes`), offering 4 distinct challenges alongside the untouched original **Campaign**:
- **Campaign (Default)**: 5-level progressive campaign starting at Level 01 (`DRIFT TRAINING`) through Level 05 (`ECLIPSE OVERDRIVE`), with sequential unlock progression persisted in `localStorage` (`neonDriftCampaignProgress`).
- **Time Trial**: Obstacle-free `3-Lap` sprint against a `75s` par clock (`WIN` on Lap 3, `GAME OVER` on par expiration).
- **Survival**: Endure `45s` of escalating moving blockers with `3` lives (`WIN` upon outlasting the timer, `GAME OVER` at `0` lives).
- **Endless Drift**: No blockers; chain consecutive drifts up to `4x` toward `3,500` Drift Points (`8` Hull Integrity; wall collisions reset the chain).
- **Score Attack**: `60s` hazard blitz with `+250` Energy Cores to reach `4,000` points before time or lives expire.

### AI Racing Opponents
Autonomous computer-controlled rivals race on Campaign Challenge Sectors (Levels 02–05), **Survival**, and **Score Attack** while keeping **Level 01 Drift Training**, **Tutorial**, **Time Trial**, and **Endless Drift** solo:
- **3 Driving Personalities**: `APEX` (precision inside grip line), `DRIFT` (wide slide specialist), and `HUNTER` (aggressive overtaker).
- **Autonomous Navigation & Overtaking**: Lookahead spline pursuit with ahead-cone blocker/car detection shifts lanes cleanly to overtake without interfering with player controls.
- **Boundary & Anti-Stuck Watchdog**: Enforces track barriers every tick and automatically recovers stalled opponents via reverse-realign or centerline snap.
- **Difficulty Speed Scaling**: Scales AI pace evenly across `Easy` (`0.76x`), `Normal` (`0.92x`), and `Hard` (`1.04x`).

### Optional Racing Challenges & Missions
Accessible from the **Main Menu** and **Pause Menu** (`Missions`), offering 5 optional bonus challenges alongside normal sector and mode objectives:
- **4 Challenge Categories**:
  - **Drift Distance**: `LONG SLIDE` (`900m`) and `PHANTOM DRIFT PRO` (`2,200m`).
  - **Energy Core Collection**: `CORE SURGE` (`8` Energy Cores in one run).
  - **Collision-Free Driving**: `ZERO CONTACT` (clear any non-tutorial sector or mode with `0` collisions).
  - **Timed Boost**: `NITRO MARATHON` (sustain Nitro Boost for `4.0s` in a single run).
- **Live Telemetry & Rewards**: Displays real-time mission progress in the `#hud-card-mission` HUD widget and on-canvas readout, granting bonus Score and Nitro Boost recharge upon completion without replacing core level objectives.
- **Optional & Persistent**: Players can select, clear (`Clear Active Mission`), or skip missions at any time; completion status and active mission selection persist locally in `localStorage` (`neonDriftMissions`).

### Race Replay & Highlights
Accessible from the **Main Menu**, **Pause Menu** (`Replays`), and post-race completion screens (`Watch Replay`):
- **Compact Local Recording**: Automatically captures `15 Hz` quantized vehicle pose & state (`speed`, `drifting`, `boosting`, `braking`) plus key race highlights (`DRIFT +...`, `SECTOR CLEAR`) upon finishing any non-tutorial race, capped cleanly at **5 saved replays** in `localStorage` (`neonDriftReplays`) with automatic frame downsampling.
- **Playback Controls**: Dedicated `#replay-controls` bar supporting **Pause / Resume**, adjustable playback speeds (`0.5x`, `1.0x`, `1.5x`, `2.0x`), **Restart Replay**, and **Exit Replay**.
- **Cinematic Cameras**: Switch between **Auto Cine** (tighter apex framing during highlight moments and wide panoramic straights), **Chase**, and broadcast **Trackside** vantage angles.
- **Library Management & Record Isolation**: Delete individual replays or clear the entire archive from `#overlay-replays`. Replays run strictly inside `GAME_STATES.REPLAY` and never mutate personal records, ghosts, missions, or unlocked achievements.

### Advanced Visual Presentation
Upgrades visual polish while preserving **NEON DRIFT**'s cyan/magenta palette and razor-sharp road visibility:
- **Adjustable Effects Quality (`Low` / `Medium` / `High`)**: Configurable in **Settings** (`#setting-effects-quality`) and persisted locally, scaling multi-pass neon glow bloom, collectible orbital arcs, thruster shockwaves, and peripheral speed lines.
- **Controlled Speed Lines & Multi-Stage Boost**: High-speed runs and active Nitro Boost render peripheral radial velocity streaks safely outside the inner gameplay viewport alongside three-stage plasma thruster plumes and shaped spark/diamond embers.
- **Polished Level Transitions & Collectibles**: Energy Cores feature dual-diamond sheen, bobbing, and counter-rotating orbital arcs; level launches run a subtle neon transition sweep and animated intro banner.
- **Cinematic End States**: **Victory** (`WIN` / `LEVEL_COMPLETE`) bursts celebratory diamond confetti embers and radial panel glow (`panel--victory`), while **Game Over** (`panel--danger`) triggers a lockdown shake/vignette — all automatically softened when **Reduced Motion** is enabled.

## Levels & Objectives

### Five-Sector Campaign Progression
- **Prerequisite Locking**: New saves begin on **Level 01 — DRIFT TRAINING** with Levels 02–05 locked. Completing each sector unlocks the next in order (`01 → 02 → 03 → 04 → 05`).
- **Level Selection Cards**: Displays 5 individually themed sector cards (`training`, `neon`, `pulse`, `storm`, `eclipse`), difficulty tags (`NOVICE`, `CHALLENGE`, `PRO`, `VERY HARD`, `EXTREME`), per-level & overall completion percentages (`#campaign-progress-pct`), status badges (`CURRENT`, `COMPLETED`, `UNLOCKED`, `LOCKED`), best score/time records, and unlock animations.
- **Persistent Progress & Safe Reset**: Saved automatically in `localStorage` (`neonDriftCampaignProgress`); replaying completed levels preserves unlocked sectors and personal bests, and a confirmed **Reset Progress** dialog lets you safely restart campaign progression back to Level 01 without losing personal records or trophies.

### Level 01 — DRIFT TRAINING
- **Track**: Single-screen closed neon training circuit auto-fitted to the viewport.
- **Hazards**: None (practice-focused arena).
- **Timer**: Elapsed training timer (no countdown pressure).
- **Objective**: Master drifting and collect **6 Energy Cores** to unlock Level 2 (`LEVEL_COMPLETE`).

### Level 02 — NEON CHALLENGE
- **Track**: Multi-chicane neon circuit (`#0b1024`) with smooth camera tracking and mini-map.
- **Hazards**: 7 animated moving neon blockers (transverse laser sweepers and patrolling drones), 3 AI rivals, and **3 Lives**.
- **Timer**: **75-second countdown timer**.
- **Objective**: Collect **10 Energy Cores** before time expires or all 3 lives are lost to unlock Level 3 (`LEVEL_COMPLETE`).

### Level 03 — PULSE CIRCUIT
- **Track**: Twin-apex horizontal double-chicane super-circuit (`#0b0e26`) with cyan/magenta cross-diagonal pulse grid lines and cyber rain-to-storm progression.
- **Hazards**: 9 rhythmic twin-phase `pulse_gate` sweepers & `pulse_drone` apex patrols (with visible guide rails & proximity halos), 3 AI rivals, and **3 Lives**.
- **Timer**: **68-second countdown timer** (Normal).
- **Objective**: Collect **12 Energy Cores** across triple-frequency chicane drift lines to unlock Level 4 (`LEVEL_COMPLETE`).

### Level 04 — CYBERSTORM RUN (`Very Hard`)
- **Track**: Electrical storm city circuit (`#060414` / `#110a26`) combining wide **Safe Recovery Zones**, high-speed acceleration straightaways, **Narrow Technical Chicanes**, reflective **Wet Hydroplane Zones**, storm lighting, rain, and optional lightning.
- **Hazards & Storm Mechanics**: `10` predictable **Electrical Hazard Barriers** and **Storm-Energy Obstacles** (strictly outside safe zones), temporary **Lightning Strike Warning Zones** (`1.55s–2.1s` visible telegraph before discharge), **3 AI rivals**, and **3 Lives**.
- **Optional & Mandatory Goals**: Collect **12 Energy Cores** (`16` active on track) plus up to `4` optional overcharged **Storm-Energy Collectibles** (`+250` score & `+35%` boost), then cross the unlocked **Finish Gate** before the **70-second countdown** expires.
- **Rewards & Unlocking**: Awards **Completion Bonus**, **Storm-Survivor Bonus**, **Clean-Driving Bonus**, and **Clean Storm Drift** bonuses integrated into Score, Personal Records, and Achievements; completing Level 04 unlocks **Level 05 — ECLIPSE OVERDRIVE**.

### Level 05 — ECLIPSE OVERDRIVE (`Extreme • Championship Finale`)
- **Track & Atmosphere**: Original 16-point deep-purple/magenta/cyan Championship Corona Circuit (`#05020d` / `#120722`) beneath a central Artificial Solar Eclipse, featuring wide championship straights, narrow eclipse chicane passages, technical S-curves, `3` sequential Track Checkpoints, and a highlighted **Championship Finish Gate**.
- **Eclipse Overdrive Mechanic**: Charge Overdrive (`0% -> 100%`) by collecting cores (`+22%`) and clean drifting (`+20%/s`). Press **`[E]`**, **`Boost`** (when ready), or tap the HUD/touch **OVERDRIVE** button to activate a balanced `5.5s` Surge (`+18%` top speed, infinite free Nitro, `+24%` cornering grip, `2x` score & drift multiplier, followed by a `7.0s` cooldown).
- **Championship Flow & Presentation**: Entering Level 05 displays the **Championship Finale Briefing** with final objectives followed by a **`3 - 2 - 1 - ECLIPSE!`** launch countdown; finishing awards the **Eclipse Champion Trophy**, Champion/Drift/Clean bonuses, and a complete **5-Level Campaign Summary** persisted in `localStorage`.
- **Objective**: Collect **14 Energy Cores**, clear **Checkpoints 1 → 3**, and cross the **Finish Gate** within the **75-second countdown** (Normal) against `12` moving blockers and `3` AI rivals to achieve **CHAMPIONSHIP VICTORY (`WIN`)**.

## Scoring & Mechanics

- **Drifting**: High-speed cornering or brake-assisted turns lower lateral grip for controlled arcade slides, leaving neon tire marks, sparks, and earning continuous drift points.
- **Boost Energy Cores**: Each collected core restores boost energy (`+25%` on Normal) and awards `+150` points.
- **Completion Bonuses**: Clearing each sector awards progressive base bonuses (`+400` L1, `+550` L2, `+700` L3, `+900` L4 plus Storm-Survivor/Clean bonuses; `+1200` on L5 plus `×15/s` remaining time, `×200/life` remaining, `+500` Eclipse Champion Award, Precision Drift Bonus, and Clean Finale Bonus).

### Cross-Platform Responsiveness & Performance
Built for consistent 60 FPS operation across **Windows desktops/laptops**, **tablets**, **Android phones**, and **iPhones** (portrait & landscape):
- **Adaptive Layout & Safe-Area Support**: Dynamic CSS grid HUD compaction on tablets/phones, scrollable modals (`touch-action: pan-y`) across short screens, and `env(safe-area-inset-*)` notch padding for iOS/Android touch controls.
- **Adaptive DPR & Canvas Culling**: Automatically scales maximum backing DPR (`2.0` desktop, `1.5` mobile/compact, `1.25` Low Effects Quality), skips off-screen roadside decorations via camera viewport culling, and enforces pooled caps (`240` particles, `420` tire marks, `24` rings, `20` popups).
- **Zero-Stuck Input Stability**: Prevents accidental space/arrow page scrolling on desktop, disables native browser pinch/overscroll gestures on the stage, and clears held keys/pointers cleanly on focus blur, tab switches, or fullscreen transitions.

## Running Locally

Because `NEON DRIFT` uses zero external modules or network dependencies, you can run it immediately in either of two ways:

1. **Direct File Launch**:
   Open `index.html` directly in any modern desktop or mobile web browser (Chrome, Edge, Firefox, Safari).
2. **Local Static Server** (optional):
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080` across desktop, tablet, or mobile devices on your local network.
