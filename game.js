(() => {
  "use strict";

  /**
   * Core game states for G0051 - NEON DRIFT.
   */
  const GAME_STATES = Object.freeze({
    MENU: "MENU",
    CHAMP_INTRO: "CHAMP_INTRO",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    WIN: "WIN",
    GAME_OVER: "GAME_OVER",
    REPLAY: "REPLAY",
  });

  const REPLAY_SPEEDS = Object.freeze([0.5, 1.0, 1.5, 2.0]);
  const REPLAY_CAMERAS = Object.freeze(["auto", "chase", "trackside"]);

  const EFFECTS_QUALITY_PROFILES = Object.freeze({
    low: {
      id: "low",
      label: "Low",
      vfxScale: 0.45,
      glowMult: 0.35,
      speedLinesMax: 0,
      complexCollectibles: false,
      boostShockwaves: false,
    },
    medium: {
      id: "medium",
      label: "Medium",
      vfxScale: 0.78,
      glowMult: 0.72,
      speedLinesMax: 24,
      complexCollectibles: true,
      boostShockwaves: true,
    },
    high: {
      id: "high",
      label: "High",
      vfxScale: 1.0,
      glowMult: 1.2,
      speedLinesMax: 44,
      complexCollectibles: true,
      boostShockwaves: true,
    },
  });

  /**
   * Selectable game modes. Campaign preserves original progressive gameplay unchanged.
   */
  const GAME_MODES = Object.freeze({
    campaign: {
      id: "campaign",
      label: "CAMPAIGN",
      tag: "ORIGINAL CAMPAIGN",
      rule: "5 Progressive Sectors • Energy & Finale Goals",
      desc: "Original progressive NEON DRIFT campaign starting at Level 01.",
    },
    time_trial: {
      id: "time_trial",
      label: "TIME TRIAL",
      tag: "3-LAP SPRINT",
      rule: "3 Laps • 75s Par Clock • No Blockers",
      desc: "Race cleanly for 3 laps against the par clock with obstacles disabled.",
      targetLaps: 3,
      parTime: 75,
    },
    survival: {
      id: "survival",
      label: "SURVIVAL",
      tag: "HAZARD ENDURANCE",
      rule: "Survive 45s • Ramping Blockers • 3 Lives",
      desc: "Outlast escalating moving neon blockers until the survival timer hits zero.",
      duration: 45,
      lives: 3,
    },
    endless_drift: {
      id: "endless_drift",
      label: "ENDLESS DRIFT",
      tag: "DRIFT CHAIN",
      rule: "3,500 Drift Pts Goal • 1x–4x Chain",
      desc: "Chain clean drifts up to 4x multiplier. Wall hits reset chain & cost 1 Hull.",
      driftTarget: 3500,
      lives: 8,
    },
    score_attack: {
      id: "score_attack",
      label: "SCORE ATTACK",
      tag: "BLITZ TARGET",
      rule: "4,000 Pts Goal • 60s Blitz • Blockers",
      desc: "Hit 4,000 pts inside 60s via +250 Cores, drifts, and multipliers.",
      scoreTarget: 4000,
      duration: 60,
      lives: 3,
    },
  });

  /**
   * Complete five-level campaign progression definitions.
   * Level 01 and Level 02 preserve their original design unchanged.
   */
  const LEVELS = Object.freeze([
    {
      index: 0,
      code: "01",
      name: "DRIFT TRAINING",
      tier: "TRAINING",
      difficultyTag: "NOVICE",
      environment: "training",
      bgColor: "#04060e",
      roadColor: "#0b1024",
      description:
        "Single-screen neon circuit. Practice drifting and collect 6 energy cores with no time limit.",
      accentPrimary: "#00f5ff",
      accentSecondary: "#0088ff",
      driftAccent: "#ff00cc",
      gridGlow: "rgba(0, 245, 255, 0.14)",
      singleScreen: true,
      roadHalfWidth: 104,
      timerMode: "elapsed",
      timeLimit: 0,
      hasObstacles: false,
      lives: Infinity,
      energyTarget: 6,
      energyOrbCount: 8,
      orbRespawnTime: 6.5,
      spawnIndex: 4,
      aiEnabled: false,
      aiCount: 0,
      rewardBase: 400,
      weather: { initial: "dry", shiftWeather: null, shiftProgress: 0 },
      controlPoints: [
        { x: -120, y: -250 },
        { x: 180, y: -250 },
        { x: 470, y: -190 },
        { x: 520, y: 20 },
        { x: 380, y: 235 },
        { x: 80, y: 185 },
        { x: -210, y: 255 },
        { x: -490, y: 185 },
        { x: -530, y: -40 },
        { x: -410, y: -225 },
      ],
    },
    {
      index: 1,
      code: "02",
      name: "NEON CHALLENGE",
      tier: "CHALLENGE",
      difficultyTag: "CHALLENGE",
      environment: "neon",
      bgColor: "#04060e",
      roadColor: "#0b1024",
      description:
        "Complex circuit with moving neon blockers, 3 lives, and a 75s countdown. Collect 10 energy cores.",
      accentPrimary: "#9d4edd",
      accentSecondary: "#ff00cc",
      driftAccent: "#00f5ff",
      gridGlow: "rgba(157, 78, 221, 0.16)",
      singleScreen: false,
      roadHalfWidth: 122,
      timerMode: "countdown",
      timeLimit: 75,
      hasObstacles: true,
      lives: 3,
      energyTarget: 10,
      energyOrbCount: 14,
      orbRespawnTime: 6.0,
      spawnIndex: 4,
      aiEnabled: true,
      aiCount: 3,
      rewardBase: 550,
      weather: { initial: "mist", shiftWeather: "rain", shiftProgress: 0.5 },
      controlPoints: [
        { x: -180, y: -575 },
        { x: 320, y: -575 },
        { x: 800, y: -500 },
        { x: 960, y: -160 },
        { x: 700, y: 120 },
        { x: 940, y: 470 },
        { x: 540, y: 690 },
        { x: 40, y: 540 },
        { x: -340, y: 680 },
        { x: -740, y: 560 },
        { x: -950, y: 210 },
        { x: -680, y: -90 },
        { x: -920, y: -380 },
        { x: -640, y: -560 },
      ],
    },
    {
      index: 2,
      code: "03",
      name: "PULSE CIRCUIT",
      tier: "PRO CIRCUIT",
      difficultyTag: "PRO",
      environment: "pulse",
      bgColor: "#050616",
      roadColor: "#0b0e26",
      description:
        "Twin-apex neon chicane circuit with counter-phased pulse blockers and a 68s countdown. Collect 12 energy cores.",
      accentPrimary: "#00f5ff",
      accentSecondary: "#ff00cc",
      driftAccent: "#38b6ff",
      gridGlow: "rgba(0, 245, 255, 0.14)",
      singleScreen: false,
      roadHalfWidth: 114,
      timerMode: "countdown",
      timeLimit: 68,
      hasObstacles: true,
      lives: 3,
      energyTarget: 12,
      energyOrbCount: 16,
      orbRespawnTime: 5.8,
      spawnIndex: 4,
      aiEnabled: true,
      aiCount: 3,
      rewardBase: 700,
      routeStyle: "pulse",
      weather: { initial: "rain", shiftWeather: "storm", shiftProgress: 0.55 },
      controlPoints: [
        { x: -560, y: -560 },
        { x: -80, y: -440 },
        { x: 420, y: -620 },
        { x: 1020, y: -480 },
        { x: 1220, y: -40 },
        { x: 1020, y: 420 },
        { x: 520, y: 580 },
        { x: 140, y: 260 },
        { x: -240, y: 580 },
        { x: -780, y: 520 },
        { x: -1180, y: 180 },
        { x: -1160, y: -280 },
        { x: -860, y: -520 },
      ],
    },
    {
      index: 3,
      code: "04",
      name: "CYBERSTORM RUN",
      tier: "VERY HARD",
      difficultyTag: "VERY HARD",
      environment: "storm",
      bgColor: "#060414",
      roadColor: "#110a26",
      description:
        "Electrical storm city circuit with wet slick zones, lightning warnings, narrow chicanes, and finish gate. Collect 12 cores & finish.",
      accentPrimary: "#00d4ff",
      accentSecondary: "#9d4edd",
      driftAccent: "#eef6ff",
      gridGlow: "rgba(0, 212, 255, 0.16)",
      singleScreen: false,
      roadHalfWidth: 112,
      timerMode: "countdown",
      timeLimit: 70,
      hasObstacles: true,
      lives: 3,
      energyTarget: 12,
      energyOrbCount: 16,
      orbRespawnTime: 5.5,
      spawnIndex: 4,
      aiEnabled: true,
      aiCount: 3,
      rewardBase: 900,
      routeStyle: "storm",
      requiresFinishGate: true,
      cyberstormZones: true,
      weather: { initial: "storm", shiftWeather: null, shiftProgress: 0 },
      controlPoints: [
        { x: -420, y: -760 },
        { x: 320, y: -760 },
        { x: 920, y: -700 },
        { x: 1180, y: -320 },
        { x: 740, y: -120 },
        { x: 1140, y: 160 },
        { x: 840, y: 540 },
        { x: 340, y: 760 },
        { x: -280, y: 740 },
        { x: -860, y: 680 },
        { x: -1180, y: 300 },
        { x: -820, y: 40 },
        { x: -1160, y: -260 },
        { x: -860, y: -640 },
      ],
    },
    {
      index: 4,
      code: "05",
      name: "ECLIPSE OVERDRIVE",
      tier: "CHAMPIONSHIP FINALE",
      difficultyTag: "EXTREME",
      environment: "eclipse",
      bgColor: "#05020d",
      roadColor: "#120722",
      description:
        "Ultimate solar-eclipse championship finale: collect 14 cores, clear 3 checkpoints, surge Overdrive & cross finish in 75s.",
      accentPrimary: "#00f5ff",
      accentSecondary: "#ff00cc",
      driftAccent: "#0088ff",
      gridGlow: "rgba(157, 78, 221, 0.18)",
      singleScreen: false,
      roadHalfWidth: 112,
      timerMode: "countdown",
      timeLimit: 75,
      hasObstacles: true,
      lives: 3,
      energyTarget: 14,
      energyOrbCount: 18,
      orbRespawnTime: 5.2,
      spawnIndex: 4,
      aiEnabled: true,
      aiCount: 3,
      rewardBase: 1200,
      routeStyle: "eclipse",
      eclipseZones: true,
      requiresCheckpoints: true,
      requiresFinishGate: true,
      overdriveEnabled: true,
      weather: { initial: "mist", shiftWeather: "storm", shiftProgress: 0.5 },
      controlPoints: [
        { x: -460, y: -860 },
        { x: 380, y: -860 },
        { x: 1040, y: -740 },
        { x: 1320, y: -280 },
        { x: 880, y: -80 },
        { x: 1340, y: 240 },
        { x: 1080, y: 740 },
        { x: 460, y: 880 },
        { x: 60, y: 460 },
        { x: -340, y: 880 },
        { x: -960, y: 820 },
        { x: -1340, y: 400 },
        { x: -880, y: 40 },
        { x: -1320, y: -320 },
        { x: -1120, y: -740 },
        { x: -780, y: -840 },
      ],
    },
  ]);

  /**
   * Adaptive difficulty profiles.
   * Normal preserves the exact original gameplay parameters as default.
   */
  const DIFFICULTY_PROFILES = Object.freeze({
    easy: {
      id: "easy",
      label: "EASY",
      summary:
        "EASY — Slower blockers (0.72x), 95s countdown, 4 lives, stronger stability assist.",
      obstacleSpeedMult: 0.72,
      timeBonusSec: 20,
      livesOffset: 1,
      lateralSpreadMult: 0.62,
      orbRespawnMult: 0.75,
      orbBoostAmount: 30,
      pickupMargin: 13,
      gripAssistMult: 1.18,
      steerAssistMult: 1.0,
      wallBounceDamping: 0.92,
      aiSpeedMult: 0.76,
    },
    normal: {
      id: "normal",
      label: "NORMAL",
      summary:
        "NORMAL — Original challenge: 75s countdown, 3 lives, balanced handling.",
      obstacleSpeedMult: 1.0,
      timeBonusSec: 0,
      livesOffset: 0,
      lateralSpreadMult: 1.0,
      orbRespawnMult: 1.0,
      orbBoostAmount: 25,
      pickupMargin: 8,
      gripAssistMult: 1.0,
      steerAssistMult: 1.0,
      wallBounceDamping: 0.86,
      aiSpeedMult: 0.92,
    },
    hard: {
      id: "hard",
      label: "HARD",
      summary:
        "HARD — Fast blockers (1.32x), 55s countdown, 2 lives, wider orb lines & raw handling.",
      obstacleSpeedMult: 1.32,
      timeBonusSec: -20,
      livesOffset: -1,
      lateralSpreadMult: 1.32,
      orbRespawnMult: 1.28,
      orbBoostAmount: 20,
      pickupMargin: 6,
      gripAssistMult: 0.88,
      steerAssistMult: 1.06,
      wallBounceDamping: 0.8,
      aiSpeedMult: 1.04,
    },
  });

  /**
   * Distinct autonomous AI driving personalities for competitive racing modes.
   */
  const AI_PERSONALITIES = Object.freeze([
    {
      id: "apex",
      label: "APEX",
      tagColor: "#5cb8ff",
      baseSpeed: 425,
      laneBias: -0.34,
      lateralGrip: 9.8,
      turnRate: 4.5,
      overtakeEagerness: 0.55,
      vehicle: { design: "apex_gt", paint: "cobalt", wheels: "aero", glow: "standard" },
    },
    {
      id: "drifter",
      label: "DRIFT",
      tagColor: "#ff66df",
      baseSpeed: 432,
      laneBias: 0.34,
      lateralGrip: 4.9,
      turnRate: 4.9,
      overtakeEagerness: 0.65,
      vehicle: { design: "viper_proto", paint: "magenta", wheels: "turbine", glow: "underglow" },
    },
    {
      id: "hunter",
      label: "HUNTER",
      tagColor: "#ff9500",
      baseSpeed: 446,
      laneBias: 0.0,
      lateralGrip: 8.6,
      turnRate: 4.7,
      overtakeEagerness: 0.92,
      vehicle: { design: "phantom_v8", paint: "solar", wheels: "split", glow: "afterburner" },
    },
  ]);

  /**
   * Cosmetic Vehicle Garage catalogs.
   * Original vehicle options sit first and serve as defaults without modifying hitbox or physics.
   */
  const VEHICLE_DESIGNS = Object.freeze({
    interceptor: { id: "interceptor", label: "INTERCEPTOR MK-I", desc: "Original classic wedge chassis" },
    apex_gt: { id: "apex_gt", label: "APEX GT-R", desc: "Split-nose endurance wing" },
    viper_proto: { id: "viper_proto", label: "VIPER PROTO", desc: "Swept-wing hypercar delta" },
    phantom_v8: { id: "phantom_v8", label: "PHANTOM V8", desc: "Wide-shoulder cyber muscle" },
  });

  const VEHICLE_PAINTS = Object.freeze({
    circuit: {
      id: "circuit",
      label: "CIRCUIT CYAN",
      primary: "#00f5ff",
      secondary: "#0088ff",
      body: "#0e1532",
      canopy: "#162a56",
      rgb: "0, 245, 255",
    },
    magenta: {
      id: "magenta",
      label: "HYPER MAGENTA",
      primary: "#ff00cc",
      secondary: "#9d4edd",
      body: "#1e0c2b",
      canopy: "#33144a",
      rgb: "255, 0, 204",
    },
    solar: {
      id: "solar",
      label: "SOLAR FLARE",
      primary: "#ff6b35",
      secondary: "#ffd60a",
      body: "#241008",
      canopy: "#3b1c0a",
      rgb: "255, 107, 53",
    },
    emerald: {
      id: "emerald",
      label: "VENOM MINT",
      primary: "#00ff9d",
      secondary: "#00d4ff",
      body: "#072019",
      canopy: "#0e382b",
      rgb: "0, 255, 157",
    },
    cobalt: {
      id: "cobalt",
      label: "ION COBALT",
      primary: "#5cb8ff",
      secondary: "#ff2a85",
      body: "#0c1733",
      canopy: "#172b59",
      rgb: "92, 184, 255",
    },
  });

  const VEHICLE_WHEELS = Object.freeze({
    classic: { id: "classic", label: "SLEEK SLICKS" },
    turbine: { id: "turbine", label: "TURBINE ROTORS" },
    aero: { id: "aero", label: "AERO DISCS" },
    split: { id: "split", label: "SPLIT TRACKS" },
  });

  const VEHICLE_GLOWS = Object.freeze({
    standard: { id: "standard", label: "PULSE HALO" },
    underglow: { id: "underglow", label: "CHASSIS UNDERGLOW" },
    afterburner: { id: "afterburner", label: "THRUSTER CROWN" },
    quantum: { id: "quantum", label: "ORBITAL CIRCUIT" },
  });

  const DEFAULT_VEHICLE_STYLE = Object.freeze({
    design: "interceptor",
    paint: "circuit",
    wheels: "classic",
    glow: "standard",
  });

  /**
   * Weather and road surface condition profiles.
   * Balances noticeable drift feedback with predictable vehicle control.
   */
  const WEATHER_PROFILES = Object.freeze({
    dry: {
      id: "dry",
      label: "DRY",
      roadLabel: "DRY ASPHALT",
      badgeText: "DRY • 100%",
      alertCopy: "CLEAR CONDITIONS • 100% ROAD GRIP",
      accentColor: "#00f5ff",
      rainDensity: 0,
      fogAlpha: 0,
      fogRgb: "0, 200, 255",
      lightningEnabled: false,
      wetSheen: 0,
      gripMult: 1.0,
      steerMult: 1.0,
      brakeMult: 1.0,
    },
    mist: {
      id: "mist",
      label: "FOG",
      roadLabel: "NEON MIST",
      badgeText: "FOG • 94%",
      alertCopy: "ATMOSPHERIC FOG • DAMP 94% GRIP",
      accentColor: "#c78bff",
      rainDensity: 0,
      fogAlpha: 0.24,
      fogRgb: "130, 82, 235",
      lightningEnabled: false,
      wetSheen: 0.35,
      gripMult: 0.94,
      steerMult: 0.98,
      brakeMult: 0.96,
    },
    rain: {
      id: "rain",
      label: "RAIN",
      roadLabel: "WET ASPHALT",
      badgeText: "WET • 86%",
      alertCopy: "CYBER RAIN • WET ROAD 86% GRIP",
      accentColor: "#38b6ff",
      rainDensity: 0.65,
      fogAlpha: 0.18,
      fogRgb: "0, 170, 255",
      lightningEnabled: false,
      wetSheen: 0.72,
      gripMult: 0.86,
      steerMult: 0.94,
      brakeMult: 0.92,
    },
    storm: {
      id: "storm",
      label: "STORM",
      roadLabel: "ION STORM SLICK",
      badgeText: "STORM • 82%",
      alertCopy: "ION STORM • SLICK ROAD 82% GRIP",
      accentColor: "#ff66df",
      rainDensity: 1.0,
      fogAlpha: 0.28,
      fogRgb: "245, 58, 175",
      lightningEnabled: true,
      wetSheen: 0.95,
      gripMult: 0.82,
      steerMult: 0.92,
      brakeMult: 0.9,
    },
  });

  /**
   * Advanced power-up definitions placed alongside Energy Cores.
   * Mutually exclusive single active slot prevents unfair effect stacking.
   */
  const POWER_UP_TYPES = Object.freeze({
    shield: {
      id: "shield",
      label: "SHIELD",
      hudLabel: "SHIELD",
      badgeText: "SHIELD",
      color: "#00ff9d",
      rgb: "0, 255, 157",
      duration: 7.0,
      respawnTime: 16.0,
    },
    multiplier: {
      id: "multiplier",
      label: "2X SCORE",
      hudLabel: "2X SCORE",
      badgeText: "2X SCORE",
      color: "#ffd60a",
      rgb: "255, 214, 10",
      duration: 8.0,
      respawnTime: 15.0,
    },
    magnet: {
      id: "magnet",
      label: "MAGNET",
      hudLabel: "CORE MAGNET",
      badgeText: "MAGNET",
      color: "#b366ff",
      rgb: "179, 102, 255",
      duration: 7.5,
      respawnTime: 15.5,
    },
    speed: {
      id: "speed",
      label: "OVERDRIVE",
      hudLabel: "SPEED SURGE",
      badgeText: "TURBO",
      color: "#ff6b00",
      rgb: "255, 107, 0",
      duration: 5.5,
      respawnTime: 14.5,
    },
  });

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function formatClockTime(seconds) {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = Math.floor(clamped % 60);
    const hundredths = Math.floor((clamped - Math.floor(clamped)) * 100);
    return (
      String(mins).padStart(2, "0") +
      ":" +
      String(secs).padStart(2, "0") +
      "." +
      String(hundredths).padStart(2, "0")
    );
  }

  /**
   * Manages game state transitions and subscriber notifications.
   */
  class GameStateMachine {
    constructor(initialState = GAME_STATES.MENU) {
      this.current = initialState;
      this.previous = null;
      this.listeners = new Set();
    }

    is(state) {
      return this.current === state;
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    transition(nextState) {
      if (!Object.values(GAME_STATES).includes(nextState)) {
        throw new Error(`Invalid game state: ${nextState}`);
      }
      if (this.current === nextState) {
        return false;
      }
      this.previous = this.current;
      this.current = nextState;
      for (const listener of this.listeners) {
        listener(this.current, this.previous);
      }
      return true;
    }
  }

  /**
   * Persistent settings & accessibility store backed by localStorage.
   */
  class SettingsManager {
    constructor() {
      this.storageKey = "neonDriftSettings";
      this.listeners = new Set();
      this.data = this.createDefaults();
      this.load();
    }

    createDefaults() {
      let systemReducedMotion = false;
      try {
        if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
          systemReducedMotion = Boolean(
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          );
        }
      } catch (_) {
        systemReducedMotion = false;
      }

      return {
        difficulty: "normal",
        masterVolume: 0.7,
        sfxVolume: 0.85,
        muted: false,
        vfxIntensity: 1.0,
        effectsQuality: "high",
        screenShake: true,
        reducedMotion: systemReducedMotion,
        highContrastHud: false,
        weatherMode: "auto",
        weatherLightning: true,
        ghostEnabled: true,
        vehicle: { ...DEFAULT_VEHICLE_STYLE },
        keyBindings: {
          accelerate: "KeyW",
          brake: "KeyS",
          left: "KeyA",
          right: "KeyD",
          boost: "Space",
          pause: "KeyP",
          restart: "KeyR",
        },
      };
    }

    static formatKeyCode(code) {
      if (!code || typeof code !== "string") return "---";
      if (code.startsWith("Key")) return code.slice(3).toUpperCase();
      if (code.startsWith("Digit")) return code.slice(5);
      const map = {
        Space: "SPACE",
        ArrowUp: "UP",
        ArrowDown: "DOWN",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT",
        ShiftLeft: "L-SHIFT",
        ShiftRight: "R-SHIFT",
        ControlLeft: "L-CTRL",
        ControlRight: "R-CTRL",
        AltLeft: "L-ALT",
        AltRight: "R-ALT",
        Enter: "ENTER",
        Tab: "TAB",
        Escape: "ESC",
      };
      return map[code] || code.toUpperCase();
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            if (typeof parsed.difficulty === "string" && parsed.difficulty in DIFFICULTY_PROFILES) {
              this.data.difficulty = parsed.difficulty;
            }
            if (typeof parsed.masterVolume === "number") {
              this.data.masterVolume = clamp(parsed.masterVolume, 0, 1);
            }
            if (typeof parsed.sfxVolume === "number") {
              this.data.sfxVolume = clamp(parsed.sfxVolume, 0, 1);
            }
            if (typeof parsed.muted === "boolean") {
              this.data.muted = parsed.muted;
            }
            if (typeof parsed.vfxIntensity === "number") {
              this.data.vfxIntensity = clamp(parsed.vfxIntensity, 0, 1);
            }
            if (
              typeof parsed.effectsQuality === "string" &&
              parsed.effectsQuality in EFFECTS_QUALITY_PROFILES
            ) {
              this.data.effectsQuality = parsed.effectsQuality;
            }
            if (typeof parsed.screenShake === "boolean") {
              this.data.screenShake = parsed.screenShake;
            }
            if (typeof parsed.reducedMotion === "boolean") {
              this.data.reducedMotion = parsed.reducedMotion;
            }
            if (typeof parsed.highContrastHud === "boolean") {
              this.data.highContrastHud = parsed.highContrastHud;
            }
            if (
              typeof parsed.weatherMode === "string" &&
              (parsed.weatherMode === "auto" || parsed.weatherMode in WEATHER_PROFILES)
            ) {
              this.data.weatherMode = parsed.weatherMode;
            }
            if (typeof parsed.weatherLightning === "boolean") {
              this.data.weatherLightning = parsed.weatherLightning;
            }
            if (typeof parsed.ghostEnabled === "boolean") {
              this.data.ghostEnabled = parsed.ghostEnabled;
            }
            if (parsed.vehicle && typeof parsed.vehicle === "object") {
              if (typeof parsed.vehicle.design === "string" && parsed.vehicle.design in VEHICLE_DESIGNS) {
                this.data.vehicle.design = parsed.vehicle.design;
              }
              if (typeof parsed.vehicle.paint === "string" && parsed.vehicle.paint in VEHICLE_PAINTS) {
                this.data.vehicle.paint = parsed.vehicle.paint;
              }
              if (typeof parsed.vehicle.wheels === "string" && parsed.vehicle.wheels in VEHICLE_WHEELS) {
                this.data.vehicle.wheels = parsed.vehicle.wheels;
              }
              if (typeof parsed.vehicle.glow === "string" && parsed.vehicle.glow in VEHICLE_GLOWS) {
                this.data.vehicle.glow = parsed.vehicle.glow;
              }
            }
            if (parsed.keyBindings && typeof parsed.keyBindings === "object") {
              for (const action of Object.keys(this.data.keyBindings)) {
                const val = parsed.keyBindings[action];
                if (typeof val === "string" && val.length > 0) {
                  this.data.keyBindings[action] = val;
                }
              }
            }
          }
        } else {
          // Migrate legacy audio keys if present
          const legacyMute = localStorage.getItem("neonDriftAudioMuted");
          const legacyVol = localStorage.getItem("neonDriftAudioVolume");
          if (legacyMute !== null) this.data.muted = legacyMute === "true";
          if (legacyVol !== null && !Number.isNaN(Number(legacyVol))) {
            this.data.masterVolume = clamp(Number(legacyVol), 0, 1);
          }
        }
      } catch (_) {
        // Ignore storage errors
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(this.storageKey, JSON.stringify(this.data));
        localStorage.setItem("neonDriftAudioMuted", String(this.data.muted));
        localStorage.setItem("neonDriftAudioVolume", String(this.data.masterVolume));
      } catch (_) {
        // Ignore storage errors
      }
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    notify() {
      for (const listener of this.listeners) {
        listener(this.data);
      }
    }

    update(partial) {
      Object.assign(this.data, partial);
      this.save();
      this.notify();
    }

    setKeyBinding(action, code) {
      if (!(action in this.data.keyBindings) || !code || code === "Escape") {
        return false;
      }
      const previousCode = this.data.keyBindings[action];
      if (previousCode === code) return true;

      // Swap if another action already uses this key so no action becomes unbound
      for (const [otherAction, otherCode] of Object.entries(this.data.keyBindings)) {
        if (otherAction !== action && otherCode === code) {
          this.data.keyBindings[otherAction] = previousCode;
        }
      }
      this.data.keyBindings[action] = code;
      this.save();
      this.notify();
      return true;
    }

    resetDefaults() {
      this.data = this.createDefaults();
      this.save();
      this.notify();
    }

    setVehicleOption(category, id) {
      const registries = {
        design: VEHICLE_DESIGNS,
        paint: VEHICLE_PAINTS,
        wheels: VEHICLE_WHEELS,
        glow: VEHICLE_GLOWS,
      };
      const table = registries[category];
      if (!table || !(id in table)) return false;
      this.data.vehicle = { ...this.data.vehicle, [category]: id };
      this.save();
      this.notify();
      return true;
    }

    resetVehicleStyle() {
      this.data.vehicle = { ...DEFAULT_VEHICLE_STYLE };
      this.save();
      this.notify();
    }
  }

  /**
   * Records completed runs and replays the previous attempt as a
   * synchronized, non-colliding translucent ghost racer stored in localStorage.
   */
  class GhostManager {
    constructor() {
      this.storageKey = "neonDriftGhostRuns";
      this.runs = {};
      this.load();
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          for (const [key, run] of Object.entries(parsed)) {
            if (
              run &&
              Array.isArray(run.samples) &&
              run.samples.length >= 2 &&
              typeof run.duration === "number"
            ) {
              this.runs[key] = run;
            }
          }
        }
      } catch (_) {
        this.runs = {};
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(this.storageKey, JSON.stringify(this.runs));
      } catch (_) {
        // Ignore storage quota errors gracefully
      }
    }

    getRun(levelIndex) {
      const run = this.runs[String(levelIndex)];
      if (!run || !Array.isArray(run.samples) || run.samples.length < 2) {
        return null;
      }
      return run;
    }

    saveRun(levelIndex, duration, score, samples) {
      if (!Array.isArray(samples) || samples.length < 2) return;
      const copy = new Array(samples.length);
      for (let i = 0; i < samples.length; i += 1) {
        const s = samples[i];
        copy[i] = {
          t: Math.round(s.t * 100) / 100,
          x: Math.round(s.x * 10) / 10,
          y: Math.round(s.y * 10) / 10,
          a: Math.round(s.a * 1000) / 1000,
        };
      }
      this.runs[String(levelIndex)] = {
        levelIndex,
        duration: Math.round(duration * 100) / 100,
        score: Math.round(score),
        samples: copy,
      };
      this.save();
    }

    sampleAt(run, elapsedTime, cursorHint, outPose) {
      if (!run || !run.samples || run.samples.length < 2) {
        outPose.active = false;
        return 0;
      }

      const samples = run.samples;
      const lastIdx = samples.length - 1;
      const t = Math.max(0, elapsedTime);

      if (t >= samples[lastIdx].t) {
        const end = samples[lastIdx];
        outPose.active = true;
        outPose.finished = true;
        outPose.x = end.x;
        outPose.y = end.y;
        outPose.angle = end.a;
        return lastIdx;
      }

      let cursor = clamp(cursorHint || 0, 0, lastIdx - 1);
      while (cursor > 0 && samples[cursor].t > t) {
        cursor -= 1;
      }
      while (cursor + 1 < lastIdx && samples[cursor + 1].t <= t) {
        cursor += 1;
      }

      const s0 = samples[cursor];
      const s1 = samples[cursor + 1];
      const span = Math.max(0.0001, s1.t - s0.t);
      const frac = clamp((t - s0.t) / span, 0, 1);

      let diff = s1.a - s0.a;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      outPose.active = true;
      outPose.finished = false;
      outPose.x = s0.x + (s1.x - s0.x) * frac;
      outPose.y = s0.y + (s1.y - s0.y) * frac;
      outPose.angle = s0.a + diff * frac;
      return cursor;
    }
  }

  /**
   * Persistent personal-best performance records backed by localStorage.
   * Tracks per-level best times, per-level high scores, best drift combos,
   * and fastest overall sector completion separately from session scores.
   */
  class RecordsManager {
    constructor() {
      this.storageKey = "neonDriftRecords";
      this.recentUpdatedLevels = {};
      this.data = this.createDefaults();
      this.load();
    }

    createDefaults() {
      const levels = {};
      for (const lvl of LEVELS) {
        levels[String(lvl.index)] = {
          bestTime: null,
          bestScore: 0,
          bestDrift: 0,
          clears: 0,
        };
      }
      return {
        bestDrift: 0,
        fastestCompletion: null,
        totalClears: 0,
        levels,
      };
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;

        if (typeof parsed.bestDrift === "number" && parsed.bestDrift >= 0) {
          this.data.bestDrift = Math.round(parsed.bestDrift);
        }
        if (typeof parsed.totalClears === "number" && parsed.totalClears >= 0) {
          this.data.totalClears = Math.floor(parsed.totalClears);
        }
        if (
          parsed.fastestCompletion &&
          typeof parsed.fastestCompletion.time === "number"
        ) {
          this.data.fastestCompletion = {
            levelIndex: parsed.fastestCompletion.levelIndex,
            levelCode: String(parsed.fastestCompletion.levelCode || "01"),
            levelName: String(parsed.fastestCompletion.levelName || ""),
            time: parsed.fastestCompletion.time,
          };
        }
        if (parsed.levels && typeof parsed.levels === "object") {
          for (const lvl of LEVELS) {
            const key = String(lvl.index);
            const src = parsed.levels[key];
            if (!src || typeof src !== "object") continue;
            const dst = this.data.levels[key];
            if (typeof src.bestTime === "number" && src.bestTime > 0) {
              dst.bestTime = src.bestTime;
            }
            if (typeof src.bestScore === "number" && src.bestScore >= 0) {
              dst.bestScore = Math.round(src.bestScore);
            }
            if (typeof src.bestDrift === "number" && src.bestDrift >= 0) {
              dst.bestDrift = Math.round(src.bestDrift);
            }
            if (typeof src.clears === "number" && src.clears >= 0) {
              dst.clears = Math.floor(src.clears);
            }
          }
        }
      } catch (_) {
        this.data = this.createDefaults();
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(this.storageKey, JSON.stringify(this.data));
      } catch (_) {
        // Ignore storage quota issues cleanly
      }
    }

    getLevelRecord(levelIndex) {
      const key = String(levelIndex);
      if (!this.data.levels[key]) {
        this.data.levels[key] = {
          bestTime: null,
          bestScore: 0,
          bestDrift: 0,
          clears: 0,
        };
      }
      return this.data.levels[key];
    }

    evaluateDrift(levelIndex, driftPoints) {
      const pts = Math.round(driftPoints);
      if (pts <= 0) {
        return { isNewLevelDrift: false, isNewGlobalDrift: false };
      }
      const lvlRec = this.getLevelRecord(levelIndex);
      let changed = false;
      let isNewLevelDrift = false;
      let isNewGlobalDrift = false;

      if (pts > lvlRec.bestDrift) {
        lvlRec.bestDrift = pts;
        isNewLevelDrift = true;
        changed = true;
      }
      if (pts > this.data.bestDrift) {
        this.data.bestDrift = pts;
        isNewGlobalDrift = true;
        changed = true;
      }
      if (changed) {
        this.recentUpdatedLevels[String(levelIndex)] = true;
        this.save();
      }
      return { isNewLevelDrift, isNewGlobalDrift };
    }

    evaluateCompletion(level, elapsedTime, levelScore, sessionBestDrift = 0) {
      const timeVal = Math.max(0.01, Math.round(elapsedTime * 100) / 100);
      const scoreVal = Math.max(0, Math.round(levelScore));
      const lvlRec = this.getLevelRecord(level.index);
      const badges = [];

      lvlRec.clears += 1;
      this.data.totalClears += 1;

      if (lvlRec.bestTime === null || timeVal < lvlRec.bestTime) {
        lvlRec.bestTime = timeVal;
        badges.push(`NEW BEST TIME: ${formatClockTime(timeVal)}`);
      }
      if (scoreVal > lvlRec.bestScore) {
        lvlRec.bestScore = scoreVal;
        badges.push(`NEW HIGH SCORE: ${scoreVal}`);
      }
      if (sessionBestDrift > 0 && lvlRec.bestDrift > 0 && sessionBestDrift >= lvlRec.bestDrift) {
        // Level drift record status handled smoothly via runtime flag
      }

      if (
        !this.data.fastestCompletion ||
        timeVal < this.data.fastestCompletion.time
      ) {
        this.data.fastestCompletion = {
          levelIndex: level.index,
          levelCode: level.code,
          levelName: level.name,
          time: timeVal,
        };
        badges.push("FASTEST OVERALL CLEAR!");
      }

      if (badges.length > 0) {
        this.recentUpdatedLevels[String(level.index)] = true;
      }
      this.save();
      return badges;
    }

    resetAll() {
      this.recentUpdatedLevels = {};
      this.data = this.createDefaults();
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem(this.storageKey);
        }
      } catch (_) {
        // Ignore storage errors cleanly
      }
    }
  }

  /**
   * Persistent 5-level campaign progression manager enforcing prerequisite locks
   * and non-destructive replay of already-completed sectors.
   */
  class CampaignProgressManager {
    constructor() {
      this.storageKey = "neonDriftCampaignProgress";
      this.highestUnlockedIndex = 0;
      this.lastPlayedIndex = 0;
      this.completedLevels = {};
      this.recentUnlockedIndex = null;
      this.load();
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;
        if (parsed.completedLevels && typeof parsed.completedLevels === "object") {
          for (const lvl of LEVELS) {
            if (parsed.completedLevels[String(lvl.index)]) {
              this.completedLevels[String(lvl.index)] = true;
            }
          }
        }
        let sequentialUnlock = 0;
        while (
          sequentialUnlock < LEVELS.length - 1 &&
          this.completedLevels[String(sequentialUnlock)]
        ) {
          sequentialUnlock += 1;
        }
        const storedUnlock =
          typeof parsed.highestUnlockedIndex === "number"
            ? clamp(Math.floor(parsed.highestUnlockedIndex), 0, LEVELS.length - 1)
            : 0;
        this.highestUnlockedIndex = Math.max(sequentialUnlock, storedUnlock);
        const storedPlayed =
          typeof parsed.lastPlayedIndex === "number"
            ? clamp(Math.floor(parsed.lastPlayedIndex), 0, this.highestUnlockedIndex)
            : 0;
        this.lastPlayedIndex = storedPlayed;
      } catch (_) {
        // Ignore corrupted progress gracefully
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(
          this.storageKey,
          JSON.stringify({
            highestUnlockedIndex: this.highestUnlockedIndex,
            lastPlayedIndex: this.lastPlayedIndex,
            completedLevels: this.completedLevels,
          })
        );
      } catch (_) {
        // Ignore storage quota errors gracefully
      }
    }

    isUnlocked(index) {
      if (index < 0 || index >= LEVELS.length) return false;
      return index === 0 || index <= this.highestUnlockedIndex;
    }

    isCompleted(index) {
      return Boolean(this.completedLevels[String(index)]);
    }

    getCompletedCount() {
      let count = 0;
      for (const lvl of LEVELS) {
        if (this.isCompleted(lvl.index)) count += 1;
      }
      return count;
    }

    getStatus(index, activeIndex = 0) {
      if (!this.isUnlocked(index)) return "locked";
      if (index === activeIndex) return "current";
      if (this.isCompleted(index)) return "completed";
      return "unlocked";
    }

    setLastPlayed(index) {
      if (!this.isUnlocked(index)) return false;
      this.lastPlayedIndex = index;
      this.save();
      return true;
    }

    completeLevel(index) {
      if (index < 0 || index >= LEVELS.length) {
        return { newlyUnlockedIndex: null };
      }
      this.completedLevels[String(index)] = true;
      let newlyUnlockedIndex = null;
      if (index + 1 < LEVELS.length && index + 1 > this.highestUnlockedIndex) {
        this.highestUnlockedIndex = index + 1;
        this.recentUnlockedIndex = index + 1;
        newlyUnlockedIndex = index + 1;
      }
      this.save();
      return { newlyUnlockedIndex };
    }

    getSnapshot() {
      return {
        highestUnlockedIndex: this.highestUnlockedIndex,
        lastPlayedIndex: this.lastPlayedIndex,
        completedLevels: { ...this.completedLevels },
        completedCount: this.getCompletedCount(),
        totalLevels: LEVELS.length,
        recentUnlockedIndex: this.recentUnlockedIndex,
      };
    }

    consumeRecentUnlocked() {
      const idx = this.recentUnlockedIndex;
      this.recentUnlockedIndex = null;
      return idx;
    }

    resetAll() {
      this.highestUnlockedIndex = 0;
      this.lastPlayedIndex = 0;
      this.completedLevels = {};
      this.recentUnlockedIndex = null;
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem(this.storageKey);
        }
      } catch (_) {
        // Ignore storage errors cleanly
      }
    }
  }

  /**
   * Achievement catalog for Phase 13 Trophy Collection.
   */
  const ACHIEVEMENTS = Object.freeze([
    {
      id: "first_victory",
      title: "FIRST VICTORY",
      desc: "Complete your first Neon Drift sector.",
      tier: "BRONZE",
      glyph: "★",
    },
    {
      id: "perfect_drift",
      title: "PERFECT DRIFT",
      desc: "Land a clean 250+ point drift combo without wall impacts.",
      tier: "SILVER",
      glyph: "⚡",
    },
    {
      id: "collector",
      title: "CORE COLLECTOR",
      desc: "Collect 25 Energy Cores across real races.",
      tier: "SILVER",
      glyph: "◆",
    },
    {
      id: "no_collision",
      title: "UNTOUCHABLE",
      desc: "Clear a challenge sector (Level 02–05) with 0 collisions.",
      tier: "GOLD",
      glyph: "🛡",
    },
    {
      id: "boost_master",
      title: "BOOST MASTER",
      desc: "Use Nitro Boost for 10.0s cumulative in real races.",
      tier: "SILVER",
      glyph: "🔥",
    },
    {
      id: "sector_1_clear",
      title: "TRAINING GRADUATE",
      desc: "Complete Level 01: Drift Training.",
      tier: "BRONZE",
      glyph: "01",
    },
    {
      id: "sector_2_clear",
      title: "NEON CHALLENGER",
      desc: "Complete Level 02: Neon Challenge.",
      tier: "BRONZE",
      glyph: "02",
    },
    {
      id: "sector_3_clear",
      title: "PULSE STRIKER",
      desc: "Complete Level 03: Pulse Circuit.",
      tier: "SILVER",
      glyph: "03",
    },
    {
      id: "sector_4_clear",
      title: "STORM SURVIVOR",
      desc: "Complete Level 04: Cyberstorm Run.",
      tier: "GOLD",
      glyph: "04",
    },
    {
      id: "sector_5_clear",
      title: "ECLIPSE CHAMPION",
      desc: "Complete Level 05: Eclipse Overdrive.",
      tier: "GOLD",
      glyph: "05",
    },
    {
      id: "overdrive_master",
      title: "OVERDRIVE SURGE",
      desc: "Ignite Eclipse Overdrive during the Level 05 Championship Finale.",
      tier: "GOLD",
      glyph: "⚡",
    },
    {
      id: "all_levels_complete",
      title: "NEON GRANDMASTER",
      desc: "Complete all 5 Neon Drift campaign levels.",
      tier: "PLATINUM",
      glyph: "🏆",
    },
  ]);

  /**
   * Tracks, validates, and persists unlocked achievements and cumulative gameplay
   * milestones in localStorage without allowing false triggers.
   */
  class AchievementManager {
    constructor() {
      this.storageKey = "neonDriftAchievements";
      this.unlocked = {};
      this.stats = {
        totalCoresCollected: 0,
        totalBoostSeconds: 0,
        clearedLevels: {},
      };
      this.listeners = new Set();
      this.load();
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;
        if (parsed.unlocked && typeof parsed.unlocked === "object") {
          for (const item of ACHIEVEMENTS) {
            if (typeof parsed.unlocked[item.id] === "number") {
              this.unlocked[item.id] = parsed.unlocked[item.id];
            }
          }
        }
        if (parsed.stats && typeof parsed.stats === "object") {
          if (typeof parsed.stats.totalCoresCollected === "number") {
            this.stats.totalCoresCollected = Math.max(
              0,
              Math.floor(parsed.stats.totalCoresCollected)
            );
          }
          if (typeof parsed.stats.totalBoostSeconds === "number") {
            this.stats.totalBoostSeconds = Math.max(
              0,
              parsed.stats.totalBoostSeconds
            );
          }
          if (
            parsed.stats.clearedLevels &&
            typeof parsed.stats.clearedLevels === "object"
          ) {
            for (const key of Object.keys(parsed.stats.clearedLevels)) {
              if (parsed.stats.clearedLevels[key]) {
                this.stats.clearedLevels[key] = true;
              }
            }
          }
        }
      } catch (_) {
        // Ignore corrupted storage gracefully
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(
          this.storageKey,
          JSON.stringify({
            unlocked: this.unlocked,
            stats: this.stats,
          })
        );
      } catch (_) {
        // Ignore storage quota errors cleanly
      }
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    isUnlocked(id) {
      return typeof this.unlocked[id] === "number";
    }

    getUnlockedCount() {
      let count = 0;
      for (const a of ACHIEVEMENTS) {
        if (this.isUnlocked(a.id)) count += 1;
      }
      return count;
    }

    unlock(id) {
      if (this.isUnlocked(id)) return false;
      const meta = ACHIEVEMENTS.find((a) => a.id === id);
      if (!meta) return false;
      this.unlocked[id] = Date.now();
      this.save();
      for (const fn of this.listeners) {
        fn(meta);
      }
      return true;
    }

    recordDriftCombo(points, clean) {
      if (clean && points >= 250) {
        this.unlock("perfect_drift");
      }
    }

    recordCoreCollected() {
      this.stats.totalCoresCollected += 1;
      if (this.stats.totalCoresCollected >= 25) {
        this.unlock("collector");
      } else {
        this.save();
      }
    }

    recordBoostTime(dt) {
      if (dt <= 0) return;
      this.stats.totalBoostSeconds += dt;
      if (this.stats.totalBoostSeconds >= 10.0) {
        this.unlock("boost_master");
      }
    }

    recordOverdriveActivated() {
      this.unlock("overdrive_master");
    }

    recordLevelCompleted(level, runCollisions) {
      if (!level) return;
      this.unlock("first_victory");

      const sectorMap = [
        "sector_1_clear",
        "sector_2_clear",
        "sector_3_clear",
        "sector_4_clear",
        "sector_5_clear",
      ];
      if (sectorMap[level.index]) {
        this.unlock(sectorMap[level.index]);
      }

      if (level.hasObstacles && runCollisions === 0) {
        this.unlock("no_collision");
      }

      this.stats.clearedLevels[String(level.index)] = true;
      let allCleared = true;
      for (const lvl of LEVELS) {
        if (!this.stats.clearedLevels[String(lvl.index)]) {
          allCleared = false;
          break;
        }
      }
      if (allCleared) {
        this.unlock("all_levels_complete");
      } else {
        this.save();
      }
    }
  }

  /**
   * Optional racing challenges and mission definitions independent of main
   * sector objectives. Missions award bonus points and Nitro energy.
   */
  const MISSIONS = [
    {
      id: "drift_900",
      category: "drift_distance",
      title: "LONG SLIDE",
      hudLabel: "DRIFT 900",
      target: 900,
      rewardScore: 450,
      rewardBoost: 30,
      desc: "Sustain drifts across 900m of cumulative slide distance in one run.",
    },
    {
      id: "cores_8",
      category: "core_collection",
      title: "CORE SURGE",
      hudLabel: "8 CORES",
      target: 8,
      rewardScore: 500,
      rewardBoost: 35,
      desc: "Collect 8 Energy Cores within a single sector or challenge run.",
    },
    {
      id: "zero_contact",
      category: "no_collision",
      title: "ZERO CONTACT",
      hudLabel: "0 HITS",
      target: 1,
      rewardScore: 750,
      rewardBoost: 40,
      desc: "Clear any sector or racing mode cleanly with zero collisions.",
    },
    {
      id: "boost_4s",
      category: "timed_boost",
      title: "NITRO MARATHON",
      hudLabel: "BOOST 4.0S",
      target: 4.0,
      rewardScore: 550,
      rewardBoost: 50,
      desc: "Maintain Nitro Boost active for 4.0 cumulative seconds in one run.",
    },
    {
      id: "drift_2200",
      category: "drift_distance",
      title: "PHANTOM DRIFT PRO",
      hudLabel: "DRIFT 2200",
      target: 2200,
      rewardScore: 1000,
      rewardBoost: 60,
      desc: "Chain high-speed corner slides to reach 2,200m drift distance in one run.",
    },
  ];

  class MissionManager {
    constructor() {
      this.storageKey = "neonDriftMissions";
      this.completed = {};
      this.selectedMissionId = null;
      this.load();
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;
        if (parsed.completed && typeof parsed.completed === "object") {
          for (const m of MISSIONS) {
            if (typeof parsed.completed[m.id] === "number") {
              this.completed[m.id] = parsed.completed[m.id];
            }
          }
        }
        if (
          typeof parsed.selectedMissionId === "string" &&
          MISSIONS.some((m) => m.id === parsed.selectedMissionId)
        ) {
          this.selectedMissionId = parsed.selectedMissionId;
        }
      } catch (_) {
        // Ignore corrupted storage cleanly
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(
          this.storageKey,
          JSON.stringify({
            completed: this.completed,
            selectedMissionId: this.selectedMissionId,
          })
        );
      } catch (_) {
        // Ignore storage quota errors gracefully
      }
    }

    getMission(id = this.selectedMissionId) {
      if (!id) return null;
      return MISSIONS.find((m) => m.id === id) || null;
    }

    selectMission(id) {
      const valid = id ? this.getMission(id) : null;
      this.selectedMissionId = valid ? valid.id : null;
      this.save();
      return valid;
    }

    clearMission() {
      this.selectedMissionId = null;
      this.save();
    }

    isCompleted(id) {
      return typeof this.completed[id] === "number";
    }

    getCompletedCount() {
      let count = 0;
      for (const m of MISSIONS) {
        if (this.isCompleted(m.id)) count += 1;
      }
      return count;
    }

    markCompleted(id) {
      const mission = this.getMission(id);
      if (!mission) return { mission: null, firstTime: false };
      const firstTime = !this.isCompleted(mission.id);
      if (firstTime) {
        this.completed[mission.id] = Date.now();
        this.save();
      }
      return { mission, firstTime };
    }
  }

  /**
   * Compact local race replay recorder & manager with capped storage
   * (max 5 replays, 15Hz quantized telemetry frames, peak highlights).
   */
  class ReplayManager {
    constructor() {
      this.storageKey = "neonDriftReplays";
      this.maxReplays = 5;
      this.maxFramesPerReplay = 1800;
      this.replays = [];
      this._seq = 1;
      this.load();
    }

    load() {
      try {
        if (typeof localStorage === "undefined") return;
        const raw = localStorage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;
        const valid = [];
        for (const item of parsed) {
          if (
            item &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            Array.isArray(item.frames) &&
            item.frames.length >= 2
          ) {
            valid.push({
              id: item.id,
              levelIndex: clamp(Number(item.levelIndex) || 0, 0, LEVELS.length - 1),
              levelCode: String(item.levelCode || "01"),
              levelName: String(item.levelName || "DRIFT TRAINING"),
              modeId: String(item.modeId || "campaign"),
              duration: Math.max(0.1, Number(item.duration) || 0.1),
              score: Math.max(0, Math.round(Number(item.score) || 0)),
              cores: Math.max(0, Math.round(Number(item.cores) || 0)),
              createdAt: Number(item.createdAt) || Date.now(),
              highlights: Array.isArray(item.highlights) ? item.highlights.slice(0, 10) : [],
              frames: item.frames,
            });
          }
          if (valid.length >= this.maxReplays) break;
        }
        this.replays = valid;
      } catch (_) {
        this.replays = [];
      }
    }

    save() {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem(this.storageKey, JSON.stringify(this.replays));
      } catch (_) {
        while (this.replays.length > 1) {
          this.replays.pop();
          try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.replays));
            return;
          } catch (__) {
            // Keep trimming if still above quota
          }
        }
      }
    }

    downsampleFrames(rawFrames) {
      if (!Array.isArray(rawFrames) || rawFrames.length === 0) return [];
      const limit = this.maxFramesPerReplay;
      const step = rawFrames.length > limit ? rawFrames.length / (limit - 1) : 1;
      const compact = [];
      const quantize = (fr) => [
        Math.round((Number(fr[0]) || 0) * 100) / 100,
        Math.round(Number(fr[1]) || 0),
        Math.round(Number(fr[2]) || 0),
        Math.round((Number(fr[3]) || 0) * 100) / 100,
        Math.round(Number(fr[4]) || 0),
        (Number(fr[5]) || 0) | 0,
      ];
      if (step <= 1) {
        for (let i = 0; i < rawFrames.length; i += 1) {
          compact.push(quantize(rawFrames[i]));
        }
      } else {
        for (let idx = 0; idx < rawFrames.length - 1; idx += step) {
          compact.push(quantize(rawFrames[Math.floor(idx)]));
        }
        compact.push(quantize(rawFrames[rawFrames.length - 1]));
      }
      return compact;
    }

    saveReplay({ levelIndex, levelCode, levelName, modeId, duration, score, cores, frames, highlights }) {
      const compactFrames = this.downsampleFrames(frames);
      if (compactFrames.length < 2) return null;
      const safeDuration = Math.max(
        0.1,
        Number(duration) || compactFrames[compactFrames.length - 1][0] || 0.1
      );
      const safeHighlights = Array.isArray(highlights)
        ? highlights
            .slice(-10)
            .map((h) => [
              Math.round((Number(h[0]) || 0) * 100) / 100,
              String(h[1] || "highlight"),
              String(h[2] || "HIGHLIGHT"),
            ])
        : [];
      const entry = {
        id: `rep_${Date.now()}_${this._seq++}`,
        levelIndex: clamp(Number(levelIndex) || 0, 0, LEVELS.length - 1),
        levelCode: String(levelCode || "01"),
        levelName: String(levelName || "DRIFT TRAINING"),
        modeId: String(modeId || "campaign"),
        duration: Math.round(safeDuration * 100) / 100,
        score: Math.max(0, Math.round(Number(score) || 0)),
        cores: Math.max(0, Math.round(Number(cores) || 0)),
        createdAt: Date.now(),
        highlights: safeHighlights,
        frames: compactFrames,
      };
      this.replays.unshift(entry);
      if (this.replays.length > this.maxReplays) {
        this.replays.length = this.maxReplays;
      }
      this.save();
      return entry;
    }

    getAll() {
      return this.replays;
    }

    getLatest() {
      return this.replays.length > 0 ? this.replays[0] : null;
    }

    getById(id) {
      if (!id) return null;
      return this.replays.find((r) => r.id === id) || null;
    }

    deleteReplay(id) {
      const before = this.replays.length;
      this.replays = this.replays.filter((r) => r.id !== id);
      if (this.replays.length !== before) {
        this.save();
        return true;
      }
      return false;
    }

    clearAll() {
      this.replays = [];
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem(this.storageKey);
        }
      } catch (_) {
        // Ignore storage errors cleanly
      }
    }

    static sampleFrame(frames, t, cursorHint, outPose) {
      if (!Array.isArray(frames) || frames.length === 0) {
        outPose.active = false;
        return 0;
      }
      const lastIdx = frames.length - 1;
      if (t >= frames[lastIdx][0]) {
        const end = frames[lastIdx];
        outPose.active = true;
        outPose.finished = true;
        outPose.x = end[1];
        outPose.y = end[2];
        outPose.angle = end[3];
        outPose.speed = end[4];
        outPose.isDrifting = Boolean(end[5] & 1);
        outPose.isBoosting = Boolean(end[5] & 2);
        outPose.isBraking = Boolean(end[5] & 4);
        return lastIdx;
      }

      let cursor = clamp(cursorHint || 0, 0, Math.max(0, lastIdx - 1));
      while (cursor > 0 && frames[cursor][0] > t) cursor -= 1;
      while (cursor + 1 < lastIdx && frames[cursor + 1][0] <= t) cursor += 1;

      const f0 = frames[cursor];
      const f1 = frames[Math.min(lastIdx, cursor + 1)];
      const span = Math.max(0.0001, f1[0] - f0[0]);
      const frac = clamp((t - f0[0]) / span, 0, 1);

      let diff = f1[3] - f0[3];
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const flags = frac < 0.5 ? f0[5] : f1[5];
      outPose.active = true;
      outPose.finished = false;
      outPose.x = f0[1] + (f1[1] - f0[1]) * frac;
      outPose.y = f0[2] + (f1[2] - f0[2]) * frac;
      outPose.angle = f0[3] + diff * frac;
      outPose.speed = f0[4] + (f1[4] - f0[4]) * frac;
      outPose.isDrifting = Boolean(flags & 1);
      outPose.isBoosting = Boolean(flags & 2);
      outPose.isBraking = Boolean(flags & 4);
      return cursor;
    }
  }

  /**
   * Procedural Web Audio API synthesizer generating dynamic engine hum,
   * throttle/brake response, drift tire screech, nitro boost, collisions,
   * energy core chimes, and UI interaction cues without external assets.
   */
  class ProceduralAudioEngine {
    constructor() {
      this.ctx = null;
      this.initialized = false;
      this.muted = false;
      this.volume = 0.7;
      this.sfxVolume = 0.85;
      this.prevBoosting = false;
      this.prevThrottle = false;
      this.wallHitCooldown = 0;

      this.nodes = {
        masterGain: null,
        driveBusGain: null,
        sfxGain: null,
        engineOscMain: null,
        engineOscSub: null,
        engineFilter: null,
        engineGain: null,
        brakeFilter: null,
        brakeGain: null,
        driftFilter: null,
        driftGain: null,
        boostOsc: null,
        boostFilter: null,
        boostGain: null,
        noiseBuffer: null,
      };

      this.loadPreferences();
      this.bindUnlockListeners();
    }

    loadPreferences() {
      try {
        if (typeof localStorage !== "undefined") {
          const savedMute = localStorage.getItem("neonDriftAudioMuted");
          const savedVol = localStorage.getItem("neonDriftAudioVolume");
          if (savedMute !== null) {
            this.muted = savedMute === "true";
          }
          if (savedVol !== null) {
            const parsed = Number(savedVol);
            if (!Number.isNaN(parsed)) {
              this.volume = clamp(parsed, 0, 1);
            }
          }
        }
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    savePreferences() {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("neonDriftAudioMuted", String(this.muted));
          localStorage.setItem("neonDriftAudioVolume", String(this.volume));
        }
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    bindUnlockListeners() {
      const unlockHandler = () => this.unlock();
      window.addEventListener("pointerdown", unlockHandler);
      window.addEventListener("keydown", unlockHandler);
      if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) {
            this.silenceDriveBus();
          }
        });
      }
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx =
          typeof window !== "undefined"
            ? window.AudioContext || window.webkitAudioContext
            : null;
        if (!AudioCtx) {
          return false;
        }
        try {
          this.ctx = new AudioCtx();
          this.buildAudioGraph();
        } catch (_) {
          this.ctx = null;
          return false;
        }
      }

      if (this.ctx && this.ctx.state === "suspended" && typeof this.ctx.resume === "function") {
        try {
          const p = this.ctx.resume();
          if (p && typeof p.catch === "function") {
            p.catch(() => {});
          }
        } catch (_) {
          // Ignore resume block
        }
      }
      return Boolean(this.ctx);
    }

    createNoiseBuffer(ctx) {
      const length = Math.floor(ctx.sampleRate * 1.5);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.06 * white) / 1.06;
        data[i] = white * 0.55 + lastOut * 1.4;
      }
      return buffer;
    }

    buildAudioGraph() {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, now);
      masterGain.connect(ctx.destination);

      const driveBusGain = ctx.createGain();
      driveBusGain.gain.setValueAtTime(0, now);
      driveBusGain.connect(masterGain);

      const sfxGain = ctx.createGain();
      sfxGain.gain.setValueAtTime(this.sfxVolume, now);
      sfxGain.connect(masterGain);

      // Engine dual-oscillator synth
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.setValueAtTime(220, now);
      engineFilter.Q.setValueAtTime(2.4, now);

      const engineGain = ctx.createGain();
      engineGain.gain.setValueAtTime(0.08, now);
      engineFilter.connect(engineGain);
      engineGain.connect(driveBusGain);

      const engineOscMain = ctx.createOscillator();
      engineOscMain.type = "sawtooth";
      engineOscMain.frequency.setValueAtTime(52, now);
      engineOscMain.connect(engineFilter);
      engineOscMain.start(now);

      const engineOscSub = ctx.createOscillator();
      engineOscSub.type = "triangle";
      engineOscSub.frequency.setValueAtTime(26, now);
      engineOscSub.connect(engineFilter);
      engineOscSub.start(now);

      const noiseBuffer = this.createNoiseBuffer(ctx);

      // Drift tire screech / plasma slide loop
      const driftSource = ctx.createBufferSource();
      driftSource.buffer = noiseBuffer;
      driftSource.loop = true;

      const driftFilter = ctx.createBiquadFilter();
      driftFilter.type = "bandpass";
      driftFilter.frequency.setValueAtTime(1050, now);
      driftFilter.Q.setValueAtTime(3.2, now);

      const driftGain = ctx.createGain();
      driftGain.gain.setValueAtTime(0, now);
      driftSource.connect(driftFilter);
      driftFilter.connect(driftGain);
      driftGain.connect(driveBusGain);
      driftSource.start(now);

      // Regenerative braking feedback loop
      const brakeSource = ctx.createBufferSource();
      brakeSource.buffer = noiseBuffer;
      brakeSource.loop = true;

      const brakeFilter = ctx.createBiquadFilter();
      brakeFilter.type = "bandpass";
      brakeFilter.frequency.setValueAtTime(460, now);
      brakeFilter.Q.setValueAtTime(4.5, now);

      const brakeGain = ctx.createGain();
      brakeGain.gain.setValueAtTime(0, now);
      brakeSource.connect(brakeFilter);
      brakeFilter.connect(brakeGain);
      brakeGain.connect(driveBusGain);
      brakeSource.start(now);

      // Continuous nitro boost turbine loop
      const boostFilter = ctx.createBiquadFilter();
      boostFilter.type = "bandpass";
      boostFilter.frequency.setValueAtTime(520, now);
      boostFilter.Q.setValueAtTime(1.8, now);

      const boostGain = ctx.createGain();
      boostGain.gain.setValueAtTime(0, now);
      boostFilter.connect(boostGain);
      boostGain.connect(driveBusGain);

      const boostOsc = ctx.createOscillator();
      boostOsc.type = "sawtooth";
      boostOsc.frequency.setValueAtTime(130, now);
      boostOsc.connect(boostFilter);
      boostOsc.start(now);

      this.nodes = {
        masterGain,
        driveBusGain,
        sfxGain,
        engineOscMain,
        engineOscSub,
        engineFilter,
        engineGain,
        brakeFilter,
        brakeGain,
        driftFilter,
        driftGain,
        boostOsc,
        boostFilter,
        boostGain,
        noiseBuffer,
      };
      this.initialized = true;
    }

    syncMasterGain() {
      if (!this.initialized || !this.ctx || !this.nodes.masterGain) return;
      const target = this.muted ? 0 : this.volume;
      this.nodes.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }

    syncSfxGain() {
      if (!this.initialized || !this.ctx || !this.nodes.sfxGain) return;
      this.nodes.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.02);
    }

    applySettings(settings) {
      this.muted = Boolean(settings.muted);
      this.volume = clamp(Number(settings.masterVolume), 0, 1);
      this.sfxVolume = clamp(Number(settings.sfxVolume), 0, 1);
      this.syncMasterGain();
      this.syncSfxGain();
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      this.savePreferences();
      this.syncMasterGain();
      return this.muted;
    }

    toggleMute() {
      this.unlock();
      return this.setMuted(!this.muted);
    }

    setVolume(vol) {
      this.unlock();
      this.volume = clamp(Number(vol), 0, 1);
      if (this.volume > 0 && this.muted) {
        this.muted = false;
      }
      this.savePreferences();
      this.syncMasterGain();
      return this.volume;
    }

    setSfxVolume(vol) {
      this.unlock();
      this.sfxVolume = clamp(Number(vol), 0, 1);
      this.syncSfxGain();
      return this.sfxVolume;
    }

    silenceDriveBus() {
      this.prevBoosting = false;
      this.prevThrottle = false;
      if (!this.initialized || !this.ctx || !this.nodes.driveBusGain) return;
      this.nodes.driveBusGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }

    update(dt, state, car, input) {
      this.wallHitCooldown = Math.max(0, this.wallHitCooldown - dt);
      if (!this.initialized || !this.ctx) return;

      const isPlaying =
        state === GAME_STATES.PLAYING &&
        !(typeof document !== "undefined" && document.hidden);
      const now = this.ctx.currentTime;

      if (!isPlaying) {
        this.nodes.driveBusGain.gain.setTargetAtTime(0, now, 0.04);
        this.prevBoosting = false;
        this.prevThrottle = false;
        return;
      }

      this.nodes.driveBusGain.gain.setTargetAtTime(1, now, 0.04);

      const speedNorm = clamp(car.speed / 790, 0, 1);
      const throttle = input.isAccelerating();
      const braking = car.isBraking && car.speed > 45;

      // Engine frequency & filter scaled by speed, throttle, and boost
      const mainFreq = 48 + speedNorm * 145 + (car.isBoosting ? 34 : 0);
      const cutoff =
        190 + speedNorm * 820 + (throttle ? 240 : 0) + (car.isBoosting ? 460 : 0);
      const engGain = 0.07 + speedNorm * 0.06 + (throttle ? 0.03 : 0);

      this.nodes.engineOscMain.frequency.setTargetAtTime(mainFreq, now, 0.04);
      this.nodes.engineOscSub.frequency.setTargetAtTime(mainFreq * 0.5, now, 0.04);
      this.nodes.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.05);
      this.nodes.engineGain.gain.setTargetAtTime(engGain, now, 0.05);

      if (throttle && !this.prevThrottle && car.speed < 240) {
        this.playThrottleKick();
      }
      this.prevThrottle = throttle;

      // Brake feedback
      const brakeLevel = braking ? clamp(car.speed / 540, 0.25, 1) * 0.09 : 0;
      const brakeFreq = 260 + speedNorm * 420;
      this.nodes.brakeFilter.frequency.setTargetAtTime(brakeFreq, now, 0.04);
      this.nodes.brakeGain.gain.setTargetAtTime(brakeLevel, now, 0.04);

      // Drift tire screech
      const driftLevel = car.isDrifting ? 0.06 + car.driftIntensity * 0.14 : 0;
      const driftFreq = 920 + car.driftIntensity * 950;
      this.nodes.driftFilter.frequency.setTargetAtTime(driftFreq, now, 0.04);
      this.nodes.driftGain.gain.setTargetAtTime(driftLevel, now, 0.04);

      // Nitro activation & boost loop
      if (car.isBoosting && !this.prevBoosting) {
        this.playNitroActivate();
      }
      this.prevBoosting = car.isBoosting;

      const boostLevel = car.isBoosting ? 0.14 : 0;
      const boostFreq = 120 + speedNorm * 110;
      this.nodes.boostOsc.frequency.setTargetAtTime(boostFreq, now, 0.04);
      this.nodes.boostFilter.frequency.setTargetAtTime(460 + speedNorm * 650, now, 0.05);
      this.nodes.boostGain.gain.setTargetAtTime(boostLevel, now, 0.04);
    }

    canPlaySfx() {
      return Boolean(
        this.initialized &&
          this.ctx &&
          !this.muted &&
          this.volume > 0 &&
          this.sfxVolume > 0
      );
    }

    playThrottleKick() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.09);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.nodes.sfxGain);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    playNitroActivate() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.nodes.sfxGain);
      osc.start(now);
      osc.stop(now + 0.26);

      if (this.nodes.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.nodes.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.exponentialRampToValueAtTime(2200, now + 0.22);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.16, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.nodes.sfxGain);
        src.start(now);
        src.stop(now + 0.25);
      }
    }

    playCorePickup() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [587.33, 880, 1174.66];
      for (let i = 0; i < notes.length; i += 1) {
        const t = now + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[i], t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(this.nodes.sfxGain);
        osc.start(t);
        osc.stop(t + 0.13);
      }
    }

    playWallHit() {
      if (!this.canPlaySfx() || this.wallHitCooldown > 0) return;
      this.wallHitCooldown = 0.14;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.1);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.nodes.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    playBlockerHit() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.nodes.sfxGain);
      osc.start(now);
      osc.stop(now + 0.31);

      if (this.nodes.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.nodes.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(950, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.2, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.nodes.sfxGain);
        src.start(now);
        src.stop(now + 0.22);
      }
    }

    playHazardImpact(kind = "blocker") {
      if (!this.canPlaySfx()) return;
      if (!kind || kind === "blocker") {
        this.playBlockerHit();
        return;
      }
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === "electric_barrier" || kind === "lightning") {
        osc.type = "square";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
      } else if (kind === "pulse_gate" || kind === "pulse_drone") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.26);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(255, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.28);
      }
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
      osc.connect(gain);
      gain.connect(this.nodes.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playMenuClick() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.nodes.sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playLevelComplete() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < notes.length; i += 1) {
        const t = now + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[i], t);
        gain.gain.setValueAtTime(0.13, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.nodes.sfxGain);
        osc.start(t);
        osc.stop(t + 0.24);
      }
    }

    playWin() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (let i = 0; i < notes.length; i += 1) {
        const t = now + i * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[i], t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(this.nodes.sfxGain);
        osc.start(t);
        osc.stop(t + 0.3);
      }
    }

    playGameOver() {
      if (!this.canPlaySfx()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [330, 261.63, 196, 130.81];
      for (let i = 0; i < notes.length; i += 1) {
        const t = now + i * 0.1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(notes[i], t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.nodes.sfxGain);
        osc.start(t);
        osc.stop(t + 0.24);
      }
    }
  }

  /**
   * Tracks keyboard, multi-touch Pointer Events, and Gamepad API inputs
   * for driving, drifting, boosting, and quick actions without mutual interference.
   */
  class InputController {
    constructor() {
      this.keys = new Set();
      this.touchPointers = new Map();
      this.touchActions = {
        left: 0,
        right: 0,
        accelerate: 0,
        brake: 0,
        boost: 0,
      };
      this.touchButtons = new Map();

      this.gamepad = {
        index: null,
        connected: false,
        label: "NONE",
        steer: 0,
        accelerate: false,
        brake: false,
        boost: false,
        prevPause: false,
        prevRestart: false,
      };

      this.onPauseToggle = null;
      this.onRestart = null;
      this.onCloseModal = null;
      this.onTouchDetected = null;
      this.onMuteToggle = null;

      this.bindings = {
        accelerate: "KeyW",
        brake: "KeyS",
        left: "KeyA",
        right: "KeyD",
        boost: "Space",
        pause: "KeyP",
        restart: "KeyR",
      };
      this.listeningAction = null;
      this.onKeyBound = null;
      this.onKeyBindCancelled = null;

      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
      window.addEventListener("keyup", (e) => this.handleKeyUp(e));
      window.addEventListener("blur", () => this.clear());
      if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) this.clear();
        });
        document.addEventListener("fullscreenchange", () => this.clear());
      }
      window.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" && this.onTouchDetected) {
          this.onTouchDetected();
        }
      });
      window.addEventListener("pointerup", (e) => this.releasePointer(e.pointerId));
      window.addEventListener("pointercancel", (e) => this.releasePointer(e.pointerId));
      window.addEventListener("gamepadconnected", (e) => this.handleGamepadConnected(e));
      window.addEventListener("gamepaddisconnected", (e) => this.handleGamepadDisconnected(e));
    }

    formatGamepadLabel(rawId) {
      if (!rawId || typeof rawId !== "string") return "READY";
      const upper = rawId.toUpperCase();
      if (upper.includes("XBOX")) return "XBOX PAD";
      if (upper.includes("DUALSENSE") || upper.includes("DUALSHOCK") || upper.includes("PLAYSTATION") || upper.includes("054C")) {
        return "PS PAD";
      }
      if (upper.includes("NINTENDO") || upper.includes("SWITCH") || upper.includes("PRO CONTROLLER")) {
        return "SWITCH PAD";
      }
      const cleaned = rawId.replace(/\s*\([^)]*\)/g, "").trim();
      return cleaned ? cleaned.slice(0, 12).toUpperCase() : "READY";
    }

    getGamepadList() {
      if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") {
        return [];
      }
      return navigator.getGamepads() || [];
    }

    findFirstConnectedGamepad() {
      const pads = this.getGamepadList();
      for (let i = 0; i < pads.length; i += 1) {
        const pad = pads[i];
        if (pad && pad.connected) {
          return pad;
        }
      }
      return null;
    }

    handleGamepadConnected(event) {
      const pad = event && event.gamepad;
      if (!pad) return;
      this.gamepad.index = pad.index;
      this.gamepad.connected = true;
      this.gamepad.label = this.formatGamepadLabel(pad.id);
    }

    handleGamepadDisconnected(event) {
      const disconnectedIndex = event && event.gamepad ? event.gamepad.index : null;
      if (this.gamepad.index === disconnectedIndex || disconnectedIndex === null) {
        const fallback = this.findFirstConnectedGamepad();
        if (fallback && fallback.index !== disconnectedIndex) {
          this.gamepad.index = fallback.index;
          this.gamepad.connected = true;
          this.gamepad.label = this.formatGamepadLabel(fallback.id);
          this.clearGamepadInputs();
        } else {
          this.disconnectGamepad();
        }
      }
    }

    disconnectGamepad() {
      this.gamepad.index = null;
      this.gamepad.connected = false;
      this.gamepad.label = "NONE";
      this.clearGamepadInputs();
      this.gamepad.prevPause = false;
      this.gamepad.prevRestart = false;
    }

    clearGamepadInputs() {
      this.gamepad.steer = 0;
      this.gamepad.accelerate = false;
      this.gamepad.brake = false;
      this.gamepad.boost = false;
    }

    isGamepadButtonPressed(pad, index, threshold = 0.5) {
      const btn = pad.buttons && pad.buttons[index];
      if (!btn) return false;
      if (typeof btn.value === "number") {
        return btn.pressed || btn.value > threshold;
      }
      return Boolean(btn.pressed);
    }

    pollGamepad() {
      const pads = this.getGamepadList();
      let pad =
        this.gamepad.index !== null ? pads[this.gamepad.index] : null;

      if (!pad || !pad.connected) {
        pad = this.findFirstConnectedGamepad();
        if (!pad) {
          if (this.gamepad.connected) {
            this.disconnectGamepad();
          }
          return;
        }
        this.gamepad.index = pad.index;
        this.gamepad.connected = true;
        this.gamepad.label = this.formatGamepadLabel(pad.id);
      } else if (!this.gamepad.connected) {
        this.gamepad.connected = true;
        this.gamepad.label = this.formatGamepadLabel(pad.id);
      }

      // Left stick X-axis steering with deadzone + D-pad left/right fallback
      const rawAxis = pad.axes && pad.axes.length > 0 ? pad.axes[0] : 0;
      const deadzone = 0.16;
      let analogSteer = 0;
      if (Math.abs(rawAxis) >= deadzone) {
        const sign = rawAxis >= 0 ? 1 : -1;
        analogSteer = clamp(
          (sign * (Math.abs(rawAxis) - deadzone)) / (1 - deadzone),
          -1,
          1
        );
      }

      const dpadSteer =
        (this.isGamepadButtonPressed(pad, 15) ? 1 : 0) -
        (this.isGamepadButtonPressed(pad, 14) ? 1 : 0);
      this.gamepad.steer = dpadSteer !== 0 ? dpadSteer : analogSteer;

      // RT (7) or A/Cross (0) or D-pad Up (12) -> Accelerate
      this.gamepad.accelerate =
        this.isGamepadButtonPressed(pad, 7, 0.15) ||
        this.isGamepadButtonPressed(pad, 0) ||
        this.isGamepadButtonPressed(pad, 12);

      // LT (6) or X/Square (2) or D-pad Down (13) -> Brake / Reverse
      this.gamepad.brake =
        this.isGamepadButtonPressed(pad, 6, 0.15) ||
        this.isGamepadButtonPressed(pad, 2) ||
        this.isGamepadButtonPressed(pad, 13);

      // B/Circle (1) or RB/R1 (5) or LB/L1 (4) -> Nitro Boost
      this.gamepad.boost =
        this.isGamepadButtonPressed(pad, 1) ||
        this.isGamepadButtonPressed(pad, 5) ||
        this.isGamepadButtonPressed(pad, 4);

      // Edge-triggered Pause (Start / Menu = button 9)
      const pauseNow = this.isGamepadButtonPressed(pad, 9);
      if (pauseNow && !this.gamepad.prevPause) {
        if (!(this.onCloseModal && this.onCloseModal()) && this.onPauseToggle) {
          this.onPauseToggle();
        }
      }
      this.gamepad.prevPause = pauseNow;

      // Edge-triggered Restart (Back/Select = button 8 or Y/Triangle = button 3)
      const restartNow =
        this.isGamepadButtonPressed(pad, 8) || this.isGamepadButtonPressed(pad, 3);
      if (restartNow && !this.gamepad.prevRestart && this.onRestart) {
        this.onRestart();
      }
      this.gamepad.prevRestart = restartNow;
    }

    bindTouchControls(controlsEl, canvasEl) {
      const mapping = [
        ["left", "touch-left"],
        ["right", "touch-right"],
        ["accelerate", "touch-accelerate"],
        ["brake", "touch-brake"],
        ["boost", "touch-boost"],
      ];

      for (const [action, id] of mapping) {
        const btn = document.getElementById(id);
        if (!btn) continue;
        this.touchButtons.set(action, btn);

        btn.addEventListener("pointerdown", (e) => {
          if (e.preventDefault) e.preventDefault();
          if (this.onTouchDetected && (e.pointerType === "touch" || !e.pointerType)) {
            this.onTouchDetected();
          }
          const pid = e.pointerId !== undefined ? e.pointerId : `btn-${action}`;
          if (typeof btn.setPointerCapture === "function" && e.pointerId !== undefined) {
            try {
              btn.setPointerCapture(e.pointerId);
            } catch (_) {
              // Ignore synthetic pointer capture failures
            }
          }
          this.touchPointers.set(pid, action);
          this.syncTouchActions();
        });

        const endPointer = (e) => {
          if (e.preventDefault) e.preventDefault();
          const pid = e.pointerId !== undefined ? e.pointerId : `btn-${action}`;
          this.releasePointer(pid);
        };

        btn.addEventListener("pointerup", endPointer);
        btn.addEventListener("pointercancel", endPointer);
        btn.addEventListener("lostpointercapture", endPointer);
        btn.addEventListener("contextmenu", (e) => {
          if (e.preventDefault) e.preventDefault();
        });
      }

      const preventTouchScroll = (e) => {
        if (e.preventDefault) e.preventDefault();
      };
      if (controlsEl && typeof controlsEl.addEventListener === "function") {
        controlsEl.addEventListener("touchstart", preventTouchScroll, { passive: false });
        controlsEl.addEventListener("touchmove", preventTouchScroll, { passive: false });
      }
      if (canvasEl && typeof canvasEl.addEventListener === "function") {
        canvasEl.addEventListener("touchstart", preventTouchScroll, { passive: false });
        canvasEl.addEventListener("touchmove", preventTouchScroll, { passive: false });
      }
    }

    releasePointer(pointerId) {
      if (this.touchPointers.delete(pointerId)) {
        this.syncTouchActions();
      }
    }

    syncTouchActions() {
      this.touchActions.left = 0;
      this.touchActions.right = 0;
      this.touchActions.accelerate = 0;
      this.touchActions.brake = 0;
      this.touchActions.boost = 0;

      for (const action of this.touchPointers.values()) {
        if (action in this.touchActions) {
          this.touchActions[action] += 1;
        }
      }

      for (const [action, btn] of this.touchButtons.entries()) {
        btn.classList.toggle("is-pressed", this.touchActions[action] > 0);
      }
    }

    clearTouch() {
      if (this.touchPointers.size > 0) {
        this.touchPointers.clear();
      }
      this.syncTouchActions();
    }

    clear() {
      this.keys.clear();
      this.clearTouch();
      this.clearGamepadInputs();
    }

    setBindings(bindings) {
      if (!bindings) return;
      this.bindings = { ...this.bindings, ...bindings };
    }

    startListening(action, onBound, onCancel) {
      this.listeningAction = action;
      this.onKeyBound = onBound;
      this.onKeyBindCancelled = onCancel;
    }

    cancelListening() {
      if (!this.listeningAction) return;
      const cancelCb = this.onKeyBindCancelled;
      this.listeningAction = null;
      this.onKeyBound = null;
      this.onKeyBindCancelled = null;
      if (cancelCb) cancelCb();
    }

    isCodeBoundElsewhere(action, code) {
      for (const [otherAction, otherCode] of Object.entries(this.bindings)) {
        if (otherAction !== action && otherCode === code) {
          return true;
        }
      }
      return false;
    }

    isActionKey(action, code) {
      if (this.bindings[action] === code) return true;
      const secondaryMap = {
        accelerate: "ArrowUp",
        brake: "ArrowDown",
        left: "ArrowLeft",
        right: "ArrowRight",
        pause: "Escape",
      };
      const sec = secondaryMap[action];
      if (sec && code === sec && !this.isCodeBoundElsewhere(action, sec)) {
        return true;
      }
      return false;
    }

    isActionHeld(action) {
      if (this.keys.has(this.bindings[action])) return true;
      const secondaryMap = {
        accelerate: "ArrowUp",
        brake: "ArrowDown",
        left: "ArrowLeft",
        right: "ArrowRight",
      };
      const sec = secondaryMap[action];
      return Boolean(
        sec && this.keys.has(sec) && !this.isCodeBoundElsewhere(action, sec)
      );
    }

    handleKeyDown(event) {
      const code = event.code;

      if (this.listeningAction) {
        if (event.preventDefault) event.preventDefault();
        if (event.repeat) return;
        if (code === "Escape") {
          this.cancelListening();
          return;
        }
        const action = this.listeningAction;
        const boundCb = this.onKeyBound;
        this.listeningAction = null;
        this.onKeyBound = null;
        this.onKeyBindCancelled = null;
        if (boundCb) boundCb(action, code);
        return;
      }

      if (
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "Space"
      ) {
        event.preventDefault();
      }

      if (!event.repeat) {
        if ((code === "Enter" || code === "Space") && this.onHomeAction && this.onHomeAction()) {
          event.preventDefault();
          return;
        }
        if (code === "Escape") {
          if (this.onCloseModal && this.onCloseModal()) {
            return;
          }
          if (this.onPauseToggle) {
            this.onPauseToggle();
          }
          return;
        }
        if (this.isActionKey("pause", code)) {
          if (this.onPauseToggle) {
            this.onPauseToggle();
          }
          return;
        }
        if (this.isActionKey("restart", code)) {
          if (this.onRestart) {
            this.onRestart();
          }
          return;
        }
        if (code === "KeyM") {
          if (this.onMuteToggle) {
            this.onMuteToggle();
          }
          return;
        }
        if (code === "KeyE") {
          if (this.onOverdriveTrigger) {
            this.onOverdriveTrigger();
          }
        }
      }

      this.keys.add(code);
    }

    handleKeyUp(event) {
      this.keys.delete(event.code);
    }

    isAccelerating() {
      return (
        this.isActionHeld("accelerate") ||
        this.touchActions.accelerate > 0 ||
        this.gamepad.accelerate
      );
    }

    isBraking() {
      return (
        this.isActionHeld("brake") ||
        this.touchActions.brake > 0 ||
        this.gamepad.brake
      );
    }

    isSteeringLeft() {
      return (
        this.isActionHeld("left") ||
        this.touchActions.left > 0 ||
        this.gamepad.steer < -0.25
      );
    }

    isSteeringRight() {
      return (
        this.isActionHeld("right") ||
        this.touchActions.right > 0 ||
        this.gamepad.steer > 0.25
      );
    }

    getSteerAxis() {
      const digitalLeft = this.isActionHeld("left") || this.touchActions.left > 0;
      const digitalRight =
        this.isActionHeld("right") || this.touchActions.right > 0;
      const digitalSteer = (digitalRight ? 1 : 0) - (digitalLeft ? 1 : 0);
      return digitalSteer !== 0 ? digitalSteer : this.gamepad.steer;
    }

    isBoosting() {
      return (
        this.isActionHeld("boost") ||
        this.touchActions.boost > 0 ||
        this.gamepad.boost
      );
    }
  }

  /**
   * Closed Catmull-Rom spline neon circuit with cached boundaries,
   * bounding box metrics, collectibles, and moving neon blockers.
   */
  class NeonTrack {
    constructor(levelConfig) {
      this.level = levelConfig;
      this.roadHalfWidth = levelConfig.roadHalfWidth;
      this.points = [];
      this.innerEdge = [];
      this.outerEdge = [];
      this.totalLength = 0;
      this.bounds = {
        minX: 0,
        maxX: 0,
        minY: 0,
        maxY: 0,
        centerX: 0,
        centerY: 0,
        width: 1,
        height: 1,
      };
      this._closestScratch = {
        index: 0,
        progress: 0,
        cx: 0,
        cy: 0,
        dx: 0,
        dy: 0,
        dist: 0,
      };

      this.buildGeometry(levelConfig.controlPoints);
      this.buildCachedPaths();
      this.decor = {
        skyTowers: [],
        lightPanels: [],
        buildings: [],
        billboards: [],
        holograms: [],
      };
      this.buildEnvironmentDecor();
    }

    catmullRom(p0, p1, p2, p3, t) {
      const t2 = t * t;
      const t3 = t2 * t;
      return {
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      };
    }

    buildGeometry(controlPoints) {
      const raw = [];
      const n = controlPoints.length;
      const subdivisions = 22;

      for (let i = 0; i < n; i += 1) {
        const p0 = controlPoints[(i - 1 + n) % n];
        const p1 = controlPoints[i];
        const p2 = controlPoints[(i + 1) % n];
        const p3 = controlPoints[(i + 2) % n];
        for (let s = 0; s < subdivisions; s += 1) {
          raw.push(this.catmullRom(p0, p1, p2, p3, s / subdivisions));
        }
      }

      let accumDist = 0;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      const count = raw.length;
      const zoneMeta = new Array(count);
      const rawHalfWidths = new Array(count);
      const hasZoneVariation = Boolean(this.level.cyberstormZones || this.level.eclipseZones);
      for (let i = 0; i < count; i += 1) {
        const prog = i / count;
        let zone = "normal";
        let targetHw = this.roadHalfWidth;
        if (this.level.cyberstormZones) {
          if (
            prog <= 0.11 ||
            (prog >= 0.45 && prog <= 0.55) ||
            (prog >= 0.80 && prog <= 0.87)
          ) {
            zone = "safe";
            targetHw = 126;
          } else if (
            (prog >= 0.22 && prog <= 0.36) ||
            (prog >= 0.62 && prog <= 0.73)
          ) {
            zone = "wet";
            targetHw = 88;
          } else if (
            (prog >= 0.16 && prog < 0.22) ||
            (prog > 0.36 && prog <= 0.39) ||
            (prog >= 0.58 && prog < 0.62) ||
            (prog > 0.73 && prog <= 0.76)
          ) {
            zone = "narrow";
            targetHw = 88;
          }
        } else if (this.level.eclipseZones) {
          if (
            (prog >= 0.19 && prog <= 0.32) ||
            (prog >= 0.64 && prog <= 0.76)
          ) {
            zone = "narrow";
            targetHw = 86;
          } else if (prog <= 0.10 || (prog >= 0.48 && prog <= 0.57)) {
            targetHw = 118;
          }
        }
        zoneMeta[i] = zone;
        rawHalfWidths[i] = targetHw;
      }

      // Smooth variable half-widths along the closed circuit so rails never kink
      const halfWidths = new Array(count);
      for (let i = 0; i < count; i += 1) {
        if (!hasZoneVariation) {
          halfWidths[i] = this.roadHalfWidth;
          continue;
        }
        let sum = 0;
        const radius = 5;
        for (let k = -radius; k <= radius; k += 1) {
          sum += rawHalfWidths[(i + k + count) % count];
        }
        halfWidths[i] = sum / (radius * 2 + 1);
      }

      for (let i = 0; i < count; i += 1) {
        const prev = raw[(i - 1 + count) % count];
        const curr = raw[i];
        const next = raw[(i + 1) % count];

        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const tx = dx / len;
        const ty = dy / len;
        const nx = -ty;
        const ny = tx;

        if (i > 0) {
          accumDist += Math.hypot(curr.x - raw[i - 1].x, curr.y - raw[i - 1].y);
        }

        const hw = halfWidths[i];
        const inner = {
          x: curr.x + nx * hw,
          y: curr.y + ny * hw,
        };
        const outer = {
          x: curr.x - nx * hw,
          y: curr.y - ny * hw,
        };

        minX = Math.min(minX, inner.x, outer.x);
        maxX = Math.max(maxX, inner.x, outer.x);
        minY = Math.min(minY, inner.y, outer.y);
        maxY = Math.max(maxY, inner.y, outer.y);

        this.points.push({
          x: curr.x,
          y: curr.y,
          tx,
          ty,
          nx,
          ny,
          dist: accumDist,
          progress: i / count,
          halfWidth: hw,
          zone: zoneMeta[i],
        });
        this.innerEdge.push(inner);
        this.outerEdge.push(outer);
      }

      const last = raw[count - 1];
      const first = raw[0];
      this.totalLength = accumDist + Math.hypot(first.x - last.x, first.y - last.y);

      this.bounds = {
        minX,
        maxX,
        minY,
        maxY,
        centerX: (minX + maxX) * 0.5,
        centerY: (minY + maxY) * 0.5,
        width: Math.max(1, maxX - minX),
        height: Math.max(1, maxY - minY),
      };

      this.checkpoints = [];
      if (this.level.requiresCheckpoints && this.points.length > 0) {
        const cpFracs = [0.25, 0.50, 0.75];
        for (let c = 0; c < cpFracs.length; c += 1) {
          const idx = Math.floor(cpFracs[c] * this.points.length) % this.points.length;
          const pt = this.points[idx];
          this.checkpoints.push({
            id: c + 1,
            frac: cpFracs[c],
            index: idx,
            x: pt.x,
            y: pt.y,
            tx: pt.tx,
            ty: pt.ty,
            nx: pt.nx,
            ny: pt.ny,
            halfWidth: pt.halfWidth || this.roadHalfWidth,
          });
        }
      }
    }

    buildCachedPaths() {
      if (typeof Path2D === "undefined") {
        this.roadPath = null;
        this.innerPath = null;
        this.outerPath = null;
        this.centerPath = null;
        return;
      }

      const makeClosedPath = (pts) => {
        const p = new Path2D();
        p.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i += 1) {
          p.lineTo(pts[i].x, pts[i].y);
        }
        p.closePath();
        return p;
      };

      this.innerPath = makeClosedPath(this.innerEdge);
      this.outerPath = makeClosedPath(this.outerEdge);
      this.centerPath = makeClosedPath(this.points);

      const road = new Path2D();
      road.moveTo(this.outerEdge[0].x, this.outerEdge[0].y);
      for (let i = 1; i < this.outerEdge.length; i += 1) {
        road.lineTo(this.outerEdge[i].x, this.outerEdge[i].y);
      }
      road.closePath();
      road.moveTo(this.innerEdge[0].x, this.innerEdge[0].y);
      for (let i = this.innerEdge.length - 1; i >= 0; i -= 1) {
        road.lineTo(this.innerEdge[i].x, this.innerEdge[i].y);
      }
      road.closePath();
      this.roadPath = road;
    }

    getSpawnPose() {
      const idx = clamp(this.level.spawnIndex ?? 4, 0, this.points.length - 1);
      const p = this.points[idx];
      return {
        x: p.x,
        y: p.y,
        angle: Math.atan2(p.ty, p.tx),
        trackIndex: idx,
      };
    }

    createEnergyCollectibles(difficultyProfile = DIFFICULTY_PROFILES.normal) {
      const orbs = [];
      const count = this.level.energyOrbCount;
      const n = this.points.length;
      const maxSpread = this.roadHalfWidth - 28;
      const lateralSpread = clamp(
        this.roadHalfWidth * 0.44 * difficultyProfile.lateralSpreadMult,
        0,
        maxSpread
      );

      for (let i = 0; i < count; i += 1) {
        const idx = Math.floor(((i + 0.65) / count) * n) % n;
        const pt = this.points[idx];
        let lateralPattern = 0;
        if (this.level.routeStyle === "pulse") {
          // Triple-frequency chicane drift pulse rhythm
          lateralPattern = Math.sin((i / count) * Math.PI * 6) * lateralSpread;
        } else if (this.level.routeStyle === "storm") {
          // Lightning switchback zigzag racing line
          const sign = i % 2 === 0 ? 1 : -1;
          lateralPattern = sign * lateralSpread * ((i % 3) === 0 ? 0.45 : 1.0);
        } else if (this.level.routeStyle === "eclipse") {
          // Orbital corona inner/outer apex weaving route
          lateralPattern =
            Math.cos((i / count) * Math.PI * 3) *
            lateralSpread *
            (i % 2 === 0 ? 1.0 : 0.65);
        } else {
          lateralPattern =
            i % 3 === 0 ? 0 : i % 2 === 0 ? lateralSpread : -lateralSpread;
        }

        const localHalf = pt.halfWidth || this.roadHalfWidth;
        const localMaxSpread = Math.max(12, localHalf - 28);
        const clampedLateral = clamp(lateralPattern, -localMaxSpread, localMaxSpread);

        const ox = pt.x + pt.nx * clampedLateral;
        const oy = pt.y + pt.ny * clampedLateral;
        orbs.push({
          id: i,
          x: ox,
          y: oy,
          baseX: ox,
          baseY: oy,
          radius: 14,
          active: true,
          respawnTimer: 0,
          pulsePhase: i * 0.75,
        });
      }
      return orbs;
    }

    /**
     * Places staggered, balanced power-up pads around the circuit without
     * overlapping Energy Core spawn indices.
     */
    createPowerUps() {
      const types = this.level.hasObstacles
        ? ["shield", "multiplier", "magnet", "speed"]
        : ["multiplier", "magnet", "speed"];
      const count = types.length;
      const n = this.points.length;
      const powerUps = [];

      for (let i = 0; i < count; i += 1) {
        const frac = (i + 0.38) / count;
        const idx = Math.floor(frac * n) % n;
        const pt = this.points[idx];
        const side = i % 2 === 0 ? -1 : 1;
        const localHalf = pt.halfWidth || this.roadHalfWidth;
        const offset = side * Math.min(34, localHalf * 0.28);
        const typeCfg = POWER_UP_TYPES[types[i]];

        powerUps.push({
          id: i,
          type: typeCfg.id,
          x: pt.x + pt.nx * offset,
          y: pt.y + pt.ny * offset,
          radius: 17,
          active: true,
          respawnTimer: 0,
          pulsePhase: i * 1.4,
        });
      }
      return powerUps;
    }

    /**
     * Creates optional high-risk Storm-Energy collectibles on Cyberstorm tracks.
     */
    createStormBonusOrbs() {
      if (!this.level.cyberstormZones) {
        return [];
      }
      const n = this.points.length;
      const placements = [
        { frac: 0.25, side: 1 },
        { frac: 0.34, side: -1 },
        { frac: 0.65, side: 1 },
        { frac: 0.92, side: -1 },
      ];
      return placements.map((cfg, idx) => {
        const pt = this.points[Math.floor(cfg.frac * n) % n];
        const localHalf = pt.halfWidth || this.roadHalfWidth;
        const offset = cfg.side * Math.max(16, (localHalf - 28) * 0.72);
        return {
          id: idx,
          x: pt.x + pt.nx * offset,
          y: pt.y + pt.ny * offset,
          radius: 15,
          active: true,
          respawnTimer: 0,
          pulsePhase: idx * 1.15,
        };
      });
    }

    createObstacles() {
      if (!this.level.hasObstacles) {
        return [];
      }

      const n = this.points.length;
      let configs;

      if (this.level.index === 2) {
        // Level 3 (Pulse Circuit): 9 rhythmic twin-phase pulse gates and apex drones (clear of spawn)
        configs = [
          { frac: 0.12, type: "sweeper", kind: "pulse_gate", speed: 2.15, phase: 0.0, halfW: 26, halfH: 12 },
          { frac: 0.22, type: "sweeper", kind: "pulse_gate", speed: 2.15, phase: Math.PI, halfW: 26, halfH: 12 },
          { frac: 0.33, type: "patrol", kind: "pulse_drone", speed: 1.45, phase: 0.5, span: 12, halfW: 20, halfH: 14 },
          { frac: 0.44, type: "sweeper", kind: "pulse_gate", speed: 2.45, phase: 1.1, halfW: 28, halfH: 12 },
          { frac: 0.54, type: "sweeper", kind: "pulse_gate", speed: 2.45, phase: 4.24, halfW: 26, halfH: 12 },
          { frac: 0.65, type: "patrol", kind: "pulse_drone", speed: 1.55, phase: 2.0, span: 13, halfW: 20, halfH: 14 },
          { frac: 0.76, type: "sweeper", kind: "pulse_gate", speed: 2.55, phase: 0.9, halfW: 28, halfH: 12 },
          { frac: 0.85, type: "sweeper", kind: "pulse_gate", speed: 2.55, phase: 4.04, halfW: 28, halfH: 12 },
          { frac: 0.93, type: "patrol", kind: "pulse_drone", speed: 1.4, phase: 3.1, span: 10, halfW: 20, halfH: 14 },
        ];
      } else if (this.level.index === 3) {
        // Level 4 (Cyberstorm Run): 10 electrical barriers & storm-energy hazards strictly outside safe zones
        configs = [
          { frac: 0.14, type: "sweeper", kind: "electric_barrier", speed: 2.15, phase: 0.1, halfW: 25, halfH: 11 },
          { frac: 0.21, type: "sweeper", kind: "electric_barrier", speed: 2.25, phase: 2.6, halfW: 24, halfH: 11 },
          { frac: 0.29, type: "patrol", kind: "storm_anomaly", speed: 1.55, phase: 0.6, span: 11, halfW: 19, halfH: 19 },
          { frac: 0.37, type: "sweeper", kind: "electric_barrier", speed: 2.45, phase: 1.4, halfW: 24, halfH: 11 },
          { frac: 0.42, type: "sweeper", kind: "electric_barrier", speed: 2.35, phase: 3.9, halfW: 25, halfH: 11 },
          { frac: 0.58, type: "patrol", kind: "storm_anomaly", speed: 1.6, phase: 2.1, span: 12, halfW: 19, halfH: 19 },
          { frac: 0.66, type: "sweeper", kind: "electric_barrier", speed: 2.55, phase: 0.8, halfW: 24, halfH: 11 },
          { frac: 0.73, type: "sweeper", kind: "electric_barrier", speed: 2.45, phase: 4.1, halfW: 24, halfH: 11 },
          { frac: 0.89, type: "patrol", kind: "storm_anomaly", speed: 1.5, phase: 1.4, span: 9, halfW: 19, halfH: 19 },
          { frac: 0.93, type: "sweeper", kind: "electric_barrier", speed: 2.3, phase: 5.0, halfW: 25, halfH: 11 },
        ];
      } else if (this.level.index === 4) {
        // Level 5 (Eclipse Overdrive): 12 championship corona sweepers and eclipse sentinels
        configs = [
          { frac: 0.11, type: "sweeper", kind: "corona_sweeper", speed: 2.5, phase: 0.0, halfW: 26, halfH: 12 },
          { frac: 0.18, type: "sweeper", kind: "corona_sweeper", speed: 2.6, phase: Math.PI * 0.85, halfW: 26, halfH: 12 },
          { frac: 0.25, type: "patrol", kind: "eclipse_sentinel", speed: 1.7, phase: 0.4, span: 11, halfW: 20, halfH: 15 },
          { frac: 0.33, type: "sweeper", kind: "corona_sweeper", speed: 2.8, phase: 1.8, halfW: 28, halfH: 12 },
          { frac: 0.41, type: "sweeper", kind: "corona_sweeper", speed: 2.75, phase: 4.2, halfW: 26, halfH: 12 },
          { frac: 0.49, type: "patrol", kind: "eclipse_sentinel", speed: 1.8, phase: 2.2, span: 13, halfW: 20, halfH: 15 },
          { frac: 0.57, type: "sweeper", kind: "corona_sweeper", speed: 2.9, phase: 0.7, halfW: 28, halfH: 12 },
          { frac: 0.65, type: "sweeper", kind: "corona_sweeper", speed: 2.85, phase: 3.8, halfW: 28, halfH: 12 },
          { frac: 0.73, type: "patrol", kind: "eclipse_sentinel", speed: 1.7, phase: 1.2, span: 12, halfW: 20, halfH: 15 },
          { frac: 0.80, type: "sweeper", kind: "corona_sweeper", speed: 2.75, phase: 2.6, halfW: 26, halfH: 12 },
          { frac: 0.87, type: "sweeper", kind: "corona_sweeper", speed: 2.65, phase: 5.2, halfW: 26, halfH: 12 },
          { frac: 0.92, type: "patrol", kind: "eclipse_sentinel", speed: 1.75, phase: 3.7, span: 10, halfW: 20, halfH: 15 },
        ];
      } else {
        // Level 2 original 7-blocker arrangement preserved unchanged
        configs = [
          { frac: 0.14, type: "sweeper", speed: 1.9, phase: 0.0, halfW: 26, halfH: 12 },
          { frac: 0.27, type: "sweeper", speed: 2.3, phase: 1.4, halfW: 28, halfH: 12 },
          { frac: 0.41, type: "patrol", speed: 1.25, phase: 0.5, span: 12, halfW: 22, halfH: 13 },
          { frac: 0.54, type: "sweeper", speed: 2.5, phase: 2.2, halfW: 28, halfH: 12 },
          { frac: 0.67, type: "sweeper", speed: 2.1, phase: 3.6, halfW: 26, halfH: 12 },
          { frac: 0.79, type: "patrol", speed: 1.4, phase: 1.9, span: 14, halfW: 22, halfH: 13 },
          { frac: 0.91, type: "sweeper", speed: 2.4, phase: 4.5, halfW: 28, halfH: 12 },
        ];
      }

      return configs.map((cfg, idx) => {
        const baseIdx = Math.floor(cfg.frac * n) % n;
        const pt = this.points[baseIdx];
        const amp = Math.max(18, (pt.halfWidth || this.roadHalfWidth) - 32);
        return {
          id: idx,
          type: cfg.type,
          kind: cfg.kind || "blocker",
          baseIdx,
          speed: cfg.speed,
          phase: cfg.phase,
          span: cfg.span || 0,
          halfW: cfg.halfW,
          halfH: cfg.halfH,
          railX0: pt.x - pt.nx * amp,
          railY0: pt.y - pt.ny * amp,
          railX1: pt.x + pt.nx * amp,
          railY1: pt.y + pt.ny * amp,
          x: pt.x,
          y: pt.y,
          angle: Math.atan2(pt.ny, pt.nx),
          trail: [],
          trailHead: 0,
        };
      });
    }

    createTutorialObstacles() {
      const n = this.points.length;
      const configs = [
        { frac: 0.36, type: "sweeper", speed: 1.5, phase: 0.0, halfW: 24, halfH: 11 },
        { frac: 0.72, type: "sweeper", speed: 1.7, phase: 1.8, halfW: 24, halfH: 11 },
      ];

      return configs.map((cfg, idx) => {
        const baseIdx = Math.floor(cfg.frac * n) % n;
        const pt = this.points[baseIdx];
        return {
          id: idx,
          type: cfg.type,
          baseIdx,
          speed: cfg.speed,
          phase: cfg.phase,
          span: 0,
          halfW: cfg.halfW,
          halfH: cfg.halfH,
          x: pt.x,
          y: pt.y,
          angle: Math.atan2(pt.ny, pt.nx),
          trail: [],
          trailHead: 0,
        };
      });
    }

    createSurvivalObstacles() {
      if (this.level.hasObstacles) {
        return this.createObstacles();
      }
      const n = this.points.length;
      const configs = [
        { frac: 0.18, type: "sweeper", speed: 1.9, phase: 0.0, halfW: 25, halfH: 12 },
        { frac: 0.36, type: "sweeper", speed: 2.2, phase: 1.3, halfW: 26, halfH: 12 },
        { frac: 0.54, type: "patrol", speed: 1.35, phase: 0.7, span: 10, halfW: 22, halfH: 12 },
        { frac: 0.72, type: "sweeper", speed: 2.3, phase: 2.5, halfW: 26, halfH: 12 },
        { frac: 0.88, type: "patrol", speed: 1.4, phase: 1.9, span: 10, halfW: 22, halfH: 12 },
      ];
      return configs.map((cfg, idx) => {
        const baseIdx = Math.floor(cfg.frac * n) % n;
        const pt = this.points[baseIdx];
        const amp = Math.max(18, (pt.halfWidth || this.roadHalfWidth) - 32);
        return {
          id: idx,
          type: cfg.type,
          kind: cfg.kind || "blocker",
          baseIdx,
          speed: cfg.speed,
          phase: cfg.phase,
          span: cfg.span || 0,
          halfW: cfg.halfW,
          halfH: cfg.halfH,
          railX0: pt.x - pt.nx * amp,
          railY0: pt.y - pt.ny * amp,
          railX1: pt.x + pt.nx * amp,
          railY1: pt.y + pt.ny * amp,
          x: pt.x,
          y: pt.y,
          angle: Math.atan2(pt.ny, pt.nx),
          trail: [],
          trailHead: 0,
        };
      });
    }

    updateObstacles(obstacles, time, speedMult = 1.0) {
      const n = this.points.length;
      const sweepAmplitude = this.roadHalfWidth - 36;
      const effectiveTime = time * speedMult;

      for (let i = 0; i < obstacles.length; i += 1) {
        const obs = obstacles[i];

        // Reuse trail nodes without per-frame allocations
        if (obs.trail.length < 6) {
          obs.trail.push({ x: obs.x, y: obs.y });
        } else {
          const recycled = obs.trail[obs.trailHead];
          recycled.x = obs.x;
          recycled.y = obs.y;
          obs.trailHead = (obs.trailHead + 1) % 6;
        }

        if (obs.type === "sweeper") {
          const pt = this.points[obs.baseIdx];
          const localAmp = Math.max(18, (pt.halfWidth || this.roadHalfWidth) - 32);
          const offset = Math.sin(effectiveTime * obs.speed + obs.phase) * localAmp;
          obs.x = pt.x + pt.nx * offset;
          obs.y = pt.y + pt.ny * offset;
          obs.angle = Math.atan2(pt.ty, pt.tx);
        } else {
          const deltaIdx = Math.sin(effectiveTime * obs.speed + obs.phase) * obs.span;
          const idxFloat = (obs.baseIdx + deltaIdx + n) % n;
          const idxA = Math.floor(idxFloat);
          const idxB = (idxA + 1) % n;
          const frac = idxFloat - idxA;
          const pA = this.points[idxA];
          const pB = this.points[idxB];

          const cx = pA.x + (pB.x - pA.x) * frac;
          const cy = pA.y + (pB.y - pA.y) * frac;
          const localHalf = pA.halfWidth || this.roadHalfWidth;
          const laneWeave =
            Math.cos(effectiveTime * obs.speed * 1.4 + obs.phase) *
            Math.max(16, localHalf * 0.42);
          obs.x = cx + pA.nx * laneWeave;
          obs.y = cy + pA.ny * laneWeave;
          obs.angle = Math.atan2(pA.ty, pA.tx);
        }
      }
    }

    /**
     * Projects (x, y) onto the closest centerline segment using a scratch object
     * to avoid per-frame allocations.
     */
    findClosestPoint(x, y, hintIndex = -1) {
      const pts = this.points;
      const n = pts.length;
      const out = this._closestScratch;
      let bestDistSq = Infinity;
      let found = false;

      const testSegment = (i) => {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const abx = b.x - a.x;
        const aby = b.y - a.y;
        const abLenSq = abx * abx + aby * aby || 1;
        const t = clamp(((x - a.x) * abx + (y - a.y) * aby) / abLenSq, 0, 1);

        const cx = a.x + abx * t;
        const cy = a.y + aby * t;
        const dx = x - cx;
        const dy = y - cy;
        const distSq = dx * dx + dy * dy;

        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          found = true;
          out.index = i;
          out.progress = (i + t) / n;
          out.cx = cx;
          out.cy = cy;
          out.dx = dx;
          out.dy = dy;
        }
      };

      if (hintIndex >= 0 && hintIndex < n) {
        const windowRadius = 24;
        for (let offset = -windowRadius; offset <= windowRadius; offset += 1) {
          testSegment((hintIndex + offset + n) % n);
        }
      }

      if (!found || bestDistSq > (this.roadHalfWidth * 0.95) ** 2) {
        bestDistSq = Infinity;
        for (let i = 0; i < n; i += 1) {
          testSegment(i);
        }
      }

      if (!found) {
        return null;
      }

      out.dist = Math.sqrt(bestDistSq);
      return out;
    }

    /**
     * Generates deterministic off-track environmental props across visual depth layers.
     * Kept separate from track boundary and obstacle collision geometry.
     */
    buildEnvironmentDecor() {
      const level = this.level;
      const env = level.environment || "neon";
      const n = this.points.length;
      let seed = (level.index + 1) * 7919 + 104729;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      const occupied = [];
      const isOffTrackAndFree = (x, y, trackClearance, radius) => {
        const hit = this.findClosestPoint(x, y, -1);
        if (!hit || hit.dist < this.roadHalfWidth + trackClearance) {
          return false;
        }
        for (let i = 0; i < occupied.length; i += 1) {
          const item = occupied[i];
          const minSep = item.r + radius;
          const dx = x - item.x;
          const dy = y - item.y;
          if (dx * dx + dy * dy < minSep * minSep) {
            return false;
          }
        }
        return true;
      };

      // Layer 0: Deep Parallax Megastructures
      const skyCount = level.singleScreen ? 16 : 26;
      const padX = level.singleScreen ? 460 : 780;
      const padY = level.singleScreen ? 360 : 720;
      const spanW = this.bounds.width + padX * 2;
      const spanH = this.bounds.height + padY * 2;
      for (let i = 0; i < skyCount; i += 1) {
        const sx = this.bounds.minX - padX + rand() * spanW;
        const sy = this.bounds.minY - padY + rand() * spanH;
        this.decor.skyTowers.push({
          x: sx,
          y: sy,
          w: 75 + rand() * 115,
          h: 75 + rand() * 115,
          rot: (rand() - 0.5) * 0.35,
          beaconPhase: rand() * Math.PI * 2,
          windowCols: 3 + Math.floor(rand() * 3),
          windowRows: 3 + Math.floor(rand() * 3),
          accentColor: i % 2 === 0 ? level.accentPrimary : level.accentSecondary,
        });
      }

      // Layer 1: Animated Roadside Light Panels (recessed along outer/inner shoulders)
      const panelStep = level.singleScreen ? 12 : 11;
      const panelStyle =
        env === "training"
          ? "chevron"
          : env === "pulse"
            ? "wave"
            : env === "eclipse"
              ? "conduit"
              : "equalizer";
      for (let i = 4; i < n - 3; i += panelStep) {
        const pt = this.points[i];
        const side = Math.floor(i / panelStep) % 2 === 0 ? 1 : -1;
        const offset = this.roadHalfWidth + 24;
        const px = pt.x + pt.nx * offset * side;
        const py = pt.y + pt.ny * offset * side;
        const hit = this.findClosestPoint(px, py, -1);
        if (!hit || hit.dist < this.roadHalfWidth + 16) continue;
        this.decor.lightPanels.push({
          x: px,
          y: py,
          angle: Math.atan2(pt.ty, pt.tx) + (side < 0 ? Math.PI : 0),
          len: 44,
          thick: 11,
          style: panelStyle,
          phase: i * 0.45,
          colorPrimary: side > 0 ? level.accentPrimary : level.accentSecondary,
          colorSecondary: level.driftAccent,
        });
      }

      // Layer 2: Futuristic Buildings & Environmental Structures
      const slogansByEnv = {
        training: ["DRIFT // LAB", "APEX LINE", "NITRO 100%", "G0051 // 01"],
        neon: ["NEON CORP", "CYBER TURBO", "HYPER DRIFT", "SYNTH 2099", "SECTOR // 02"],
        pulse: ["PULSE // SYNC", "HYPER FLOW", "VECTOR PRO", "CHICANE // 03", "SECTOR // 03"],
        storm: ["CYBERSTORM", "ION SURGE", "STORM // 04", "GRIP WARN", "APEX RAIN"],
        eclipse: ["ECLIPSE // 05", "OVERDRIVE", "CORONA // MAX", "SOLAR 9000", "APEX FINALE"],
      };
      const holoTypesByEnv = {
        training: ["ring", "cube"],
        neon: ["prism", "ring"],
        pulse: ["diamond", "prism"],
        storm: ["ring", "diamond"],
        eclipse: ["corona", "diamond"],
      };

      const bArchetypes =
        env === "training"
          ? ["hangar", "pylon"]
          : env === "pulse"
            ? ["spire", "array"]
            : env === "storm"
              ? ["tower", "capacitor"]
              : env === "eclipse"
                ? ["silo", "capacitor"]
                : ["tower", "helipad"];

      const placeShoulderProp = (baseIdx, preferredSide, distOut, trackClearance, radius) => {
        const shifts = [0, 2, -2, 4];
        const sides = [preferredSide, -preferredSide];
        for (let s = 0; s < shifts.length; s += 1) {
          const pt = this.points[(baseIdx + shifts[s] + n) % n];
          for (let sd = 0; sd < sides.length; sd += 1) {
            const side = sides[sd];
            const px = pt.x + pt.nx * distOut * side;
            const py = pt.y + pt.ny * distOut * side;
            if (isOffTrackAndFree(px, py, trackClearance, radius)) {
              return { pt, side, x: px, y: py };
            }
          }
        }
        return null;
      };

      // Layer 5A: Animated Roadside Neon Advertisements
      const adSlogans = slogansByEnv[env] || slogansByEnv.neon;
      const billboardCount = level.singleScreen ? 4 : 9;
      const adStride = Math.max(8, Math.floor(n / billboardCount));
      for (let i = 0; i < billboardCount; i += 1) {
        const idx = (i * adStride + 9) % n;
        const spot = placeShoulderProp(idx, i % 2 === 0 ? -1 : 1, this.roadHalfWidth + 52, 34, 36);
        if (!spot) continue;

        occupied.push({ x: spot.x, y: spot.y, r: 36 });
        this.decor.billboards.push({
          x: spot.x,
          y: spot.y,
          angle: Math.atan2(spot.pt.ty, spot.pt.tx) + (spot.side < 0 ? 0 : Math.PI),
          halfW: 34,
          halfH: 13,
          side: spot.side,
          text: adSlogans[i % adSlogans.length],
          primaryColor: i % 2 === 0 ? level.accentPrimary : level.driftAccent,
          secondaryColor: level.accentSecondary,
          phase: i * 1.1,
        });
      }

      // Layer 5B: Decorative Holographic Objects
      const holoKinds = holoTypesByEnv[env] || holoTypesByEnv.neon;
      const holoCount = level.singleScreen ? 5 : 10;
      const holoStride = Math.max(7, Math.floor(n / holoCount));
      for (let i = 0; i < holoCount; i += 1) {
        const idx = (i * holoStride + Math.floor(holoStride * 0.5)) % n;
        const spot = placeShoulderProp(idx, i % 2 === 0 ? 1 : -1, this.roadHalfWidth + 46, 26, 26);
        if (!spot) continue;

        occupied.push({ x: spot.x, y: spot.y, r: 26 });
        this.decor.holograms.push({
          x: spot.x,
          y: spot.y,
          radius: 17 + (i % 3) * 3,
          kind: holoKinds[i % holoKinds.length],
          color: i % 2 === 0 ? level.accentPrimary : level.accentSecondary,
          altColor: level.driftAccent,
          phase: i * 0.9,
        });
      }

      // Layer 2: Futuristic Buildings & Environmental Structures
      const buildingTarget = level.singleScreen ? 16 : 30;
      let attempts = 0;
      while (this.decor.buildings.length < buildingTarget && attempts < 240) {
        attempts += 1;
        const ptIdx = Math.floor(rand() * n);
        const pt = this.points[ptIdx];
        const side = rand() < 0.72 ? -1 : 1;
        const w = 52 + rand() * 58;
        const h = 48 + rand() * 56;
        const radius = Math.hypot(w * 0.5, h * 0.5);
        const distOut = this.roadHalfWidth + radius + 54 + rand() * (level.singleScreen ? 85 : 175);
        const bx = pt.x + pt.nx * distOut * side;
        const by = pt.y + pt.ny * distOut * side;

        if (!isOffTrackAndFree(bx, by, radius + 34, radius + 14)) continue;

        occupied.push({ x: bx, y: by, r: radius + 14 });
        this.decor.buildings.push({
          x: bx,
          y: by,
          w,
          h,
          heightFactor: 0.045 + rand() * 0.045,
          angle: Math.atan2(pt.ty, pt.tx) + (rand() < 0.5 ? 0 : Math.PI * 0.5),
          archetype: bArchetypes[this.decor.buildings.length % bArchetypes.length],
          accentColor:
            this.decor.buildings.length % 2 === 0
              ? level.accentPrimary
              : level.accentSecondary,
          secondaryColor: level.driftAccent,
          phase: rand() * Math.PI * 2,
          winRows: 2 + Math.floor(rand() * 3),
          winCols: 2 + Math.floor(rand() * 3),
        });
      }
    }
  }

  /**
   * Top-down neon racing car with smooth physics, arcade drifting,
   * boundary clamping, and obstacle collision support.
   */
  class NeonCar {
    constructor(track) {
      this.track = track;
      this.radius = 17;
      this.length = 46;
      this.width = 24;
      this.wheelPositions = [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ];
      this.reset(track);
    }

    reset(track = this.track) {
      this.track = track;
      const spawn = this.track.getSpawnPose();
      this.x = spawn.x;
      this.y = spawn.y;
      this.angle = spawn.angle;
      this.vx = 0;
      this.vy = 0;
      this.angularVel = 0;

      this.speed = 0;
      this.forwardSpeed = 0;
      this.lateralSpeed = 0;

      this.isDrifting = false;
      this.driftIntensity = 0;
      this.driftScoreBuffer = 0;
      this.driftDuration = 0;
      this.isBoosting = false;
      this.isBraking = false;
      this.wallFlash = 0;
      this.invulnTimer = 0;

      this.trackIndex = spawn.trackIndex;
      this.progress = spawn.trackIndex / this.track.points.length;
      this.prevProgress = this.progress;
      this.currentZone = "normal";
      this.updateRearWheelPositions();
    }

    updateRearWheelPositions() {
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      const rx = -sin;
      const ry = cos;
      const rearOffset = -15;
      const halfTrack = 10;

      this.wheelPositions[0].x = this.x + cos * rearOffset + rx * halfTrack;
      this.wheelPositions[0].y = this.y + sin * rearOffset + ry * halfTrack;
      this.wheelPositions[1].x = this.x + cos * rearOffset - rx * halfTrack;
      this.wheelPositions[1].y = this.y + sin * rearOffset - ry * halfTrack;
      return this.wheelPositions;
    }

    update(
      dt,
      input,
      sim,
      callbacks,
      difficulty = DIFFICULTY_PROFILES.normal,
      weather = WEATHER_PROFILES.dry
    ) {
      const throttle = input.isAccelerating() ? 1 : 0;
      const brake = input.isBraking() ? 1 : 0;
      const steerInput = input.getSteerAxis();
      const wantBoost = input.isBoosting();

      this.isBraking = brake > 0;
      this.wallFlash = Math.max(0, this.wallFlash - dt * 3.5);
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);

      this.isBoosting =
        (wantBoost || (sim && sim.overdriveState === "active")) &&
        (sim.boostEnergy > 0.5 || (sim && sim.overdriveState === "active"));
      if (this.isBoosting && (!sim || sim.overdriveState !== "active")) {
        sim.boostEnergy = Math.max(0, sim.boostEnergy - 24 * dt);
        if (sim.boostEnergy <= 0) {
          this.isBoosting = false;
        }
      }

      const prevFx = Math.cos(this.angle);
      const prevFy = Math.sin(this.angle);
      const prevForwardSpeed = this.vx * prevFx + this.vy * prevFy;

      const absPrevForward = Math.abs(prevForwardSpeed);
      const steerFactor =
        absPrevForward < 8 ? 0 : Math.min(1, 0.36 + (absPrevForward / 180) * 0.64);
      const reverseSign = prevForwardSpeed >= -10 ? 1 : -1;

      const initiatingSlide =
        prevForwardSpeed > 240 &&
        Math.abs(steerInput) > 0.35 &&
        (prevForwardSpeed > 265 || brake > 0 || Math.abs(this.lateralSpeed) > 85);

      const targetTurnRate =
        steerInput *
        steerFactor *
        reverseSign *
        (initiatingSlide ? 3.45 : 2.85) *
        difficulty.steerAssistMult *
        weather.steerMult;

      this.angularVel +=
        (targetTurnRate - this.angularVel) * Math.min(1, 14 * dt);
      this.angle += this.angularVel * dt;

      const fx = Math.cos(this.angle);
      const fy = Math.sin(this.angle);
      const rx = -fy;
      const ry = fx;

      let forwardSpeed = this.vx * fx + this.vy * fy;
      let lateralSpeed = this.vx * rx + this.vy * ry;

      const activePowerId = sim && sim.activePowerUp ? sim.activePowerUp.id : "";
      const hasSpeedSurge = activePowerId === "speed";
      const inOverdrive = Boolean(sim && sim.overdriveState === "active");
      const scoreMult =
        (activePowerId === "multiplier" ? 2 : 1) * (inOverdrive ? 2 : 1);

      if (throttle > 0) {
        forwardSpeed += (hasSpeedSurge ? 900 : 700) * dt;
      }
      if (this.isBoosting) {
        forwardSpeed += 540 * dt;
      }

      const zoneBrakeMult =
        this.currentZone === "wet"
          ? 0.94
          : this.currentZone === "safe"
            ? 1.04
            : 1.0;

      if (brake > 0) {
        if (forwardSpeed > 25) {
          forwardSpeed = Math.max(0, forwardSpeed - 980 * weather.brakeMult * zoneBrakeMult * dt);
        } else {
          forwardSpeed = Math.max(-190, forwardSpeed - 340 * weather.brakeMult * zoneBrakeMult * dt);
        }
      }

      if (throttle === 0 && !this.isBoosting) {
        forwardSpeed *= Math.exp(-1.4 * dt);
      }

      const overdriveSpeedMult = inOverdrive ? 1.18 : 1.0;
      const maxForwardSpeed =
        (hasSpeedSurge
          ? this.isBoosting
            ? 860
            : 670
          : this.isBoosting
            ? 790
            : 540) * overdriveSpeedMult;
      if (forwardSpeed > maxForwardSpeed) {
        forwardSpeed -= (forwardSpeed - maxForwardSpeed) * Math.min(1, 5.5 * dt);
      }

      const zoneGripMult =
        this.currentZone === "wet"
          ? 0.88
          : this.currentZone === "safe"
            ? 1.06
            : 1.0;
      const overdriveGripMult = inOverdrive ? 1.24 : 1.0;
      const baseLateralGrip = initiatingSlide ? 3.1 : steerInput === 0 ? 11.5 : 10.5;
      const lateralGrip =
        baseLateralGrip *
        difficulty.gripAssistMult *
        weather.gripMult *
        zoneGripMult *
        overdriveGripMult;
      lateralSpeed *= Math.exp(-lateralGrip * dt);

      const maxLateral = Math.max(85, Math.abs(forwardSpeed) * 0.68);
      lateralSpeed = clamp(lateralSpeed, -maxLateral, maxLateral);

      this.vx = fx * forwardSpeed + rx * lateralSpeed;
      this.vy = fy * forwardSpeed + ry * lateralSpeed;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.forwardSpeed = forwardSpeed;
      this.lateralSpeed = lateralSpeed;
      this.speed = Math.hypot(this.vx, this.vy);

      const slipRatio = Math.abs(lateralSpeed) / Math.max(1, this.speed);
      this.isDrifting =
        forwardSpeed > 180 && Math.abs(lateralSpeed) > 85 && slipRatio > 0.22;
      this.driftIntensity = this.isDrifting
        ? clamp((Math.abs(lateralSpeed) - 65) / 165, 0.15, 1)
        : 0;

      if (this.isDrifting) {
        this.driftDuration += dt;
        const chainMult = sim && sim.gameMode === "endless_drift" ? sim.driftChain || 1 : 1;
        const ptsPerSec =
          135 * (0.6 + this.driftIntensity * 0.8) * scoreMult * chainMult;
        const gained = ptsPerSec * dt;
        this.driftScoreBuffer += gained;
        sim.score += gained;
        sim.levelScore += gained;
        if (sim && sim.gameMode === "endless_drift") {
          sim.driftScoreTotal = (sim.driftScoreTotal || 0) + gained;
        }
      } else {
        if (this.driftDuration > 0.35 && this.driftScoreBuffer >= 12) {
          callbacks.onDriftFinished(Math.round(this.driftScoreBuffer), this.x, this.y);
        }
        this.driftDuration = 0;
        this.driftScoreBuffer = 0;
      }

      this.resolveTrackBoundary(callbacks, difficulty.wallBounceDamping);
    }

    resolveTrackBoundary(callbacks, wallDamping = 0.86) {
      const closest = this.track.findClosestPoint(
        this.x,
        this.y,
        this.trackIndex
      );
      if (!closest) return;

      this.trackIndex = closest.index;
      this.prevProgress = this.progress;
      this.progress = closest.progress;

      const curPt = this.track.points[closest.index];
      this.currentZone = (curPt && curPt.zone) || "normal";
      const localHalfWidth = (curPt && curPt.halfWidth) || this.track.roadHalfWidth;
      const maxOffset = localHalfWidth - this.radius;
      if (closest.dist > maxOffset && closest.dist > 0.0001) {
        const outX = closest.dx / closest.dist;
        const outY = closest.dy / closest.dist;

        this.x = closest.cx + outX * maxOffset;
        this.y = closest.cy + outY * maxOffset;

        const outwardVel = this.vx * outX + this.vy * outY;
        if (outwardVel > 0) {
          const restitution = 0.25;
          this.vx -= (1 + restitution) * outwardVel * outX;
          this.vy -= (1 + restitution) * outwardVel * outY;
          this.vx *= wallDamping;
          this.vy *= wallDamping;

          if (outwardVel > 85) {
            this.wallFlash = 1;
            if (callbacks && callbacks.onWallImpact) {
              callbacks.onWallImpact(
                this.x + outX * this.radius,
                this.y + outY * this.radius
              );
            }
          }
        }
      }
    }
  }

  /**
   * Renders Level 1 single-screen training arena and Level 2 challenge track,
   * moving neon blockers, collectibles, car, particles, and HUD overlays.
   * Caches gradients/sprites to minimize per-frame allocations.
   */
  class CanvasRenderer {
    constructor(canvas, container, track) {
      this.canvas = canvas;
      this.container = container;
      this.track = track;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) {
        throw new Error("Unable to initialize 2D Canvas rendering context.");
      }

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.camera = { x: 0, y: 0, zoom: 0.8 };
      this.resizeObserver = null;
      this.visualSettings = {
        vfxIntensity: 1.0,
        effectsQuality: "high",
        reducedMotion: false,
        highContrastHud: false,
        weatherLightning: true,
        vehicle: { ...DEFAULT_VEHICLE_STYLE },
      };

      // Cached screen-space gradients (rebuilt only on resize)
      this.boostVignetteGrad = null;
      this.collisionVignetteGrad = null;
      this.headlightGrad = null;
      this.fogVignetteGrads = {};

      // Pre-allocated peripheral speed-line pool (zero per-frame allocations)
      this.speedLines = [];
      for (let i = 0; i < 48; i += 1) {
        this.speedLines.push({
          angle: (i / 48) * Math.PI * 2 + (i % 3) * 0.04,
          phase: (i * 0.37) % 1,
          inner: 0.56 + (i % 5) * 0.035,
          len: 0.14 + (i % 4) * 0.045,
          width: 1.1 + (i % 3) * 0.45,
          isMagenta: i % 3 === 0,
        });
      }

      // Pre-allocated screen-space rain drop pool (zero per-frame allocations)
      this.rainPool = [];
      for (let i = 0; i < 96; i += 1) {
        this.rainPool.push({
          nx: (i * 0.61803398875) % 1,
          ny: (i * 0.38196601125) % 1,
          speed: 1.15 + (i % 5) * 0.22,
          len: 14 + (i % 4) * 5,
          alpha: 0.16 + (i % 3) * 0.08,
        });
      }

      this.bindResize();
      this.resize();
      this.buildStaticGradients();
    }

    buildStaticGradients() {
      const ctx = this.ctx;
      const beam = ctx.createLinearGradient(20, 0, 120, 0);
      beam.addColorStop(0, "rgba(0, 245, 255, 0.24)");
      beam.addColorStop(1, "rgba(0, 245, 255, 0)");
      this.headlightGrad = beam;
    }

    rebuildViewportGradients() {
      const w = this.width;
      const h = this.height;
      if (w <= 0 || h <= 0) return;

      const ctx = this.ctx;
      const rInner = Math.min(w, h) * 0.32;
      const rOuter = Math.max(w, h) * 0.74;

      const boostGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        rInner,
        w * 0.5,
        h * 0.5,
        rOuter
      );
      boostGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      boostGrad.addColorStop(1, "rgba(255, 0, 204, 0.22)");
      this.boostVignetteGrad = boostGrad;

      const hitGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.25,
        w * 0.5,
        h * 0.5,
        rOuter
      );
      hitGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      hitGrad.addColorStop(1, "rgba(255, 30, 100, 0.45)");
      this.collisionVignetteGrad = hitGrad;

      // Cache radial atmospheric fog gradients so obstacles/orbs at screen center stay crisp
      this.fogVignetteGrads = {};
      for (const wp of Object.values(WEATHER_PROFILES)) {
        if (wp.fogAlpha <= 0) continue;
        const fg = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          Math.min(w, h) * 0.26,
          w * 0.5,
          h * 0.5,
          rOuter
        );
        fg.addColorStop(0, `rgba(${wp.fogRgb}, 0)`);
        fg.addColorStop(0.55, `rgba(${wp.fogRgb}, ${(wp.fogAlpha * 0.42).toFixed(3)})`);
        fg.addColorStop(1, `rgba(${wp.fogRgb}, ${wp.fogAlpha.toFixed(3)})`);
        this.fogVignetteGrads[wp.id] = fg;
      }
    }

    setTrack(track) {
      this.track = track;
      if (track.level.singleScreen) {
        this.camera.x = track.bounds.centerX;
        this.camera.y = track.bounds.centerY;
      }
    }

    setVisualSettings(settings) {
      const prevQuality = this.visualSettings.effectsQuality;
      this.visualSettings.vfxIntensity = clamp(Number(settings.vfxIntensity), 0, 1);
      this.visualSettings.effectsQuality =
        settings.effectsQuality in EFFECTS_QUALITY_PROFILES
          ? settings.effectsQuality
          : "high";
      this.visualSettings.reducedMotion = Boolean(settings.reducedMotion);
      this.visualSettings.highContrastHud = Boolean(settings.highContrastHud);
      this.visualSettings.weatherLightning =
        settings.weatherLightning === undefined ? true : Boolean(settings.weatherLightning);
      if (settings.vehicle && typeof settings.vehicle === "object") {
        this.visualSettings.vehicle = {
          design:
            settings.vehicle.design in VEHICLE_DESIGNS
              ? settings.vehicle.design
              : DEFAULT_VEHICLE_STYLE.design,
          paint:
            settings.vehicle.paint in VEHICLE_PAINTS
              ? settings.vehicle.paint
              : DEFAULT_VEHICLE_STYLE.paint,
          wheels:
            settings.vehicle.wheels in VEHICLE_WHEELS
              ? settings.vehicle.wheels
              : DEFAULT_VEHICLE_STYLE.wheels,
          glow:
            settings.vehicle.glow in VEHICLE_GLOWS
              ? settings.vehicle.glow
              : DEFAULT_VEHICLE_STYLE.glow,
        };
      }
      if (prevQuality !== this.visualSettings.effectsQuality && this.width > 0) {
        this.resize();
      }
    }

    getQualityProfile() {
      return (
        EFFECTS_QUALITY_PROFILES[this.visualSettings.effectsQuality] ||
        EFFECTS_QUALITY_PROFILES.high
      );
    }

    getEffectiveVfx() {
      const q = this.getQualityProfile();
      const combined = this.visualSettings.vfxIntensity * q.vfxScale;
      return this.visualSettings.reducedMotion ? Math.min(combined, 0.35) : combined;
    }

    getGlowMultiplier() {
      if (this.visualSettings.reducedMotion || this.visualSettings.highContrastHud) {
        return 0;
      }
      const q = this.getQualityProfile();
      return this.visualSettings.vfxIntensity * q.glowMult;
    }

    isInViewport(x, y, margin = 120) {
      const z = Math.max(0.25, this.camera.zoom || 1);
      const halfW = (this.width * 0.5) / z + margin;
      const halfH = (this.height * 0.5) / z + margin;
      return (
        Math.abs(x - this.camera.x) <= halfW &&
        Math.abs(y - this.camera.y) <= halfH
      );
    }

    drawRoundRectPath(ctx, x, y, w, h, r) {
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, w, h, r);
        return;
      }
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.arcTo(x + w, y, x + w, y + rad, rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
      ctx.lineTo(x + rad, y + h);
      ctx.arcTo(x, y + h, x, y + h - rad, rad);
      ctx.lineTo(x, y + rad);
      ctx.arcTo(x, y, x + rad, y, rad);
      ctx.closePath();
    }

    bindResize() {
      const triggerResize = () => this.resize();
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(triggerResize);
        this.resizeObserver.observe(this.container);
      }
      window.addEventListener("resize", triggerResize);
      window.addEventListener("orientationchange", triggerResize);
      if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
        document.addEventListener("fullscreenchange", triggerResize);
      }
      if (window.visualViewport && typeof window.visualViewport.addEventListener === "function") {
        window.visualViewport.addEventListener("resize", triggerResize);
      }
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const targetWidth = Math.max(1, Math.floor(rect.width));
      const targetHeight = Math.max(1, Math.floor(rect.height));
      const rawDpr = window.devicePixelRatio || 1;
      const maxDpr =
        this.visualSettings.effectsQuality === "low"
          ? 1.25
          : targetWidth <= 900 || targetHeight <= 520
            ? 1.5
            : 2;
      const dpr = Math.min(rawDpr, maxDpr);

      if (
        targetWidth === this.width &&
        targetHeight === this.height &&
        dpr === this.dpr
      ) {
        return;
      }

      this.width = targetWidth;
      this.height = targetHeight;
      this.dpr = dpr;

      this.canvas.width = Math.floor(targetWidth * dpr);
      this.canvas.height = Math.floor(targetHeight * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.rebuildViewportGradients();
    }

    updateCamera(car, state, dt, visualTime, replayCtx = null) {
      if (state === GAME_STATES.REPLAY && replayCtx && replayCtx.active) {
        const baseScale = clamp(Math.min(this.width, this.height) / 720, 0.72, 1.08);
        const fitX = (this.width - 48) / this.track.bounds.width;
        const fitY = (this.height - 88) / this.track.bounds.height;
        const singleFit = clamp(Math.min(fitX, fitY), 0.34, 1.28);
        const camMode = replayCtx.cameraMode || "auto";
        const isHighlight = Boolean(replayCtx.activeHighlight) || car.isDrifting || car.isBoosting;

        let targetX = car.x + Math.cos(car.angle) * (car.speed * 0.16);
        let targetY = car.y + Math.sin(car.angle) * (car.speed * 0.16);
        let targetZoom = this.track.level.singleScreen ? singleFit : baseScale;

        if (camMode === "trackside" && replayCtx.tracksideAnchor) {
          const anchor = replayCtx.tracksideAnchor;
          const dx = car.x - anchor.x;
          const dy = car.y - anchor.y;
          const dist = Math.hypot(dx, dy);
          if (!anchor.initialized || dist > 540) {
            const aheadAngle = car.angle;
            const sideSign = Math.sin(visualTime * 0.4) >= 0 ? 1 : -1;
            const perpAngle = aheadAngle + (Math.PI * 0.5) * sideSign;
            anchor.x = car.x + Math.cos(aheadAngle) * 180 + Math.cos(perpAngle) * 155;
            anchor.y = car.y + Math.sin(aheadAngle) * 180 + Math.sin(perpAngle) * 155;
            anchor.initialized = true;
          }
          targetX = anchor.x * 0.55 + car.x * 0.45;
          targetY = anchor.y * 0.55 + car.y * 0.45;
          targetZoom = this.track.level.singleScreen ? singleFit * 1.15 : baseScale * 0.88;
        } else if (camMode === "auto") {
          if (isHighlight && !this.visualSettings.reducedMotion) {
            const apexLead = 0.24;
            targetX = car.x + car.vx * apexLead + Math.cos(car.angle + 1.57) * 34;
            targetY = car.y + car.vy * apexLead + Math.sin(car.angle + 1.57) * 34;
            targetZoom = this.track.level.singleScreen
              ? clamp(singleFit * 1.24, 0.45, 1.45)
              : baseScale * 1.12;
          } else {
            targetZoom = this.track.level.singleScreen
              ? singleFit
              : baseScale * 0.86;
          }
        }

        const followRate = Math.min(1, 6.5 * dt);
        this.camera.x += (targetX - this.camera.x) * followRate;
        this.camera.y += (targetY - this.camera.y) * followRate;
        this.camera.zoom += (targetZoom - this.camera.zoom) * Math.min(1, 4.2 * dt);
        return;
      }

      if (this.track.level.singleScreen) {
        const padX = 48;
        const padY = this.width <= 960 ? 110 : 82;
        const fitX = (this.width - padX) / this.track.bounds.width;
        const fitY = (this.height - padY) / this.track.bounds.height;
        const targetZoom = clamp(Math.min(fitX, fitY), 0.32, 1.35);

        this.camera.x += (this.track.bounds.centerX - this.camera.x) * Math.min(1, 8 * dt);
        this.camera.y += (this.track.bounds.centerY - this.camera.y) * Math.min(1, 8 * dt);
        this.camera.zoom += (targetZoom - this.camera.zoom) * Math.min(1, 8 * dt);
        return;
      }

      if (state === GAME_STATES.MENU) {
        if (this.visualSettings.reducedMotion) {
          this.camera.x = 0;
          this.camera.y = 0;
          this.camera.zoom = 0.58;
          return;
        }
        const targetX = Math.cos(visualTime * 0.18) * 320;
        const targetY = Math.sin(visualTime * 0.14) * 240;
        this.camera.x += (targetX - this.camera.x) * Math.min(1, 3 * dt);
        this.camera.y += (targetY - this.camera.y) * Math.min(1, 3 * dt);
        this.camera.zoom = 0.58;
        return;
      }

      const lookAhead = this.visualSettings.reducedMotion ? 0.08 : 0.18;
      const targetX = car.x + car.vx * lookAhead;
      const targetY = car.y + car.vy * lookAhead;
      const baseScale = clamp(Math.min(this.width, this.height) / 720, 0.72, 1.08);
      const speedZoomOffset = this.visualSettings.reducedMotion
        ? 0
        : clamp(car.speed / 790, 0, 1) * 0.1;
      const targetZoom = baseScale * (1.0 - speedZoomOffset);

      const followRate = Math.min(1, 9 * dt);
      this.camera.x += (targetX - this.camera.x) * followRate;
      this.camera.y += (targetY - this.camera.y) * followRate;
      this.camera.zoom += (targetZoom - this.camera.zoom) * Math.min(1, 5 * dt);
    }

    render(state, sim, car, level) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (w <= 0 || h <= 0) return;

      ctx.fillStyle = level.bgColor || "#04060e";
      ctx.fillRect(0, 0, w, h);

      let shakeX = 0;
      let shakeY = 0;
      if (sim.screenShake > 0) {
        const mag = sim.screenShake * 18;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
      }

      ctx.save();
      ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
      ctx.scale(this.camera.zoom, this.camera.zoom);
      ctx.translate(-this.camera.x, -this.camera.y);

      const envTime = this.visualSettings.reducedMotion ? 0 : sim.visualTime;

      // Multi-layer depth stack keeping track geometry & collisions crisp
      this.drawParallaxSkyLayer(ctx, level, envTime);
      this.drawWorldGrid(ctx, w, h, level);
      this.drawGroundLightPanels(ctx, level, envTime);
      this.drawRoadsideBuildings(ctx, level, envTime);
      this.drawTrack(ctx, level, sim);
      this.drawLightningZones(ctx, sim.lightningZones, sim.visualTime);
      this.drawTireMarks(ctx, sim.tireMarks);
      this.drawCollectibles(ctx, sim.collectibles, sim.visualTime);
      this.drawStormBonusOrbs(ctx, sim.stormOrbs, sim.visualTime);
      this.drawPowerUps(ctx, sim.powerUps, sim.visualTime);
      this.drawObstacles(ctx, sim.obstacles, sim.visualTime, car);
      this.drawRings(ctx, sim.rings);
      this.drawParticles(ctx, sim.particles);
      if (sim.aiRacers && sim.aiRacers.length > 0) {
        this.drawAIRacers(ctx, sim.aiRacers, sim.visualTime);
      }
      if (sim.ghostEnabled && sim.ghostPose && sim.ghostPose.active && state !== GAME_STATES.MENU) {
        this.drawGhostCar(ctx, sim.ghostPose, sim.visualTime);
      }
      this.drawCar(ctx, car, level, sim.visualTime, sim);
      this.drawPopups(ctx, sim.popups);
      this.drawRoadsideHolograms(ctx, level, envTime);
      this.drawRoadsideBillboards(ctx, level, envTime);

      ctx.restore();

      const weather = sim.weatherProfile || WEATHER_PROFILES.dry;
      if (weather.rainDensity > 0) {
        this.drawRainOverlay(ctx, w, h, sim, weather);
      }
      if (weather.fogAlpha > 0) {
        this.drawFogOverlay(ctx, w, h, weather);
      }
      if (sim.lightningFlash > 0.02) {
        this.drawLightningOverlay(ctx, w, h, sim);
      }

      if (sim.collisionFlash > 0.02 && !this.visualSettings.reducedMotion && this.collisionVignetteGrad) {
        const vfxScale = this.getEffectiveVfx();
        if (vfxScale > 0.02) {
          ctx.save();
          ctx.globalAlpha = clamp(sim.collisionFlash * vfxScale, 0, 1);
          ctx.fillStyle = this.collisionVignetteGrad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      } else if (car.isBoosting && (state === GAME_STATES.PLAYING || state === GAME_STATES.REPLAY) && this.boostVignetteGrad) {
        const vfxScale = this.getEffectiveVfx();
        if (vfxScale > 0.02) {
          ctx.save();
          ctx.globalAlpha = vfxScale;
          ctx.fillStyle = this.boostVignetteGrad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      }

      this.drawSpeedLines(ctx, w, h, car, sim, state);

      if (sim.launchCountdown > 0 && state === GAME_STATES.PLAYING) {
        this.drawLaunchCountdown(ctx, w, h, level, sim);
      }

      if (sim.transitionTimer > 0 && state === GAME_STATES.PLAYING) {
        this.drawTransitionSweep(ctx, w, h, level, sim);
      }

      if (state === GAME_STATES.WIN || state === GAME_STATES.LEVEL_COMPLETE) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 245, 255, 0.06)";
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      } else if (state === GAME_STATES.GAME_OVER) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 20, 90, 0.09)";
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (state !== GAME_STATES.MENU) {
        this.drawDriftAndSpeedBanner(ctx, w, h, car, sim);
        if (!level.singleScreen) {
          this.drawMinimap(
            ctx,
            w,
            h,
            car,
            sim.collectibles,
            sim.obstacles,
            level,
            sim.aiRacers
          );
        }
      }

      if (sim.bannerTimer > 0 && state === GAME_STATES.PLAYING) {
        this.drawLevelIntroBanner(ctx, w, h, level, sim.bannerTimer, sim);
      }
      if (sim.weatherAlertTimer > 0 && state === GAME_STATES.PLAYING) {
        this.drawWeatherShiftBanner(ctx, w, h, sim);
      }

      this.drawCanvasTelemetry(ctx, w, h, state, level);
    }

    drawWorldGrid(ctx, w, h, level) {
      const step = 110;
      const halfW = (w * 0.65) / this.camera.zoom + 160;
      const halfH = (h * 0.65) / this.camera.zoom + 160;
      const startX = Math.floor((this.camera.x - halfW) / step) * step;
      const endX = this.camera.x + halfW;
      const startY = Math.floor((this.camera.y - halfH) / step) * step;
      const endY = this.camera.y + halfH;

      ctx.save();
      ctx.strokeStyle = level.gridGlow;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = startX; x <= endX; x += step) {
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
      }
      for (let y = startY; y <= endY; y += step) {
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
      }
      ctx.stroke();

      if (level.environment === "pulse" || level.environment === "storm") {
        // Cross-diagonal accent grid for Pulse Circuit & Cyberstorm Run
        ctx.strokeStyle =
          level.environment === "storm"
            ? "rgba(56, 182, 255, 0.08)"
            : "rgba(0, 245, 255, 0.07)";
        ctx.beginPath();
        for (let x = startX - step * 4; x <= endX + step * 4; x += step * 2) {
          ctx.moveTo(x, startY);
          ctx.lineTo(x + (endY - startY) * 0.4, endY);
        }
        ctx.stroke();
      } else if (level.environment === "eclipse") {
        // Artificial solar-eclipse corona at arena center (deep purple, cyan, magenta)
        const vfx = this.getEffectiveVfx();
        const outerGrad = ctx.createRadialGradient(0, 0, 80, 0, 0, 460);
        outerGrad.addColorStop(0, "rgba(0, 0, 0, 0.95)");
        outerGrad.addColorStop(0.28, "rgba(157, 78, 221, 0.28)");
        outerGrad.addColorStop(0.55, "rgba(255, 0, 204, 0.14)");
        outerGrad.addColorStop(0.82, "rgba(0, 245, 255, 0.08)");
        outerGrad.addColorStop(1, "rgba(5, 2, 13, 0)");
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 460, 0, Math.PI * 2);
        ctx.fill();

        const ringRadii = [125, 230, 355, 490];
        for (let i = 0; i < ringRadii.length; i += 1) {
          ctx.strokeStyle =
            i === 0
              ? "rgba(255, 0, 204, 0.42)"
              : i % 2 === 0
                ? `rgba(0, 245, 255, ${(0.2 * Math.max(0.4, vfx)).toFixed(3)})`
                : `rgba(157, 78, 221, ${(0.22 * Math.max(0.4, vfx)).toFixed(3)})`;
          ctx.lineWidth = i === 0 ? 3.2 : 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, ringRadii[i], 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawTrack(ctx, level, sim) {
      ctx.save();

      ctx.fillStyle = level.roadColor || "#0b1024";
      if (this.track.roadPath) {
        ctx.fill(this.track.roadPath, "evenodd");
      }

      const weather = sim && sim.weatherProfile ? sim.weatherProfile : WEATHER_PROFILES.dry;
      if (weather.wetSheen > 0 && this.track.centerPath) {
        const wetAlpha = clamp(weather.wetSheen * 0.14, 0.04, 0.14);
        ctx.strokeStyle = `rgba(110, 215, 255, ${wetAlpha.toFixed(3)})`;
        ctx.lineWidth = this.track.roadHalfWidth * 0.88;
        ctx.stroke(this.track.centerPath);

        ctx.strokeStyle = `rgba(255, 0, 204, ${(wetAlpha * 0.55).toFixed(3)})`;
        ctx.lineWidth = this.track.roadHalfWidth * 0.34;
        ctx.stroke(this.track.centerPath);
      }

      if (level.cyberstormZones) {
        const zPts = this.track.points;
        const zTime = sim ? sim.visualTime || 0 : 0;
        for (let i = 0; i < zPts.length; i += 3) {
          const zp = zPts[i];
          const zHw = zp.halfWidth || this.track.roadHalfWidth;
          if (zp.zone === "wet") {
            const wave = 0.72 + 0.28 * Math.sin(zTime * 4 + i * 0.4);
            ctx.save();
            ctx.translate(zp.x + Math.sin(i) * 14, zp.y + Math.cos(i) * 14);
            ctx.rotate(Math.atan2(zp.ty, zp.tx));
            ctx.scale(1, 0.28);
            ctx.fillStyle = `rgba(0, 212, 255, ${(0.11 * wave).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(0, 0, zHw * 0.56, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (zp.zone === "safe") {
            ctx.save();
            ctx.translate(zp.x, zp.y);
            ctx.rotate(Math.atan2(zp.ty, zp.tx));
            ctx.strokeStyle = "rgba(0, 255, 179, 0.28)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-8, -zHw * 0.76);
            ctx.lineTo(12, -zHw * 0.76);
            ctx.moveTo(-8, zHw * 0.76);
            ctx.lineTo(12, zHw * 0.76);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      ctx.strokeStyle = "rgba(220, 242, 255, 0.16)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([20, 24]);
      if (this.track.centerPath) {
        ctx.stroke(this.track.centerPath);
      }
      ctx.setLineDash([]);

      const pts = this.track.points;
      ctx.strokeStyle = level.singleScreen
        ? "rgba(0, 245, 255, 0.22)"
        : "rgba(157, 78, 221, 0.25)";
      ctx.lineWidth = 2;
      for (let i = 10; i < pts.length; i += 18) {
        const p = pts[i];
        const ang = Math.atan2(p.ty, p.tx);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(-9, -12);
        ctx.lineTo(6, 0);
        ctx.lineTo(-9, 12);
        ctx.stroke();
        ctx.restore();
      }

      if (this.track.checkpoints && this.track.checkpoints.length > 0) {
        const curCpIdx = sim ? sim.checkpointIndex || 0 : 0;
        for (let c = 0; c < this.track.checkpoints.length; c += 1) {
          const cp = this.track.checkpoints[c];
          const cleared = c < curCpIdx;
          const isNext = c === curCpIdx;
          const cpColor = cleared
            ? "rgba(0, 255, 157, 0.68)"
            : isNext
              ? "#00f5ff"
              : "rgba(157, 78, 221, 0.52)";
          const cpHw = cp.halfWidth || this.track.roadHalfWidth;

          ctx.save();
          ctx.translate(cp.x, cp.y);
          ctx.rotate(Math.atan2(cp.ty, cp.tx));
          ctx.strokeStyle = cpColor;
          ctx.lineWidth = isNext ? 4 : 2.5;
          ctx.setLineDash(cleared ? [] : [8, 6]);
          ctx.beginPath();
          ctx.moveTo(0, -cpHw + 4);
          ctx.lineTo(0, cpHw - 4);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = cpColor;
          ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
          ctx.textAlign = "center";
          ctx.save();
          ctx.rotate(Math.PI * 0.5);
          ctx.fillText(cleared ? `CP${cp.id} OK` : `CP ${cp.id}/3`, 0, -10);
          ctx.restore();
          ctx.restore();
        }
      }

      const startPt = pts[0];
      const hw = startPt.halfWidth || this.track.roadHalfWidth;
      ctx.save();
      ctx.translate(startPt.x, startPt.y);
      ctx.rotate(Math.atan2(startPt.ty, startPt.tx));
      const squares = 8;
      const cellSize = (hw * 2) / squares;
      for (let r = 0; r < 2; r += 1) {
        for (let c = 0; c < squares; c += 1) {
          ctx.fillStyle =
            (r + c) % 2 === 0
              ? "rgba(0, 245, 255, 0.8)"
              : "rgba(10, 14, 30, 0.9)";
          ctx.fillRect(
            -cellSize + r * cellSize,
            -hw + c * cellSize,
            cellSize,
            cellSize
          );
        }
      }
      if (level.requiresFinishGate && sim && sim.finishGateActive) {
        const pulse = 0.7 + 0.3 * Math.sin((sim.visualTime || 0) * 8);
        ctx.strokeStyle = `rgba(238, 246, 255, ${pulse.toFixed(3)})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(-14, -hw + 2, 28, (hw - 2) * 2);
        ctx.fillStyle = "#00f5ff";
        ctx.font = '700 11px "Cascadia Code", Consolas, monospace';
        ctx.textAlign = "center";
        ctx.save();
        ctx.rotate(Math.PI * 0.5);
        ctx.fillText("FINISH GATE", 0, -20);
        ctx.restore();
      }
      ctx.restore();

      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(0, 136, 255, 0.24)";
      if (this.track.outerPath) ctx.stroke(this.track.outerPath);
      ctx.strokeStyle = "rgba(255, 0, 204, 0.24)";
      if (this.track.innerPath) ctx.stroke(this.track.innerPath);

      const vfxScale = this.getEffectiveVfx();
      const glowMult = this.getGlowMultiplier();
      const hiContrast = this.visualSettings.highContrastHud;

      if (!hiContrast && glowMult > 0.1) {
        ctx.lineWidth = 8;
        ctx.globalAlpha = clamp(0.18 * glowMult, 0.04, 0.25);
        ctx.strokeStyle = level.accentPrimary;
        if (this.track.outerPath) ctx.stroke(this.track.outerPath);
        ctx.strokeStyle = level.accentSecondary;
        if (this.track.innerPath) ctx.stroke(this.track.innerPath);
        ctx.globalAlpha = 1;
      }

      ctx.lineWidth = hiContrast ? 4 : 2.6;
      ctx.shadowBlur = hiContrast ? 0 : 12 * glowMult;
      ctx.strokeStyle = hiContrast ? "#00ffff" : level.accentPrimary;
      ctx.shadowColor = level.accentPrimary;
      if (this.track.outerPath) ctx.stroke(this.track.outerPath);

      ctx.strokeStyle = hiContrast ? "#ffff00" : level.accentSecondary;
      ctx.shadowColor = level.accentSecondary;
      if (this.track.innerPath) ctx.stroke(this.track.innerPath);

      ctx.restore();
    }

    drawParallaxSkyLayer(ctx, level, time) {
      const decor = this.track.decor;
      if (!decor || decor.skyTowers.length === 0) return;

      const vfxScale = this.getEffectiveVfx();
      const parallaxMult = this.visualSettings.reducedMotion ? 0 : 0.16;
      const shiftX = this.camera.x * parallaxMult;
      const shiftY = this.camera.y * parallaxMult;

      ctx.save();
      ctx.translate(shiftX, shiftY);
      const towers = decor.skyTowers;
      for (let i = 0; i < towers.length; i += 1) {
        const t = towers[i];
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.rot);

        ctx.fillStyle = "rgba(8, 12, 28, 0.72)";
        ctx.strokeStyle = "rgba(120, 160, 255, 0.12)";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-t.w * 0.5, -t.h * 0.5, t.w, t.h);
        ctx.strokeRect(-t.w * 0.5, -t.h * 0.5, t.w, t.h);

        // Distant faint window nodes + rooftop beacon
        if (vfxScale > 0.08) {
          const pulse = 0.18 + 0.12 * Math.sin(time * 2.1 + t.beaconPhase);
          ctx.fillStyle = t.accentColor;
          ctx.globalAlpha = pulse * vfxScale;
          const cellW = t.w / (t.windowCols + 1);
          const cellH = t.h / (t.windowRows + 1);
          for (let r = 1; r <= t.windowRows; r += 1) {
            for (let c = 1; c <= t.windowCols; c += 1) {
              if ((r + c + i) % 2 === 0) {
                ctx.fillRect(
                  -t.w * 0.5 + c * cellW - 3,
                  -t.h * 0.5 + r * cellH - 2,
                  6,
                  4
                );
              }
            }
          }
          ctx.globalAlpha = (0.28 + 0.25 * Math.sin(time * 3.4 + t.beaconPhase)) * vfxScale;
          ctx.beginPath();
          ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    drawGroundLightPanels(ctx, level, time) {
      const decor = this.track.decor;
      if (!decor || decor.lightPanels.length === 0) return;

      const vfxScale = this.getEffectiveVfx();
      const hiContrast = this.visualSettings.highContrastHud;
      const panels = decor.lightPanels;

      ctx.save();
      for (let i = 0; i < panels.length; i += 1) {
        const p = panels[i];
        if (!this.isInViewport(p.x, p.y, 120)) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        // Sub-surface housing
        ctx.fillStyle = "rgba(6, 10, 24, 0.9)";
        ctx.strokeStyle = hiContrast
          ? "rgba(0, 255, 255, 0.55)"
          : "rgba(130, 180, 255, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        this.drawRoundRectPath(ctx, -p.len * 0.5, -p.thick * 0.5, p.len, p.thick, 3);
        ctx.fill();
        ctx.stroke();

        // 4 animated segments synced to track aesthetic
        const segCount = 4;
        const segW = (p.len - 10) / segCount;
        const activeIdx = Math.floor((time * 4.2 + p.phase) % segCount);

        for (let s = 0; s < segCount; s += 1) {
          const sx = -p.len * 0.5 + 5 + s * segW;
          let lit = 0.22;
          if (p.style === "chevron") {
            lit = s === activeIdx ? 0.95 : s === (activeIdx + segCount - 1) % segCount ? 0.5 : 0.16;
          } else if (p.style === "equalizer") {
            const bar = 0.5 + 0.5 * Math.sin(time * 6.5 + p.phase + s * 1.1);
            lit = 0.2 + bar * 0.75;
          } else if (p.style === "wave") {
            const wave = 0.5 + 0.5 * Math.sin(time * 5.0 - p.phase + s * 1.4);
            lit = 0.18 + wave * 0.8;
          } else {
            // Eclipse conduit surge
            const surge = Math.abs(Math.sin(time * 7.2 + p.phase + s * 0.9));
            lit = surge > 0.72 ? 0.98 : 0.2;
          }

          ctx.globalAlpha = clamp(lit * (0.35 + 0.65 * vfxScale), 0.12, 0.95);
          ctx.fillStyle = s % 2 === 0 ? p.colorPrimary : p.colorSecondary;
          ctx.fillRect(sx + 1, -p.thick * 0.5 + 2.5, Math.max(2, segW - 2), p.thick - 5);
        }

        ctx.restore();
      }
      ctx.restore();
    }

    drawRoadsideBuildings(ctx, level, time) {
      const decor = this.track.decor;
      if (!decor || decor.buildings.length === 0) return;

      const vfxScale = this.getEffectiveVfx();
      const hiContrast = this.visualSettings.highContrastHud;
      const buildings = decor.buildings;
      const parallaxMult = this.visualSettings.reducedMotion ? 0 : 1;

      ctx.save();
      for (let i = 0; i < buildings.length; i += 1) {
        const b = buildings[i];
        if (!this.isInViewport(b.x, b.y, 190)) continue;
        const hw = b.w * 0.5;
        const hh = b.h * 0.5;

        // 2.5D top extrusion offset away from camera center
        const roofShiftX = clamp((b.x - this.camera.x) * b.heightFactor * parallaxMult, -26, 26);
        const roofShiftY = clamp((b.y - this.camera.y) * b.heightFactor * parallaxMult, -26, 26);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        // Foot shadow & base platform
        ctx.fillStyle = "rgba(4, 6, 16, 0.92)";
        ctx.strokeStyle = hiContrast
          ? "rgba(255, 255, 255, 0.4)"
          : "rgba(95, 130, 210, 0.25)";
        ctx.lineWidth = 1.5;

        if (b.archetype === "silo" || b.archetype === "capacitor") {
          const rad = Math.min(hw, hh);
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Roof extrusion shifted in world space (inverse-rotated into local)
          const cosA = Math.cos(-b.angle);
          const sinA = Math.sin(-b.angle);
          const lx = roofShiftX * cosA - roofShiftY * sinA;
          const ly = roofShiftX * sinA + roofShiftY * cosA;

          ctx.fillStyle = "#120c24";
          ctx.strokeStyle = b.accentColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(lx, ly, rad * 0.78, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Rotating core ring
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(time * (b.archetype === "capacitor" ? 1.8 : -1.1) + b.phase);
          ctx.strokeStyle = b.secondaryColor;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.45, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        } else {
          ctx.fillRect(-hw, -hh, b.w, b.h);
          ctx.strokeRect(-hw, -hh, b.w, b.h);

          // Local extrusion shift for 2.5D skyscraper/hangar depth
          const cosA = Math.cos(-b.angle);
          const sinA = Math.sin(-b.angle);
          const lx = roofShiftX * cosA - roofShiftY * sinA;
          const ly = roofShiftX * sinA + roofShiftY * cosA;
          const rw = b.w * 0.76;
          const rh = b.h * 0.76;

          // Connecting perspective wall ribs
          ctx.strokeStyle = "rgba(120, 175, 255, 0.16)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-hw, -hh);
          ctx.lineTo(lx - rw * 0.5, ly - rh * 0.5);
          ctx.moveTo(hw, -hh);
          ctx.lineTo(lx + rw * 0.5, ly - rh * 0.5);
          ctx.moveTo(hw, hh);
          ctx.lineTo(lx + rw * 0.5, ly + rh * 0.5);
          ctx.moveTo(-hw, hh);
          ctx.lineTo(lx - rw * 0.5, ly + rh * 0.5);
          ctx.stroke();

          // Upper roof deck
          ctx.fillStyle = "#0d132b";
          ctx.strokeStyle = b.accentColor;
          ctx.lineWidth = 2;
          ctx.fillRect(lx - rw * 0.5, ly - rh * 0.5, rw, rh);
          ctx.strokeRect(lx - rw * 0.5, ly - rh * 0.5, rw, rh);

          // Roof details by level archetype
          if (b.archetype === "helipad") {
            ctx.strokeStyle = b.secondaryColor;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(lx, ly, Math.min(rw, rh) * 0.28, 0, Math.PI * 2);
            ctx.stroke();
          } else if (b.archetype === "spire" || b.archetype === "array") {
            ctx.strokeStyle = b.secondaryColor;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(lx - rw * 0.35, ly - rh * 0.35);
            ctx.lineTo(lx + rw * 0.35, ly + rh * 0.35);
            ctx.moveTo(lx + rw * 0.35, ly - rh * 0.35);
            ctx.lineTo(lx - rw * 0.35, ly + rh * 0.35);
            ctx.stroke();
          } else {
            // Lit window/solar deck cells
            const glowAlpha = (0.3 + 0.25 * Math.sin(time * 2.5 + b.phase)) * Math.max(0.25, vfxScale);
            ctx.fillStyle = b.accentColor;
            ctx.globalAlpha = glowAlpha;
            const cw = rw / (b.winCols + 1);
            const ch = rh / (b.winRows + 1);
            for (let r = 1; r <= b.winRows; r += 1) {
              for (let c = 1; c <= b.winCols; c += 1) {
                ctx.fillRect(lx - rw * 0.5 + c * cw - 3, ly - rh * 0.5 + r * ch - 2, 6, 4);
              }
            }
            ctx.globalAlpha = 1;
          }
        }

        ctx.restore();
      }
      ctx.restore();
    }

    drawRoadsideHolograms(ctx, level, time) {
      const decor = this.track.decor;
      if (!decor || decor.holograms.length === 0) return;

      const vfxScale = this.getEffectiveVfx();
      const holos = decor.holograms;

      ctx.save();
      for (let i = 0; i < holos.length; i += 1) {
        const h = holos[i];
        if (!this.isInViewport(h.x, h.y, 110)) continue;
        const bob = Math.sin(time * 2.6 + h.phase) * 3.5;
        const alpha = (0.45 + 0.2 * Math.sin(time * 4.0 + h.phase)) * Math.max(0.35, vfxScale);

        ctx.save();
        ctx.translate(h.x, h.y);

        // Emitter projector pad on the ground
        ctx.fillStyle = "rgba(8, 14, 30, 0.9)";
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Floating holographic wireframe projection
        ctx.translate(0, -6 + bob);
        ctx.globalAlpha = clamp(alpha, 0.25, 0.85);
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 1.6;

        if (h.kind === "ring" || h.kind === "corona") {
          ctx.save();
          ctx.rotate(time * 1.4 + h.phase);
          ctx.beginPath();
          ctx.arc(0, 0, h.radius * 0.9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = h.altColor;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, h.radius * 0.56, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        } else if (h.kind === "diamond") {
          ctx.save();
          ctx.rotate(time * 1.6 + h.phase);
          for (let d = 0; d < 2; d += 1) {
            ctx.rotate(Math.PI * 0.5);
            ctx.strokeStyle = d === 0 ? h.color : h.altColor;
            ctx.beginPath();
            ctx.moveTo(-h.radius * 0.85, 0);
            ctx.lineTo(0, -h.radius * 0.42);
            ctx.lineTo(h.radius * 0.85, 0);
            ctx.lineTo(0, h.radius * 0.42);
            ctx.closePath();
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // Rotating hologram prism / cube
          ctx.save();
          ctx.rotate(time * 1.2 + h.phase);
          const s = h.radius * 0.72;
          ctx.strokeRect(-s, -s, s * 2, s * 2);
          ctx.rotate(Math.PI * 0.25);
          ctx.strokeStyle = h.altColor;
          ctx.strokeRect(-s * 0.75, -s * 0.75, s * 1.5, s * 1.5);
          ctx.restore();
        }

        // Subtle scanline sweep across hologram
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = h.color;
        const scanY = Math.sin(time * 5 + h.phase) * h.radius * 0.6;
        ctx.fillRect(-h.radius * 0.8, scanY, h.radius * 1.6, 2);

        ctx.restore();
      }
      ctx.restore();
    }

    drawRoadsideBillboards(ctx, level, time) {
      const decor = this.track.decor;
      if (!decor || decor.billboards.length === 0) return;

      const vfxScale = this.getEffectiveVfx();
      const hiContrast = this.visualSettings.highContrastHud;
      const ads = decor.billboards;

      ctx.save();
      for (let i = 0; i < ads.length; i += 1) {
        const ad = ads[i];
        if (!this.isInViewport(ad.x, ad.y, 140)) continue;
        const flicker = this.visualSettings.reducedMotion
          ? 1
          : Math.sin(time * 11 + ad.phase) > -0.92
            ? 1
            : 0.55;

        ctx.save();
        ctx.translate(ad.x, ad.y);
        ctx.rotate(ad.angle);

        // Support pylons anchored clear of the barrier
        ctx.fillStyle = "#182442";
        ctx.fillRect(-ad.halfW + 6, -ad.halfH - 5, 5, ad.halfH * 2 + 10);
        ctx.fillRect(ad.halfW - 11, -ad.halfH - 5, 5, ad.halfH * 2 + 10);

        // Neon billboard cabinet
        ctx.fillStyle = "rgba(6, 10, 24, 0.94)";
        ctx.strokeStyle = hiContrast ? "#00ffff" : ad.primaryColor;
        ctx.lineWidth = hiContrast ? 2.5 : 2;
        if (!hiContrast && vfxScale > 0.05) {
          ctx.shadowBlur = 9 * vfxScale;
          ctx.shadowColor = ad.primaryColor;
        }
        ctx.beginPath();
        this.drawRoundRectPath(ctx, -ad.halfW, -ad.halfH, ad.halfW * 2, ad.halfH * 2, 4);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Animated marquee accent bar
        const sweep = ((time * 28 + ad.phase * 15) % (ad.halfW * 2 - 12));
        ctx.fillStyle = ad.secondaryColor;
        ctx.globalAlpha = 0.55 * flicker;
        ctx.fillRect(-ad.halfW + 4 + sweep, -ad.halfH + 2, 10, 2);
        ctx.fillRect(ad.halfW - 14 - sweep, ad.halfH - 4, 10, 2);

        // Neon advertisement typography
        ctx.globalAlpha = 0.92 * flicker;
        ctx.fillStyle = hiContrast ? "#ffffff" : ad.primaryColor;
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ad.text, 0, 0.5);

        ctx.restore();
      }
      ctx.restore();
    }

    drawTireMarks(ctx, marks) {
      if (marks.length === 0) return;
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < marks.length; i += 1) {
        const m = marks[i];
        ctx.strokeStyle = `rgba(${m.rgb}, ${m.alpha.toFixed(3)})`;
        ctx.lineWidth = m.width;
        ctx.beginPath();
        ctx.moveTo(m.x1, m.y1);
        ctx.lineTo(m.x2, m.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawCollectibles(ctx, collectibles, time) {
      const q = this.getQualityProfile();
      const vfxScale = this.getEffectiveVfx();
      const reduceMotion = this.visualSettings.reducedMotion;
      ctx.save();
      for (let i = 0; i < collectibles.length; i += 1) {
        const orb = collectibles[i];
        if (!orb.active) continue;

        const phase = orb.pulsePhase || 0;
        const pulse = reduceMotion ? 1 : 1 + 0.16 * Math.sin(time * 4.5 + phase);
        const bobY = reduceMotion ? 0 : Math.sin(time * 3.4 + phase) * 2.4;
        const r = orb.radius * pulse;

        // Layered neon halo without creating CanvasGradients every frame
        ctx.fillStyle = `rgba(255, 0, 204, ${(0.14 * Math.max(0.4, vfxScale)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y + bobY, r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(0, 245, 255, ${(0.24 * Math.max(0.45, vfxScale)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y + bobY, r * 1.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(orb.x, orb.y + bobY);

        if (q.complexCollectibles && vfxScale > 0.2) {
          ctx.save();
          ctx.rotate(-time * 2.8 + phase);
          ctx.strokeStyle = "rgba(255, 102, 223, 0.72)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.1, 0, Math.PI * 0.72);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.1, Math.PI, Math.PI * 1.72);
          ctx.stroke();
          ctx.restore();
        }

        ctx.rotate((reduceMotion ? 0 : time * 2.4) + phase);
        ctx.fillStyle = "#eef9ff";
        ctx.strokeStyle = "#00f5ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.72);
        ctx.lineTo(r * 0.72, 0);
        ctx.lineTo(0, r * 0.72);
        ctx.lineTo(-r * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner bright crystal core glint
        ctx.fillStyle = "rgba(0, 245, 255, 0.65)";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.34);
        ctx.lineTo(r * 0.34, 0);
        ctx.lineTo(0, r * 0.34);
        ctx.lineTo(-r * 0.34, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    drawPowerUps(ctx, powerUps, time) {
      if (!powerUps || powerUps.length === 0) return;
      const vfxScale = this.getEffectiveVfx();
      const reduceMotion = this.visualSettings.reducedMotion;

      ctx.save();
      for (let i = 0; i < powerUps.length; i += 1) {
        const p = powerUps[i];
        if (!p.active) continue;
        const cfg = POWER_UP_TYPES[p.type] || POWER_UP_TYPES.shield;
        const pulse = reduceMotion ? 1 : 1 + 0.12 * Math.sin(time * 4.2 + p.pulsePhase);
        const r = p.radius * pulse;

        ctx.save();
        ctx.translate(p.x, p.y);

        // Colored outer aura & rotating dashed beacon ring (clearly distinct from Cyan Energy Cores)
        ctx.fillStyle = `rgba(${cfg.rgb}, ${(0.18 * Math.max(0.4, vfxScale)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(reduceMotion ? 0 : time * 1.8 + p.pulsePhase);
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Dark contrast badge disk
        ctx.fillStyle = "rgba(8, 12, 26, 0.92)";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = cfg.color;
        ctx.fillStyle = cfg.color;
        ctx.lineWidth = 2;

        if (cfg.id === "shield") {
          // Hexagonal shield crest
          ctx.beginPath();
          for (let k = 0; k < 6; k += 1) {
            const ang = (k / 6) * Math.PI * 2 - Math.PI * 0.5;
            const px = Math.cos(ang) * r * 0.62;
            const py = Math.sin(ang) * r * 0.62;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-4, 0);
          ctx.lineTo(0, 4);
          ctx.lineTo(5, -4);
          ctx.stroke();
        } else if (cfg.id === "multiplier") {
          // Gold starburst border + crisp 2X badge
          ctx.beginPath();
          for (let k = 0; k < 8; k += 1) {
            const ang = (k / 8) * Math.PI * 2 + (reduceMotion ? 0 : time * 1.1);
            const rad = k % 2 === 0 ? r * 0.72 : r * 0.45;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("2X", 0, 0.5);
        } else if (cfg.id === "magnet") {
          // Violet horseshoe magnet + inward field arc
          ctx.beginPath();
          ctx.arc(0, -1, r * 0.42, Math.PI, 0, false);
          ctx.lineTo(r * 0.42, r * 0.38);
          ctx.moveTo(-r * 0.42, -1);
          ctx.lineTo(-r * 0.42, r * 0.38);
          ctx.stroke();
          ctx.fillRect(-r * 0.52, r * 0.3, r * 0.24, 3);
          ctx.fillRect(r * 0.28, r * 0.3, r * 0.24, 3);
        } else {
          // Solar orange double-chevron overdrive arrows
          for (let c = -1; c <= 1; c += 2) {
            const oy = c * 3.5;
            ctx.beginPath();
            ctx.moveTo(-5.5, oy + 3);
            ctx.lineTo(0, oy - 3.5);
            ctx.lineTo(5.5, oy + 3);
            ctx.stroke();
          }
        }

        ctx.restore();
      }
      ctx.restore();
    }

    drawLightningZones(ctx, zones, time) {
      if (!zones || zones.length === 0) return;
      const hiContrast = this.visualSettings.highContrastHud;
      const vfxScale = this.getEffectiveVfx();
      const reduceMotion = this.visualSettings.reducedMotion;

      ctx.save();
      for (let i = 0; i < zones.length; i += 1) {
        const z = zones[i];
        if (z.state === "idle") continue;
        const r = z.radius || 44;

        ctx.save();
        ctx.translate(z.x, z.y);

        if (z.state === "warning") {
          const frac = clamp(1 - z.timer / Math.max(0.01, z.warningDuration), 0, 1);
          const pulse = reduceMotion ? 0.85 : 0.65 + 0.35 * Math.sin(time * 16 + i);
          ctx.fillStyle = hiContrast
            ? "rgba(255, 255, 0, 0.22)"
            : `rgba(0, 212, 255, ${(0.18 * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = hiContrast ? "#ffff00" : "#eef6ff";
          ctx.lineWidth = 2.2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Contracting countdown ring telegraphs exact strike moment
          ctx.strokeStyle = hiContrast ? "#00ffff" : "#00d4ff";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(6, r * (1 - frac * 0.82)), 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = hiContrast ? "#ffff00" : "#eef6ff";
          ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
          ctx.textAlign = "center";
          ctx.fillText(`⚡ ${z.timer.toFixed(1)}S`, 0, -r - 6);
        } else if (z.state === "strike") {
          const intensity = clamp(z.timer / 0.34, 0.2, 1);
          ctx.fillStyle = `rgba(238, 246, 255, ${(0.55 * intensity * Math.max(0.4, vfxScale)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = hiContrast ? "#ffff00" : "#00d4ff";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, r * (1.05 + (1 - intensity) * 0.35), 0, Math.PI * 2);
          ctx.stroke();

          if (!reduceMotion && vfxScale > 0.1) {
            ctx.strokeStyle = "#eef6ff";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(-10, -r * 1.6);
            ctx.lineTo(8, -r * 0.8);
            ctx.lineTo(-5, -r * 0.25);
            ctx.lineTo(4, 6);
            ctx.stroke();
          }
        }

        ctx.restore();
      }
      ctx.restore();
    }

    drawStormBonusOrbs(ctx, stormOrbs, time) {
      if (!stormOrbs || stormOrbs.length === 0) return;
      const vfxScale = this.getEffectiveVfx();
      const reduceMotion = this.visualSettings.reducedMotion;
      ctx.save();
      for (let i = 0; i < stormOrbs.length; i += 1) {
        const orb = stormOrbs[i];
        if (!orb.active) continue;

        const phase = orb.pulsePhase || 0;
        const pulse = reduceMotion ? 1 : 1 + 0.14 * Math.sin(time * 5.2 + phase);
        const r = orb.radius * pulse;

        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.fillStyle = `rgba(157, 78, 221, ${(0.24 * Math.max(0.45, vfxScale)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate((reduceMotion ? 0 : time * 3.1) + phase);
        ctx.strokeStyle = "#eef6ff";
        ctx.fillStyle = "#9d4edd";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.82);
        ctx.lineTo(r * 0.62, 0);
        ctx.lineTo(0, r * 0.82);
        ctx.lineTo(-r * 0.62, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#eef6ff";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    drawObstacles(ctx, obstacles, time, car = null) {
      if (!obstacles || obstacles.length === 0) return;
      const glowMult = this.getGlowMultiplier();
      const hiContrast = this.visualSettings.highContrastHud;

      ctx.save();
      for (let i = 0; i < obstacles.length; i += 1) {
        const obs = obstacles[i];
        const kind = obs.kind || "blocker";
        const isElectricBarrier = kind === "electric_barrier";
        const isStormAnomaly = kind === "storm_anomaly";
        const isPulseGate = kind === "pulse_gate" || kind === "pulse_drone";
        const isEclipse = kind === "corona_sweeper" || kind === "eclipse_sentinel";

        // Draw predictable movement guide rail for every oscillating sweeper
        if (obs.type === "sweeper" && obs.railX0 !== undefined) {
          ctx.strokeStyle = hiContrast
            ? "rgba(0, 255, 255, 0.52)"
            : isElectricBarrier
              ? "rgba(0, 212, 255, 0.28)"
              : isPulseGate
                ? "rgba(0, 245, 255, 0.24)"
                : isEclipse
                  ? "rgba(255, 0, 204, 0.26)"
                  : "rgba(255, 42, 133, 0.22)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(obs.railX0, obs.railY0);
          ctx.lineTo(obs.railX1, obs.railY1);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Visible proximity warning indicator when approaching an active obstacle
        const nearPlayer =
          car && (car.x - obs.x) * (car.x - obs.x) + (car.y - obs.y) * (car.y - obs.y) <= 165 * 165;
        if (nearPlayer) {
          const warnPulse = 0.55 + 0.45 * Math.sin(time * 14 + obs.phase);
          ctx.strokeStyle = hiContrast
            ? "#ffff00"
            : `rgba(255, 214, 10, ${(0.72 * warnPulse).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(obs.x, obs.y, Math.max(obs.halfW, obs.halfH) + 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const tLen = obs.trail.length;
        for (let t = 0; t < tLen; t += 1) {
          const idx = (obs.trailHead + t) % tLen;
          const tp = obs.trail[idx];
          const alpha = ((t + 1) / tLen) * 0.22;
          ctx.fillStyle = isElectricBarrier || isPulseGate
            ? `rgba(0, 212, 255, ${alpha.toFixed(3)})`
            : isStormAnomaly
              ? `rgba(157, 78, 221, ${alpha.toFixed(3)})`
              : isEclipse
                ? `rgba(255, 0, 204, ${alpha.toFixed(3)})`
                : `rgba(255, 40, 120, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(obs.angle);

        const pulse = 0.72 + 0.28 * Math.sin(time * 7 + obs.phase);

        if (isElectricBarrier) {
          ctx.fillStyle = `rgba(0, 212, 255, ${(0.18 * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, obs.halfW * 1.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowColor = hiContrast ? "#00ffff" : "#00d4ff";
          ctx.shadowBlur = hiContrast ? 0 : 14 * glowMult;
          ctx.fillStyle = "#08142e";
          ctx.strokeStyle = hiContrast ? "#ffff00" : "#00d4ff";
          ctx.lineWidth = 2.4;
          ctx.fillRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.strokeRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.shadowBlur = 0;

          ctx.fillStyle = `rgba(238, 246, 255, ${pulse.toFixed(3)})`;
          ctx.fillRect(-obs.halfW + 5, -2.5, obs.halfW * 2 - 10, 5);

          ctx.fillStyle = "#eef6ff";
          ctx.beginPath();
          ctx.arc(-obs.halfW, 0, 4.5, 0, Math.PI * 2);
          ctx.arc(obs.halfW, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (isStormAnomaly) {
          const r = obs.halfW;
          ctx.strokeStyle = hiContrast ? "#ffff00" : `rgba(238, 246, 255, ${(0.45 * pulse).toFixed(3)})`;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.rotate(time * 2.6 + obs.phase);
          ctx.shadowColor = "#9d4edd";
          ctx.shadowBlur = hiContrast ? 0 : 14 * glowMult;
          ctx.fillStyle = "#1d0936";
          ctx.strokeStyle = hiContrast ? "#00ffff" : "#a855f7";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.shadowBlur = 0;

          ctx.fillStyle = "#eef6ff";
          ctx.beginPath();
          ctx.arc(0, 0, 5 * pulse, 0, Math.PI * 2);
          ctx.fill();
        } else if (isPulseGate) {
          ctx.fillStyle = `rgba(0, 245, 255, ${(0.18 * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, obs.halfW * 1.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowColor = "#00f5ff";
          ctx.shadowBlur = hiContrast ? 0 : 13 * glowMult;
          ctx.fillStyle = "#081228";
          ctx.strokeStyle = hiContrast ? "#00ffff" : "#00f5ff";
          ctx.lineWidth = 2.3;
          ctx.fillRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.strokeRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.shadowBlur = 0;

          ctx.fillStyle = `rgba(255, 0, 204, ${pulse.toFixed(3)})`;
          ctx.fillRect(-obs.halfW + 4, -2.5, obs.halfW * 2 - 8, 5);
        } else if (isEclipse) {
          ctx.fillStyle = `rgba(255, 0, 204, ${(0.2 * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, obs.halfW * 1.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowColor = "#ff00cc";
          ctx.shadowBlur = hiContrast ? 0 : 15 * glowMult;
          ctx.fillStyle = "#1a0626";
          ctx.strokeStyle = hiContrast ? "#ffff00" : "#ff00cc";
          ctx.lineWidth = 2.4;
          ctx.fillRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.strokeRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.shadowBlur = 0;

          ctx.fillStyle = `rgba(0, 245, 255, ${pulse.toFixed(3)})`;
          ctx.fillRect(-obs.halfW + 5, -2.5, obs.halfW * 2 - 10, 5);
        } else {
          ctx.fillStyle = `rgba(255, 30, 120, ${(0.18 * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, obs.halfW * 1.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowColor = "#ff1e7a";
          ctx.shadowBlur = 14 * glowMult;
          ctx.fillStyle = "#26081a";
          ctx.strokeStyle = "#ff2a85";
          ctx.lineWidth = 2.2;
          ctx.fillRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.strokeRect(-obs.halfW, -obs.halfH, obs.halfW * 2, obs.halfH * 2);
          ctx.shadowBlur = 0;

          ctx.fillStyle = `rgba(255, 110, 190, ${pulse.toFixed(3)})`;
          ctx.fillRect(-obs.halfW + 5, -3, obs.halfW * 2 - 10, 6);

          ctx.fillStyle = "#ff00cc";
          ctx.beginPath();
          ctx.arc(-obs.halfW, 0, 4, 0, Math.PI * 2);
          ctx.arc(obs.halfW, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
      ctx.restore();
    }

    drawRings(ctx, rings) {
      if (rings.length === 0) return;
      ctx.save();
      ctx.lineWidth = 3;
      for (let i = 0; i < rings.length; i += 1) {
        const ring = rings[i];
        ctx.strokeStyle = `rgba(${ring.rgb}, ${ring.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawParticles(ctx, particles) {
      if (particles.length === 0) return;
      ctx.save();
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const aStr = p.alpha.toFixed(3);
        ctx.fillStyle = `rgba(${p.rgb}, ${aStr})`;
        ctx.strokeStyle = `rgba(${p.rgb}, ${aStr})`;
        if (p.shape === "spark") {
          const spd = Math.hypot(p.vx, p.vy) || 1;
          const nx = p.vx / spd;
          const ny = p.vy / spd;
          const tail = Math.min(18, 4 + spd * 0.032) * Math.max(0.35, p.alpha);
          ctx.lineWidth = Math.max(1.2, p.size * 0.72);
          ctx.beginPath();
          ctx.moveTo(p.x - nx * tail, p.y - ny * tail);
          ctx.lineTo(p.x + nx * 2, p.y + ny * 2);
          ctx.stroke();
        } else if (p.shape === "diamond") {
          const r = p.size * (0.7 + p.alpha * 0.55);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - r);
          ctx.lineTo(p.x + r, p.y);
          ctx.lineTo(p.x, p.y + r);
          ctx.lineTo(p.x - r, p.y);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "ring") {
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.7 - p.alpha * 0.6), 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawAIRacers(ctx, racers, time) {
      if (!racers || racers.length === 0) return;
      const vfxScale = this.getEffectiveVfx();
      for (let i = 0; i < racers.length; i += 1) {
        const ai = racers[i];
        ctx.save();
        ctx.translate(ai.x, ai.y);
        ctx.rotate(ai.angle);
        this.drawVehicleSprite(ctx, {
          vehicleStyle: ai.personality.vehicle,
          vfxScale,
          time,
          speed: ai.speed,
          isBoosting: false,
          isDrifting: ai.isDrifting,
          isBraking: ai.isBraking,
          showHeadlights: false,
        });
        ctx.restore();

        ctx.save();
        ctx.font = '700 9.5px "Cascadia Code", Consolas, monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = ai.personality.tagColor;
        ctx.fillText(ai.personality.label, ai.x, ai.y - 23);
        ctx.restore();
      }
    }

    drawGhostCar(ctx, ghostPose, time) {
      if (!ghostPose || !ghostPose.active) return;

      const pulse = this.visualSettings.reducedMotion
        ? 0.34
        : 0.32 + 0.06 * Math.sin(time * 5.0);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.translate(ghostPose.x, ghostPose.y);
      ctx.rotate(ghostPose.angle);

      // Holographic dashed outer chassis contour (non-solid phantom racer)
      ctx.strokeStyle = "#b8f7ff";
      ctx.fillStyle = "rgba(180, 245, 255, 0.22)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(14, -10);
      ctx.lineTo(-16, -11);
      ctx.lineTo(-22, -6);
      ctx.lineTo(-22, 6);
      ctx.lineTo(-16, 11);
      ctx.lineTo(14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(0, -5);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-10, 4);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = clamp(pulse + 0.28, 0.35, 0.72);
      ctx.font = '700 10px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = "#c8f8ff";
      ctx.fillText(
        ghostPose.finished ? "GHOST FIN" : "GHOST",
        ghostPose.x,
        ghostPose.y - 24
      );
      ctx.restore();
    }

    drawVehicleSprite(ctx, opts) {
      const {
        vehicleStyle,
        vfxScale,
        time,
        speed = 0,
        isBoosting = false,
        isDrifting = false,
        isBraking = false,
        invulnTimer = 0,
        wallFlash = 0,
        activePower = null,
        overdriveActive = false,
        showHeadlights = false,
      } = opts;

      const style = vehicleStyle || DEFAULT_VEHICLE_STYLE;
      const paint = VEHICLE_PAINTS[style.paint] || VEHICLE_PAINTS.circuit;
      const designId = style.design in VEHICLE_DESIGNS ? style.design : "interceptor";
      const wheelId = style.wheels in VEHICLE_WHEELS ? style.wheels : "classic";
      const glowId = style.glow in VEHICLE_GLOWS ? style.glow : "standard";

      // 1. Underglow / Aura Layer
      const auraColor =
        invulnTimer > 0 || wallFlash > 0.1
          ? "rgba(255, 60, 140, 0.28)"
          : overdriveActive
            ? "rgba(0, 245, 255, 0.34)"
            : activePower
            ? `rgba(${activePower.rgb}, 0.26)`
            : isBoosting
              ? "rgba(255, 0, 204, 0.24)"
              : isDrifting
                ? "rgba(157, 78, 221, 0.24)"
                : `rgba(${paint.rgb}, 0.18)`;

      ctx.fillStyle = auraColor;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();

      if (glowId === "underglow") {
        ctx.strokeStyle = paint.primary;
        ctx.fillStyle = `rgba(${paint.rgb}, ${(0.2 * Math.max(0.4, vfxScale)).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-21, -14, 42, 28, 6);
        ctx.fill();
        ctx.stroke();
      } else if (glowId === "afterburner") {
        ctx.strokeStyle = paint.secondary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 32 + Math.sin(time * 7) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (glowId === "quantum") {
        ctx.save();
        ctx.rotate(time * 2.1);
        ctx.strokeStyle = paint.primary;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 33, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      if (activePower) {
        ctx.strokeStyle = activePower.color;
        ctx.lineWidth = activePower.id === "shield" ? 2.4 : 1.6;
        if (activePower.id === "magnet") {
          ctx.setLineDash([8, 6]);
        }
        ctx.beginPath();
        ctx.arc(0, 0, activePower.id === "shield" ? 31 : 29, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (invulnTimer > 0) {
        ctx.strokeStyle = "rgba(0, 245, 255, 0.78)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (showHeadlights && this.headlightGrad) {
        ctx.fillStyle = this.headlightGrad;
        ctx.beginPath();
        ctx.moveTo(20, -8);
        ctx.lineTo(120, -32);
        ctx.lineTo(120, 32);
        ctx.lineTo(20, 8);
        ctx.closePath();
        ctx.fill();
      }

      // 2. Customizable Wheels (4 corners safely inside collision footprint)
      const wheelCoords = [
        [-12, -12],
        [11, -11],
        [-12, 12],
        [11, 11],
      ];
      for (let i = 0; i < wheelCoords.length; i += 1) {
        const [wx, wy] = wheelCoords[i];
        ctx.save();
        ctx.translate(wx, wy);
        ctx.fillStyle = "#080c1c";
        ctx.strokeStyle = paint.secondary;
        ctx.lineWidth = 1.2;
        ctx.fillRect(-5, -2.5, 10, 5);
        ctx.strokeRect(-5, -2.5, 10, 5);

        if (wheelId === "turbine") {
          ctx.fillStyle = paint.primary;
          ctx.fillRect(-3.5, -1, 7, 2);
          ctx.fillRect(-1, -2, 2, 4);
        } else if (wheelId === "aero") {
          ctx.strokeStyle = paint.primary;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
          ctx.stroke();
        } else if (wheelId === "split") {
          ctx.fillStyle = paint.primary;
          ctx.fillRect(-4, -2.3, 8, 1.3);
          ctx.fillRect(-4, 1.0, 8, 1.3);
        }
        ctx.restore();
      }

      // 3. Thruster Flame & Multi-Stage Boost Plume
      const qProfile = this.getQualityProfile();
      const glowMult = this.getGlowMultiplier();
      const flameLen = isBoosting
        ? 30 + Math.sin(time * 44) * 6.5
        : speed > 40
          ? 9 + (speed / 540) * 9 + Math.sin(time * 28) * 2
          : 5;
      const flameColor = isBoosting ? "#ff00cc" : paint.primary;
      ctx.fillStyle = flameColor;
      ctx.shadowColor = flameColor;
      ctx.shadowBlur = (isBoosting ? 18 : 9) * glowMult;

      for (const wy of [-7, 7]) {
        ctx.beginPath();
        ctx.moveTo(-22, wy - 3.4);
        ctx.lineTo(-22, wy + 3.4);
        ctx.lineTo(-22 - flameLen, wy);
        ctx.closePath();
        ctx.fill();

        if (isBoosting && vfxScale > 0.15) {
          // Bright cyan & white plasma inner jet core
          ctx.fillStyle = "#00f5ff";
          ctx.beginPath();
          ctx.moveTo(-22, wy - 1.9);
          ctx.lineTo(-22, wy + 1.9);
          ctx.lineTo(-22 - flameLen * 0.66, wy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(-22, wy - 0.9);
          ctx.lineTo(-22, wy + 0.9);
          ctx.lineTo(-22 - flameLen * 0.34, wy);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = flameColor;
        }
      }

      if (isBoosting && qProfile.boostShockwaves && !this.visualSettings.reducedMotion && vfxScale > 0.2) {
        const pulse = (time * 9) % 1;
        ctx.strokeStyle = `rgba(0, 245, 255, ${(0.75 * (1 - pulse)).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        const bx = -24 - pulse * 18;
        ctx.beginPath();
        ctx.moveTo(bx + 4, -10);
        ctx.lineTo(bx, 0);
        ctx.lineTo(bx + 4, 10);
        ctx.stroke();
      }

      // 4. Chassis Silhouette (Design Selection)
      const hullStroke = isDrifting ? "#ff66df" : paint.primary;
      ctx.shadowColor = hullStroke;
      ctx.shadowBlur = 12 * glowMult;
      ctx.fillStyle = paint.body;
      ctx.strokeStyle = hullStroke;
      ctx.lineWidth = 2;

      ctx.beginPath();
      if (designId === "apex_gt") {
        // Twin-prong split-nose endurance racer + rear wing bar
        ctx.moveTo(24, -5);
        ctx.lineTo(15, -11);
        ctx.lineTo(-20, -12);
        ctx.lineTo(-23, -10);
        ctx.lineTo(-23, 10);
        ctx.lineTo(-20, 12);
        ctx.lineTo(15, 11);
        ctx.lineTo(24, 5);
        ctx.lineTo(17, 2);
        ctx.lineTo(17, -2);
        ctx.closePath();
      } else if (designId === "viper_proto") {
        // Sharp needle hypercar delta + swept canards
        ctx.moveTo(26, 0);
        ctx.lineTo(14, -6);
        ctx.lineTo(6, -13);
        ctx.lineTo(-18, -12);
        ctx.lineTo(-23, -7);
        ctx.lineTo(-19, 0);
        ctx.lineTo(-23, 7);
        ctx.lineTo(-18, 12);
        ctx.lineTo(6, 13);
        ctx.lineTo(14, 6);
        ctx.closePath();
      } else if (designId === "phantom_v8") {
        // Wide-shoulder cyber muscle interceptor
        ctx.moveTo(22, -7);
        ctx.lineTo(22, 7);
        ctx.lineTo(14, 13);
        ctx.lineTo(-21, 13);
        ctx.lineTo(-23, 8);
        ctx.lineTo(-21, 0);
        ctx.lineTo(-23, -8);
        ctx.lineTo(-21, -13);
        ctx.lineTo(14, -13);
        ctx.closePath();
      } else {
        // Default original Interceptor MK-I wedge
        ctx.moveTo(24, 0);
        ctx.lineTo(14, -10);
        ctx.lineTo(-6, -13);
        ctx.lineTo(-22, -11);
        ctx.lineTo(-20, 0);
        ctx.lineTo(-22, 11);
        ctx.lineTo(-6, 13);
        ctx.lineTo(14, 10);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();

      // Secondary accent trim & wing / louver details
      ctx.strokeStyle = paint.secondary;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (designId === "apex_gt") {
        ctx.moveTo(-21, -13);
        ctx.lineTo(-21, 13);
      } else if (designId === "phantom_v8") {
        ctx.moveTo(10, -8);
        ctx.lineTo(16, -8);
        ctx.moveTo(10, 8);
        ctx.lineTo(16, 8);
      } else {
        ctx.moveTo(4, -9);
        ctx.lineTo(-14, -10);
        ctx.moveTo(4, 9);
        ctx.lineTo(-14, 10);
      }
      ctx.stroke();

      // Canopy cockpit
      ctx.fillStyle = paint.canopy;
      ctx.strokeStyle = paint.primary;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(0, -5);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-10, 4);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (isBraking) {
        ctx.fillStyle = "#ff2a85";
        ctx.shadowColor = "#ff2a85";
        ctx.shadowBlur = 12;
        ctx.fillRect(-23, -10, 3, 5);
        ctx.fillRect(-23, 5, 3, 5);
      }
    }

    drawCar(ctx, car, level, time, sim = null) {
      const vfxScale = this.getEffectiveVfx();
      const activePower = sim ? sim.activePowerUp : null;
      ctx.save();
      if (
        !this.visualSettings.reducedMotion &&
        car.invulnTimer > 0 &&
        Math.floor(car.invulnTimer * 16) % 2 === 0
      ) {
        ctx.globalAlpha = 0.45;
      }

      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      this.drawVehicleSprite(ctx, {
        vehicleStyle: this.visualSettings.vehicle,
        vfxScale,
        time,
        speed: car.speed,
        isBoosting: car.isBoosting,
        isDrifting: car.isDrifting,
        isBraking: car.isBraking,
        invulnTimer: car.invulnTimer,
        wallFlash: car.wallFlash,
        activePower,
        overdriveActive: Boolean(sim && sim.overdriveState === "active"),
        showHeadlights: true,
      });

      ctx.restore();
    }

    renderGaragePreview(previewCanvas, time = 0) {
      if (!previewCanvas) return;
      const pCtx = previewCanvas.getContext("2d");
      if (!pCtx) return;
      const pw = previewCanvas.width || 320;
      const ph = previewCanvas.height || 190;

      pCtx.clearRect(0, 0, pw, ph);
      pCtx.fillStyle = "#040713";
      pCtx.fillRect(0, 0, pw, ph);

      // Subtle turntable grid
      pCtx.strokeStyle = "rgba(0, 245, 255, 0.1)";
      pCtx.lineWidth = 1;
      pCtx.beginPath();
      for (let gx = 0; gx <= pw; gx += 32) {
        pCtx.moveTo(gx, 0);
        pCtx.lineTo(gx, ph);
      }
      for (let gy = 0; gy <= ph; gy += 32) {
        pCtx.moveTo(0, gy);
        pCtx.lineTo(pw, gy);
      }
      pCtx.stroke();

      pCtx.save();
      pCtx.translate(pw * 0.5, ph * 0.5);
      pCtx.scale(2.35, 2.35);
      pCtx.rotate(this.visualSettings.reducedMotion ? -0.35 : time * 0.55);

      this.drawVehicleSprite(pCtx, {
        vehicleStyle: this.visualSettings.vehicle,
        vfxScale: this.getEffectiveVfx(),
        time,
        speed: 320,
        isBoosting: false,
        isDrifting: false,
        isBraking: false,
        showHeadlights: false,
      });

      pCtx.restore();
    }

    drawPopups(ctx, popups) {
      if (popups.length === 0) return;
      ctx.save();
      ctx.font = '700 13px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      for (let i = 0; i < popups.length; i += 1) {
        const pop = popups[i];
        ctx.fillStyle = `rgba(${pop.rgb}, ${pop.alpha.toFixed(3)})`;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.restore();
    }

    drawDriftAndSpeedBanner(ctx, w, h, car, sim) {
      const level = this.track.level;
      const hiContrast = this.visualSettings.highContrastHud;
      const compact = w < 640 || h < 340;
      const xPad = compact ? 10 : 16;
      const lineGap = compact ? 16 : 20;
      let telemetryY = compact ? 20 : 26;
      ctx.save();
      const speedKmh = Math.round(car.speed * 0.42);
      ctx.font = compact
        ? '700 11px "Cascadia Code", Consolas, monospace'
        : '700 13px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "left";
      ctx.fillStyle = hiContrast
        ? "#ffffff"
        : car.isBoosting
        ? "#ff66df"
        : "#00f5ff";
      ctx.fillText(`SPD ${String(speedKmh).padStart(3, "0")} KM/H`, xPad, telemetryY);
      telemetryY += lineGap;

      ctx.fillStyle = hiContrast ? "#00ffff" : "#c78bff";
      const modeId = sim.gameMode || "campaign";
      let line2 = `CORES ${sim.energyCollected}/${level.energyTarget}`;
      if (modeId === "time_trial") {
        line2 = `LAP ${Math.min(GAME_MODES.time_trial.targetLaps, sim.lapsCompleted + 1)}/${GAME_MODES.time_trial.targetLaps}`;
      } else if (modeId === "survival") {
        line2 = `SURVIVE ${sim.timeRemaining.toFixed(1)}S`;
      } else if (modeId === "endless_drift") {
        line2 = `DRIFT ${Math.round(sim.driftScoreTotal || 0)}/${GAME_MODES.endless_drift.driftTarget} (${sim.driftChain || 1}X)`;
      } else if (modeId === "score_attack") {
        line2 = `SCORE ${Math.round(sim.score)}/${GAME_MODES.score_attack.scoreTarget}`;
      }
      ctx.fillText(line2, xPad, telemetryY);
      telemetryY += lineGap;

      if (car.isDrifting) {
        ctx.fillStyle = hiContrast ? "#ffff00" : "#ff66df";
        ctx.fillText(`DRIFTING +${Math.round(car.driftScoreBuffer)}`, xPad, telemetryY);
        telemetryY += lineGap;
      } else if (car.isBoosting) {
        ctx.fillStyle = hiContrast ? "#00ffff" : "#00f5ff";
        ctx.fillText("BOOST ENGAGED", xPad, telemetryY);
        telemetryY += lineGap;
      }

      if (sim.activePowerUp && sim.activePowerUp.remaining > 0) {
        const pu = sim.activePowerUp;
        ctx.fillStyle = hiContrast ? "#ffffff" : pu.color;
        ctx.fillText(`${pu.badgeText} ${pu.remaining.toFixed(1)}S`, xPad, telemetryY);
        telemetryY += lineGap;
      }

      if (sim.ghostEnabled && sim.ghostPose && sim.ghostPose.active && sim.ghostPlayback) {
        ctx.fillStyle = hiContrast ? "#c8f8ff" : "rgba(184, 247, 255, 0.85)";
        ctx.fillText(
          `GHOST TARGET ${formatClockTime(sim.ghostPlayback.duration)}`,
          xPad,
          telemetryY
        );
        telemetryY += lineGap;
      } else if (sim.ghostEnabled && !compact) {
        ctx.fillStyle = hiContrast ? "#c8f8ff" : "rgba(160, 195, 225, 0.65)";
        ctx.fillText("GHOST READY (NO PRIOR RUN)", xPad, telemetryY);
        telemetryY += lineGap;
      }

      if (sim.missionId) {
        const activeMission = MISSIONS.find((m) => m.id === sim.missionId);
        if (activeMission) {
          let missionText = `MISSION ${activeMission.title}: `;
          if (sim.missionState === "complete") {
            ctx.fillStyle = "#00ff9d";
            missionText += "COMPLETE!";
          } else if (sim.missionState === "failed") {
            ctx.fillStyle = "#ff4d94";
            missionText += "FAILED";
          } else {
            ctx.fillStyle = hiContrast ? "#ffff00" : "#ffd60a";
            if (activeMission.category === "no_collision") {
              missionText += "CLEAN RUN";
            } else if (activeMission.category === "timed_boost") {
              missionText += `${Math.min(activeMission.target, sim.missionProgress).toFixed(1)}/${activeMission.target.toFixed(1)}S`;
            } else {
              missionText += `${Math.min(activeMission.target, Math.floor(sim.missionProgress))}/${activeMission.target}`;
            }
          }
          ctx.fillText(missionText, xPad, telemetryY);
        }
      }
      ctx.restore();
    }

    drawSpeedLines(ctx, w, h, car, sim, state) {
      if (this.visualSettings.reducedMotion) return;
      if (state !== GAME_STATES.PLAYING && state !== GAME_STATES.REPLAY) return;
      const q = this.getQualityProfile();
      const vfxScale = this.getEffectiveVfx();
      if (q.speedLinesMax <= 0 || vfxScale <= 0.08) return;

      const speedRatio = clamp((car.speed - 250) / 360, 0, 1);
      const intensity = car.isBoosting ? Math.max(0.65, speedRatio) : speedRatio * 0.6;
      if (intensity <= 0.04) return;

      const lineCount = Math.min(this.speedLines.length, Math.round(q.speedLinesMax * intensity));
      if (lineCount <= 0) return;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const halfDiag = Math.hypot(cx, cy);
      ctx.save();
      ctx.lineCap = "round";

      for (let i = 0; i < lineCount; i += 1) {
        const s = this.speedLines[i];
        const cycle = (s.phase + sim.visualTime * (car.isBoosting ? 2.6 : 1.7)) % 1;
        const r0 = halfDiag * (s.inner + cycle * 0.14);
        const r1 = r0 + halfDiag * s.len * intensity;
        const alpha = (1 - Math.abs(cycle * 2 - 1)) * 0.34 * intensity * vfxScale;
        if (alpha <= 0.015) continue;
        ctx.strokeStyle = s.isMagenta
          ? `rgba(255, 0, 204, ${alpha.toFixed(3)})`
          : `rgba(0, 245, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = s.width;
        const cos = Math.cos(s.angle);
        const sin = Math.sin(s.angle);
        ctx.beginPath();
        ctx.moveTo(cx + cos * r0, cy + sin * r0);
        ctx.lineTo(cx + cos * r1, cy + sin * r1);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawTransitionSweep(ctx, w, h, level, sim) {
      if (this.visualSettings.reducedMotion) return;
      const p = clamp(sim.transitionTimer / 0.72, 0, 1);
      const scanY = (1 - p) * h;
      ctx.save();
      ctx.globalAlpha = p * 0.55;
      ctx.fillStyle = "rgba(4, 8, 22, 0.35)";
      ctx.fillRect(0, 0, w, p * h * 0.18);
      ctx.fillStyle = level.accentPrimary || "#00f5ff";
      ctx.fillRect(0, scanY - 2, w, 3);
      ctx.fillStyle = level.accentSecondary || "#ff00cc";
      ctx.fillRect(0, h - scanY, w, 2);
      ctx.restore();
    }

    drawLevelIntroBanner(ctx, w, h, level, bannerTimer, sim = null) {
      const alpha = clamp(bannerTimer / 0.6, 0, 1);
      const slideOffset = this.visualSettings.reducedMotion
        ? 0
        : (1 - clamp((2.6 - bannerTimer) / 0.35, 0, 1)) * -18;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(7, 11, 26, 0.88)";
      ctx.strokeStyle = level.accentPrimary;
      ctx.lineWidth = 1.6;

      const boxW = Math.min(480, w - 40);
      const boxH = 58;
      const bx = (w - boxW) * 0.5;
      const by = 20 + slideOffset;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeRect(bx, by, boxW, boxH);

      // Corner telemetry brackets
      ctx.strokeStyle = level.accentSecondary || "#ff00cc";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by + 10);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + 10, by);
      ctx.moveTo(bx + boxW - 10, by + boxH);
      ctx.lineTo(bx + boxW, by + boxH);
      ctx.lineTo(bx + boxW, by + boxH - 10);
      ctx.stroke();

      const modeId = sim && sim.gameMode ? sim.gameMode : "campaign";
      const modeCfg = GAME_MODES[modeId] || GAME_MODES.campaign;

      ctx.textAlign = "center";
      ctx.font = '700 14px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = level.accentPrimary;
      const topTitle =
        modeId === "campaign"
          ? `LEVEL ${level.code} // ${level.name}`
          : `${modeCfg.label} // ${level.name}`;
      ctx.fillText(topTitle, w * 0.5, by + 23);

      ctx.font = '600 11px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = "#eef6ff";
      let goalMsg = level.hasObstacles
        ? `COLLECT ${level.energyTarget} CORES BEFORE ${level.timeLimit}s // AVOID BLOCKERS`
        : `COLLECT ${level.energyTarget} CORES TO COMPLETE TRAINING`;
      if (modeId !== "campaign") {
        goalMsg = modeCfg.rule.toUpperCase();
      }
      ctx.fillText(goalMsg, w * 0.5, by + 42);
      ctx.restore();
    }

    drawLaunchCountdown(ctx, w, h, level, sim) {
      const rem = Math.max(0, sim.launchCountdown || 0);
      if (rem <= 0) return;
      const label =
        rem > 1.4
          ? "3"
          : rem > 0.7
            ? "2"
            : rem > 0.18
              ? "1"
              : "ECLIPSE!";

      ctx.save();
      ctx.fillStyle = "rgba(5, 2, 13, 0.42)";
      ctx.fillRect(0, 0, w, h);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '900 54px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = label === "ECLIPSE!" ? "#ff00cc" : "#00f5ff";
      if (!this.visualSettings.highContrastHud) {
        ctx.shadowColor = label === "ECLIPSE!" ? "#ff00cc" : "#00f5ff";
        ctx.shadowBlur = 24;
      }
      ctx.fillText(label, w * 0.5, h * 0.44);

      ctx.shadowBlur = 0;
      ctx.font = '700 12px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = "#eef6ff";
      ctx.fillText(
        `FINAL CHAMPIONSHIP // ${level.name}`,
        w * 0.5,
        h * 0.44 + 46
      );
      ctx.restore();
    }

    drawRainOverlay(ctx, w, h, sim, weather) {
      const vfxScale = this.getEffectiveVfx();
      if (vfxScale <= 0.05) return;

      const activeCount = Math.max(
        12,
        Math.round(this.rainPool.length * weather.rainDensity * (0.45 + 0.55 * vfxScale))
      );
      const freezeRain = this.visualSettings.reducedMotion;
      const timeSec = freezeRain ? 0 : sim.visualTime;

      ctx.save();
      ctx.strokeStyle =
        weather.id === "storm" ? "rgba(175, 225, 255, 0.45)" : "rgba(120, 225, 255, 0.36)";
      ctx.lineWidth = 1.15;
      ctx.beginPath();

      for (let i = 0; i < activeCount; i += 1) {
        const drop = this.rainPool[i];
        const rx = ((drop.nx - timeSec * 0.18 * drop.speed) % 1 + 1) % 1;
        const ry = ((drop.ny + timeSec * 0.92 * drop.speed) % 1 + 1) % 1;
        const sx = rx * w;
        const sy = ry * h;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - drop.len * 0.28, sy + drop.len);
      }
      ctx.stroke();

      // Subtle pavement rain splash rings along outer periphery
      if (!freezeRain && weather.wetSheen >= 0.7) {
        ctx.strokeStyle = "rgba(0, 245, 255, 0.22)";
        ctx.lineWidth = 1;
        const splashCount = Math.min(10, Math.round(8 * weather.rainDensity));
        for (let s = 0; s < splashCount; s += 1) {
          const drop = this.rainPool[s * 7];
          const phase = (timeSec * 2.1 + drop.nx * 5) % 1;
          const rad = 3 + phase * 10;
          ctx.globalAlpha = (1 - phase) * 0.3 * vfxScale;
          ctx.beginPath();
          ctx.arc(drop.nx * w, drop.ny * h, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawFogOverlay(ctx, w, h, weather) {
      const grad = this.fogVignetteGrads[weather.id];
      if (!grad) return;
      const vfxScale = Math.max(0.35, this.getEffectiveVfx());

      ctx.save();
      ctx.globalAlpha = vfxScale;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    drawLightningOverlay(ctx, w, h, sim) {
      if (this.visualSettings.reducedMotion || !this.visualSettings.weatherLightning) return;
      const vfxScale = this.getEffectiveVfx();
      if (vfxScale <= 0.08) return;

      const intensity = clamp(sim.lightningFlash * vfxScale, 0, 1);
      ctx.save();
      ctx.fillStyle = `rgba(215, 242, 255, ${(intensity * 0.22).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      const bolt = sim.lightningBolt;
      if (bolt && bolt.length >= 2) {
        ctx.strokeStyle = `rgba(220, 248, 255, ${(intensity * 0.82).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < bolt.length; i += 1) {
          const bx = bolt[i].nx * w;
          const by = bolt[i].ny * h;
          if (i === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    drawWeatherShiftBanner(ctx, w, h, sim) {
      const weather = sim.weatherProfile || WEATHER_PROFILES.dry;
      const alpha = clamp(sim.weatherAlertTimer / 0.55, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(8, 12, 28, 0.88)";
      ctx.strokeStyle = weather.accentColor;
      ctx.lineWidth = 1.6;

      const boxW = Math.min(420, w - 36);
      const boxH = 44;
      const bx = (w - boxW) * 0.5;
      const by = sim.bannerTimer > 0 ? 84 : 20;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.textAlign = "center";
      ctx.font = '700 12px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = weather.accentColor;
      ctx.fillText(`ROAD CONDITION // ${weather.roadLabel}`, w * 0.5, by + 18);

      ctx.font = '600 10.5px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = "#e8f4ff";
      ctx.fillText(weather.alertCopy, w * 0.5, by + 35);
      ctx.restore();
    }

    drawMinimap(ctx, w, h, car, collectibles, obstacles, level, aiRacers = null) {
      if (w < 430 || h < 240) return;

      const compactMap = w < 700 || h < 340;
      const mapW = compactMap ? 114 : 148;
      const mapH = compactMap ? 82 : 108;
      const pad = compactMap ? 10 : 14;
      const x0 = w - mapW - pad;
      const y0 = pad;

      ctx.save();
      ctx.fillStyle = "rgba(7, 11, 26, 0.78)";
      ctx.strokeStyle = "rgba(157, 78, 221, 0.42)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      this.drawRoundRectPath(ctx, x0, y0, mapW, mapH, 8);
      ctx.fill();
      ctx.stroke();

      const scale = compactMap ? 0.043 : 0.056;
      const cx = x0 + mapW * 0.5;
      const cy = y0 + mapH * 0.52;

      ctx.strokeStyle = level.accentPrimary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const pts = this.track.points;
      for (let i = 0; i < pts.length; i += 3) {
        const mx = cx + pts[i].x * scale;
        const my = cy + pts[i].y * scale;
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = "#00f5ff";
      for (let i = 0; i < collectibles.length; i += 1) {
        const orb = collectibles[i];
        if (!orb.active) continue;
        ctx.fillRect(cx + orb.x * scale - 1.5, cy + orb.y * scale - 1.5, 3, 3);
      }

      if (obstacles) {
        ctx.fillStyle = "#ff2a85";
        for (let i = 0; i < obstacles.length; i += 1) {
          const obs = obstacles[i];
          ctx.fillRect(cx + obs.x * scale - 2, cy + obs.y * scale - 2, 4, 4);
        }
      }

      if (aiRacers && aiRacers.length > 0) {
        for (let i = 0; i < aiRacers.length; i += 1) {
          const ai = aiRacers[i];
          ctx.fillStyle = ai.personality.tagColor;
          ctx.beginPath();
          ctx.arc(cx + ai.x * scale, cy + ai.y * scale, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = "#eef6ff";
      ctx.beginPath();
      ctx.arc(cx + car.x * scale, cy + car.y * scale, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawCanvasTelemetry(ctx, w, h, state, level) {
      ctx.save();
      ctx.font = '600 11px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = "rgba(142, 164, 200, 0.7)";
      ctx.textAlign = "left";
      ctx.fillText(
        `G0051 // ${level.code} ${level.name} // STATE: ${state}`,
        16,
        h - 14
      );

      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(0, 245, 255, 0.7)";
      ctx.fillText(`${w}x${h} @ ${this.dpr}x`, w - 16, h - 14);
      ctx.restore();
    }
  }

  /**
   * Synchronizes DOM HUD readouts, overlays, and interactive controls.
   * Caches last rendered telemetry strings to avoid redundant DOM writes.
   */
  class HUDController {
    constructor(handlers) {
      this.handlers = handlers;
      this.levelsOpen = false;
      this.settingsOpen = false;
      this.recordsOpen = false;
      this.trophiesOpen = false;
      this.garageOpen = false;
      this.modesOpen = false;
      this.missionsOpen = false;
      this.replaysOpen = false;
      this.pendingModeId = "campaign";
      this.scorePulseTimer = 0;
      this.boostPulseTimer = 0;
      this.livesPulseTimer = 0;
      this.weatherPulseTimer = 0;
      this.toastQueue = [];
      this.toastTimer = 0;
      this.pendingLevelIndex = 0;

      this._lastTelemetry = {
        objective: "",
        score: "",
        lives: "",
        timer: "",
        boost: -1,
        boostEmpty: null,
        powerUpKey: "",
        powerUpPct: -1,
        missionKey: "",
        gamepadConnected: null,
        gamepadLabel: "",
        weatherId: "",
        lowTime: null,
        lowTimePulse: null,
        lowLives: null,
      };

      this.el = {
        appShell: document.getElementById("app-shell"),
        touchControls: document.getElementById("touch-controls"),
        touchBoost: document.getElementById("touch-boost"),

        level: document.getElementById("hud-level"),
        difficultyBadge: document.getElementById("hud-difficulty"),
        objectiveLabel: document.getElementById("hud-objective-label"),
        objective: document.getElementById("hud-objective"),
        livesLabel: document.getElementById("hud-lives-label"),
        lives: document.getElementById("hud-lives"),
        score: document.getElementById("hud-score"),
        timerLabel: document.getElementById("hud-timer-label"),
        timer: document.getElementById("hud-timer"),
        boostText: document.getElementById("hud-boost-text"),
        boostFill: document.getElementById("hud-boost-fill"),
        boostBarWrap: document.getElementById("hud-boost-bar-wrap"),
        cardPowerUp: document.getElementById("hud-card-powerup"),
        powerUpName: document.getElementById("hud-powerup-name"),
        powerUpTimer: document.getElementById("hud-powerup-timer"),
        powerUpFill: document.getElementById("hud-powerup-fill"),
        powerUpBarWrap: document.getElementById("hud-powerup-bar-wrap"),
        cardMission: document.getElementById("hud-card-mission"),
        missionName: document.getElementById("hud-mission-name"),
        missionStatus: document.getElementById("hud-mission-status"),
        missionFill: document.getElementById("hud-mission-fill"),
        missionBarWrap: document.getElementById("hud-mission-bar-wrap"),
        gamepadText: document.getElementById("hud-gamepad"),
        weatherText: document.getElementById("hud-weather"),
        stormAlertText: document.getElementById("hud-storm-alert"),
        overdriveStatus: document.getElementById("hud-overdrive-status"),
        overdriveFill: document.getElementById("hud-overdrive-fill"),
        overdriveBarWrap: document.getElementById("hud-overdrive-bar-wrap"),
        btnOverdriveTrigger: document.getElementById("btn-overdrive-trigger"),

        cardObjective: document.getElementById("hud-card-objective"),
        cardLives: document.getElementById("hud-card-lives"),
        cardScore: document.getElementById("hud-card-score"),
        cardTimer: document.getElementById("hud-card-timer"),
        cardBoost: document.getElementById("hud-card-boost"),
        cardWeather: document.getElementById("hud-card-weather"),
        cardStorm: document.getElementById("hud-card-storm"),
        cardOverdrive: document.getElementById("hud-card-overdrive"),
        cardGamepad: document.getElementById("hud-card-gamepad"),

        menuSelectedLevel: document.getElementById("menu-selected-level"),
        menuSelectedMode: document.getElementById("menu-selected-mode"),
        menuDiffSummary: document.getElementById("menu-difficulty-summary"),
        levelGrid: document.getElementById("level-grid"),
        campaignProgressFill: document.getElementById("campaign-progress-fill"),
        campaignProgressText: document.getElementById("campaign-progress-text"),
        campaignProgressPct: document.getElementById("campaign-progress-pct"),
        campaignConfirmBox: document.getElementById("campaign-confirm-box"),
        levelLockNotice: document.getElementById("level-lock-notice"),
        btnLaunchSelected: document.getElementById("btn-launch-selected"),
        modeGrid: document.getElementById("mode-grid"),
        modeSelectedSummary: document.getElementById("mode-selected-summary"),
        diffButtons: [
          document.getElementById("diff-menu-easy"),
          document.getElementById("diff-menu-normal"),
          document.getElementById("diff-menu-hard"),
          document.getElementById("diff-levels-easy"),
          document.getElementById("diff-levels-normal"),
          document.getElementById("diff-levels-hard"),
        ].filter(Boolean),

        btnHudPause: document.getElementById("btn-hud-pause"),
        btnHudLevels: document.getElementById("btn-hud-levels"),
        btnHudRestart: document.getElementById("btn-hud-restart"),
        btnHudMute: document.getElementById("btn-hud-mute"),
        sliderVolume: document.getElementById("hud-volume"),

        summaryLcStatus: document.getElementById("summary-lc-status"),
        summaryLcSubtitle: document.getElementById("summary-lc-subtitle"),
        summaryLcScore: document.getElementById("summary-lc-score"),
        summaryLcTime: document.getElementById("summary-lc-time"),
        summaryLcCores: document.getElementById("summary-lc-cores"),
        summaryLcRecords: document.getElementById("summary-lc-records"),

        summaryWinScore: document.getElementById("summary-win-score"),
        summaryWinEyebrow: document.getElementById("summary-win-eyebrow"),
        summaryWinSubtitle: document.getElementById("summary-win-subtitle"),
        summaryWinTimeLabel: document.getElementById("summary-win-time-label"),
        summaryWinTime: document.getElementById("summary-win-time"),
        summaryWinObjLabel: document.getElementById("summary-win-obj-label"),
        summaryWinCores: document.getElementById("summary-win-cores"),
        summaryWinLives: document.getElementById("summary-win-lives"),
        summaryWinRecords: document.getElementById("summary-win-records"),
        winChampAwards: document.getElementById("win-champ-awards"),
        summaryWinAchievements: document.getElementById("summary-win-achievements"),
        summaryWinDrift: document.getElementById("summary-win-drift"),
        winCampaignSummary: document.getElementById("win-campaign-summary"),

        gameOverReason: document.getElementById("gameover-reason"),
        summaryGoScore: document.getElementById("summary-go-score"),
        summaryGoCores: document.getElementById("summary-go-cores"),
        summaryGoTime: document.getElementById("summary-go-time"),
        summaryGoLives: document.getElementById("summary-go-lives"),

        overlays: {
          [GAME_STATES.MENU]: document.getElementById("overlay-menu"),
          [GAME_STATES.CHAMP_INTRO]: document.getElementById("overlay-championship-intro"),
          [GAME_STATES.PAUSED]: document.getElementById("overlay-paused"),
          [GAME_STATES.LEVEL_COMPLETE]: document.getElementById("overlay-level-complete"),
          [GAME_STATES.WIN]: document.getElementById("overlay-win"),
          [GAME_STATES.GAME_OVER]: document.getElementById("overlay-game-over"),
        },
        overlayLevels: document.getElementById("overlay-levels"),
        overlayModes: document.getElementById("overlay-modes"),
        overlayMissions: document.getElementById("overlay-missions"),
        overlaySettings: document.getElementById("overlay-settings"),
        overlayRecords: document.getElementById("overlay-records"),
        overlayTrophies: document.getElementById("overlay-trophies"),
        overlayGarage: document.getElementById("overlay-garage"),
        overlayTutorialComplete: document.getElementById("overlay-tutorial-complete"),

        missionGrid: document.getElementById("mission-grid"),
        missionProgressFill: document.getElementById("mission-progress-fill"),
        missionProgressText: document.getElementById("mission-progress-text"),

        overlayReplays: document.getElementById("overlay-replays"),
        replayStorageText: document.getElementById("replay-storage-text"),
        replayList: document.getElementById("replay-list"),
        replayControls: document.getElementById("replay-controls"),
        replayHighlightPill: document.getElementById("replay-highlight-pill"),
        replayTitle: document.getElementById("replay-title"),
        replayTime: document.getElementById("replay-time"),
        replayProgressTrack: document.getElementById("replay-progress-track"),
        replayProgressFill: document.getElementById("replay-progress-fill"),
        btnReplayPause: document.getElementById("btn-replay-pause"),
        btnReplaySpeed: document.getElementById("btn-replay-speed"),
        btnReplayCamera: document.getElementById("btn-replay-camera"),
        btnLcWatchReplay: document.getElementById("btn-lc-watch-replay"),
        btnWinWatchReplay: document.getElementById("btn-win-watch-replay"),

        garagePreviewCanvas: document.getElementById("garage-preview-canvas"),
        garageSpecSummary: document.getElementById("garage-spec-summary"),
        garageDesigns: document.getElementById("garage-designs"),
        garagePaints: document.getElementById("garage-paints"),
        garageWheels: document.getElementById("garage-wheels"),
        garageGlows: document.getElementById("garage-glows"),

        recordsGrid: document.getElementById("records-grid"),
        recFastestRun: document.getElementById("rec-fastest-run"),
        recBestDrift: document.getElementById("rec-best-drift"),
        recTotalClears: document.getElementById("rec-total-clears"),
        recordsConfirmBox: document.getElementById("records-confirm-box"),

        trophyGrid: document.getElementById("trophy-grid"),
        trophyProgressFill: document.getElementById("trophy-progress-fill"),
        trophyProgressText: document.getElementById("trophy-progress-text"),
        achievementToast: document.getElementById("achievement-toast"),
        toastIcon: document.getElementById("toast-icon"),
        toastTitle: document.getElementById("toast-title"),
        toastDesc: document.getElementById("toast-desc"),

        tutorialBanner: document.getElementById("tutorial-banner"),
        tutorialStepBadge: document.getElementById("tutorial-step-badge"),
        tutorialStepTitle: document.getElementById("tutorial-step-title"),
        tutorialInstruction: document.getElementById("tutorial-instruction"),
        tutorialProgress: document.getElementById("tutorial-progress"),
        btnPausedSkipTutorial: document.getElementById("btn-paused-skip-tutorial"),

        settingMasterVol: document.getElementById("setting-master-volume"),
        settingMasterVolVal: document.getElementById("setting-master-volume-val"),
        settingSfxVol: document.getElementById("setting-sfx-volume"),
        settingSfxVolVal: document.getElementById("setting-sfx-volume-val"),
        settingVfx: document.getElementById("setting-vfx-intensity"),
        settingVfxVal: document.getElementById("setting-vfx-intensity-val"),
        settingEffectsQuality: document.getElementById("setting-effects-quality"),
        settingShake: document.getElementById("setting-screen-shake"),
        settingReducedMotion: document.getElementById("setting-reduced-motion"),
        settingHighContrast: document.getElementById("setting-high-contrast"),
        settingWeatherMode: document.getElementById("setting-weather-mode"),
        settingLightning: document.getElementById("setting-lightning"),
        settingGhostEnabled: document.getElementById("setting-ghost-enabled"),
        keybindStatus: document.getElementById("keybind-status"),
        keybindButtons: {
          accelerate: document.getElementById("bind-accelerate"),
          brake: document.getElementById("bind-brake"),
          left: document.getElementById("bind-left"),
          right: document.getElementById("bind-right"),
          boost: document.getElementById("bind-boost"),
          pause: document.getElementById("bind-pause"),
          restart: document.getElementById("bind-restart"),
        },
      };

      this.renderLevelCards(0);
      this.renderModeCards("campaign");
      this.renderGarageOptions();
      this.bindButtons();
    }

    bindButtons() {
      const bindClick = (id, fn) => {
        const node = document.getElementById(id);
        if (node) {
          node.addEventListener("click", (e) => {
            e.currentTarget.blur();
            if (this.handlers.onMenuClick) {
              this.handlers.onMenuClick();
            }
            fn();
          });
        }
      };

      if (this.el.btnHudMute) {
        this.el.btnHudMute.addEventListener("click", (e) => {
          e.currentTarget.blur();
          this.handlers.onToggleMute();
        });
      }
      if (this.el.sliderVolume) {
        this.el.sliderVolume.addEventListener("input", (e) => {
          this.handlers.onVolumeChange(Number(e.currentTarget.value) / 100);
        });
      }

      bindClick("btn-start-game", () => this.handlers.onStart());
      bindClick("btn-open-tutorial", () => this.handlers.onStartTutorial());
      bindClick("btn-open-modes", () => this.openModes());
      bindClick("btn-open-missions", () => this.openMissions());
      bindClick("btn-open-levels", () => this.openLevelSelect());
      bindClick("btn-open-records", () => this.openRecords());
      bindClick("btn-open-trophies", () => this.openTrophies());
      bindClick("btn-open-garage", () => this.openGarage());
      bindClick("btn-open-replays", () => this.openReplays());
      bindClick("btn-open-settings", () => this.openSettings());
      bindClick("btn-menu-restart", () => this.handlers.onRestartFromLevelOne());
      bindClick("btn-return-home", () => {
        if (this.handlers.onReturnHome) this.handlers.onReturnHome();
      });

      for (const btn of this.el.diffButtons) {
        btn.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) this.handlers.onMenuClick();
          const diffId = btn.dataset.difficulty;
          if (diffId && this.handlers.onSelectDifficulty) {
            this.handlers.onSelectDifficulty(diffId);
          }
        });
      }

      bindClick("btn-tutorial-skip", () => this.handlers.onSkipTutorial());
      bindClick("btn-tutorial-restart", () => this.handlers.onStartTutorial());
      bindClick("btn-tut-start-level1", () => this.handlers.onSkipTutorial());
      bindClick("btn-tut-replay", () => this.handlers.onStartTutorial());
      bindClick("btn-tut-menu", () => this.handlers.onMenu());

      bindClick("btn-hud-pause", () => this.handlers.onTogglePause());
      bindClick("btn-hud-levels", () => this.handlers.onHudLevels());
      bindClick("btn-hud-restart", () => this.handlers.onRestart());
      bindClick("btn-champ-launch", () => {
        if (this.handlers.onChampLaunch) this.handlers.onChampLaunch();
      });
      bindClick("btn-champ-menu", () => this.handlers.onMenu());
      bindClick("hud-card-overdrive", () => {
        if (this.handlers.onOverdriveTrigger) this.handlers.onOverdriveTrigger();
      });
      bindClick("btn-overdrive-trigger", () => {
        if (this.handlers.onOverdriveTrigger) this.handlers.onOverdriveTrigger();
      });

      bindClick("btn-close-levels", () => this.closeLevelSelect());
      bindClick("btn-reset-campaign", () => {
        if (this.el.campaignConfirmBox) {
          this.el.campaignConfirmBox.hidden = false;
        }
      });
      bindClick("btn-cancel-reset-campaign", () => {
        if (this.el.campaignConfirmBox) {
          this.el.campaignConfirmBox.hidden = true;
        }
      });
      bindClick("btn-confirm-reset-campaign", () => {
        if (this.el.campaignConfirmBox) {
          this.el.campaignConfirmBox.hidden = true;
        }
        if (this.handlers.onResetCampaignProgress) {
          this.handlers.onResetCampaignProgress();
        }
      });
      bindClick("btn-launch-selected", () => {
        if (this.handlers.onLaunchLevel && this.handlers.onLaunchLevel(this.pendingLevelIndex)) {
          this.closeLevelSelect();
        }
      });

      bindClick("btn-close-modes", () => this.closeModes());
      bindClick("btn-launch-mode", () => {
        this.closeModes();
        if (this.handlers.onLaunchMode) {
          this.handlers.onLaunchMode(this.pendingModeId);
        }
      });

      bindClick("btn-close-missions", () => this.closeMissions());
      bindClick("btn-clear-mission", () => {
        if (this.handlers.onClearMission) {
          this.handlers.onClearMission();
        }
        if (this.handlers.getMissionsSnapshot) {
          this.renderMissionView(this.handlers.getMissionsSnapshot());
        }
      });
      bindClick("btn-launch-mission", () => {
        this.closeMissions();
        if (this.handlers.onLaunchMission) {
          this.handlers.onLaunchMission();
        }
      });

      bindClick("btn-resume-game", () => this.handlers.onResume());
      bindClick("btn-paused-restart", () => this.handlers.onRestart());
      bindClick("btn-paused-skip-tutorial", () => this.handlers.onSkipTutorial());
      bindClick("btn-paused-modes", () => this.openModes());
      bindClick("btn-paused-missions", () => this.openMissions());
      bindClick("btn-paused-levels", () => this.openLevelSelect());
      bindClick("btn-paused-records", () => this.openRecords());
      bindClick("btn-paused-replays", () => this.openReplays());
      bindClick("btn-paused-trophies", () => this.openTrophies());

      bindClick("btn-close-replays", () => this.closeReplays());
      bindClick("btn-replays-done", () => this.closeReplays());
      bindClick("btn-clear-replays", () => {
        if (this.handlers.onClearReplays) {
          this.handlers.onClearReplays();
        }
        if (this.handlers.getReplaysSnapshot) {
          this.renderReplaysView(this.handlers.getReplaysSnapshot());
        }
      });

      bindClick("btn-replay-pause", () => {
        if (this.handlers.onToggleReplayPause) this.handlers.onToggleReplayPause();
      });
      bindClick("btn-replay-speed", () => {
        if (this.handlers.onCycleReplaySpeed) this.handlers.onCycleReplaySpeed();
      });
      bindClick("btn-replay-camera", () => {
        if (this.handlers.onCycleReplayCamera) this.handlers.onCycleReplayCamera();
      });
      bindClick("btn-replay-restart", () => {
        if (this.handlers.onRestartReplay) this.handlers.onRestartReplay();
      });
      bindClick("btn-replay-exit", () => {
        if (this.handlers.onExitReplay) this.handlers.onExitReplay();
      });
      bindClick("btn-lc-watch-replay", () => {
        if (this.handlers.onWatchLastReplay) this.handlers.onWatchLastReplay();
      });
      bindClick("btn-win-watch-replay", () => {
        if (this.handlers.onWatchLastReplay) this.handlers.onWatchLastReplay();
      });
      bindClick("btn-paused-settings", () => this.openSettings());
      bindClick("btn-paused-menu", () => this.handlers.onMenu());

      bindClick("btn-close-trophies", () => this.closeTrophies());
      bindClick("btn-trophies-done", () => this.closeTrophies());

      bindClick("btn-close-garage", () => this.closeGarage());
      bindClick("btn-garage-done", () => this.closeGarage());
      bindClick("btn-garage-reset", () => {
        if (this.handlers.onResetVehicleStyle) {
          this.handlers.onResetVehicleStyle();
        }
      });

      bindClick("btn-close-records", () => this.closeRecords());
      bindClick("btn-records-done", () => this.closeRecords());
      bindClick("btn-reset-records", () => this.promptResetRecords());
      bindClick("btn-cancel-reset-records", () => this.cancelResetRecords());
      bindClick("btn-confirm-reset-records", () => this.confirmResetRecords());

      bindClick("btn-close-settings", () => this.closeSettings());
      bindClick("btn-save-settings", () => this.closeSettings());
      bindClick("btn-reset-settings", () => {
        if (this.handlers.onResetSettings) {
          this.handlers.onResetSettings();
        }
      });

      this.bindSettingsInputs();

      bindClick("btn-next-level", () => this.handlers.onNextLevel());
      bindClick("btn-lc-restart", () => this.handlers.onRestart());
      bindClick("btn-lc-menu", () => this.handlers.onMenu());

      bindClick("btn-win-restart-all", () => this.handlers.onRestartFromLevelOne());
      bindClick("btn-win-restart", () => this.handlers.onRestart());
      bindClick("btn-win-levels", () => this.openLevelSelect());
      bindClick("btn-win-menu", () => this.handlers.onMenu());

      bindClick("btn-go-restart", () => this.handlers.onRestart());
      bindClick("btn-go-restart-all", () => this.handlers.onRestartFromLevelOne());
      bindClick("btn-go-levels", () => this.openLevelSelect());
      bindClick("btn-go-menu", () => this.handlers.onMenu());
    }

    bindSettingsInputs() {
      if (this.el.settingMasterVol) {
        this.el.settingMasterVol.addEventListener("input", (e) => {
          this.handlers.onVolumeChange(Number(e.currentTarget.value) / 100);
        });
      }
      if (this.el.settingSfxVol) {
        this.el.settingSfxVol.addEventListener("input", (e) => {
          this.handlers.onSfxVolumeChange(Number(e.currentTarget.value) / 100);
        });
      }
      if (this.el.settingVfx) {
        this.el.settingVfx.addEventListener("input", (e) => {
          this.handlers.onVfxChange(Number(e.currentTarget.value) / 100);
        });
      }
      if (this.el.settingEffectsQuality) {
        this.el.settingEffectsQuality.addEventListener("change", (e) => {
          if (this.handlers.onEffectsQualityChange) {
            this.handlers.onEffectsQualityChange(e.currentTarget.value);
          }
        });
      }
      if (this.el.settingShake) {
        this.el.settingShake.addEventListener("change", (e) => {
          this.handlers.onToggleShake(Boolean(e.currentTarget.checked));
        });
      }
      if (this.el.settingReducedMotion) {
        this.el.settingReducedMotion.addEventListener("change", (e) => {
          this.handlers.onToggleReducedMotion(Boolean(e.currentTarget.checked));
        });
      }
      if (this.el.settingHighContrast) {
        this.el.settingHighContrast.addEventListener("change", (e) => {
          this.handlers.onToggleHighContrast(Boolean(e.currentTarget.checked));
        });
      }
      if (this.el.settingWeatherMode) {
        this.el.settingWeatherMode.addEventListener("change", (e) => {
          if (this.handlers.onWeatherModeChange) {
            this.handlers.onWeatherModeChange(e.currentTarget.value);
          }
        });
      }
      if (this.el.settingLightning) {
        this.el.settingLightning.addEventListener("change", (e) => {
          if (this.handlers.onToggleLightning) {
            this.handlers.onToggleLightning(Boolean(e.currentTarget.checked));
          }
        });
      }
      if (this.el.settingGhostEnabled) {
        this.el.settingGhostEnabled.addEventListener("change", (e) => {
          if (this.handlers.onToggleGhostEnabled) {
            this.handlers.onToggleGhostEnabled(Boolean(e.currentTarget.checked));
          }
        });
      }

      for (const [action, btn] of Object.entries(this.el.keybindButtons)) {
        if (!btn) continue;
        btn.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) this.handlers.onMenuClick();
          this.clearListeningHighlight();
          btn.classList.add("is-listening");
          btn.textContent = "PRESS KEY...";
          if (this.el.keybindStatus) {
            this.el.keybindStatus.textContent = `Listening for "${action.toUpperCase()}" (Esc cancels)`;
          }
          if (this.handlers.onStartRebind) {
            this.handlers.onStartRebind(action);
          }
        });
      }
    }

    clearListeningHighlight() {
      for (const btn of Object.values(this.el.keybindButtons)) {
        if (btn) btn.classList.remove("is-listening");
      }
    }

    openSettings() {
      this.settingsOpen = true;
      this.setOverlayVisibility(this.el.overlaySettings, true);
    }

    closeSettings() {
      this.settingsOpen = false;
      this.clearListeningHighlight();
      if (this.handlers.onCancelRebind) {
        this.handlers.onCancelRebind();
      }
      if (this.el.keybindStatus) {
        this.el.keybindStatus.textContent = "Click any control to rebind (Esc cancels)";
      }
      this.setOverlayVisibility(this.el.overlaySettings, false);
    }

    openRecords() {
      this.recordsOpen = true;
      this.cancelResetRecords();
      if (this.handlers.getRecordsSnapshot) {
        this.renderRecordsView(this.handlers.getRecordsSnapshot());
      }
      this.setOverlayVisibility(this.el.overlayRecords, true);
    }

    closeRecords() {
      this.recordsOpen = false;
      this.cancelResetRecords();
      this.setOverlayVisibility(this.el.overlayRecords, false);
    }

    openTrophies() {
      this.trophiesOpen = true;
      if (this.handlers.getAchievementsSnapshot) {
        this.renderTrophyView(this.handlers.getAchievementsSnapshot());
      }
      this.setOverlayVisibility(this.el.overlayTrophies, true);
    }

    closeTrophies() {
      this.trophiesOpen = false;
      this.setOverlayVisibility(this.el.overlayTrophies, false);
    }

    openGarage() {
      this.garageOpen = true;
      this.setOverlayVisibility(this.el.overlayGarage, true);
      if (this.handlers.onRenderGaragePreview) {
        this.handlers.onRenderGaragePreview();
      }
    }

    closeGarage() {
      this.garageOpen = false;
      this.setOverlayVisibility(this.el.overlayGarage, false);
    }

    renderGarageOptions() {
      const renderGroup = (container, category, catalog, isPaint = false) => {
        if (!container) return;
        container.innerHTML = "";
        for (const item of Object.values(catalog)) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "garage-choice-btn";
          btn.dataset.garageCategory = category;
          btn.dataset.garageValue = item.id;
          if (isPaint) {
            btn.innerHTML = `<span class="paint-swatch" style="background:${item.primary}"></span><span>${item.label}</span>`;
          } else {
            btn.textContent = item.label;
          }
          btn.addEventListener("click", (e) => {
            e.currentTarget.blur();
            if (this.handlers.onMenuClick) this.handlers.onMenuClick();
            if (this.handlers.onSelectVehicleOption) {
              this.handlers.onSelectVehicleOption(category, item.id);
            }
          });
          container.appendChild(btn);
        }
      };

      renderGroup(this.el.garageDesigns, "design", VEHICLE_DESIGNS);
      renderGroup(this.el.garagePaints, "paint", VEHICLE_PAINTS, true);
      renderGroup(this.el.garageWheels, "wheels", VEHICLE_WHEELS);
      renderGroup(this.el.garageGlows, "glow", VEHICLE_GLOWS);
    }

    syncGarageUI(vehicleStyle) {
      const v = vehicleStyle || DEFAULT_VEHICLE_STYLE;
      const groups = [
        [this.el.garageDesigns, v.design],
        [this.el.garagePaints, v.paint],
        [this.el.garageWheels, v.wheels],
        [this.el.garageGlows, v.glow],
      ];
      for (const [container, activeId] of groups) {
        if (!container || !container.children) continue;
        for (let i = 0; i < container.children.length; i += 1) {
          const btn = container.children[i];
          if (btn && btn.dataset) {
            btn.classList.toggle("is-selected", btn.dataset.garageValue === activeId);
          }
        }
      }
      if (this.el.garageSpecSummary) {
        const d = VEHICLE_DESIGNS[v.design] || VEHICLE_DESIGNS.interceptor;
        const p = VEHICLE_PAINTS[v.paint] || VEHICLE_PAINTS.circuit;
        const w = VEHICLE_WHEELS[v.wheels] || VEHICLE_WHEELS.classic;
        const g = VEHICLE_GLOWS[v.glow] || VEHICLE_GLOWS.standard;
        this.el.garageSpecSummary.textContent = `${d.label} • ${p.label} • ${w.label} • ${g.label}`;
      }
    }

    renderTrophyView(snapshot) {
      if (!snapshot) return;
      const unlocked = snapshot.unlocked || {};
      const total = ACHIEVEMENTS.length;
      const count = snapshot.unlockedCount || 0;
      const pct = Math.round((count / Math.max(1, total)) * 100);

      if (this.el.trophyProgressText) {
        this.el.trophyProgressText.textContent = `${count} / ${total} UNLOCKED`;
      }
      if (this.el.trophyProgressFill) {
        this.el.trophyProgressFill.style.width = `${pct}%`;
      }
      if (!this.el.trophyGrid) return;
      this.el.trophyGrid.innerHTML = "";

      for (const item of ACHIEVEMENTS) {
        const isOpen = typeof unlocked[item.id] === "number";
        const card = document.createElement("div");
        card.className = `trophy-card${isOpen ? " is-unlocked" : ""}`;
        card.setAttribute("role", "listitem");
        card.innerHTML = `
          <div class="trophy-glyph" aria-hidden="true">${item.glyph}</div>
          <div class="trophy-info">
            <div class="trophy-top">
              <strong class="trophy-title">${item.title}</strong>
              <span class="trophy-tier">${isOpen ? `${item.tier} • UNLOCKED` : "LOCKED"}</span>
            </div>
            <p class="trophy-desc">${item.desc}</p>
          </div>
        `;
        this.el.trophyGrid.appendChild(card);
      }
    }

    enqueueAchievementToast(achievement) {
      if (!achievement) return;
      this.toastQueue.push(achievement);
      if (this.toastTimer <= 0) {
        this.showNextToast();
      }
    }

    showNextToast() {
      if (this.toastQueue.length === 0) {
        if (this.el.achievementToast) {
          this.el.achievementToast.hidden = true;
        }
        this.toastTimer = 0;
        return;
      }
      const next = this.toastQueue.shift();
      this.toastTimer = 3.4;
      if (this.el.toastIcon) this.el.toastIcon.textContent = next.glyph;
      if (this.el.toastTitle) this.el.toastTitle.textContent = next.title;
      if (this.el.toastDesc) this.el.toastDesc.textContent = next.desc;
      if (this.el.achievementToast) {
        this.el.achievementToast.hidden = false;
      }
    }

    promptResetRecords() {
      if (this.el.recordsConfirmBox) {
        this.el.recordsConfirmBox.hidden = false;
      }
    }

    cancelResetRecords() {
      if (this.el.recordsConfirmBox) {
        this.el.recordsConfirmBox.hidden = true;
      }
    }

    confirmResetRecords() {
      if (this.handlers.onResetRecords) {
        this.handlers.onResetRecords();
      }
      this.cancelResetRecords();
      if (this.handlers.getRecordsSnapshot) {
        this.renderRecordsView(this.handlers.getRecordsSnapshot());
      }
    }

    renderRecordsView(snapshot) {
      if (!snapshot) return;
      const data = snapshot.data;
      const recent = snapshot.recentUpdatedLevels || {};

      if (this.el.recFastestRun) {
        const fast = data.fastestCompletion;
        this.el.recFastestRun.textContent = fast
          ? `LVL ${fast.levelCode} — ${formatClockTime(fast.time)}`
          : "NO RECORD";
      }
      if (this.el.recBestDrift) {
        this.el.recBestDrift.textContent = `${data.bestDrift} PTS`;
      }
      if (this.el.recTotalClears) {
        this.el.recTotalClears.textContent = String(data.totalClears);
      }

      if (!this.el.recordsGrid) return;
      this.el.recordsGrid.innerHTML = "";
      for (const level of LEVELS) {
        const rec = data.levels[String(level.index)] || {
          bestTime: null,
          bestScore: 0,
          bestDrift: 0,
          clears: 0,
        };
        const isNew = Boolean(recent[String(level.index)]);
        const card = document.createElement("div");
        card.className = `record-card${isNew ? " is-new-record" : ""}`;
        card.setAttribute("role", "listitem");

        const timeLabel =
          rec.bestTime !== null ? formatClockTime(rec.bestTime) : "--:--.--";
        const scoreLabel =
          rec.bestScore > 0 ? this.formatScore(rec.bestScore) : "------";
        const driftLabel = rec.bestDrift > 0 ? `${rec.bestDrift} PTS` : "---";

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-code">LEVEL ${level.code} // ${level.name}</span>
            ${isNew ? '<span class="record-new-pill">NEW RECORD</span>' : `<span class="level-tier">${rec.clears} CLEARS</span>`}
          </div>
          <div class="record-card-metrics">
            <div class="record-metric">
              <span class="summary-label">BEST TIME</span>
              <span class="summary-value">${timeLabel}</span>
            </div>
            <div class="record-metric">
              <span class="summary-label">HIGH SCORE</span>
              <span class="summary-value">${scoreLabel}</span>
            </div>
            <div class="record-metric">
              <span class="summary-label">BEST DRIFT</span>
              <span class="summary-value">${driftLabel}</span>
            </div>
            <div class="record-metric">
              <span class="summary-label">STATUS</span>
              <span class="summary-value">${rec.clears > 0 ? "CLEARED" : "UNBEATEN"}</span>
            </div>
          </div>
        `;
        this.el.recordsGrid.appendChild(card);
      }
    }

    renderRecordBadges(container, badges) {
      if (!container) return;
      if (!badges || badges.length === 0) {
        container.hidden = true;
        container.innerHTML = "";
        return;
      }
      container.hidden = false;
      container.innerHTML = badges
        .map((label) => `<span class="record-badge">${label}</span>`)
        .join("");
    }

    syncSettingsUI(settings) {
      const masterPct = Math.round(settings.masterVolume * 100);
      const sfxPct = Math.round(settings.sfxVolume * 100);
      const vfxPct = Math.round(settings.vfxIntensity * 100);

      if (this.el.settingMasterVol) this.el.settingMasterVol.value = String(masterPct);
      if (this.el.settingMasterVolVal) this.el.settingMasterVolVal.textContent = `${masterPct}%`;
      if (this.el.settingSfxVol) this.el.settingSfxVol.value = String(sfxPct);
      if (this.el.settingSfxVolVal) this.el.settingSfxVolVal.textContent = `${sfxPct}%`;
      if (this.el.settingVfx) this.el.settingVfx.value = String(vfxPct);
      if (this.el.settingVfxVal) this.el.settingVfxVal.textContent = `${vfxPct}%`;
      if (this.el.settingEffectsQuality) {
        this.el.settingEffectsQuality.value = settings.effectsQuality || "high";
      }

      if (this.el.settingShake) this.el.settingShake.checked = Boolean(settings.screenShake);
      if (this.el.settingReducedMotion) {
        this.el.settingReducedMotion.checked = Boolean(settings.reducedMotion);
      }
      if (this.el.settingHighContrast) {
        this.el.settingHighContrast.checked = Boolean(settings.highContrastHud);
      }
      if (this.el.settingWeatherMode) {
        this.el.settingWeatherMode.value = settings.weatherMode || "auto";
      }
      if (this.el.settingLightning) {
        this.el.settingLightning.checked =
          settings.weatherLightning === undefined ? true : Boolean(settings.weatherLightning);
      }
      if (this.el.settingGhostEnabled) {
        this.el.settingGhostEnabled.checked =
          settings.ghostEnabled === undefined ? true : Boolean(settings.ghostEnabled);
      }
      this.syncGarageUI(settings.vehicle);

      if (this.el.appShell) {
        this.el.appShell.classList.toggle("is-reduced-motion", Boolean(settings.reducedMotion));
        this.el.appShell.classList.toggle("is-high-contrast", Boolean(settings.highContrastHud));
      }

      this.clearListeningHighlight();
      for (const [action, btn] of Object.entries(this.el.keybindButtons)) {
        if (btn && settings.keyBindings && settings.keyBindings[action]) {
          btn.textContent = SettingsManager.formatKeyCode(settings.keyBindings[action]);
        }
      }
      if (this.el.keybindStatus) {
        this.el.keybindStatus.textContent = "Click any control to rebind (Esc cancels)";
      }

      this.syncAudioControls(settings.muted, settings.masterVolume);
      this.syncDifficultyUI(settings.difficulty);
    }

    syncDifficultyUI(difficultyId) {
      const profile =
        DIFFICULTY_PROFILES[difficultyId] || DIFFICULTY_PROFILES.normal;
      for (const btn of this.el.diffButtons) {
        btn.classList.toggle("is-selected", btn.dataset.difficulty === profile.id);
      }
      if (this.el.menuDiffSummary) {
        this.el.menuDiffSummary.textContent = profile.summary;
      }
      if (this.el.difficultyBadge) {
        this.el.difficultyBadge.textContent = profile.label;
        this.el.difficultyBadge.dataset.difficulty = profile.id;
      }
    }

    renderLevelCards(selectedIndex, campaignSnapshot = null, recordsSnapshot = null) {
      if (!this.el.levelGrid) return;
      const snap = campaignSnapshot ||
        (this.handlers.getCampaignSnapshot ? this.handlers.getCampaignSnapshot() : null) || {
          highestUnlockedIndex: 0,
          completedLevels: {},
          completedCount: 0,
          totalLevels: LEVELS.length,
          recentUnlockedIndex: null,
        };
      const recLevels =
        recordsSnapshot && recordsSnapshot.data && recordsSnapshot.data.levels
          ? recordsSnapshot.data.levels
          : {};
      const total = LEVELS.length;
      const clearedCount = snap.completedCount || 0;
      const pct = Math.round((clearedCount / Math.max(1, total)) * 100);

      if (this.el.campaignProgressText) {
        this.el.campaignProgressText.textContent = `${clearedCount} / ${total} CLEARED`;
      }
      if (this.el.campaignProgressPct) {
        this.el.campaignProgressPct.textContent = `${pct}%`;
      }
      if (this.el.campaignProgressFill) {
        this.el.campaignProgressFill.style.width = `${pct}%`;
      }

      this.el.levelGrid.innerHTML = "";
      for (const level of LEVELS) {
        const unlocked =
          level.index === 0 || level.index <= (snap.highestUnlockedIndex || 0);
        const completed = Boolean(snap.completedLevels && snap.completedLevels[String(level.index)]);
        const isSelected = level.index === selectedIndex && unlocked;
        const isUnlocking = snap.recentUnlockedIndex === level.index;
        const rec = recLevels[String(level.index)] || { bestTime: null, bestScore: 0 };

        let statusClass = "unlocked";
        let statusLabel = "UNLOCKED";
        if (!unlocked) {
          statusClass = "locked";
          statusLabel = "LOCKED";
        } else if (isSelected) {
          statusClass = "current";
          statusLabel = "CURRENT";
        } else if (completed) {
          statusClass = "completed";
          statusLabel = "COMPLETED";
        }

        const recordLine = !unlocked
          ? `REQ: CLEAR LVL ${LEVELS[level.index - 1].code}`
          : rec.bestScore > 0
            ? `BEST ${this.formatScore(rec.bestScore)}${rec.bestTime !== null ? ` • ${formatClockTime(rec.bestTime)}` : ""}`
            : "UNBEATEN";
        const timeSummary =
          level.timerMode === "countdown" ? `${level.timeLimit}S` : "NO LIMIT";
        const levelPct = completed ? "100%" : "0%";

        const card = document.createElement("button");
        card.type = "button";
        card.className = `level-card${isSelected ? " is-selected is-current" : ""}${completed ? " is-completed" : ""}${!unlocked ? " is-locked" : ""}${isUnlocking ? " is-unlocking" : ""}`;
        card.setAttribute("role", "listitem");
        card.setAttribute("aria-disabled", String(!unlocked));
        card.dataset.levelIndex = String(level.index);
        card.dataset.env = level.environment || "neon";

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-code">LEVEL ${level.code}</span>
            <span class="level-tier">${level.difficultyTag || level.tier}</span>
          </div>
          <div class="level-name">${level.name}</div>
          <div class="level-desc">${level.description}</div>
          <div class="level-card-badges">
            <span class="level-status-pill level-status-pill--${statusClass}">${statusLabel}</span>
            <span class="level-diff-line">${levelPct} • ${level.energyTarget} CORES • ${timeSummary}</span>
          </div>
          <div class="level-record-line">${recordLine}</div>
        `;

        card.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) {
            this.handlers.onMenuClick();
          }
          if (!unlocked) {
            this.showLevelLockNotice(level.index);
            return;
          }
          this.hideLevelLockNotice();
          this.highlightLevelCard(level.index);
          this.handlers.onPreviewLevelInMenu(level.index);
        });

        this.el.levelGrid.appendChild(card);
      }

      if (this.el.btnLaunchSelected) {
        const curUnlocked =
          selectedIndex === 0 || selectedIndex <= (snap.highestUnlockedIndex || 0);
        this.el.btnLaunchSelected.disabled = !curUnlocked;
      }
    }

    showLevelLockNotice(lockedIndex) {
      if (!this.el.levelLockNotice) return;
      const target = LEVELS[lockedIndex];
      const prereq = LEVELS[Math.max(0, lockedIndex - 1)];
      if (!target || !prereq) return;
      this.el.levelLockNotice.textContent = `LOCKED: Complete Level ${prereq.code} (${prereq.name}) first to unlock Level ${target.code} (${target.name}).`;
      this.el.levelLockNotice.hidden = false;
    }

    hideLevelLockNotice() {
      if (this.el.levelLockNotice) {
        this.el.levelLockNotice.hidden = true;
      }
    }

    highlightLevelCard(index) {
      const snap = this.handlers.getCampaignSnapshot ? this.handlers.getCampaignSnapshot() : null;
      const highest = snap ? snap.highestUnlockedIndex : LEVELS.length - 1;
      const clampedIdx = index <= highest ? index : 0;
      this.pendingLevelIndex = clampedIdx;
      const cards = this.el.levelGrid ? this.el.levelGrid.querySelectorAll(".level-card") : [];
      cards.forEach((card) => {
        const idx = Number(card.dataset.levelIndex);
        const active = idx === clampedIdx;
        card.classList.toggle("is-selected", active);
        card.classList.toggle("is-current", active);
      });
      if (this.el.btnLaunchSelected) {
        this.el.btnLaunchSelected.disabled = false;
      }
    }

    setSelectedLevel(level) {
      this.el.level.textContent = `${level.code} // ${level.name}`;
      this.el.menuSelectedLevel.textContent = `LVL ${level.code} — ${level.name}`;
      this.el.timerLabel.textContent =
        level.timerMode === "countdown" ? "COUNTDOWN" : "TRAINING TIME";
      this.highlightLevelCard(level.index);
    }

    openLevelSelect(activeLevelIndex = this.pendingLevelIndex) {
      this.hideLevelLockNotice();
      const campSnap = this.handlers.getCampaignSnapshot ? this.handlers.getCampaignSnapshot() : null;
      const recSnap = this.handlers.getRecordsSnapshot ? this.handlers.getRecordsSnapshot() : null;
      this.renderLevelCards(activeLevelIndex, campSnap, recSnap);
      if (this.handlers.onConsumeRecentUnlock) {
        this.handlers.onConsumeRecentUnlock();
      }
      this.highlightLevelCard(activeLevelIndex);
      this.levelsOpen = true;
      this.setOverlayVisibility(this.el.overlayLevels, true);
    }

    closeLevelSelect() {
      this.levelsOpen = false;
      if (this.el.campaignConfirmBox) {
        this.el.campaignConfirmBox.hidden = true;
      }
      this.setOverlayVisibility(this.el.overlayLevels, false);
    }

    renderModeCards(selectedModeId = "campaign") {
      if (!this.el.modeGrid) return;
      this.el.modeGrid.innerHTML = "";
      for (const mode of Object.values(GAME_MODES)) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `mode-card${mode.id === selectedModeId ? " is-selected" : ""}`;
        card.setAttribute("role", "listitem");
        card.dataset.modeId = mode.id;
        card.innerHTML = `
          <div class="level-card-top">
            <span class="mode-tag">${mode.tag}</span>
            <span class="mode-rule">${mode.rule}</span>
          </div>
          <div class="level-name">${mode.label}</div>
          <div class="level-desc">${mode.desc}</div>
        `;
        card.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) this.handlers.onMenuClick();
          this.highlightModeCard(mode.id);
          if (this.handlers.onSelectMode) {
            this.handlers.onSelectMode(mode.id);
          }
        });
        this.el.modeGrid.appendChild(card);
      }
      this.highlightModeCard(selectedModeId);
    }

    highlightModeCard(modeId) {
      const mode = GAME_MODES[modeId] || GAME_MODES.campaign;
      this.pendingModeId = mode.id;
      if (this.el.modeGrid && this.el.modeGrid.children) {
        for (let i = 0; i < this.el.modeGrid.children.length; i += 1) {
          const card = this.el.modeGrid.children[i];
          if (card && card.dataset) {
            card.classList.toggle("is-selected", card.dataset.modeId === mode.id);
          }
        }
      }
      if (this.el.modeSelectedSummary) {
        this.el.modeSelectedSummary.textContent = `${mode.label} — ${mode.rule}`;
      }
      if (this.el.menuSelectedMode) {
        this.el.menuSelectedMode.textContent = `MODE: ${mode.label}`;
      }
    }

    openModes(activeModeId = this.pendingModeId) {
      this.highlightModeCard(activeModeId);
      this.modesOpen = true;
      this.setOverlayVisibility(this.el.overlayModes, true);
    }

    closeModes() {
      this.modesOpen = false;
      this.setOverlayVisibility(this.el.overlayModes, false);
    }

    openMissions() {
      this.missionsOpen = true;
      if (this.handlers.getMissionsSnapshot) {
        this.renderMissionView(this.handlers.getMissionsSnapshot());
      }
      this.setOverlayVisibility(this.el.overlayMissions, true);
    }

    closeMissions() {
      this.missionsOpen = false;
      this.setOverlayVisibility(this.el.overlayMissions, false);
    }

    renderMissionView(snapshot) {
      if (!snapshot) return;
      const completed = snapshot.completed || {};
      const selectedId = snapshot.selectedMissionId || null;
      const total = MISSIONS.length;
      const count = snapshot.completedCount || 0;
      const pct = Math.round((count / Math.max(1, total)) * 100);

      if (this.el.missionProgressText) {
        this.el.missionProgressText.textContent = `${count} / ${total} COMPLETED`;
      }
      if (this.el.missionProgressFill) {
        this.el.missionProgressFill.style.width = `${pct}%`;
      }
      if (!this.el.missionGrid) return;
      this.el.missionGrid.innerHTML = "";

      for (const mission of MISSIONS) {
        const isDone = typeof completed[mission.id] === "number";
        const isSelected = selectedId === mission.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `mission-card${isSelected ? " is-selected" : ""}${isDone ? " is-completed" : ""}`;
        card.setAttribute("role", "listitem");
        card.dataset.missionId = mission.id;
        const catLabel = mission.category.replace("_", " ").toUpperCase();
        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-code">${catLabel}</span>
            <span class="level-tier">${isSelected ? "ACTIVE" : isDone ? "COMPLETED" : "OPTIONAL"}</span>
          </div>
          <div class="level-name">${mission.title}</div>
          <div class="level-desc">${mission.desc}</div>
          <div class="mission-reward">REWARD: +${mission.rewardScore} PTS • +${mission.rewardBoost}% NITRO</div>
        `;
        card.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) this.handlers.onMenuClick();
          if (this.handlers.onSelectMission) {
            this.handlers.onSelectMission(isSelected ? null : mission.id);
          }
          if (this.handlers.getMissionsSnapshot) {
            this.renderMissionView(this.handlers.getMissionsSnapshot());
          }
        });
        this.el.missionGrid.appendChild(card);
      }
    }

    openReplays() {
      this.replaysOpen = true;
      if (this.handlers.getReplaysSnapshot) {
        this.renderReplaysView(this.handlers.getReplaysSnapshot());
      }
      this.setOverlayVisibility(this.el.overlayReplays, true);
    }

    closeReplays() {
      this.replaysOpen = false;
      this.setOverlayVisibility(this.el.overlayReplays, false);
    }

    renderReplaysView(snapshot) {
      const list = snapshot && Array.isArray(snapshot.replays) ? snapshot.replays : [];
      const maxCap = (snapshot && snapshot.maxReplays) || 5;
      if (this.el.replayStorageText) {
        this.el.replayStorageText.textContent = `${list.length} / ${maxCap} REPLAYS SAVED`;
      }
      if (!this.el.replayList) return;
      this.el.replayList.innerHTML = "";
      if (list.length === 0) {
        const empty = document.createElement("div");
        empty.className = "replay-empty";
        empty.textContent = "No saved race replays yet. Complete any campaign sector or game mode to save a recording.";
        this.el.replayList.appendChild(empty);
        return;
      }

      for (const rep of list) {
        const card = document.createElement("div");
        card.className = "replay-card";
        card.setAttribute("role", "listitem");
        card.dataset.replayId = rep.id;
        const modeCfg = GAME_MODES[rep.modeId] || GAME_MODES.campaign;
        const hlCount = Array.isArray(rep.highlights) ? rep.highlights.length : 0;
        const info = document.createElement("div");
        info.className = "replay-card-info";
        info.innerHTML = `
          <div class="level-name">LVL ${rep.levelCode} // ${rep.levelName} (${modeCfg.label})</div>
          <div class="replay-card-meta">TIME ${formatClockTime(rep.duration)} • SCORE ${this.formatScore(rep.score)} • CORES ${rep.cores}</div>
          <div class="replay-card-highlights">${hlCount} HIGHLIGHT${hlCount === 1 ? "" : "S"} CAPTURED</div>
        `;
        const actions = document.createElement("div");
        actions.className = "replay-card-actions";

        const watchBtn = document.createElement("button");
        watchBtn.type = "button";
        watchBtn.className = "btn btn--primary btn--sm";
        watchBtn.textContent = "Watch";
        watchBtn.dataset.replayWatch = rep.id;
        watchBtn.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) this.handlers.onMenuClick();
          this.closeReplays();
          if (this.handlers.onWatchReplay) {
            this.handlers.onWatchReplay(rep.id);
          }
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn--magenta-outline btn--sm";
        delBtn.textContent = "Delete";
        delBtn.dataset.replayDelete = rep.id;
        delBtn.addEventListener("click", (e) => {
          e.currentTarget.blur();
          if (this.handlers.onMenuClick) this.handlers.onMenuClick();
          if (this.handlers.onDeleteReplay) {
            this.handlers.onDeleteReplay(rep.id);
          }
          if (this.handlers.getReplaysSnapshot) {
            this.renderReplaysView(this.handlers.getReplaysSnapshot());
          }
        });

        actions.appendChild(watchBtn);
        actions.appendChild(delBtn);
        card.appendChild(info);
        card.appendChild(actions);
        this.el.replayList.appendChild(card);
      }
    }

    syncReplayControls(replayState) {
      if (!replayState || !replayState.data) return;
      const rep = replayState.data;
      const curTime = clamp(replayState.time || 0, 0, rep.duration);
      const pct = rep.duration > 0 ? clamp(Math.round((curTime / rep.duration) * 100), 0, 100) : 0;
      const modeCfg = GAME_MODES[rep.modeId] || GAME_MODES.campaign;

      if (this.el.replayTitle) {
        this.el.replayTitle.textContent = `REPLAY // LVL ${rep.levelCode} ${rep.levelName} (${modeCfg.label})`;
      }
      if (this.el.replayTime) {
        this.el.replayTime.textContent = `${this.formatTime(curTime)} / ${this.formatTime(rep.duration)}`;
      }
      if (this.el.replayProgressFill) {
        this.el.replayProgressFill.style.width = `${pct}%`;
      }
      if (this.el.replayProgressTrack) {
        this.el.replayProgressTrack.setAttribute("aria-valuenow", String(pct));
      }
      if (this.el.btnReplayPause) {
        this.el.btnReplayPause.textContent = replayState.paused ? "Resume" : "Pause";
      }
      if (this.el.btnReplaySpeed) {
        this.el.btnReplaySpeed.textContent = `${(replayState.speed || 1).toFixed(1)}x`;
      }
      if (this.el.btnReplayCamera) {
        const camLabels = { auto: "Cam: Auto", chase: "Cam: Chase", trackside: "Cam: Trackside" };
        this.el.btnReplayCamera.textContent = camLabels[replayState.cameraMode] || "Cam: Auto";
      }
      if (this.el.replayHighlightPill) {
        if (replayState.activeHighlight) {
          this.el.replayHighlightPill.textContent = `HIGHLIGHT: ${replayState.activeHighlight[2]}`;
          this.el.replayHighlightPill.classList.add("is-highlight");
        } else {
          const camTags = { auto: "AUTO CINE", chase: "CHASE CAM", trackside: "TRACKSIDE" };
          this.el.replayHighlightPill.textContent = camTags[replayState.cameraMode] || "AUTO CINE";
          this.el.replayHighlightPill.classList.remove("is-highlight");
        }
      }
    }

    setOverlayVisibility(element, visible) {
      if (!element) return;
      if (visible) {
        element.hidden = false;
        element.classList.add("is-active");
      } else {
        element.classList.remove("is-active");
        element.hidden = true;
      }
    }

    triggerScorePulse() {
      this.scorePulseTimer = 0.28;
      this.el.cardScore.classList.add("is-score-pulse");
    }

    triggerBoostPulse() {
      this.boostPulseTimer = 0.35;
      this.el.cardBoost.classList.add("is-boost-pulse");
    }

    triggerLivesPulse() {
      this.livesPulseTimer = 0.45;
      this.el.cardLives.classList.add("is-danger-pulse");
    }

    tickPulses(dt) {
      if (this.scorePulseTimer > 0) {
        this.scorePulseTimer -= dt;
        if (this.scorePulseTimer <= 0) {
          this.el.cardScore.classList.remove("is-score-pulse");
        }
      }
      if (this.boostPulseTimer > 0) {
        this.boostPulseTimer -= dt;
        if (this.boostPulseTimer <= 0) {
          this.el.cardBoost.classList.remove("is-boost-pulse");
        }
      }
      if (this.livesPulseTimer > 0) {
        this.livesPulseTimer -= dt;
        if (this.livesPulseTimer <= 0) {
          this.el.cardLives.classList.remove("is-danger-pulse");
        }
      }
      if (this.weatherPulseTimer > 0) {
        this.weatherPulseTimer -= dt;
        if (this.weatherPulseTimer <= 0 && this.el.cardWeather) {
          this.el.cardWeather.classList.remove("is-weather-shift");
        }
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.showNextToast();
        }
      }
    }

    updateWeatherStatus(weather, pulseShift = false) {
      const cache = this._lastTelemetry;
      const wp = weather || WEATHER_PROFILES.dry;
      if (cache.weatherId !== wp.id) {
        cache.weatherId = wp.id;
        if (this.el.weatherText) {
          this.el.weatherText.textContent = wp.badgeText;
        }
        if (this.el.cardWeather) {
          this.el.cardWeather.dataset.weather = wp.id;
        }
      }
      if (pulseShift && this.el.cardWeather) {
        this.weatherPulseTimer = 1.4;
        this.el.cardWeather.classList.add("is-weather-shift");
      }
    }

    syncState(state, sim, level, tutorialActive = false, maxLives = level.lives) {
      for (const [overlayState, element] of Object.entries(this.el.overlays)) {
        const showThis =
          overlayState === state &&
          !(tutorialActive && state === GAME_STATES.LEVEL_COMPLETE);
        this.setOverlayVisibility(element, showThis);
      }

      if (this.el.overlayTutorialComplete) {
        this.setOverlayVisibility(
          this.el.overlayTutorialComplete,
          tutorialActive && state === GAME_STATES.LEVEL_COMPLETE
        );
      }

      if (this.el.tutorialBanner) {
        this.el.tutorialBanner.hidden = !(
          tutorialActive && state === GAME_STATES.PLAYING
        );
      }

      if (this.el.btnPausedSkipTutorial) {
        this.el.btnPausedSkipTutorial.hidden = !tutorialActive;
      }

      const canPause = state === GAME_STATES.PLAYING || state === GAME_STATES.PAUSED;
      this.el.btnHudPause.disabled = !canPause;
      this.el.btnHudPause.textContent =
        state === GAME_STATES.PAUSED ? "Resume" : "Pause";

      if (state === GAME_STATES.PLAYING || state === GAME_STATES.REPLAY) {
        this.closeLevelSelect();
        this.closeModes();
        this.closeMissions();
        this.closeReplays();
        this.closeSettings();
        this.closeRecords();
        this.closeTrophies();
        this.closeGarage();
      }

      if (this.el.replayControls) {
        this.el.replayControls.hidden = state !== GAME_STATES.REPLAY;
      }

      const hasLastReplay = Boolean(sim && sim.lastReplayId);
      if (this.el.btnLcWatchReplay) {
        this.el.btnLcWatchReplay.hidden = !(state === GAME_STATES.LEVEL_COMPLETE && hasLastReplay && !tutorialActive);
      }
      if (this.el.btnWinWatchReplay) {
        this.el.btnWinWatchReplay.hidden = !(state === GAME_STATES.WIN && hasLastReplay && !tutorialActive);
      }

      const isPlaying = state === GAME_STATES.PLAYING;
      if (this.el.appShell) {
        this.el.appShell.classList.toggle("is-playing", isPlaying);
        this.el.appShell.classList.toggle("is-replay", state === GAME_STATES.REPLAY);
      }
      if (this.el.touchControls) {
        this.el.touchControls.hidden = !isPlaying;
      }

      const modeId = sim.gameMode || "campaign";
      const formattedScore = this.formatScore(sim.score);
      const isCountdown =
        modeId === "campaign"
          ? level.timerMode === "countdown"
          : modeId !== "endless_drift";
      const displayTime = isCountdown ? sim.timeRemaining : sim.elapsedTime;
      const formattedTime = this.formatTime(displayTime);

      if (this.el.timerLabel) {
        this.el.timerLabel.textContent = isCountdown ? "COUNTDOWN" : "TIME ELAPSED";
        if (modeId === "campaign" && !isCountdown) {
          this.el.timerLabel.textContent = "TRAINING TIME";
        } else if (modeId === "survival") {
          this.el.timerLabel.textContent = "SURVIVE CLOCK";
        }
      }

      if (this.el.objectiveLabel) {
        this.el.objectiveLabel.textContent =
          modeId === "time_trial"
            ? "LAPS"
            : modeId === "survival"
              ? "HAZARD WAVE"
              : modeId === "endless_drift"
                ? "DRIFT GOAL"
                : modeId === "score_attack"
                  ? "SCORE GOAL"
                  : "ENERGY GOAL";
      }
      if (this.el.livesLabel) {
        this.el.livesLabel.textContent =
          modeId === "endless_drift" ? "HULL" : "LIVES";
      }

      if (state === GAME_STATES.LEVEL_COMPLETE) {
        const nextLevel = LEVELS[level.index + 1];
        this.el.summaryLcStatus.textContent = `LEVEL ${level.code} OBJECTIVE ACHIEVED`;
        this.el.summaryLcSubtitle.textContent = nextLevel
          ? `${level.name} complete. Proceed to Level ${nextLevel.code}: ${nextLevel.name}.`
          : `${level.name} complete.`;
        this.el.summaryLcScore.textContent = formattedScore;
        this.el.summaryLcTime.textContent = formattedTime;
        this.el.summaryLcCores.textContent = `${sim.energyCollected} / ${level.energyTarget}`;
        this.renderRecordBadges(this.el.summaryLcRecords, sim.newRecordBadges);
      } else if (state === GAME_STATES.WIN) {
        const modeCfg = GAME_MODES[modeId] || GAME_MODES.campaign;
        if (this.el.summaryWinEyebrow) {
          this.el.summaryWinEyebrow.textContent =
            modeId === "campaign" ? "ALL SECTORS CONQUERED" : `${modeCfg.label} COMPLETE`;
        }
        if (this.el.summaryWinSubtitle) {
          this.el.summaryWinSubtitle.textContent =
            modeId === "campaign"
              ? `All ${LEVELS.length} Neon Drift sectors conquered!`
              : `${modeCfg.label} objective completed on ${level.name}!`;
        }
        if (this.el.summaryWinObjLabel) {
          this.el.summaryWinObjLabel.textContent =
            modeId === "time_trial"
              ? "LAPS COMPLETED"
              : modeId === "endless_drift"
                ? "DRIFT SCORE"
                : modeId === "score_attack"
                  ? "TARGET SCORE"
                  : "ENERGY CORES";
        }
        if (this.el.summaryWinTimeLabel) {
          this.el.summaryWinTimeLabel.textContent = isCountdown ? "TIME LEFT" : "ELAPSED TIME";
        }
        this.el.summaryWinScore.textContent = formattedScore;
        this.el.summaryWinTime.textContent = formattedTime;
        this.el.summaryWinCores.textContent =
          modeId === "time_trial"
            ? `${sim.lapsCompleted} / ${GAME_MODES.time_trial.targetLaps}`
            : modeId === "endless_drift"
              ? `${Math.round(sim.driftScoreTotal || 0)} / ${GAME_MODES.endless_drift.driftTarget}`
              : modeId === "score_attack"
                ? `${Math.round(sim.score)} / ${GAME_MODES.score_attack.scoreTarget}`
                : `${sim.energyCollected} / ${level.energyTarget}`;
        this.el.summaryWinLives.textContent = Number.isFinite(maxLives)
          ? `${sim.lives} / ${maxLives}`
          : "TRAINING";
        this.renderRecordBadges(this.el.summaryWinRecords, sim.newRecordBadges);

        const isChampWin = modeId === "campaign" && level.index === LEVELS.length - 1;
        if (this.el.winChampAwards) {
          this.el.winChampAwards.hidden = !isChampWin;
          if (isChampWin) {
            if (this.el.summaryWinDrift) {
              this.el.summaryWinDrift.textContent = `BEST DRIFT: ${Math.round(sim.sessionBestDrift || 0)}`;
            }
            if (this.el.summaryWinAchievements && this.handlers.getAchievementsSnapshot) {
              const ach = this.handlers.getAchievementsSnapshot();
              this.el.summaryWinAchievements.textContent = `TROPHIES: ${ach.unlockedCount} / ${ACHIEVEMENTS.length}`;
            }
          }
        }
        if (this.el.winCampaignSummary) {
          this.el.winCampaignSummary.hidden = !isChampWin;
          if (isChampWin && this.handlers.getRecordsSnapshot) {
            const recSnap = this.handlers.getRecordsSnapshot();
            const recLvls = (recSnap && recSnap.data && recSnap.data.levels) || {};
            this.el.winCampaignSummary.innerHTML = "";
            for (const lvl of LEVELS) {
              const rec = recLvls[String(lvl.index)] || { bestScore: 0, bestTime: null };
              const pill = document.createElement("div");
              pill.className = "win-sector-pill";
              pill.setAttribute("role", "listitem");
              pill.innerHTML = `<strong>LVL ${lvl.code}</strong><span>${rec.bestScore > 0 ? this.formatScore(rec.bestScore) : "CLEARED"}</span>`;
              this.el.winCampaignSummary.appendChild(pill);
            }
          }
        }
      } else if (state === GAME_STATES.GAME_OVER) {
        this.el.gameOverReason.textContent = sim.gameOverReason || "CHASSIS OFFLINE";
        this.el.summaryGoScore.textContent = formattedScore;
        this.el.summaryGoCores.textContent = `${sim.energyCollected} / ${level.energyTarget}`;
        this.el.summaryGoTime.textContent = formattedTime;
        this.el.summaryGoLives.textContent = Number.isFinite(maxLives)
          ? `${Math.max(0, sim.lives)} / ${maxLives}`
          : "TRAINING";
      }

      this.updateTelemetry(sim, level, tutorialActive, maxLives);
    }

    updateTutorialBanner(stepNum, totalSteps, title, instruction, progressText) {
      if (this.el.tutorialStepBadge) {
        this.el.tutorialStepBadge.textContent = `TUTORIAL // STEP ${stepNum} OF ${totalSteps}`;
      }
      if (this.el.tutorialStepTitle) {
        this.el.tutorialStepTitle.textContent = title;
      }
      if (this.el.tutorialInstruction) {
        this.el.tutorialInstruction.textContent = instruction;
      }
      if (this.el.tutorialProgress) {
        this.el.tutorialProgress.textContent = progressText;
      }
    }

    updateTelemetry(sim, level, tutorialActive = false, maxLives = level.lives) {
      const cache = this._lastTelemetry;
      const modeId = sim.gameMode || "campaign";
      let objStr = `${sim.energyCollected} / ${level.energyTarget}`;
      if (tutorialActive) {
        objStr = `STEP ${sim.tutorialStep || 1}/6`;
      } else if (modeId === "campaign" && level.requiresFinishGate && sim.finishGateActive) {
        objStr = `FINISH (${sim.energyCollected}/${level.energyTarget})`;
      } else if (modeId === "campaign" && level.requiresCheckpoints) {
        objStr = `${sim.energyCollected}/${level.energyTarget} • CP ${sim.checkpointIndex || 0}/${sim.checkpointsTotal || 3}`;
      } else if (modeId === "time_trial") {
        objStr = `${Math.min(GAME_MODES.time_trial.targetLaps, sim.lapsCompleted)} / ${GAME_MODES.time_trial.targetLaps} LAPS`;
      } else if (modeId === "survival") {
        objStr = `${Math.ceil(sim.timeRemaining)}S LEFT`;
      } else if (modeId === "endless_drift") {
        objStr = `${Math.round(sim.driftScoreTotal || 0)} / ${GAME_MODES.endless_drift.driftTarget}`;
      } else if (modeId === "score_attack") {
        objStr = `${Math.round(sim.score)} / ${GAME_MODES.score_attack.scoreTarget}`;
      }
      if (cache.objective !== objStr) {
        cache.objective = objStr;
        this.el.objective.textContent = objStr;
      }

      const scoreStr = this.formatScore(sim.score);
      if (cache.score !== scoreStr) {
        cache.score = scoreStr;
        this.el.score.textContent = scoreStr;
      }

      const livesStr = Number.isFinite(maxLives)
        ? `${Math.max(0, sim.lives)} / ${maxLives}`
        : modeId === "time_trial"
          ? "SPRINT"
          : "TRAINING";
      if (cache.lives !== livesStr) {
        cache.lives = livesStr;
        this.el.lives.textContent = livesStr;
      }

      const lowLives = Number.isFinite(maxLives) && sim.lives <= 1;
      if (cache.lowLives !== lowLives) {
        cache.lowLives = lowLives;
        this.el.lives.classList.toggle("hud-value--danger", lowLives);
      }

      const isCountdown =
        modeId === "campaign"
          ? level.timerMode === "countdown"
          : modeId !== "endless_drift";
      const displayTime = isCountdown ? sim.timeRemaining : sim.elapsedTime;
      const timerStr = this.formatTime(displayTime);
      if (cache.timer !== timerStr) {
        cache.timer = timerStr;
        this.el.timer.textContent = timerStr;
      }

      const lowTime = isCountdown && sim.timeRemaining <= 15;
      if (cache.lowTime !== lowTime) {
        cache.lowTime = lowTime;
        this.el.timer.classList.toggle("hud-value--danger", lowTime);
      }

      const lowTimePulse = lowTime && sim.timeRemaining > 0;
      if (cache.lowTimePulse !== lowTimePulse) {
        cache.lowTimePulse = lowTimePulse;
        this.el.cardTimer.classList.toggle("is-danger-pulse", lowTimePulse);
      }

      if (this.el.cardOverdrive) {
        const showOd = Boolean(
          level &&
            level.overdriveEnabled &&
            !tutorialActive &&
            (modeId === "campaign" || modeId === "time_trial" || modeId === "score_attack")
        );
        if (cache.showOverdrive !== showOd) {
          cache.showOverdrive = showOd;
          this.el.cardOverdrive.hidden = !showOd;
        }
        if (showOd) {
          const odState = sim.overdriveState || "charging";
          let odText = `${Math.round(sim.overdriveCharge || 0)}%`;
          let odPct = clamp(Math.round(sim.overdriveCharge || 0), 0, 100);
          if (odState === "ready") {
            odText = "READY [E]";
            odPct = 100;
          } else if (odState === "active") {
            odText = `SURGE ${(sim.overdriveTimer || 0).toFixed(1)}S`;
            odPct = clamp(Math.round(((sim.overdriveTimer || 0) / 5.5) * 100), 0, 100);
          } else if (odState === "cooldown") {
            odText = `COOL ${(sim.overdriveTimer || 0).toFixed(1)}S`;
            odPct = 0;
          }
          const odKey = `${odState}:${odText}:${odPct}`;
          if (cache.odKey !== odKey) {
            cache.odKey = odKey;
            this.el.cardOverdrive.dataset.overdrive = odState;
            if (this.el.overdriveStatus) this.el.overdriveStatus.textContent = odText;
            if (this.el.overdriveFill) this.el.overdriveFill.style.width = `${odPct}%`;
            if (this.el.overdriveBarWrap) {
              this.el.overdriveBarWrap.setAttribute("aria-valuenow", String(odPct));
            }
          }
        }
        if (this.el.btnOverdriveTrigger) {
          const triggerVisible = showOd && sim.overdriveState === "ready";
          if (cache.odTriggerVisible !== triggerVisible) {
            cache.odTriggerVisible = triggerVisible;
            this.el.btnOverdriveTrigger.hidden = !triggerVisible;
          }
        }
      }

      if (this.el.cardStorm) {
        const showStormCard = Boolean(level && level.cyberstormZones && !tutorialActive);
        if (cache.showStormCard !== showStormCard) {
          cache.showStormCard = showStormCard;
          this.el.cardStorm.hidden = !showStormCard;
        }
        if (showStormCard) {
          const stormState = sim.stormAlertState || "clear";
          const stormMsg = sim.stormAlertText || "CLEAR RUN";
          const stormKey = `${stormState}:${stormMsg}`;
          if (cache.stormKey !== stormKey) {
            cache.stormKey = stormKey;
            this.el.cardStorm.dataset.stormState = stormState;
            if (this.el.stormAlertText) {
              this.el.stormAlertText.textContent = stormMsg;
            }
          }
        }
      }

      const boostRounded = Math.round(sim.boostEnergy);
      if (cache.boost !== boostRounded) {
        cache.boost = boostRounded;
        this.el.boostText.textContent = `${boostRounded}%`;
        this.el.boostFill.style.width = `${boostRounded}%`;
        this.el.boostBarWrap.setAttribute("aria-valuenow", String(boostRounded));
      }

      const boostEmpty = sim.boostEnergy <= 0.5;
      if (cache.boostEmpty !== boostEmpty) {
        cache.boostEmpty = boostEmpty;
        if (this.el.touchBoost) {
          this.el.touchBoost.classList.toggle("is-depleted", boostEmpty);
        }
      }

      const pu = sim.activePowerUp;
      const puKey = pu ? `${pu.id}:${pu.remaining.toFixed(1)}` : "none";
      const puPct =
        pu && pu.duration > 0
          ? clamp(Math.round((pu.remaining / pu.duration) * 100), 0, 100)
          : 0;
      if (cache.powerUpKey !== puKey) {
        cache.powerUpKey = puKey;
        if (this.el.cardPowerUp) {
          this.el.cardPowerUp.dataset.powerup = pu ? pu.id : "none";
        }
        if (this.el.powerUpName) {
          this.el.powerUpName.textContent = pu ? pu.hudLabel : "POWER-UP";
        }
        if (this.el.powerUpTimer) {
          this.el.powerUpTimer.textContent = pu ? `${pu.remaining.toFixed(1)}S` : "NONE";
        }
      }
      if (cache.powerUpPct !== puPct) {
        cache.powerUpPct = puPct;
        if (this.el.powerUpFill) {
          this.el.powerUpFill.style.width = `${puPct}%`;
        }
        if (this.el.powerUpBarWrap) {
          this.el.powerUpBarWrap.setAttribute("aria-valuenow", String(puPct));
        }
      }

      const activeMission =
        !tutorialActive && sim.missionId
          ? MISSIONS.find((m) => m.id === sim.missionId) || null
          : null;
      let mState = activeMission ? sim.missionState || "active" : "none";
      let mName = activeMission ? activeMission.title : "MISSION";
      let mStatus = "OPTIONAL";
      let mPct = 0;
      if (activeMission) {
        if (mState === "complete") {
          mStatus = "COMPLETE!";
          mPct = 100;
        } else if (mState === "failed") {
          mStatus = "FAILED";
          mPct = 0;
        } else if (activeMission.category === "no_collision") {
          mStatus = "0 HITS";
          mPct = 50;
        } else if (activeMission.category === "timed_boost") {
          const cur = Math.min(activeMission.target, sim.missionProgress || 0);
          mStatus = `${cur.toFixed(1)}/${activeMission.target.toFixed(1)}S`;
          mPct = clamp(Math.round((cur / activeMission.target) * 100), 0, 100);
        } else {
          const cur = Math.min(activeMission.target, Math.floor(sim.missionProgress || 0));
          mStatus = `${cur}/${activeMission.target}`;
          mPct = clamp(Math.round((cur / activeMission.target) * 100), 0, 100);
        }
      }
      const missionKey = `${activeMission ? activeMission.id : "none"}:${mState}:${mStatus}:${mPct}`;
      if (cache.missionKey !== missionKey) {
        cache.missionKey = missionKey;
        if (this.el.cardMission) {
          this.el.cardMission.dataset.missionState = mState;
        }
        if (this.el.missionName) {
          this.el.missionName.textContent = mName;
        }
        if (this.el.missionStatus) {
          this.el.missionStatus.textContent = mStatus;
        }
        if (this.el.missionFill) {
          this.el.missionFill.style.width = `${mPct}%`;
        }
        if (this.el.missionBarWrap) {
          this.el.missionBarWrap.setAttribute("aria-valuenow", String(mPct));
        }
      }
    }

    updateGamepadStatus(gamepad) {
      const cache = this._lastTelemetry;
      const connected = Boolean(gamepad && gamepad.connected);
      const label = connected ? gamepad.label : "NONE";

      if (cache.gamepadConnected !== connected) {
        cache.gamepadConnected = connected;
        if (this.el.cardGamepad) {
          this.el.cardGamepad.classList.toggle("is-connected", connected);
        }
      }
      if (cache.gamepadLabel !== label) {
        cache.gamepadLabel = label;
        if (this.el.gamepadText) {
          this.el.gamepadText.textContent = label;
        }
      }
    }

    syncAudioControls(muted, volume) {
      if (this.el.btnHudMute) {
        this.el.btnHudMute.textContent = muted ? "Muted" : "Sound On";
        this.el.btnHudMute.classList.toggle("btn--muted", muted);
        this.el.btnHudMute.setAttribute("aria-pressed", String(muted));
      }
      if (this.el.sliderVolume) {
        this.el.sliderVolume.value = String(Math.round(volume * 100));
      }
    }

    formatScore(score) {
      return String(Math.max(0, Math.floor(score))).padStart(6, "0");
    }

    formatTime(seconds) {
      const clamped = Math.max(0, seconds);
      const mins = Math.floor(clamped / 60);
      const secs = Math.floor(clamped % 60);
      const hundredths = Math.floor((clamped - Math.floor(clamped)) * 100);
      return (
        String(mins).padStart(2, "0") +
        ":" +
        String(secs).padStart(2, "0") +
        "." +
        String(hundredths).padStart(2, "0")
      );
    }
  }

  /**
   * Main game controller managing both levels, progression, collisions,
   * HUD synchronization, and the requestAnimationFrame loop.
   */
  class NeonDriftEngine {
    constructor() {
      this.stateMachine = new GameStateMachine(GAME_STATES.MENU);
      this.currentLevelIndex = 0;
      this.gameMode = "campaign";

      this.tracks = LEVELS.map((lvl) => new NeonTrack(lvl));
      this.car = new NeonCar(this.getActiveTrack());
      this.settings = new SettingsManager();
      this.ghostManager = new GhostManager();
      this.recordsManager = new RecordsManager();
      this.campaignProgress = new CampaignProgressManager();
      this.achievementManager = new AchievementManager();
      this.missionManager = new MissionManager();
      this.replayManager = new ReplayManager();
      this.currentLevelIndex = clamp(
        this.campaignProgress.lastPlayedIndex,
        0,
        this.campaignProgress.highestUnlockedIndex
      );
      this.car.track = this.getActiveTrack();
      this.car.reset(this.getActiveTrack());
      this.input = new InputController();
      this.audio = new ProceduralAudioEngine();

      this.replayState = {
        active: false,
        replayId: null,
        data: null,
        time: 0,
        cursor: 0,
        paused: false,
        speedIndex: 1,
        speed: 1.0,
        cameraMode: "auto",
        tracksideAnchor: { x: 0, y: 0, initialized: false },
        activeHighlight: null,
      };
      this._replayPoseScratch = {
        active: false,
        finished: false,
        x: 0,
        y: 0,
        angle: 0,
        speed: 0,
        isDrifting: false,
        isBoosting: false,
        isBraking: false,
      };

      this.sim = {
        score: 0,
        levelScore: 0,
        sessionBestDrift: 0,
        newDriftRecordThisRun: false,
        newRecordBadges: [],
        runCollisions: 0,
        driftCollided: false,
        gameMode: "campaign",
        lapsCompleted: 0,
        lapHalfReached: false,
        driftScoreTotal: 0,
        driftChain: 1,
        driftChainTimer: 0,
        elapsedTime: 0,
        timeRemaining: 0,
        boostEnergy: 50,
        energyCollected: 0,
        tutorialStep: 1,
        lives: Infinity,
        gameOverReason: "",
        missionId: null,
        missionProgress: 0,
        missionTarget: 0,
        missionState: "none",
        replayFrames: [],
        replaySampleAcc: 0,
        replayHighlights: [],
        lastReplayId: null,
        visualTime: 0,
        bannerTimer: 0,
        transitionTimer: 0,
        screenShake: 0,
        collisionFlash: 0,
        weatherId: "dry",
        weatherProfile: WEATHER_PROFILES.dry,
        weatherTransitioned: false,
        weatherAlertTimer: 0,
        lightningTimer: 5.5,
        lightningFlash: 0,
        lightningBolt: [
          { nx: 0.72, ny: 0 },
          { nx: 0.69, ny: 0.14 },
          { nx: 0.74, ny: 0.28 },
          { nx: 0.68, ny: 0.44 },
          { nx: 0.71, ny: 0.6 },
          { nx: 0.66, ny: 0.78 },
        ],
        collectibles: [],
        stormOrbs: [],
        stormOrbsCollected: 0,
        finishGateActive: false,
        stormAlertState: "clear",
        stormAlertText: "CLEAR RUN",
        lightningZones: [
          { state: "idle", timer: 1.4, warningDuration: 1.8, radius: 44, x: 0, y: 0, trackIdx: 0 },
          { state: "idle", timer: 2.8, warningDuration: 1.8, radius: 44, x: 0, y: 0, trackIdx: 0 },
          { state: "idle", timer: 4.1, warningDuration: 1.8, radius: 44, x: 0, y: 0, trackIdx: 0 },
        ],
        powerUps: [],
        activePowerUp: null,
        powerUpCooldown: 0,
        ghostEnabled: true,
        ghostRecording: [],
        ghostSampleAcc: 0,
        ghostPlayback: null,
        ghostCursor: 0,
        ghostPose: { active: false, finished: false, x: 0, y: 0, angle: 0 },
        aiRacers: [],
        obstacles: [],
        tireMarks: [],
        particles: [],
        rings: [],
        popups: [],
      };

      this.prevWheelPositions = [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ];
      this.hasPrevWheels = false;

      this.tutorial = {
        active: false,
        stepIndex: 0,
        accelDone: false,
        brakeDone: false,
        brakeTimer: 0,
        leftDone: false,
        rightDone: false,
        leftTimer: 0,
        rightTimer: 0,
        driftTimer: 0,
        boostTimer: 0,
        coresCollected: 0,
        avoidTimer: 0,
      };

      // Pre-allocated car callbacks (zero per-frame allocation)
      this.carCallbacks = {
        onWallImpact: (ix, iy) => {
          if (!this.tutorial.active) {
            this.sim.runCollisions += 1;
            this.sim.driftCollided = true;
            if (this.gameMode === "endless_drift") {
              this.sim.driftChain = 1;
              this.sim.driftChainTimer = 0;
              this.sim.lives -= 1;
              this.hud.triggerLivesPulse();
              if (this.sim.lives <= 0) {
                this.sim.gameOverReason = "DRIFT CHASSIS WRECKED";
                this.hud.updateTelemetry(
                  this.sim,
                  this.getCurrentLevel(),
                  false,
                  this.getEffectiveLives(this.getCurrentLevel())
                );
                this.stateMachine.transition(GAME_STATES.GAME_OVER);
              }
            }
          }
          if (this.settings.data.screenShake && !this.settings.data.reducedMotion) {
            this.sim.screenShake = Math.max(this.sim.screenShake, 0.14);
          }
          this.audio.playWallHit();
          const count = this.getScaledEffectCount(8);
          for (let i = 0; i < count; i += 1) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 60 + Math.random() * 140;
            this.spawnParticle(
              ix,
              iy,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              "255, 64, 160",
              2.2,
              0.35
            );
          }
        },
        onDriftFinished: (pts, dx, dy) => {
          this.hud.triggerScorePulse();
          const cleanDrift = !this.sim.driftCollided && this.car.wallFlash <= 0;
          this.sim.driftCollided = false;
          if (!this.tutorial.active) {
            if (this.gameMode === "endless_drift" && cleanDrift && pts >= 20) {
              this.sim.driftChain = Math.min(4, this.sim.driftChain + 1);
              this.sim.driftChainTimer = 4.5;
            }
            if (pts >= 120 && this.sim.replayHighlights) {
              this.sim.replayHighlights.push([
                Math.round(this.sim.elapsedTime * 100) / 100,
                "drift",
                `DRIFT +${pts}`,
              ]);
            }
            if (this.gameMode === "campaign") {
              this.achievementManager.recordDriftCombo(pts, cleanDrift);
              if (this.currentLevelIndex === 3 && cleanDrift && pts >= 40) {
                const stormDriftBonus = 75;
                this.sim.score += stormDriftBonus;
                this.sim.levelScore += stormDriftBonus;
                this.spawnPopup(dx, dy - 18, `CLEAN STORM DRIFT +${stormDriftBonus}`, "0, 212, 255");
              }
              this.sim.sessionBestDrift = Math.max(this.sim.sessionBestDrift, pts);
              const driftEval = this.recordsManager.evaluateDrift(
                this.currentLevelIndex,
                pts
              );
              if (driftEval.isNewGlobalDrift || driftEval.isNewLevelDrift) {
                this.sim.newDriftRecordThisRun = true;
                this.spawnPopup(
                  dx,
                  dy,
                  `NEW DRIFT RECORD! +${pts}`,
                  "255, 214, 10"
                );
                return;
              }
            }
          }
          this.spawnPopup(dx, dy, `DRIFT +${pts}`, "255, 102, 223");
        },
      };

      const canvas = document.getElementById("game-canvas");
      const stage = document.getElementById("stage-container");
      const touchControlsEl = document.getElementById("touch-controls");
      this.renderer = new CanvasRenderer(canvas, stage, this.getActiveTrack());

      this.input.bindTouchControls(touchControlsEl, canvas);
      this.input.onTouchDetected = () => {
        if (this.hud.el.appShell) {
          this.hud.el.appShell.classList.add("touch-active");
        }
      };

      this.hud = new HUDController({
        onStart: () => this.startGame(),
        onStartTutorial: () => this.startTutorial(),
        onSkipTutorial: () => this.skipTutorial(),
        onLaunchLevel: (idx) => this.launchSelectedLevel(idx),
        onPreviewLevelInMenu: (idx) => this.previewLevelInMenu(idx),
        onSelectMode: (modeId) => this.selectGameMode(modeId),
        onLaunchMode: (modeId) => this.launchGameMode(modeId),
        onRestart: () => this.restart(),
        onRestartFromLevelOne: () => this.restartFromLevelOne(),
        onReturnHome: () => this.returnToHomeScreen(),
        onTogglePause: () => this.togglePause(),
        onResume: () => this.resumeGame(),
        onMenu: () => this.goToMenu(),
        onNextLevel: () => this.nextLevel(),
        onChampLaunch: () => this.startChampionshipFinale(),
        onOverdriveTrigger: () => this.activateOverdrive(),
        onHudLevels: () => this.openLevelsFromHud(),
        onSelectDifficulty: (diffId) => this.setDifficulty(diffId),
        onMenuClick: () => {
          this.audio.unlock();
          this.audio.playMenuClick();
        },
        onToggleMute: () => {
          this.audio.unlock();
          this.settings.update({ muted: !this.settings.data.muted });
        },
        onVolumeChange: (vol) => {
          this.audio.unlock();
          const clamped = clamp(vol, 0, 1);
          this.settings.update({
            masterVolume: clamped,
            muted: clamped > 0 ? false : this.settings.data.muted,
          });
        },
        onSfxVolumeChange: (vol) => {
          this.audio.unlock();
          this.settings.update({ sfxVolume: clamp(vol, 0, 1) });
        },
        onVfxChange: (vfx) => {
          this.settings.update({ vfxIntensity: clamp(vfx, 0, 1) });
        },
        onEffectsQualityChange: (quality) => {
          if (quality in EFFECTS_QUALITY_PROFILES) {
            this.settings.update({ effectsQuality: quality });
          }
        },
        onToggleShake: (enabled) => {
          this.settings.update({ screenShake: Boolean(enabled) });
          if (!enabled) this.sim.screenShake = 0;
        },
        onToggleReducedMotion: (enabled) => {
          this.settings.update({ reducedMotion: Boolean(enabled) });
          if (enabled) {
            this.sim.screenShake = 0;
            this.sim.collisionFlash = 0;
          }
        },
        onToggleHighContrast: (enabled) => {
          this.settings.update({ highContrastHud: Boolean(enabled) });
        },
        onWeatherModeChange: (mode) => {
          this.setWeatherMode(mode);
        },
        onToggleLightning: (enabled) => {
          this.settings.update({ weatherLightning: Boolean(enabled) });
          if (!enabled) this.sim.lightningFlash = 0;
        },
        onToggleGhostEnabled: (enabled) => {
          this.settings.update({ ghostEnabled: Boolean(enabled) });
        },
        onSelectVehicleOption: (category, id) => {
          this.settings.setVehicleOption(category, id);
          this.renderer.renderGaragePreview(this.hud.el.garagePreviewCanvas, this.sim.visualTime);
        },
        onResetVehicleStyle: () => {
          this.settings.resetVehicleStyle();
          this.renderer.renderGaragePreview(this.hud.el.garagePreviewCanvas, this.sim.visualTime);
        },
        onRenderGaragePreview: () => {
          this.renderer.renderGaragePreview(this.hud.el.garagePreviewCanvas, this.sim.visualTime);
        },
        onStartRebind: (action) => {
          this.input.startListening(
            action,
            (boundAction, code) => {
              this.settings.setKeyBinding(boundAction, code);
            },
            () => {
              this.hud.syncSettingsUI(this.settings.data);
            }
          );
        },
        onCancelRebind: () => {
          this.input.cancelListening();
        },
        onResetSettings: () => {
          this.settings.resetDefaults();
          if (this.stateMachine.is(GAME_STATES.MENU)) {
            this.configureLevelSession(this.currentLevelIndex, true);
          }
        },
        getRecordsSnapshot: () => ({
          data: this.recordsManager.data,
          recentUpdatedLevels: this.recordsManager.recentUpdatedLevels,
        }),
        getCampaignSnapshot: () => this.campaignProgress.getSnapshot(),
        onConsumeRecentUnlock: () => this.campaignProgress.consumeRecentUnlocked(),
        onResetRecords: () => {
          this.recordsManager.resetAll();
        },
        onResetCampaignProgress: () => {
          this.campaignProgress.resetAll();
          this.currentLevelIndex = 0;
          this.configureLevelSession(0, true);
          this.hud.hideLevelLockNotice();
          this.hud.renderLevelCards(
            0,
            this.campaignProgress.getSnapshot(),
            {
              data: this.recordsManager.data,
              recentUpdatedLevels: this.recordsManager.recentUpdatedLevels,
            }
          );
        },
        getAchievementsSnapshot: () => ({
          unlocked: this.achievementManager.unlocked,
          unlockedCount: this.achievementManager.getUnlockedCount(),
        }),
        getMissionsSnapshot: () => ({
          selectedMissionId: this.missionManager.selectedMissionId,
          completed: this.missionManager.completed,
          completedCount: this.missionManager.getCompletedCount(),
        }),
        onSelectMission: (id) => {
          this.missionManager.selectMission(id);
          if (this.stateMachine.is(GAME_STATES.MENU)) {
            this.configureLevelSession(this.currentLevelIndex, true);
          } else {
            this.syncActiveMissionToSim();
          }
        },
        onClearMission: () => {
          this.missionManager.clearMission();
          if (this.stateMachine.is(GAME_STATES.MENU)) {
            this.configureLevelSession(this.currentLevelIndex, true);
          } else {
            this.syncActiveMissionToSim();
          }
        },
        onLaunchMission: () => {
          this.tutorial.active = false;
          this.configureLevelSession(this.currentLevelIndex, true);
          if (!this.stateMachine.is(GAME_STATES.PLAYING)) {
            this.stateMachine.transition(GAME_STATES.PLAYING);
          } else {
            this.hud.syncState(
              GAME_STATES.PLAYING,
              this.sim,
              this.getCurrentLevel(),
              false,
              this.getEffectiveLives(this.getCurrentLevel())
            );
          }
        },
        getReplaysSnapshot: () => ({
          replays: this.replayManager.getAll(),
          maxReplays: this.replayManager.maxReplays,
        }),
        onWatchReplay: (id) => {
          this.startReplay(id);
        },
        onWatchLastReplay: () => {
          const targetId =
            this.sim.lastReplayId ||
            (this.replayManager.getLatest() && this.replayManager.getLatest().id);
          if (targetId) {
            this.startReplay(targetId);
          }
        },
        onDeleteReplay: (id) => {
          this.replayManager.deleteReplay(id);
          if (this.sim.lastReplayId === id) {
            this.sim.lastReplayId = null;
          }
        },
        onClearReplays: () => {
          this.replayManager.clearAll();
          this.sim.lastReplayId = null;
        },
        onToggleReplayPause: () => this.toggleReplayPause(),
        onCycleReplaySpeed: () => this.cycleReplaySpeed(),
        onCycleReplayCamera: () => this.cycleReplayCamera(),
        onRestartReplay: () => this.restartReplay(),
        onExitReplay: () => this.exitReplay(),
      });

      this.achievementManager.subscribe((achievement) => {
        this.hud.enqueueAchievementToast(achievement);
        if (this.hud.trophiesOpen) {
          this.hud.renderTrophyView({
            unlocked: this.achievementManager.unlocked,
            unlockedCount: this.achievementManager.getUnlockedCount(),
          });
        }
      });

      this.settings.subscribe((data) => this.applySettings(data));
      this.applySettings(this.settings.data);

      this.input.onHomeAction = () => {
        if (!this.homeActive) return false;
        this.enterGameScreen();
        return true;
      };
      this.input.onMuteToggle = () => {
        this.audio.unlock();
        this.settings.update({ muted: !this.settings.data.muted });
      };
      this.input.onOverdriveTrigger = () => {
        this.activateOverdrive();
      };

      this.input.onCloseModal = () => {
        if (this.hud.replaysOpen) {
          this.hud.closeReplays();
          return true;
        }
        if (this.hud.missionsOpen) {
          this.hud.closeMissions();
          return true;
        }
        if (this.hud.modesOpen) {
          this.hud.closeModes();
          return true;
        }
        if (this.hud.garageOpen) {
          this.hud.closeGarage();
          return true;
        }
        if (this.hud.trophiesOpen) {
          this.hud.closeTrophies();
          return true;
        }
        if (this.hud.recordsOpen) {
          this.hud.closeRecords();
          return true;
        }
        if (this.hud.settingsOpen) {
          this.hud.closeSettings();
          return true;
        }
        if (this.hud.levelsOpen) {
          this.hud.closeLevelSelect();
          return true;
        }
        return false;
      };
      this.input.onPauseToggle = () => {
        if (this.stateMachine.is(GAME_STATES.REPLAY)) {
          this.toggleReplayPause();
          return;
        }
        if (
          this.stateMachine.is(GAME_STATES.PLAYING) ||
          this.stateMachine.is(GAME_STATES.PAUSED)
        ) {
          this.togglePause();
        }
      };
      this.input.onRestart = () => {
        if (this.stateMachine.is(GAME_STATES.REPLAY)) {
          this.restartReplay();
          return;
        }
        if (!this.stateMachine.is(GAME_STATES.MENU)) {
          this.restart();
        }
      };

      this.stateMachine.subscribe((nextState) => {
        if (nextState !== GAME_STATES.PLAYING) {
          this.input.clear();
          this.audio.silenceDriveBus();
        }
        if (nextState === GAME_STATES.LEVEL_COMPLETE || nextState === GAME_STATES.WIN) {
          if (nextState === GAME_STATES.LEVEL_COMPLETE) {
            this.audio.playLevelComplete();
          } else {
            this.audio.playWin();
          }
          if (!this.settings.data.reducedMotion) {
            const burstCount = this.getScaledEffectCount(nextState === GAME_STATES.WIN ? 24 : 16);
            this.spawnRing(this.car.x, this.car.y, "0, 245, 255", 92);
            for (let i = 0; i < burstCount; i += 1) {
              const ang = (i / Math.max(1, burstCount)) * Math.PI * 2;
              const spd = 85 + Math.random() * 145;
              this.spawnParticle(
                this.car.x,
                this.car.y,
                Math.cos(ang) * spd,
                Math.sin(ang) * spd,
                i % 3 === 0 ? "0, 245, 255" : i % 3 === 1 ? "255, 0, 204" : "255, 214, 10",
                3.0,
                0.75,
                "diamond"
              );
            }
          }
        } else if (nextState === GAME_STATES.GAME_OVER) {
          this.audio.playGameOver();
          if (!this.settings.data.reducedMotion && this.renderer.getEffectiveVfx() > 0.08) {
            this.sim.collisionFlash = Math.max(this.sim.collisionFlash, 0.75);
          }
        }
        this.hud.syncState(
          nextState,
          this.sim,
          this.getCurrentLevel(),
          this.tutorial.active,
          this.getEffectiveLives(this.getCurrentLevel())
        );
      });

      this.configureLevelSession(this.currentLevelIndex, true);
      this.hud.renderLevelCards(
        this.currentLevelIndex,
        this.campaignProgress.getSnapshot(),
        {
          data: this.recordsManager.data,
          recentUpdatedLevels: this.recordsManager.recentUpdatedLevels,
        }
      );
      this.hud.syncState(
        this.stateMachine.current,
        this.sim,
        this.getCurrentLevel(),
        this.tutorial.active,
        this.getEffectiveLives(this.getCurrentLevel())
      );

      this.rafId = null;
      this.lastFrameTime = 0;
      this.homeActive = false;
      this.homeScreenEl =
        typeof document !== "undefined" ? document.getElementById("home-screen") : null;
      this.appShellEl =
        typeof document !== "undefined" ? document.getElementById("app-shell") : null;
      this.btnPlayNowEl =
        typeof document !== "undefined" ? document.getElementById("btn-play-now") : null;
      this.initHomeScreen();
    }

    initHomeScreen() {
      if (this.homeScreenEl && this.appShellEl && this.btnPlayNowEl) {
        this.homeActive = true;
        this.homeScreenEl.hidden = false;
        this.appShellEl.hidden = true;
        if (!this.btnPlayNowEl.dataset.homeBound) {
          this.btnPlayNowEl.dataset.homeBound = "true";
          this.btnPlayNowEl.addEventListener("click", (e) => {
            if (e && e.currentTarget && e.currentTarget.blur) {
              e.currentTarget.blur();
            }
            this.enterGameScreen();
          });
        }
      } else {
        this.homeActive = false;
        this.startLoop();
      }
    }

    enterGameScreen() {
      if (!this.homeActive && this.rafId !== null) return;
      this.homeActive = false;
      this.audio.unlock();
      this.audio.playMenuClick();
      if (this.homeScreenEl) {
        this.homeScreenEl.hidden = true;
      }
      if (this.appShellEl) {
        this.appShellEl.hidden = false;
        this.appShellEl.classList.add("is-entering");
      }
      this.renderer.resize();
      this.hud.syncState(
        this.stateMachine.current,
        this.sim,
        this.getCurrentLevel(),
        this.tutorial.active,
        this.getEffectiveLives(this.getCurrentLevel())
      );
      this.renderer.updateCamera(
        this.car,
        this.stateMachine.current,
        0,
        this.sim.visualTime,
        null
      );
      this.renderer.render(
        this.stateMachine.current,
        this.sim,
        this.car,
        this.getCurrentLevel()
      );
      this.startLoop();
    }

    returnToHomeScreen() {
      if (this.homeActive) return;
      this.homeActive = true;
      this.tutorial.active = false;
      this.input.clear();
      this.audio.silenceDriveBus();
      this.hud.closeLevelSelect();
      this.hud.closeModes();
      this.hud.closeMissions();
      this.hud.closeReplays();
      this.hud.closeSettings();
      this.hud.closeRecords();
      this.hud.closeTrophies();
      this.hud.closeGarage();
      if (!this.stateMachine.is(GAME_STATES.MENU)) {
        this.stateMachine.transition(GAME_STATES.MENU);
      }
      if (this.rafId !== null) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(this.rafId);
        }
        this.rafId = null;
      }
      if (this.appShellEl) {
        this.appShellEl.hidden = true;
        this.appShellEl.classList.remove("is-entering");
      }
      if (this.homeScreenEl) {
        this.homeScreenEl.hidden = false;
      }
    }

    getCurrentLevel() {
      return LEVELS[this.currentLevelIndex] || LEVELS[0];
    }

    getDifficultyProfile() {
      return (
        DIFFICULTY_PROFILES[this.settings.data.difficulty] ||
        DIFFICULTY_PROFILES.normal
      );
    }

    getEffectiveTimeLimit(level) {
      const mode = this.gameMode || "campaign";
      const diff = this.getDifficultyProfile();
      if (mode === "time_trial") {
        return Math.max(30, GAME_MODES.time_trial.parTime + diff.timeBonusSec);
      }
      if (mode === "survival") {
        // Longer endurance is slightly harder on Hard
        return clamp(
          GAME_MODES.survival.duration - Math.round(diff.timeBonusSec * 0.5),
          25,
          65
        );
      }
      if (mode === "score_attack") {
        return Math.max(30, GAME_MODES.score_attack.duration + Math.round(diff.timeBonusSec * 0.75));
      }
      if (mode === "endless_drift") {
        return 0;
      }
      if (level.timerMode !== "countdown") return 0;
      return Math.max(20, level.timeLimit + diff.timeBonusSec);
    }

    getEffectiveLives(level) {
      const mode = this.gameMode || "campaign";
      const diff = this.getDifficultyProfile();
      if (mode === "time_trial") return Infinity;
      if (mode === "survival" || mode === "score_attack") {
        return Math.max(1, 3 + diff.livesOffset);
      }
      if (mode === "endless_drift") {
        return Math.max(3, GAME_MODES.endless_drift.lives + diff.livesOffset);
      }
      if (!Number.isFinite(level.lives)) return Infinity;
      return Math.max(1, level.lives + diff.livesOffset);
    }

    hasActiveObstacles(level) {
      if (this.tutorial.active && this.sim.obstacles.length > 0) return true;
      const mode = this.gameMode || "campaign";
      if (mode === "time_trial" || mode === "endless_drift") return false;
      if (mode === "survival" || mode === "score_attack") return true;
      return Boolean(level.hasObstacles);
    }

    selectGameMode(modeId) {
      if (!(modeId in GAME_MODES)) return;
      this.gameMode = modeId;
      this.hud.highlightModeCard(modeId);
      if (this.stateMachine.is(GAME_STATES.MENU)) {
        this.configureLevelSession(this.currentLevelIndex, true);
      }
    }

    launchGameMode(modeId) {
      if (!(modeId in GAME_MODES)) return;
      this.gameMode = modeId;
      this.hud.highlightModeCard(modeId);
      this.tutorial.active = false;
      const targetIdx =
        modeId === "campaign" && this.stateMachine.is(GAME_STATES.WIN)
          ? 0
          : this.currentLevelIndex;
      this.configureLevelSession(targetIdx, true);
      this.hud.closeModes();
      if (!this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      } else {
        this.hud.syncState(
          GAME_STATES.PLAYING,
          this.sim,
          this.getCurrentLevel(),
          false,
          this.getEffectiveLives(this.getCurrentLevel())
        );
      }
    }

    setDifficulty(diffId) {
      if (!(diffId in DIFFICULTY_PROFILES)) return;
      this.settings.update({ difficulty: diffId });
      if (this.stateMachine.is(GAME_STATES.MENU)) {
        this.configureLevelSession(this.currentLevelIndex, true);
      }
    }

    getActiveTrack() {
      return this.tracks[this.currentLevelIndex] || this.tracks[0];
    }

    previewLevelInMenu(index) {
      if (index < 0 || index >= LEVELS.length) return false;
      if (!this.campaignProgress.isUnlocked(index)) return false;
      if (this.stateMachine.is(GAME_STATES.MENU)) {
        this.configureLevelSession(index, true);
      }
      return true;
    }

    launchSelectedLevel(index) {
      if (index < 0 || index >= LEVELS.length) return false;
      if (!this.campaignProgress.isUnlocked(index)) {
        this.hud.showLevelLockNotice(index);
        return false;
      }
      this.tutorial.active = false;
      this.campaignProgress.setLastPlayed(index);
      this.configureLevelSession(index, true);
      this.hud.closeLevelSelect();
      const targetState =
        index === 4 && (this.sim.gameMode === "campaign" || this.gameMode === "campaign")
          ? GAME_STATES.CHAMP_INTRO
          : GAME_STATES.PLAYING;
      if (!this.stateMachine.is(targetState)) {
        this.stateMachine.transition(targetState);
      } else {
        this.hud.syncState(
          targetState,
          this.sim,
          this.getCurrentLevel(),
          this.tutorial.active,
          this.getEffectiveLives(this.getCurrentLevel())
        );
      }
      return true;
    }

    startChampionshipFinale() {
      this.sim.launchCountdown = 2.1;
      this.sim.bannerTimer = 0;
      this.audio.unlock();
      this.audio.playThrottleKick();
      this.stateMachine.transition(GAME_STATES.PLAYING);
    }

    selectLevel(index) {
      if (!this.campaignProgress.isUnlocked(index)) {
        this.hud.showLevelLockNotice(index);
        return false;
      }
      this.previewLevelInMenu(index);
      this.hud.highlightLevelCard(index);
      return true;
    }

    syncActiveMissionToSim() {
      const mission = this.tutorial.active ? null : this.missionManager.getMission();
      if (!mission) {
        this.sim.missionId = null;
        this.sim.missionProgress = 0;
        this.sim.missionTarget = 0;
        this.sim.missionState = "none";
      } else {
        this.sim.missionId = mission.id;
        this.sim.missionProgress = 0;
        this.sim.missionTarget = mission.target;
        this.sim.missionState =
          mission.category === "no_collision" && this.sim.runCollisions > 0
            ? "failed"
            : "active";
      }
      const level = this.getCurrentLevel();
      this.hud.updateTelemetry(
        this.sim,
        level,
        this.tutorial.active,
        this.getEffectiveLives(level)
      );
    }

    completeActiveMission(mission) {
      if (!mission || this.sim.missionState !== "active") return;
      this.sim.missionProgress = mission.target;
      this.sim.missionState = "complete";
      this.sim.score += mission.rewardScore;
      this.sim.levelScore += mission.rewardScore;
      this.sim.boostEnergy = clamp(this.sim.boostEnergy + mission.rewardBoost, 0, 100);
      this.missionManager.markCompleted(mission.id);
      this.hud.triggerScorePulse();
      this.hud.triggerBoostPulse();
      this.audio.playCorePickup();
      this.spawnRing(this.car.x, this.car.y, "255, 214, 10", 88);
      this.spawnPopup(
        this.car.x,
        this.car.y,
        `MISSION COMPLETE! +${mission.rewardScore}`,
        "255, 214, 10"
      );
    }

    updateActiveMission(dt, isRunClear = false) {
      if (this.tutorial.active || !this.sim.missionId || this.sim.missionState !== "active") {
        return;
      }
      const mission = this.missionManager.getMission(this.sim.missionId);
      if (!mission) return;

      if (mission.category === "drift_distance") {
        if (this.car.isDrifting && dt > 0) {
          this.sim.missionProgress += Math.abs(this.car.speed) * dt;
        }
        if (this.sim.missionProgress >= mission.target) {
          this.completeActiveMission(mission);
        }
      } else if (mission.category === "core_collection") {
        this.sim.missionProgress = this.sim.energyCollected;
        if (this.sim.missionProgress >= mission.target) {
          this.completeActiveMission(mission);
        }
      } else if (mission.category === "timed_boost") {
        if (this.car.isBoosting && dt > 0) {
          this.sim.missionProgress += dt;
        }
        if (this.sim.missionProgress >= mission.target) {
          this.completeActiveMission(mission);
        }
      } else if (mission.category === "no_collision") {
        if (this.sim.runCollisions > 0) {
          this.sim.missionState = "failed";
          this.spawnPopup(
            this.car.x,
            this.car.y,
            "MISSION FAILED: COLLISION",
            "255, 77, 148"
          );
        } else if (isRunClear) {
          this.completeActiveMission(mission);
        }
      }
    }

    configureLevelSession(levelIndex, resetScore = true) {
      this.currentLevelIndex = levelIndex;
      const level = this.getCurrentLevel();
      const track = this.getActiveTrack();
      const diff = this.getDifficultyProfile();
      const maxLives = this.getEffectiveLives(level);

      this.renderer.setTrack(track);
      this.car.reset(track);
      this.hasPrevWheels = false;

      if (resetScore) {
        this.sim.score = 0;
      }
      this.sim.levelScore = 0;
      this.sim.sessionBestDrift = 0;
      this.sim.newDriftRecordThisRun = false;
      this.sim.newRecordBadges = [];
      this.sim.runCollisions = 0;
      this.sim.driftCollided = false;
      this.sim.gameMode = this.tutorial.active ? "campaign" : this.gameMode || "campaign";
      this.sim.lapsCompleted = 0;
      this.sim.lapHalfReached = false;
      this.sim.driftScoreTotal = 0;
      this.sim.driftChain = 1;
      this.sim.driftChainTimer = 0;
      this.sim.elapsedTime = 0;
      this.sim.timeRemaining = this.getEffectiveTimeLimit(level);
      this.sim.boostEnergy = 50;
      this.sim.energyCollected = 0;
      this.sim.stormOrbsCollected = 0;
      this.sim.levelCompletedHandled = false;
      this.sim.checkpointIndex = 0;
      this.sim.checkpointsTotal = level.requiresCheckpoints ? 3 : 0;
      this.sim.finishGateActive = false;
      this.sim.overdriveCharge = 0;
      this.sim.overdriveState = "charging";
      this.sim.overdriveTimer = 0;
      this.sim.overdriveActivations = 0;
      this.sim.launchCountdown = 0;
      this.sim.stormAlertState = level.cyberstormZones ? "safe" : "clear";
      this.sim.stormAlertText = level.cyberstormZones ? "SAFE LAUNCH" : "CLEAR RUN";
      this.sim.lives = maxLives;
      this.sim.gameOverReason = "";
      this.syncActiveMissionToSim();
      this.sim.bannerTimer = 2.6;
      this.sim.transitionTimer = this.settings.data.reducedMotion ? 0 : 0.72;
      this.sim.screenShake = 0;
      this.sim.collisionFlash = 0;
      this.sim.weatherTransitioned = false;
      this.sim.weatherAlertTimer = 0;
      this.sim.lightningFlash = 0;
      this.sim.lightningTimer = 4.2;

      const initialWeatherId = this.resolveLevelWeather(level, false);
      this.setWeatherCondition(initialWeatherId, initialWeatherId !== "dry");

      this.sim.collectibles = track.createEnergyCollectibles(diff);
      this.sim.stormOrbs = this.tutorial.active ? [] : track.createStormBonusOrbs();
      this.sim.powerUps = this.tutorial.active ? [] : track.createPowerUps();
      const lzList = this.sim.lightningZones;
      for (let i = 0; i < lzList.length; i += 1) {
        lzList[i].state = "idle";
        lzList[i].timer = 1.6 + i * 1.4;
      }
      this.sim.activePowerUp = null;
      this.sim.powerUpCooldown = 0;
      this.sim.ghostEnabled =
        this.settings.data.ghostEnabled === undefined
          ? true
          : Boolean(this.settings.data.ghostEnabled);
      this.sim.replaySampleAcc = 0;
      this.sim.replayHighlights = [];
      this.sim.replayFrames = this.tutorial.active
        ? []
        : [[0, Math.round(this.car.x), Math.round(this.car.y), Number(this.car.angle.toFixed(2)), 0, 0]];
      this.sim.ghostRecording = this.tutorial.active
        ? []
        : [{ t: 0, x: this.car.x, y: this.car.y, a: this.car.angle }];
      this.sim.ghostSampleAcc = 0;
      this.sim.ghostCursor = 0;
      this.sim.ghostPlayback = this.tutorial.active
        ? null
        : this.ghostManager.getRun(levelIndex);
      if (this.sim.ghostEnabled && this.sim.ghostPlayback) {
        this.sim.ghostCursor = this.ghostManager.sampleAt(
          this.sim.ghostPlayback,
          0,
          0,
          this.sim.ghostPose
        );
      } else {
        this.sim.ghostPose.active = false;
        this.sim.ghostPose.finished = false;
      }
      const useObstacles =
        !this.tutorial.active &&
        (this.sim.gameMode === "survival" ||
          this.sim.gameMode === "score_attack" ||
          (this.sim.gameMode === "campaign" && level.hasObstacles));
      this.sim.obstacles = useObstacles ? track.createSurvivalObstacles() : [];
      if (this.sim.obstacles.length > 0) {
        track.updateObstacles(
          this.sim.obstacles,
          this.sim.visualTime,
          diff.obstacleSpeedMult
        );
      }
      this.sim.aiRacers = this.shouldSpawnAI(level)
        ? this.createAIRacers(track)
        : [];
      this.sim.tireMarks.length = 0;
      this.sim.particles.length = 0;
      this.sim.rings.length = 0;
      this.sim.popups.length = 0;

      this.hud.setSelectedLevel(level);
      this.hud.syncDifficultyUI(diff.id);
      this.hud.updateTelemetry(this.sim, level, this.tutorial.active, maxLives);
    }

    resetTutorialState() {
      this.tutorial.stepIndex = 0;
      this.tutorial.accelDone = false;
      this.tutorial.brakeDone = false;
      this.tutorial.brakeTimer = 0;
      this.tutorial.leftDone = false;
      this.tutorial.rightDone = false;
      this.tutorial.leftTimer = 0;
      this.tutorial.rightTimer = 0;
      this.tutorial.driftTimer = 0;
      this.tutorial.boostTimer = 0;
      this.tutorial.coresCollected = 0;
      this.tutorial.avoidTimer = 0;
      this.sim.tutorialStep = 1;
    }

    startTutorial() {
      this.tutorial.active = true;
      this.resetTutorialState();
      this.configureLevelSession(0, true);
      this.sim.bannerTimer = 0;
      this.hud.closeLevelSelect();
      this.hud.closeSettings();
      this.syncTutorialHUD();

      if (!this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      } else {
        this.hud.syncState(
          GAME_STATES.PLAYING,
          this.sim,
          this.getCurrentLevel(),
          true
        );
      }
      if (this.hud.el.level) {
        this.hud.el.level.textContent = "TUTORIAL // STEP 1/6";
      }
    }

    skipTutorial() {
      this.tutorial.active = false;
      this.configureLevelSession(0, true);
      this.hud.closeLevelSelect();
      if (!this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      } else {
        this.hud.syncState(GAME_STATES.PLAYING, this.sim, this.getCurrentLevel(), false);
      }
    }

    advanceTutorialStep() {
      const t = this.tutorial;
      t.stepIndex += 1;
      this.sim.tutorialStep = t.stepIndex + 1;

      if (t.stepIndex >= 6) {
        this.sim.obstacles.length = 0;
        this.spawnRing(this.car.x, this.car.y, "0, 245, 255", 85);
        this.stateMachine.transition(GAME_STATES.LEVEL_COMPLETE);
        return;
      }

      this.audio.playCorePickup();
      this.spawnRing(this.car.x, this.car.y, "0, 245, 255", 66);
      this.spawnPopup(this.car.x, this.car.y, "STEP CLEAR!", "0, 245, 255");

      if (t.stepIndex === 3) {
        // Ensure plenty of boost energy for Nitro tutorial step
        this.sim.boostEnergy = Math.max(this.sim.boostEnergy, 65);
      } else if (t.stepIndex === 4) {
        // Fresh energy cores for collection step
        t.coresCollected = 0;
        this.sim.collectibles = this.getActiveTrack().createEnergyCollectibles();
      } else if (t.stepIndex === 5) {
        // Spawn 2 moving demo blockers on Level 1 circuit for avoidance step
        t.avoidTimer = 0;
        this.sim.obstacles = this.getActiveTrack().createTutorialObstacles();
        this.getActiveTrack().updateObstacles(
          this.sim.obstacles,
          this.sim.visualTime
        );
      }

      if (this.hud.el.level) {
        this.hud.el.level.textContent = `TUTORIAL // STEP ${t.stepIndex + 1}/6`;
      }
      this.syncTutorialHUD();
    }

    syncTutorialHUD() {
      const kb = this.settings.data.keyBindings;
      const fmt = (action) => SettingsManager.formatKeyCode(kb[action]);
      const t = this.tutorial;

      if (t.stepIndex === 0) {
        this.hud.updateTutorialBanner(
          1,
          6,
          "ACCELERATION & BRAKING",
          `Hold [${fmt("accelerate")}] / UP (or GAS / RT) to reach speed, then hold [${fmt("brake")}] / DOWN (or BRAKE / LT) to brake.`,
          `Accelerate: ${t.accelDone ? "✓" : "○"} • Brake: ${t.brakeDone ? "✓" : "○"}`
        );
      } else if (t.stepIndex === 1) {
        this.hud.updateTutorialBanner(
          2,
          6,
          "LEFT & RIGHT STEERING",
          `While driving, steer left with [${fmt("left")}] / LEFT and right with [${fmt("right")}] / RIGHT (or Stick / Touch Pads).`,
          `Steer Left: ${t.leftDone ? "✓" : "○"} • Steer Right: ${t.rightDone ? "✓" : "○"}`
        );
      } else if (t.stepIndex === 2) {
        this.hud.updateTutorialBanner(
          3,
          6,
          "CONTROLLED DRIFTING",
          `Build speed and hold [${fmt("left")}] or [${fmt("right")}] through a corner to slide and leave neon tire trails.`,
          `Drift Time: ${t.driftTimer.toFixed(1)}s / 0.6s`
        );
      } else if (t.stepIndex === 3) {
        this.hud.updateTutorialBanner(
          4,
          6,
          "NITRO BOOST ACTIVATION",
          `Hold [${fmt("boost")}] (or NITRO / B / RB) to ignite thrusters for a high-speed surge.`,
          `Boost Active: ${t.boostTimer.toFixed(1)}s / 0.5s`
        );
      } else if (t.stepIndex === 4) {
        this.hud.updateTutorialBanner(
          5,
          6,
          "ENERGY CORE COLLECTION",
          "Drive through glowing cyan Energy Cores to recharge Boost Energy and earn +150 score each.",
          `Cores Collected: ${t.coresCollected} / 2`
        );
      } else if (t.stepIndex === 5) {
        this.hud.updateTutorialBanner(
          6,
          6,
          "OBSTACLE AVOIDANCE",
          "Keep driving and dodge the moving magenta neon blockers—Level 2 features 7 blockers and 3 lives!",
          `Clean Avoidance: ${t.avoidTimer.toFixed(1)}s / 4.5s`
        );
      }
    }

    updateTutorial(dt) {
      const t = this.tutorial;
      const steer = this.input.getSteerAxis();

      if (t.stepIndex === 0) {
        if (this.car.forwardSpeed >= 220) {
          t.accelDone = true;
        }
        if (t.accelDone && this.input.isBraking() && this.car.speed > 40) {
          t.brakeTimer += dt;
          if (t.brakeTimer >= 0.2) {
            t.brakeDone = true;
          }
        }
        if (t.accelDone && t.brakeDone) {
          this.advanceTutorialStep();
          return;
        }
      } else if (t.stepIndex === 1) {
        if (this.car.speed > 80 && steer < -0.25) {
          t.leftTimer += dt;
          if (t.leftTimer >= 0.3) t.leftDone = true;
        }
        if (this.car.speed > 80 && steer > 0.25) {
          t.rightTimer += dt;
          if (t.rightTimer >= 0.3) t.rightDone = true;
        }
        if (t.leftDone && t.rightDone) {
          this.advanceTutorialStep();
          return;
        }
      } else if (t.stepIndex === 2) {
        if (this.car.isDrifting) {
          t.driftTimer += dt;
          if (t.driftTimer >= 0.6) {
            this.advanceTutorialStep();
            return;
          }
        }
      } else if (t.stepIndex === 3) {
        if (this.car.isBoosting) {
          t.boostTimer += dt;
          if (t.boostTimer >= 0.5) {
            this.advanceTutorialStep();
            return;
          }
        }
      } else if (t.stepIndex === 4) {
        if (t.coresCollected >= 2) {
          this.advanceTutorialStep();
          return;
        }
      } else if (t.stepIndex === 5) {
        if (this.car.speed > 110) {
          t.avoidTimer += dt;
          if (t.avoidTimer >= 4.5) {
            this.advanceTutorialStep();
            return;
          }
        }
      }

      this.syncTutorialHUD();
    }

    startGame() {
      this.tutorial.active = false;
      this.configureLevelSession(this.currentLevelIndex, true);
      this.hud.closeLevelSelect();
      this.stateMachine.transition(GAME_STATES.PLAYING);
    }

    restart() {
      if (this.tutorial.active) {
        this.startTutorial();
        return;
      }
      this.configureLevelSession(this.currentLevelIndex, true);
      this.hud.closeLevelSelect();
      if (!this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      } else {
        this.hud.syncState(
          GAME_STATES.PLAYING,
          this.sim,
          this.getCurrentLevel(),
          false
        );
      }
    }

    restartFromLevelOne() {
      this.tutorial.active = false;
      this.gameMode = "campaign";
      this.hud.highlightModeCard("campaign");
      this.configureLevelSession(0, true);
      this.hud.closeLevelSelect();
      this.hud.closeModes();
      if (!this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      } else {
        this.hud.syncState(GAME_STATES.PLAYING, this.sim, this.getCurrentLevel(), false);
      }
    }

    nextLevel() {
      const nextIdx = this.currentLevelIndex + 1;
      if (nextIdx < LEVELS.length && this.campaignProgress.isUnlocked(nextIdx)) {
        this.campaignProgress.setLastPlayed(nextIdx);
        this.configureLevelSession(nextIdx, false);
        this.stateMachine.transition(
          nextIdx === 4 && this.gameMode === "campaign"
            ? GAME_STATES.CHAMP_INTRO
            : GAME_STATES.PLAYING
        );
      } else if (nextIdx >= LEVELS.length) {
        this.stateMachine.transition(GAME_STATES.WIN);
      }
    }

    recordReplayTick(dt) {
      if (this.tutorial.active || this.stateMachine.is(GAME_STATES.REPLAY)) return;
      this.sim.replaySampleAcc += dt;
      if (this.sim.replaySampleAcc >= 0.066) {
        this.sim.replaySampleAcc %= 0.066;
        const flags =
          (this.car.isDrifting ? 1 : 0) |
          (this.car.isBoosting ? 2 : 0) |
          (this.car.isBraking ? 4 : 0);
        this.sim.replayFrames.push([
          this.sim.elapsedTime,
          this.car.x,
          this.car.y,
          this.car.angle,
          this.car.speed,
          flags,
        ]);
      }
    }

    recordCompletedReplay(level) {
      if (this.tutorial.active || this.stateMachine.is(GAME_STATES.REPLAY)) return null;
      if (!this.sim.replayFrames || this.sim.replayFrames.length === 0) return null;
      const flags =
        (this.car.isDrifting ? 1 : 0) |
        (this.car.isBoosting ? 2 : 0) |
        (this.car.isBraking ? 4 : 0);
      this.sim.replayFrames.push([
        this.sim.elapsedTime,
        this.car.x,
        this.car.y,
        this.car.angle,
        this.car.speed,
        flags,
      ]);
      const highlights = Array.isArray(this.sim.replayHighlights)
        ? [...this.sim.replayHighlights]
        : [];
      highlights.push([
        Math.round(this.sim.elapsedTime * 100) / 100,
        "finish",
        "SECTOR CLEAR",
      ]);
      const saved = this.replayManager.saveReplay({
        levelIndex: level.index,
        levelCode: level.code,
        levelName: level.name,
        modeId: this.sim.gameMode || "campaign",
        duration: this.sim.elapsedTime,
        score: this.sim.score,
        cores: this.sim.energyCollected,
        frames: this.sim.replayFrames,
        highlights,
      });
      this.sim.lastReplayId = saved ? saved.id : null;
      return saved;
    }

    startReplay(replayId) {
      const rep = this.replayManager.getById(replayId);
      if (!rep || !Array.isArray(rep.frames) || rep.frames.length < 2) return false;
      this.tutorial.active = false;
      this.currentLevelIndex = clamp(rep.levelIndex, 0, LEVELS.length - 1);
      const level = this.getCurrentLevel();
      const track = this.getActiveTrack();
      this.renderer.setTrack(track);
      this.car.reset(track);
      this.hasPrevWheels = false;
      this.sim.tireMarks.length = 0;
      this.sim.particles.length = 0;
      this.sim.rings.length = 0;
      this.sim.popups.length = 0;
      this.sim.ghostPose.active = false;
      this.sim.aiRacers = [];
      this.sim.obstacles = [];
      this.sim.activePowerUp = null;
      this.sim.bannerTimer = 0;
      this.sim.gameMode = rep.modeId || "campaign";
      this.sim.elapsedTime = 0;
      this.sim.score = rep.score;
      this.sim.energyCollected = rep.cores;

      this.replayState.active = true;
      this.replayState.replayId = rep.id;
      this.replayState.data = rep;
      this.replayState.time = 0;
      this.replayState.cursor = 0;
      this.replayState.paused = false;
      this.replayState.speedIndex = 1;
      this.replayState.speed = REPLAY_SPEEDS[1];
      this.replayState.cameraMode = "auto";
      this.replayState.tracksideAnchor = { x: 0, y: 0, initialized: false };
      this.replayState.activeHighlight = null;

      this.sampleReplayPose(0);
      this.hud.setSelectedLevel(level);
      this.stateMachine.transition(GAME_STATES.REPLAY);
      this.hud.syncReplayControls(this.replayState);
      return true;
    }

    sampleReplayPose(t) {
      const rep = this.replayState.data;
      if (!rep) return;
      const pose = this._replayPoseScratch;
      pose.active = false;
      pose.finished = false;
      this.replayState.cursor = ReplayManager.sampleFrame(
        rep.frames,
        t,
        this.replayState.cursor,
        pose
      );
      this.car.x = pose.x;
      this.car.y = pose.y;
      this.car.angle = pose.angle;
      this.car.speed = pose.speed;
      this.car.vx = Math.cos(pose.angle) * pose.speed;
      this.car.vy = Math.sin(pose.angle) * pose.speed;
      this.car.isDrifting = pose.isDrifting;
      this.car.isBoosting = pose.isBoosting;
      this.car.isBraking = pose.isBraking;
      this.car.driftIntensity = pose.isDrifting ? 0.75 : 0;

      let activeHl = null;
      if (Array.isArray(rep.highlights)) {
        for (const hl of rep.highlights) {
          if (Math.abs(hl[0] - t) <= 1.4) {
            activeHl = hl;
            break;
          }
        }
      }
      this.replayState.activeHighlight = activeHl;
    }

    updateReplay(dt) {
      if (!this.replayState.active || !this.replayState.data) return;
      const rep = this.replayState.data;
      this.sim.visualTime += dt;
      if (!this.replayState.paused) {
        this.replayState.time += dt * this.replayState.speed;
        if (this.replayState.time >= rep.duration) {
          this.replayState.time = rep.duration;
          this.replayState.paused = true;
        }
      }
      this.sampleReplayPose(this.replayState.time);
      this.sim.elapsedTime = this.replayState.time;
      if (!this.replayState.paused) {
        this.updateDriftTrails();
        this.updateEffects(dt * this.replayState.speed);
      }
      this.hud.syncReplayControls(this.replayState);
    }

    toggleReplayPause() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY)) return;
      if (
        this.replayState.paused &&
        this.replayState.data &&
        this.replayState.time >= this.replayState.data.duration
      ) {
        this.replayState.time = 0;
        this.replayState.cursor = 0;
      }
      this.replayState.paused = !this.replayState.paused;
      this.hud.syncReplayControls(this.replayState);
    }

    cycleReplaySpeed() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY)) return;
      this.replayState.speedIndex =
        (this.replayState.speedIndex + 1) % REPLAY_SPEEDS.length;
      this.replayState.speed = REPLAY_SPEEDS[this.replayState.speedIndex];
      this.hud.syncReplayControls(this.replayState);
    }

    cycleReplayCamera() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY)) return;
      const idx = REPLAY_CAMERAS.indexOf(this.replayState.cameraMode);
      const next = (idx + 1) % REPLAY_CAMERAS.length;
      this.replayState.cameraMode = REPLAY_CAMERAS[next];
      this.replayState.tracksideAnchor.initialized = false;
      this.hud.syncReplayControls(this.replayState);
    }

    restartReplay() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY) || !this.replayState.data) return;
      this.replayState.time = 0;
      this.replayState.cursor = 0;
      this.replayState.paused = false;
      this.sim.tireMarks.length = 0;
      this.sim.particles.length = 0;
      this.sampleReplayPose(0);
      this.hud.syncReplayControls(this.replayState);
    }

    exitReplay() {
      this.replayState.active = false;
      this.replayState.data = null;
      this.replayState.paused = false;
      this.configureLevelSession(this.currentLevelIndex, true);
      this.stateMachine.transition(GAME_STATES.MENU);
    }

    togglePause() {
      if (this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PAUSED);
      } else if (this.stateMachine.is(GAME_STATES.PAUSED)) {
        this.hud.closeLevelSelect();
        this.stateMachine.transition(GAME_STATES.PLAYING);
      }
    }

    resumeGame() {
      if (this.stateMachine.is(GAME_STATES.PAUSED)) {
        this.hud.closeLevelSelect();
        this.stateMachine.transition(GAME_STATES.PLAYING);
      }
    }

    goToMenu() {
      this.tutorial.active = false;
      this.hud.closeLevelSelect();
      this.configureLevelSession(0, true);
      this.stateMachine.transition(GAME_STATES.MENU);
    }

    openLevelsFromHud() {
      if (this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.stateMachine.transition(GAME_STATES.PAUSED);
      }
      this.hud.openLevelSelect(this.currentLevelIndex);
    }

    setState(nextState) {
      return this.stateMachine.transition(nextState);
    }

    applySettings(settings) {
      this.audio.applySettings(settings);
      this.input.setBindings(settings.keyBindings);
      this.renderer.setVisualSettings(settings);
      this.hud.syncSettingsUI(settings);
      if (!settings.screenShake || settings.reducedMotion) {
        this.sim.screenShake = 0;
      }
      if (settings.reducedMotion) {
        this.sim.collisionFlash = 0;
        this.sim.lightningFlash = 0;
      }
      if (!settings.weatherLightning) {
        this.sim.lightningFlash = 0;
      }
      this.sim.ghostEnabled =
        settings.ghostEnabled === undefined ? true : Boolean(settings.ghostEnabled);
      if (this.sim.ghostEnabled && this.sim.ghostPlayback && !this.tutorial.active) {
        this.sim.ghostCursor = this.ghostManager.sampleAt(
          this.sim.ghostPlayback,
          this.sim.elapsedTime,
          this.sim.ghostCursor,
          this.sim.ghostPose
        );
      } else {
        this.sim.ghostPose.active = false;
      }
      if (this.tutorial && this.tutorial.active) {
        this.syncTutorialHUD();
      }
    }

    resolveLevelWeather(level, shifted = false) {
      const mode = this.settings ? this.settings.data.weatherMode : "auto";
      if (mode && mode !== "auto" && mode in WEATHER_PROFILES) {
        return mode;
      }
      const cfg = level && level.weather ? level.weather : { initial: "dry" };
      if (shifted && cfg.shiftWeather && cfg.shiftWeather in WEATHER_PROFILES) {
        return cfg.shiftWeather;
      }
      return cfg.initial in WEATHER_PROFILES ? cfg.initial : "dry";
    }

    setWeatherMode(mode) {
      const valid = mode === "auto" || mode in WEATHER_PROFILES;
      if (!valid) return;
      this.settings.update({ weatherMode: mode });
      const level = this.getCurrentLevel();
      const targetId = this.resolveLevelWeather(level, this.sim.weatherTransitioned);
      this.setWeatherCondition(targetId, true);
    }

    setWeatherCondition(weatherId, notifyChange = true) {
      const profile = WEATHER_PROFILES[weatherId] || WEATHER_PROFILES.dry;
      const changed = this.sim.weatherId !== profile.id;
      this.sim.weatherId = profile.id;
      this.sim.weatherProfile = profile;
      this.hud.updateWeatherStatus(profile, notifyChange && changed);

      if (notifyChange && changed) {
        this.sim.weatherAlertTimer = 2.5;
        if (this.stateMachine.is(GAME_STATES.PLAYING)) {
          this.spawnPopup(
            this.car.x,
            this.car.y - 26,
            `${profile.roadLabel} // ${Math.round(profile.gripMult * 100)}% GRIP`,
            "120, 225, 255"
          );
        }
      }
    }

    updateWeatherSystem(dt, level) {
      this.sim.weatherAlertTimer = Math.max(0, this.sim.weatherAlertTimer - dt);
      this.sim.lightningFlash = Math.max(0, this.sim.lightningFlash - dt * 2.8);

      // Dynamic mid-level weather progression when in Auto (Per Level) mode
      const mode = this.settings.data.weatherMode || "auto";
      const cfg = level && level.weather;
      if (
        mode === "auto" &&
        !this.tutorial.active &&
        cfg &&
        cfg.shiftWeather &&
        !this.sim.weatherTransitioned &&
        level.energyTarget > 0 &&
        this.sim.energyCollected / level.energyTarget >= cfg.shiftProgress
      ) {
        this.sim.weatherTransitioned = true;
        this.setWeatherCondition(cfg.shiftWeather, true);
      }

      const weather = this.sim.weatherProfile;
      if (
        weather &&
        weather.lightningEnabled &&
        this.settings.data.weatherLightning &&
        !this.settings.data.reducedMotion
      ) {
        this.sim.lightningTimer -= dt;
        if (this.sim.lightningTimer <= 0) {
          this.sim.lightningTimer = 4.5 + Math.random() * 5.0;
          this.sim.lightningFlash = 0.85;
          // Update pre-allocated lightning bolt points in-place (zero allocation)
          let bx = 0.15 + Math.random() * 0.7;
          const bolt = this.sim.lightningBolt;
          for (let i = 0; i < bolt.length; i += 1) {
            bolt[i].nx = bx;
            bolt[i].ny = i / (bolt.length - 1);
            bx = clamp(bx + (Math.random() - 0.5) * 0.12, 0.08, 0.92);
          }
        }
      }
    }

    getScaledEffectCount(baseCount) {
      const scale = this.renderer.getEffectiveVfx();
      if (scale <= 0.04) return 0;
      return Math.max(1, Math.round(baseCount * scale));
    }

    spawnParticle(x, y, vx, vy, rgb, size, life, shape = "circle") {
      if (this.renderer.getEffectiveVfx() <= 0.04) return;
      if (this.sim.particles.length >= 240) {
        const reused = this.sim.particles.shift();
        reused.x = x;
        reused.y = y;
        reused.vx = vx;
        reused.vy = vy;
        reused.rgb = rgb;
        reused.size = size;
        reused.life = life;
        reused.maxLife = life;
        reused.alpha = 1;
        reused.shape = shape;
        this.sim.particles.push(reused);
        return;
      }
      this.sim.particles.push({
        x,
        y,
        vx,
        vy,
        rgb,
        size,
        life,
        maxLife: life,
        alpha: 1,
        shape,
      });
    }

    spawnRing(x, y, rgb, maxRadius) {
      if (this.renderer.getEffectiveVfx() <= 0.04) return;
      if (this.sim.rings.length >= 24) {
        const reused = this.sim.rings.shift();
        reused.x = x;
        reused.y = y;
        reused.rgb = rgb;
        reused.radius = 10;
        reused.maxRadius = maxRadius;
        reused.alpha = 0.95;
        this.sim.rings.push(reused);
        return;
      }
      this.sim.rings.push({
        x,
        y,
        rgb,
        radius: 10,
        maxRadius,
        alpha: 0.95,
      });
    }

    spawnPopup(x, y, text, rgb) {
      if (this.sim.popups.length >= 20) {
        const reused = this.sim.popups.shift();
        reused.x = x;
        reused.y = y - 18;
        reused.text = text;
        reused.rgb = rgb;
        reused.life = 0.95;
        reused.maxLife = 0.95;
        reused.alpha = 1;
        this.sim.popups.push(reused);
        return;
      }
      this.sim.popups.push({
        x,
        y: y - 18,
        text,
        rgb,
        life: 0.95,
        maxLife: 0.95,
        alpha: 1,
      });
    }

    startLoop() {
      if (this.rafId !== null) return;
      const tick = (timestamp) => {
        if (!this.lastFrameTime) {
          this.lastFrameTime = timestamp;
        }
        const rawDt = (timestamp - this.lastFrameTime) / 1000;
        const dt = rawDt > 0 ? Math.min(rawDt, 0.05) : 0;
        this.lastFrameTime = timestamp;

        this.update(dt);
        this.renderer.updateCamera(
          this.car,
          this.stateMachine.current,
          dt,
          this.sim.visualTime,
          this.stateMachine.is(GAME_STATES.REPLAY) ? this.replayState : null
        );
        this.renderer.render(
          this.stateMachine.current,
          this.sim,
          this.car,
          this.getCurrentLevel()
        );
        if (this.hud.garageOpen) {
          this.renderer.renderGaragePreview(
            this.hud.el.garagePreviewCanvas,
            this.sim.visualTime
          );
        }

        this.rafId = window.requestAnimationFrame(tick);
      };

      this.rafId = window.requestAnimationFrame(tick);
    }

    destroy() {
      if (this.rafId !== null) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(this.rafId);
        }
        this.rafId = null;
      }
      if (this.input && typeof this.input.destroy === "function") {
        this.input.destroy();
      }
      if (this.renderer && this.renderer.resizeObserver) {
        this.renderer.resizeObserver.disconnect();
      }
    }

    update(dt) {
      this.input.pollGamepad();
      this.hud.updateGamepadStatus(this.input.gamepad);

      const state = this.stateMachine.current;
      const level = this.getCurrentLevel();
      const track = this.getActiveTrack();
      const diff = this.getDifficultyProfile();
      const maxLives = this.getEffectiveLives(level);

      this.hud.tickPulses(dt);
      this.sim.screenShake = Math.max(0, this.sim.screenShake - dt * 1.4);
      this.sim.collisionFlash = Math.max(0, this.sim.collisionFlash - dt * 2.2);

      if (state === GAME_STATES.MENU) {
        this.sim.visualTime += dt;
        if (level.hasObstacles) {
          track.updateObstacles(
            this.sim.obstacles,
            this.sim.visualTime,
            diff.obstacleSpeedMult
          );
        }
        this.audio.update(dt, state, this.car, this.input);
        return;
      }

      if (state === GAME_STATES.REPLAY) {
        this.updateReplay(dt);
        this.audio.update(dt, state, this.car, this.input);
        return;
      }

      if (state !== GAME_STATES.PLAYING) {
        if (
          state === GAME_STATES.WIN ||
          state === GAME_STATES.LEVEL_COMPLETE ||
          state === GAME_STATES.GAME_OVER
        ) {
          this.sim.visualTime += dt;
          this.updateEffects(dt * 0.85);
        }
        this.audio.update(dt, state, this.car, this.input);
        return;
      }

      this.sim.visualTime += dt;

      if (this.sim.launchCountdown > 0) {
        const prevTick = Math.ceil(this.sim.launchCountdown / 0.7);
        this.sim.launchCountdown = Math.max(0, this.sim.launchCountdown - dt);
        const nextTick = Math.ceil(this.sim.launchCountdown / 0.7);
        if (nextTick !== prevTick) {
          this.audio.playThrottleKick();
        }
        if (level.hasObstacles) {
          track.updateObstacles(
            this.sim.obstacles,
            this.sim.visualTime,
            diff.obstacleSpeedMult
          );
        }
        this.hud.updateTelemetry(this.sim, level, this.tutorial.active, maxLives);
        return;
      }

      this.sim.elapsedTime += dt;
      this.sim.bannerTimer = Math.max(0, this.sim.bannerTimer - dt);
      this.sim.transitionTimer = Math.max(0, (this.sim.transitionTimer || 0) - dt);

      const isCountdown =
        this.sim.gameMode === "campaign"
          ? level.timerMode === "countdown"
          : this.sim.gameMode !== "endless_drift";
      if (isCountdown) {
        this.sim.timeRemaining = Math.max(0, this.sim.timeRemaining - dt);
        if (this.sim.timeRemaining <= 0) {
          if (this.sim.gameMode === "survival" && this.sim.lives > 0) {
            this.sim.score += Math.max(0, this.sim.lives) * 200;
            this.updateActiveMission(0, true);
            this.recordCompletedReplay(level);
            this.hud.updateTelemetry(this.sim, level, false, maxLives);
            this.stateMachine.transition(GAME_STATES.WIN);
            return;
          }
          this.sim.gameOverReason =
            this.sim.gameMode === "time_trial"
              ? "PAR TIME EXPIRED"
              : "COUNTDOWN EXPIRED";
          this.hud.updateTelemetry(this.sim, level, this.tutorial.active, maxLives);
          this.stateMachine.transition(GAME_STATES.GAME_OVER);
          return;
        }
      }

      this.car.update(
        dt,
        this.input,
        this.sim,
        this.carCallbacks,
        diff,
        this.sim.weatherProfile
      );

      if (this.hasActiveObstacles(level)) {
        const survivalRamp =
          this.sim.gameMode === "survival"
            ? 1 + clamp(this.sim.elapsedTime / 45, 0, 0.55)
            : 1.0;
        const obsSpeed = this.tutorial.active
          ? 1.0
          : diff.obstacleSpeedMult * survivalRamp;
        track.updateObstacles(this.sim.obstacles, this.sim.visualTime, obsSpeed);
        if (this.resolveObstacleCollisions(level, maxLives)) {
          return;
        }
        this.car.resolveTrackBoundary(this.carCallbacks, diff.wallBounceDamping);
      }

      this.updateDriftTrails();
      this.updateBoostParticles();
      if (!this.tutorial.active) {
        if (this.car.isBoosting && this.sim.gameMode === "campaign") {
          this.achievementManager.recordBoostTime(dt);
        }
        this.updatePowerUps(dt, diff);
        if (this.sim.gameMode === "campaign") {
          this.updateGhostSystem(dt);
        }
        if (this.sim.aiRacers && this.sim.aiRacers.length > 0) {
          this.updateAIRacers(dt, track, diff, this.sim.weatherProfile);
        }
        this.recordReplayTick(dt);
        this.updateActiveMission(dt, false);
        if (this.updateModeObjectives(dt, level, maxLives)) {
          return;
        }
      }
      this.updateCollectibles(dt, level, diff);
      if (this.stateMachine.is(GAME_STATES.PLAYING) && !this.tutorial.active) {
        this.updateOverdrive(dt, level);
        this.updateCheckpoints(level);
        if (this.updateStormBonusOrbs(dt, level, diff)) {
          return;
        }
        if (this.updateLightningZones(dt, level, diff, maxLives)) {
          return;
        }
        this.updateStormHUDStatus(level);
        if (this.checkFinishGateCompletion(level)) {
          return;
        }
      }
      if (this.stateMachine.is(GAME_STATES.PLAYING)) {
        this.updateWeatherSystem(dt, level);
      }
      this.updateEffects(dt);

      if (this.tutorial.active) {
        this.updateTutorial(dt);
      }

      this.audio.update(dt, this.stateMachine.current, this.car, this.input);
      this.hud.updateTelemetry(this.sim, level, this.tutorial.active, maxLives);
    }

    resolveObstacleCollisions(level, maxLives = level.lives) {
      const obstacles = this.sim.obstacles;
      for (let i = 0; i < obstacles.length; i += 1) {
        const obs = obstacles[i];
        const cos = Math.cos(-obs.angle);
        const sin = Math.sin(-obs.angle);
        const dx = this.car.x - obs.x;
        const dy = this.car.y - obs.y;

        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;

        const closestX = clamp(lx, -obs.halfW, obs.halfW);
        const closestY = clamp(ly, -obs.halfH, obs.halfH);
        const distX = lx - closestX;
        const distY = ly - closestY;
        const distSq = distX * distX + distY * distY;

        if (distSq < this.car.radius * this.car.radius) {
          let localNx = 0;
          let localNy = 0;
          let push = 0;

          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            localNx = distX / dist;
            localNy = distY / dist;
            push = this.car.radius - dist + 3;
          } else {
            // Car center strictly inside OBB: resolve along shallowest penetration axis
            const penX = obs.halfW - Math.abs(lx);
            const penY = obs.halfH - Math.abs(ly);
            if (penX < penY) {
              localNx = lx >= 0 ? 1 : -1;
              push = this.car.radius + penX + 3;
            } else {
              localNy = ly >= 0 ? 1 : -1;
              push = this.car.radius + penY + 3;
            }
          }

          const wCos = Math.cos(obs.angle);
          const wSin = Math.sin(obs.angle);
          const nx = localNx * wCos - localNy * wSin;
          const ny = localNx * wSin + localNy * wCos;

          this.car.x += nx * push;
          this.car.y += ny * push;
          this.car.vx = nx * 240 - this.car.vx * 0.25;
          this.car.vy = ny * 240 - this.car.vy * 0.25;

          if (this.car.invulnTimer <= 0) {
            if (!this.tutorial.active) {
              this.sim.runCollisions += 1;
            }
            if (this.tutorial.active) {
              this.car.invulnTimer = 1.2;
              this.tutorial.avoidTimer = Math.max(0, this.tutorial.avoidTimer - 1.5);
              if (this.settings.data.screenShake && !this.settings.data.reducedMotion) {
                this.sim.screenShake = 0.25;
              }
              this.audio.playBlockerHit();
              this.spawnRing(this.car.x, this.car.y, "255, 42, 133", 58);
              this.spawnPopup(this.car.x, this.car.y, "KEEP DODGING!", "255, 102, 223");
              continue;
            }
            if (this.sim.activePowerUp && this.sim.activePowerUp.id === "shield") {
              // Shield absorbs 1 obstacle hit cleanly and expires
              this.sim.activePowerUp = null;
              this.car.invulnTimer = 1.1;
              if (this.settings.data.screenShake && !this.settings.data.reducedMotion) {
                this.sim.screenShake = 0.22;
              }
              this.audio.playWallHit();
              this.spawnRing(this.car.x, this.car.y, "0, 255, 157", 72);
              this.spawnPopup(this.car.x, this.car.y, "SHIELD ABSORBED!", "0, 255, 157");
              continue;
            }
            this.sim.lives -= 1;
            this.sim.driftCollided = true;
            this.car.driftScoreBuffer = Math.round(this.car.driftScoreBuffer * 0.5);
            this.sim.score = Math.max(0, this.sim.score - 50);
            this.car.invulnTimer = 1.4;
            if (this.settings.data.screenShake && !this.settings.data.reducedMotion) {
              this.sim.screenShake = 0.42;
            }
            if (!this.settings.data.reducedMotion && this.settings.data.vfxIntensity > 0.04) {
              this.sim.collisionFlash = 0.9;
            }
            this.hud.triggerLivesPulse();
            this.audio.playHazardImpact(obs.kind);

            const hitLabel =
              obs.kind === "electric_barrier"
                ? "BARRIER HIT  -1 LIFE"
                : obs.kind === "pulse_gate" || obs.kind === "pulse_drone"
                  ? "PULSE HIT  -1 LIFE"
                  : obs.kind === "corona_sweeper" || obs.kind === "eclipse_sentinel"
                    ? "ECLIPSE HIT  -1 LIFE"
                    : "BLOCKER HIT  -1 LIFE";
            this.spawnRing(this.car.x, this.car.y, "255, 42, 133", 68);
            this.spawnPopup(this.car.x, this.car.y, hitLabel, "255, 77, 148");

            const sparkCount = this.getScaledEffectCount(16);
            for (let p = 0; p < sparkCount; p += 1) {
              const ang = (p / Math.max(1, sparkCount)) * Math.PI * 2;
              const spd = 90 + Math.random() * 160;
              this.spawnParticle(
                this.car.x,
                this.car.y,
                Math.cos(ang) * spd,
                Math.sin(ang) * spd,
                p % 2 === 0 ? "255, 42, 133" : "255, 180, 90",
                2.8,
                0.48,
                "spark"
              );
            }

            if (this.sim.lives <= 0) {
              this.sim.gameOverReason = "ALL LIVES LOST";
              this.hud.updateTelemetry(this.sim, level, this.tutorial.active, maxLives);
              this.stateMachine.transition(GAME_STATES.GAME_OVER);
              return true;
            }
          }
        }
      }
      return false;
    }

    updateDriftTrails() {
      const wheels = this.car.updateRearWheelPositions();
      if (this.car.isDrifting && this.hasPrevWheels) {
        const rgb = this.car.isBoosting ? "255, 0, 204" : "0, 245, 255";
        for (let i = 0; i < 2; i += 1) {
          if (this.sim.tireMarks.length >= 420) {
            const m = this.sim.tireMarks.shift();
            m.x1 = this.prevWheelPositions[i].x;
            m.y1 = this.prevWheelPositions[i].y;
            m.x2 = wheels[i].x;
            m.y2 = wheels[i].y;
            m.rgb = rgb;
            m.width = 2.5 + this.car.driftIntensity * 2;
            m.alpha = 0.45 + this.car.driftIntensity * 0.35;
            this.sim.tireMarks.push(m);
          } else {
            this.sim.tireMarks.push({
              x1: this.prevWheelPositions[i].x,
              y1: this.prevWheelPositions[i].y,
              x2: wheels[i].x,
              y2: wheels[i].y,
              rgb,
              width: 2.5 + this.car.driftIntensity * 2,
              alpha: 0.45 + this.car.driftIntensity * 0.35,
            });
          }

          if (Math.random() < 0.65) {
            const spread = (Math.random() - 0.5) * 90;
            this.spawnParticle(
              wheels[i].x,
              wheels[i].y,
              -this.car.vx * 0.15 + spread,
              -this.car.vy * 0.15 + spread,
              Math.random() < 0.5 ? "0, 245, 255" : "255, 0, 204",
              2.2,
              0.38,
              "spark"
            );
          }
        }
      } else if (
        this.sim.weatherProfile &&
        this.sim.weatherProfile.wetSheen >= 0.55 &&
        this.car.speed > 210 &&
        Math.random() < 0.4
      ) {
        // Subtle wet-asphalt tire water mist while speeding on wet/storm roads
        const w = wheels[Math.random() < 0.5 ? 0 : 1];
        this.spawnParticle(
          w.x,
          w.y,
          -this.car.vx * 0.22 + (Math.random() - 0.5) * 35,
          -this.car.vy * 0.22 + (Math.random() - 0.5) * 35,
          "130, 220, 255",
          1.7,
          0.24
        );
      }
      this.prevWheelPositions[0].x = wheels[0].x;
      this.prevWheelPositions[0].y = wheels[0].y;
      this.prevWheelPositions[1].x = wheels[1].x;
      this.prevWheelPositions[1].y = wheels[1].y;
      this.hasPrevWheels = true;
    }

    updateBoostParticles() {
      if (!this.car.isBoosting) return;
      const cos = Math.cos(this.car.angle);
      const sin = Math.sin(this.car.angle);
      const ex = this.car.x - cos * 24;
      const ey = this.car.y - sin * 24;

      const count = this.getScaledEffectCount(3);
      for (let i = 0; i < count; i += 1) {
        const jitter = (Math.random() - 0.5) * 80;
        const shape = i === 0 ? "spark" : i === 1 ? "diamond" : "circle";
        this.spawnParticle(
          ex,
          ey,
          -cos * (165 + i * 25) + jitter,
          -sin * (165 + i * 25) + jitter,
          i === 0 ? "255, 0, 204" : i === 1 ? "0, 245, 255" : "255, 255, 255",
          i === 2 ? 1.8 : 2.6,
          0.34,
          shape
        );
      }
    }

    updatePowerUps(dt, diff = DIFFICULTY_PROFILES.normal) {
      if (this.sim.activePowerUp) {
        this.sim.activePowerUp.remaining -= dt;
        if (this.sim.activePowerUp.remaining <= 0) {
          this.sim.activePowerUp = null;
        }
      }

      if (this.sim.powerUpCooldown > 0) {
        this.sim.powerUpCooldown = Math.max(0, this.sim.powerUpCooldown - dt);
      }

      // Magnet pulls nearby active Energy Cores smoothly toward vehicle
      if (this.sim.activePowerUp && this.sim.activePowerUp.id === "magnet") {
        const magnetRange = 255;
        const magnetRangeSq = magnetRange * magnetRange;
        const pullStep = 340 * dt;
        for (let i = 0; i < this.sim.collectibles.length; i += 1) {
          const orb = this.sim.collectibles[i];
          if (!orb.active) continue;
          const dx = this.car.x - orb.x;
          const dy = this.car.y - orb.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 4 && distSq <= magnetRangeSq) {
            const dist = Math.sqrt(distSq);
            const move = Math.min(dist, pullStep);
            orb.x += (dx / dist) * move;
            orb.y += (dy / dist) * move;
          }
        }
      }

      const hitRadius = this.car.radius + diff.pickupMargin;
      for (let i = 0; i < this.sim.powerUps.length; i += 1) {
        const pad = this.sim.powerUps[i];
        const cfg = POWER_UP_TYPES[pad.type] || POWER_UP_TYPES.shield;
        if (!pad.active) {
          pad.respawnTimer -= dt;
          if (pad.respawnTimer <= 0) {
            pad.active = true;
          }
          continue;
        }

        if (this.sim.powerUpCooldown > 0) continue;

        const dx = this.car.x - pad.x;
        const dy = this.car.y - pad.y;
        const rSum = hitRadius + pad.radius;
        if (dx * dx + dy * dy <= rSum * rSum) {
          pad.active = false;
          pad.respawnTimer = cfg.respawnTime * diff.orbRespawnMult;
          this.sim.powerUpCooldown = 1.0;

          // Single active power-up slot prevents stacking or unbounded duration
          this.sim.activePowerUp = {
            id: cfg.id,
            label: cfg.label,
            hudLabel: cfg.hudLabel,
            badgeText: cfg.badgeText,
            color: cfg.color,
            rgb: cfg.rgb,
            remaining: cfg.duration,
            duration: cfg.duration,
          };

          this.audio.playCorePickup();
          this.spawnRing(pad.x, pad.y, cfg.rgb, 68);
          this.spawnPopup(pad.x, pad.y, `${cfg.label} ACTIVE!`, cfg.rgb);
        }
      }
    }

    shouldSpawnAI(level) {
      if (this.tutorial.active) return false;
      const mode = this.sim.gameMode || this.gameMode || "campaign";
      if (mode === "campaign") {
        // Never spawn AI opponents in original Level 1 Drift Training
        return typeof level.aiEnabled === "boolean" ? level.aiEnabled : level.index >= 1;
      }
      return mode === "survival" || mode === "score_attack";
    }

    createAIRacers(track) {
      const pts = track.points;
      const n = pts.length;
      const racers = [];
      const maxLane = Math.max(20, track.roadHalfWidth - 30);
      const targetCount = clamp(
        track.level.aiCount || AI_PERSONALITIES.length,
        1,
        AI_PERSONALITIES.length
      );

      for (let i = 0; i < targetCount; i += 1) {
        const personality = AI_PERSONALITIES[i];
        const spawnIdx = (i * 5 + 10) % n;
        const pt = pts[spawnIdx];
        const laneOffset = clamp(personality.laneBias * maxLane, -maxLane, maxLane);
        racers.push({
          id: i,
          personality,
          radius: 17,
          x: pt.x + pt.nx * laneOffset,
          y: pt.y + pt.ny * laneOffset,
          vx: 0,
          vy: 0,
          angle: Math.atan2(pt.ty, pt.tx),
          speed: 0,
          forwardSpeed: 0,
          lateralSpeed: 0,
          trackIndex: spawnIdx,
          progress: spawnIdx / n,
          currentLane: laneOffset,
          overtakeOffset: laneOffset,
          overtakeTimer: 0,
          stuckTimer: 0,
          recoveryTimer: 0,
          stuckCount: 0,
          isDrifting: false,
          isBraking: false,
        });
      }
      return racers;
    }

    updateAIRacers(dt, track, diff, weather = WEATHER_PROFILES.dry) {
      const racers = this.sim.aiRacers;
      if (!racers || racers.length === 0) return;
      const pts = track.points;
      const n = pts.length;
      const maxLane = Math.max(18, track.roadHalfWidth - 28);
      const obstacles = this.sim.obstacles;

      for (let i = 0; i < racers.length; i += 1) {
        const ai = racers[i];
        const closest = track.findClosestPoint(ai.x, ai.y, ai.trackIndex);
        if (!closest) continue;

        ai.trackIndex = closest.index;
        ai.progress = closest.progress;
        const curPt = pts[closest.index];
        const lookPt = pts[(closest.index + 8) % n];

        // 1. Controlled Overtaking & Blocker Avoidance
        if (ai.overtakeTimer > 0) {
          ai.overtakeTimer -= dt;
        } else {
          ai.overtakeOffset = ai.personality.laneBias * maxLane;
        }

        // Check ahead cone against player car, sibling AIs, and moving blockers
        let bestBlockDist = 148;
        let blockedLat = 0;
        let hasBlockerAhead = false;

        const evaluateTargetAhead = (ox, oy) => {
          const dx = ox - ai.x;
          const dy = oy - ai.y;
          const fwd = dx * curPt.tx + dy * curPt.ty;
          if (fwd <= 8 || fwd >= bestBlockDist) return;
          const lat = dx * curPt.nx + dy * curPt.ny;
          const aiLat = (ai.x - curPt.x) * curPt.nx + (ai.y - curPt.y) * curPt.ny;
          if (Math.abs(lat - aiLat) < 36) {
            bestBlockDist = fwd;
            blockedLat = lat;
            hasBlockerAhead = true;
          }
        };

        evaluateTargetAhead(this.car.x, this.car.y);
        for (let j = 0; j < racers.length; j += 1) {
          if (j !== i) evaluateTargetAhead(racers[j].x, racers[j].y);
        }
        if (obstacles) {
          for (let o = 0; o < obstacles.length; o += 1) {
            evaluateTargetAhead(obstacles[o].x, obstacles[o].y);
          }
        }

        if (hasBlockerAhead && ai.overtakeTimer <= 0) {
          const passSide = blockedLat >= 0 ? -0.62 : 0.62;
          ai.overtakeOffset = clamp(
            passSide * maxLane * ai.personality.overtakeEagerness +
              (passSide >= 0 ? 18 : -18),
            -maxLane,
            maxLane
          );
          ai.overtakeTimer = 0.75;
        }

        ai.currentLane += (ai.overtakeOffset - ai.currentLane) * Math.min(1, 5.2 * dt);

        // 2. Anti-Stuck Recovery Watchdog
        if (ai.recoveryTimer > 0) {
          ai.recoveryTimer -= dt;
          const tangentAng = Math.atan2(curPt.ty, curPt.tx);
          let err = tangentAng - ai.angle;
          while (err > Math.PI) err -= Math.PI * 2;
          while (err < -Math.PI) err += Math.PI * 2;
          ai.angle += err * Math.min(1, 7 * dt);
          ai.vx = curPt.tx * 210 + (closest.cx - ai.x) * 2.5;
          ai.vy = curPt.ty * 210 + (closest.cy - ai.y) * 2.5;
          ai.x += ai.vx * dt;
          ai.y += ai.vy * dt;
        } else {
          const targetX = lookPt.x + lookPt.nx * ai.currentLane;
          const targetY = lookPt.y + lookPt.ny * ai.currentLane;
          const desiredAngle = Math.atan2(targetY - ai.y, targetX - ai.x);

          let angleErr = desiredAngle - ai.angle;
          while (angleErr > Math.PI) angleErr -= Math.PI * 2;
          while (angleErr < -Math.PI) angleErr += Math.PI * 2;

          const turn = clamp(angleErr * 2.6, -1, 1) * ai.personality.turnRate;
          ai.angle += turn * dt;

          const fx = Math.cos(ai.angle);
          const fy = Math.sin(ai.angle);
          const rx = -fy;
          const ry = fx;

          let fwd = ai.vx * fx + ai.vy * fy;
          let lat = ai.vx * rx + ai.vy * ry;

          const cornerScale = clamp(1 - Math.abs(angleErr) * 0.36, 0.56, 1.0);
          const targetTopSpeed =
            ai.personality.baseSpeed * diff.aiSpeedMult * cornerScale;

          if (fwd < targetTopSpeed) {
            fwd = Math.min(targetTopSpeed, fwd + 520 * dt);
            ai.isBraking = false;
          } else {
            fwd = Math.max(targetTopSpeed, fwd - 640 * dt);
            ai.isBraking = fwd - targetTopSpeed > 35;
          }

          const grip = ai.personality.lateralGrip * weather.gripMult;
          lat *= Math.exp(-grip * dt);

          ai.vx = fx * fwd + rx * lat;
          ai.vy = fy * fwd + ry * lat;
          ai.x += ai.vx * dt;
          ai.y += ai.vy * dt;
          ai.forwardSpeed = fwd;
          ai.lateralSpeed = lat;
          ai.speed = Math.hypot(ai.vx, ai.vy);
          ai.isDrifting = fwd > 170 && Math.abs(lat) > 65;

          if (ai.speed < 48) {
            ai.stuckTimer += dt;
            if (ai.stuckTimer >= 1.1) {
              ai.stuckTimer = 0;
              ai.stuckCount += 1;
              if (ai.stuckCount >= 2 || !Number.isFinite(ai.x)) {
                ai.x = closest.cx;
                ai.y = closest.cy;
                ai.angle = Math.atan2(curPt.ty, curPt.tx);
                ai.vx = curPt.tx * 180;
                ai.vy = curPt.ty * 180;
                ai.stuckCount = 0;
              } else {
                ai.recoveryTimer = 0.75;
              }
            }
          } else if (ai.speed >= 85) {
            ai.stuckTimer = 0;
            ai.stuckCount = 0;
          }
        }

        // 3. Reliable Track-Boundary Enforcement
        const afterClosest = track.findClosestPoint(ai.x, ai.y, ai.trackIndex);
        if (afterClosest) {
          const aiPt = track.points[afterClosest.index];
          const localHw = (aiPt && aiPt.halfWidth) || track.roadHalfWidth;
          const maxOffset = localHw - ai.radius - 4;
          if (afterClosest.dist > maxOffset && afterClosest.dist > 0.0001) {
            const outX = afterClosest.dx / afterClosest.dist;
            const outY = afterClosest.dy / afterClosest.dist;
            ai.x = afterClosest.cx + outX * maxOffset;
            ai.y = afterClosest.cy + outY * maxOffset;
            const outwardVel = ai.vx * outX + ai.vy * outY;
            if (outwardVel > 0) {
              ai.vx -= 1.2 * outwardVel * outX;
              ai.vy -= 1.2 * outwardVel * outY;
              ai.vx *= 0.88;
              ai.vy *= 0.88;
            }
          }
        }
      }

      // 4. Soft Non-Lethal Car-to-Car Separation (AI-AI and AI-Player)
      for (let i = 0; i < racers.length; i += 1) {
        const a = racers[i];
        // AI vs Player
        const pdx = this.car.x - a.x;
        const pdy = this.car.y - a.y;
        const minP = this.car.radius + a.radius;
        const pDistSq = pdx * pdx + pdy * pdy;
        if (pDistSq > 0.0001 && pDistSq < minP * minP) {
          const d = Math.sqrt(pDistSq);
          const overlap = (minP - d) * 0.5;
          const nx = pdx / d;
          const ny = pdy / d;
          this.car.x += nx * overlap;
          this.car.y += ny * overlap;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          this.car.resolveTrackBoundary(this.carCallbacks, diff.wallBounceDamping);
        }
        // AI vs AI
        for (let j = i + 1; j < racers.length; j += 1) {
          const b = racers[j];
          const adx = b.x - a.x;
          const ady = b.y - a.y;
          const minA = a.radius + b.radius;
          const aDistSq = adx * adx + ady * ady;
          if (aDistSq > 0.0001 && aDistSq < minA * minA) {
            const d = Math.sqrt(aDistSq);
            const overlap = (minA - d) * 0.5;
            const nx = adx / d;
            const ny = ady / d;
            b.x += nx * overlap;
            b.y += ny * overlap;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
          }
        }
      }
    }

    updateModeObjectives(dt, level, maxLives) {
      const modeId = this.sim.gameMode;
      if (modeId === "campaign") return false;

      if (modeId === "time_trial") {
        const p = this.car.progress;
        const prev = this.car.prevProgress;
        if (p >= 0.35 && p <= 0.65) {
          this.sim.lapHalfReached = true;
        }
        if (this.sim.lapHalfReached && prev > 0.72 && p < 0.22) {
          this.sim.lapHalfReached = false;
          this.sim.lapsCompleted += 1;
          this.sim.score += 350;
          this.audio.playCorePickup();
          this.spawnRing(this.car.x, this.car.y, "0, 245, 255", 72);
          this.spawnPopup(
            this.car.x,
            this.car.y,
            `LAP ${this.sim.lapsCompleted}/${GAME_MODES.time_trial.targetLaps}`,
            "0, 245, 255"
          );
          if (this.sim.lapsCompleted >= GAME_MODES.time_trial.targetLaps) {
            this.sim.score += Math.round(this.sim.timeRemaining * 40) + 1000;
            this.updateActiveMission(0, true);
            this.recordCompletedReplay(level);
            this.hud.updateTelemetry(this.sim, level, false, maxLives);
            this.stateMachine.transition(GAME_STATES.WIN);
            return true;
          }
        }
      } else if (modeId === "survival") {
        this.sim.score += 45 * dt;
      } else if (modeId === "endless_drift") {
        if (this.sim.driftChainTimer > 0) {
          this.sim.driftChainTimer -= dt;
          if (this.sim.driftChainTimer <= 0) {
            this.sim.driftChain = 1;
          }
        }
        if (this.sim.driftScoreTotal >= GAME_MODES.endless_drift.driftTarget) {
          this.sim.score += 500;
          this.updateActiveMission(0, true);
          this.recordCompletedReplay(level);
          this.hud.updateTelemetry(this.sim, level, false, maxLives);
          this.stateMachine.transition(GAME_STATES.WIN);
          return true;
        }
      } else if (modeId === "score_attack") {
        if (this.sim.score >= GAME_MODES.score_attack.scoreTarget) {
          this.sim.score += Math.round(this.sim.timeRemaining * 25);
          this.updateActiveMission(0, true);
          this.recordCompletedReplay(level);
          this.hud.updateTelemetry(this.sim, level, false, maxLives);
          this.stateMachine.transition(GAME_STATES.WIN);
          return true;
        }
      }
      return false;
    }

    updateCollectibles(dt, level, diff = DIFFICULTY_PROFILES.normal) {
      const hitRadius = this.car.radius + diff.pickupMargin;
      const hasMultiplier =
        this.sim.activePowerUp && this.sim.activePowerUp.id === "multiplier";
      const baseCoreScore = this.sim.gameMode === "score_attack" ? 250 : 150;
      const coreScore = hasMultiplier ? baseCoreScore * 2 : baseCoreScore;

      for (let i = 0; i < this.sim.collectibles.length; i += 1) {
        const orb = this.sim.collectibles[i];
        if (!orb.active) {
          orb.respawnTimer -= dt;
          if (orb.respawnTimer <= 0) {
            orb.x = orb.baseX;
            orb.y = orb.baseY;
            orb.active = true;
          }
          continue;
        }

        const dx = this.car.x - orb.x;
        const dy = this.car.y - orb.y;
        const rSum = hitRadius + orb.radius;
        if (dx * dx + dy * dy <= rSum * rSum) {
          orb.active = false;
          orb.respawnTimer = level.orbRespawnTime * diff.orbRespawnMult;

          this.sim.boostEnergy = Math.min(
            100,
            this.sim.boostEnergy + diff.orbBoostAmount
          );
          this.sim.energyCollected += 1;
          this.sim.score += coreScore;
          this.sim.levelScore += coreScore;
          if (level.overdriveEnabled && this.sim.overdriveState === "charging") {
            this.sim.overdriveCharge = Math.min(100, (this.sim.overdriveCharge || 0) + 22);
            if (this.sim.overdriveCharge >= 100) {
              this.sim.overdriveState = "ready";
              this.spawnPopup(this.car.x, this.car.y - 22, "OVERDRIVE READY [E]!", "0, 245, 255");
            }
          }
          if (!this.tutorial.active && this.sim.gameMode === "campaign") {
            this.achievementManager.recordCoreCollected();
          }
          if (this.tutorial.active && this.tutorial.stepIndex === 4) {
            this.tutorial.coresCollected += 1;
          }

          this.hud.triggerBoostPulse();
          this.hud.triggerScorePulse();
          this.audio.playCorePickup();

          this.spawnRing(orb.x, orb.y, "0, 245, 255", 58);
          this.spawnPopup(
            orb.x,
            orb.y,
            this.tutorial.active
              ? `+${diff.orbBoostAmount}% BOOST  +${coreScore}`
              : `CORE ${this.sim.energyCollected}/${level.energyTarget}  +${coreScore}`,
            hasMultiplier ? "255, 214, 10" : "0, 245, 255"
          );

          const burstCount = this.getScaledEffectCount(14);
          for (let p = 0; p < burstCount; p += 1) {
            const ang = (p / Math.max(1, burstCount)) * Math.PI * 2;
            const spd = 70 + Math.random() * 110;
            this.spawnParticle(
              orb.x,
              orb.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              p % 2 === 0 ? "0, 245, 255" : "255, 0, 204",
              2.6,
              0.48,
              p % 3 === 0 ? "diamond" : "spark"
            );
          }

          if (
            !this.tutorial.active &&
            this.sim.gameMode === "campaign" &&
            this.sim.energyCollected >= level.energyTarget
          ) {
            if (level.requiresFinishGate) {
              const cpsReady =
                !level.requiresCheckpoints ||
                (this.sim.checkpointIndex || 0) >= (this.sim.checkpointsTotal || 0);
              if (cpsReady && !this.sim.finishGateActive) {
                this.sim.finishGateActive = true;
                this.spawnRing(this.car.x, this.car.y, "238, 246, 255", 76);
                this.spawnPopup(
                  this.car.x,
                  this.car.y - 24,
                  "FINISH GATE OPEN! CROSS START/FINISH",
                  "0, 212, 255"
                );
                this.audio.playCorePickup();
              } else if (!cpsReady) {
                this.spawnPopup(
                  this.car.x,
                  this.car.y - 24,
                  `CLEAR CHECKPOINT ${(this.sim.checkpointIndex || 0) + 1}/${this.sim.checkpointsTotal}!`,
                  "0, 245, 255"
                );
              }
            } else {
              this.handleObjectiveComplete(level);
              return;
            }
          }
          if (
            !this.tutorial.active &&
            this.sim.gameMode === "score_attack" &&
            this.sim.score >= GAME_MODES.score_attack.scoreTarget
          ) {
            this.sim.score += Math.round(this.sim.timeRemaining * 25);
            this.updateActiveMission(0, true);
            this.recordCompletedReplay(level);
            this.hud.updateTelemetry(
              this.sim,
              level,
              false,
              this.getEffectiveLives(level)
            );
            this.stateMachine.transition(GAME_STATES.WIN);
            return;
          }
        }
      }
    }

    updateGhostSystem(dt) {
      // Record vehicle telemetry at 20Hz anchored strictly to sim.elapsedTime
      this.sim.ghostSampleAcc += dt;
      if (this.sim.ghostSampleAcc >= 0.05) {
        this.sim.ghostSampleAcc %= 0.05;
        this.sim.ghostRecording.push({
          t: this.sim.elapsedTime,
          x: this.car.x,
          y: this.car.y,
          a: this.car.angle,
        });
      }

      // Synchronize non-colliding ghost playback strictly with sim.elapsedTime
      if (this.sim.ghostEnabled && this.sim.ghostPlayback) {
        this.sim.ghostCursor = this.ghostManager.sampleAt(
          this.sim.ghostPlayback,
          this.sim.elapsedTime,
          this.sim.ghostCursor,
          this.sim.ghostPose
        );
      } else {
        this.sim.ghostPose.active = false;
      }
    }

    updateStormBonusOrbs(dt, level, diff = DIFFICULTY_PROFILES.normal) {
      const orbs = this.sim.stormOrbs;
      if (!orbs || orbs.length === 0) return false;
      const hitRadius = this.car.radius + diff.pickupMargin;
      const hasMultiplier =
        this.sim.activePowerUp && this.sim.activePowerUp.id === "multiplier";
      const pts = hasMultiplier ? 500 : 250;

      for (let i = 0; i < orbs.length; i += 1) {
        const orb = orbs[i];
        if (!orb.active) {
          orb.respawnTimer -= dt;
          if (orb.respawnTimer <= 0) orb.active = true;
          continue;
        }
        const dx = this.car.x - orb.x;
        const dy = this.car.y - orb.y;
        const rSum = hitRadius + orb.radius;
        if (dx * dx + dy * dy <= rSum * rSum) {
          orb.active = false;
          orb.respawnTimer = 8.0;
          this.sim.stormOrbsCollected += 1;
          this.sim.boostEnergy = Math.min(100, this.sim.boostEnergy + 35);
          this.sim.score += pts;
          this.sim.levelScore += pts;
          this.hud.triggerBoostPulse();
          this.hud.triggerScorePulse();
          this.audio.playCorePickup();
          this.spawnRing(orb.x, orb.y, "157, 78, 221", 62);
          this.spawnPopup(orb.x, orb.y, `STORM CHARGE +${pts}`, "238, 246, 255");
        }
      }
      return false;
    }

    updateLightningZones(dt, level, diff = DIFFICULTY_PROFILES.normal, maxLives = level.lives) {
      const zones = this.sim.lightningZones;
      if (!level || !level.cyberstormZones || !this.hasActiveObstacles(level) || !zones) {
        return false;
      }
      const track = this.getActiveTrack();
      const pts = track.points;
      const n = pts.length;
      const warningDur = diff.id === "easy" ? 2.1 : diff.id === "hard" ? 1.55 : 1.8;

      for (let i = 0; i < zones.length; i += 1) {
        const z = zones[i];
        z.timer -= dt;
        if (z.state === "idle") {
          if (z.timer <= 0) {
            // Select non-safe candidate point well ahead or offset from player so warnings are always fair
            let chosenIdx = ((this.car.trackIndex || 0) + 26 + i * 38) % n;
            for (let attempt = 0; attempt < 8; attempt += 1) {
              const cand = (chosenIdx + attempt * 7) % n;
              if (pts[cand] && pts[cand].zone !== "safe") {
                chosenIdx = cand;
                break;
              }
            }
            const pt = pts[chosenIdx];
            const hw = (pt.halfWidth || track.roadHalfWidth) * 0.45;
            const lat = ((i % 2 === 0 ? 1 : -1) * 0.65) * hw;
            z.trackIdx = chosenIdx;
            z.x = pt.x + pt.nx * lat;
            z.y = pt.y + pt.ny * lat;
            z.warningDuration = warningDur;
            z.timer = warningDur;
            z.state = "warning";
          }
        } else if (z.state === "warning") {
          if (z.timer <= 0) {
            z.state = "strike";
            z.timer = 0.34;
            this.spawnRing(z.x, z.y, "0, 212, 255", 56);

            const dx = this.car.x - z.x;
            const dy = this.car.y - z.y;
            const hitR = z.radius + this.car.radius * 0.7;
            if (dx * dx + dy * dy <= hitR * hitR && this.car.invulnTimer <= 0) {
              this.sim.runCollisions += 1;
              if (this.sim.activePowerUp && this.sim.activePowerUp.id === "shield") {
                this.sim.activePowerUp = null;
                this.car.invulnTimer = 1.1;
                this.audio.playWallHit();
                this.spawnPopup(this.car.x, this.car.y, "SHIELD GROUNDED STRIKE!", "0, 255, 157");
              } else {
                this.sim.lives -= 1;
                this.car.invulnTimer = 1.4;
                if (this.settings.data.screenShake && !this.settings.data.reducedMotion) {
                  this.sim.screenShake = 0.4;
                }
                this.hud.triggerLivesPulse();
                this.audio.playHazardImpact("lightning");
                this.spawnPopup(this.car.x, this.car.y, "LIGHTNING HIT  -1 LIFE", "0, 212, 255");
                if (this.sim.lives <= 0) {
                  this.sim.gameOverReason = "ELECTROMAGNETIC OVERLOAD";
                  this.hud.updateTelemetry(this.sim, level, false, maxLives);
                  this.stateMachine.transition(GAME_STATES.GAME_OVER);
                  return true;
                }
              }
            }
          }
        } else if (z.state === "strike") {
          if (z.timer <= 0) {
            z.state = "idle";
            z.timer = 2.0 + Math.random() * 1.4;
          }
        }
      }
      return false;
    }

    updateStormHUDStatus(level) {
      if (!level || !level.cyberstormZones) return;
      if (this.sim.finishGateActive) {
        this.sim.stormAlertState = "finish";
        this.sim.stormAlertText = "FINISH GATE OPEN";
        return;
      }
      // Check nearest active warning zone to player
      const zones = this.sim.lightningZones;
      for (let i = 0; i < zones.length; i += 1) {
        const z = zones[i];
        if (z.state === "warning") {
          const distSq = (this.car.x - z.x) ** 2 + (this.car.y - z.y) ** 2;
          if (distSq <= 420 * 420) {
            this.sim.stormAlertState = "warning";
            this.sim.stormAlertText = `⚡ STRIKE ${z.timer.toFixed(1)}S`;
            return;
          }
        }
      }
      const zone = this.car.currentZone || "normal";
      if (zone === "safe") {
        this.sim.stormAlertState = "safe";
        this.sim.stormAlertText = "SAFE ZONE";
      } else if (zone === "wet") {
        this.sim.stormAlertState = "wet";
        this.sim.stormAlertText = "WET SLICK";
      } else if (zone === "narrow") {
        this.sim.stormAlertState = "narrow";
        this.sim.stormAlertText = "NARROW CHICANE";
      } else {
        this.sim.stormAlertState = "clear";
        this.sim.stormAlertText = "STORM ACTIVE";
      }
    }

    activateOverdrive() {
      const level = this.getCurrentLevel();
      if (
        !this.stateMachine.is(GAME_STATES.PLAYING) ||
        this.tutorial.active ||
        !level ||
        !level.overdriveEnabled ||
        this.sim.overdriveState !== "ready"
      ) {
        return false;
      }
      this.sim.overdriveState = "active";
      this.sim.overdriveTimer = 5.5;
      this.sim.overdriveActivations = (this.sim.overdriveActivations || 0) + 1;
      this.sim.boostEnergy = Math.max(this.sim.boostEnergy, 55);
      if (this.sim.gameMode === "campaign") {
        this.achievementManager.recordOverdriveActivated();
      }
      this.audio.playNitroActivate();
      this.spawnRing(this.car.x, this.car.y, "255, 0, 204", 94);
      this.spawnPopup(this.car.x, this.car.y - 26, "ECLIPSE OVERDRIVE!", "0, 245, 255");
      return true;
    }

    updateOverdrive(dt, level) {
      if (!level || !level.overdriveEnabled) return;
      if (this.sim.overdriveState === "charging") {
        if (this.car.isDrifting && !this.sim.driftCollided) {
          this.sim.overdriveCharge = Math.min(100, (this.sim.overdriveCharge || 0) + 20 * dt);
        }
        if (this.sim.overdriveCharge >= 100) {
          this.sim.overdriveState = "ready";
          this.spawnPopup(this.car.x, this.car.y - 22, "OVERDRIVE READY [E]!", "0, 245, 255");
        }
      } else if (this.sim.overdriveState === "ready") {
        // Allow seamless Boost button activation on any input device when Overdrive is Ready
        if (this.input.isBoosting()) {
          this.activateOverdrive();
        }
      } else if (this.sim.overdriveState === "active") {
        this.sim.overdriveTimer = Math.max(0, (this.sim.overdriveTimer || 0) - dt);
        if (this.sim.overdriveTimer <= 0) {
          this.sim.overdriveState = "cooldown";
          this.sim.overdriveTimer = 7.0;
          this.sim.overdriveCharge = 0;
          this.spawnPopup(this.car.x, this.car.y - 22, "OVERDRIVE COOLDOWN", "199, 139, 255");
        }
      } else if (this.sim.overdriveState === "cooldown") {
        this.sim.overdriveTimer = Math.max(0, (this.sim.overdriveTimer || 0) - dt);
        if (this.sim.overdriveTimer <= 0) {
          this.sim.overdriveState = "charging";
          this.sim.overdriveTimer = 0;
          this.sim.overdriveCharge = 0;
        }
      }
    }

    updateCheckpoints(level) {
      if (!level || !level.requiresCheckpoints || this.sim.gameMode !== "campaign") return;
      const track = this.getActiveTrack();
      const cps = track.checkpoints;
      if (!cps || cps.length === 0) return;
      const nextIdx = this.sim.checkpointIndex || 0;
      if (nextIdx >= cps.length) return;
      const targetCp = cps[nextIdx];
      const hitDist = (targetCp.halfWidth || track.roadHalfWidth) + this.car.radius + 12;
      const dx = this.car.x - targetCp.x;
      const dy = this.car.y - targetCp.y;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        this.sim.checkpointIndex = nextIdx + 1;
        this.sim.score += 150;
        this.sim.levelScore += 150;
        this.hud.triggerScorePulse();
        this.audio.playCorePickup();
        this.spawnRing(targetCp.x, targetCp.y, "0, 245, 255", 82);
        this.spawnPopup(
          targetCp.x,
          targetCp.y,
          `CHECKPOINT ${this.sim.checkpointIndex}/${cps.length} +150`,
          "0, 245, 255"
        );
        if (
          this.sim.checkpointIndex >= cps.length &&
          this.sim.energyCollected >= level.energyTarget &&
          !this.sim.finishGateActive
        ) {
          this.sim.finishGateActive = true;
          this.spawnPopup(
            this.car.x,
            this.car.y - 24,
            "FINISH GATE OPEN! CROSS START/FINISH",
            "0, 212, 255"
          );
        }
      }
    }

    checkFinishGateCompletion(level) {
      if (
        !level ||
        !level.requiresFinishGate ||
        this.sim.gameMode !== "campaign"
      ) {
        return false;
      }
      if (!this.sim.finishGateActive) {
        const cpsReady =
          !level.requiresCheckpoints ||
          (this.sim.checkpointIndex || 0) >= (this.sim.checkpointsTotal || 0);
        if (cpsReady && this.sim.energyCollected >= level.energyTarget) {
          this.sim.finishGateActive = true;
        } else {
          return false;
        }
      }
      const p = this.car.progress;
      const prev = this.car.prevProgress;
      const wrapped = prev > 0.72 && p < 0.24;
      const startPt = this.getActiveTrack().points[0];
      const hw = (startPt && startPt.halfWidth) || level.roadHalfWidth;
      const nearFinish =
        startPt && Math.hypot(this.car.x - startPt.x, this.car.y - startPt.y) <= hw + 18;
      if (wrapped || nearFinish) {
        this.handleObjectiveComplete(level);
        return true;
      }
      return false;
    }

    handleObjectiveComplete(level) {
      if (!level || this.sim.levelCompletedHandled) return;
      this.sim.levelCompletedHandled = true;
      this.updateActiveMission(0, true);
      const progResult = this.campaignProgress.completeLevel(level.index);
      this.achievementManager.recordLevelCompleted(level, this.sim.runCollisions);
      // Save completed attempt for future Ghost Racing replay
      if (this.sim.ghostRecording && this.sim.ghostRecording.length >= 1) {
        this.sim.ghostRecording.push({
          t: this.sim.elapsedTime,
          x: this.car.x,
          y: this.car.y,
          a: this.car.angle,
        });
        this.ghostManager.saveRun(
          level.index,
          this.sim.elapsedTime,
          this.sim.score,
          this.sim.ghostRecording
        );
      }

      const baseReward = level.rewardBase || 400 + level.index * 150;
      if (level.index < LEVELS.length - 1) {
        const timeBonus =
          level.timerMode === "countdown" ? Math.round(this.sim.timeRemaining * 10) : 0;
        let survivorBonus = 0;
        let cleanDrivingBonus = 0;
        if (level.index === 3) {
          survivorBonus =
            250 +
            Math.max(0, this.sim.lives) * 120 +
            (this.sim.stormOrbsCollected || 0) * 100;
          cleanDrivingBonus =
            this.sim.runCollisions === 0
              ? 400
              : this.sim.runCollisions <= 2
                ? 150
                : 0;
        }
        const levelBonus = baseReward + timeBonus + survivorBonus + cleanDrivingBonus;
        this.sim.score += levelBonus;
        this.sim.levelScore += levelBonus;
        this.recordCompletedReplay(level);
        this.sim.newRecordBadges = this.recordsManager.evaluateCompletion(
          level,
          this.sim.elapsedTime,
          this.sim.levelScore,
          this.sim.sessionBestDrift
        );
        if (level.index === 3) {
          this.sim.newRecordBadges.push(`STORM SURVIVOR +${survivorBonus}`);
          if (cleanDrivingBonus > 0) {
            this.sim.newRecordBadges.push(`CLEAN DRIVER +${cleanDrivingBonus}`);
          }
        }
        if (this.sim.newDriftRecordThisRun) {
          this.sim.newRecordBadges.push("NEW DRIFT RECORD!");
        }
        if (progResult.newlyUnlockedIndex !== null) {
          const unlockedLvl = LEVELS[progResult.newlyUnlockedIndex];
          this.sim.newRecordBadges.push(
            `UNLOCKED LVL ${unlockedLvl.code}: ${unlockedLvl.name}!`
          );
        }
        this.hud.renderLevelCards(
          this.currentLevelIndex,
          this.campaignProgress.getSnapshot(),
          {
            data: this.recordsManager.data,
            recentUpdatedLevels: this.recordsManager.recentUpdatedLevels,
          }
        );
        this.hud.updateTelemetry(
          this.sim,
          level,
          false,
          this.getEffectiveLives(level)
        );
        this.stateMachine.transition(GAME_STATES.LEVEL_COMPLETE);
      } else {
        const timeBonus = Math.round(this.sim.timeRemaining * 15);
        const livesBonus = Math.max(0, this.sim.lives) * 200;
        const champAward = 500;
        const driftAward = Math.min(500, Math.round(this.sim.sessionBestDrift || 0));
        const cleanFinale = this.sim.runCollisions === 0 ? 500 : 0;
        const levelBonus =
          baseReward + timeBonus + livesBonus + champAward + driftAward + cleanFinale;
        this.sim.score += levelBonus;
        this.sim.levelScore += levelBonus;
        this.recordCompletedReplay(level);
        this.sim.newRecordBadges = this.recordsManager.evaluateCompletion(
          level,
          this.sim.elapsedTime,
          this.sim.levelScore,
          this.sim.sessionBestDrift
        );
        this.sim.newRecordBadges.push(`ECLIPSE CHAMPION +${champAward}`);
        if (driftAward > 0) {
          this.sim.newRecordBadges.push(`DRIFT BONUS +${driftAward}`);
        }
        if (cleanFinale > 0) {
          this.sim.newRecordBadges.push(`CLEAN FINALE +${cleanFinale}`);
        }
        if (this.sim.newDriftRecordThisRun) {
          this.sim.newRecordBadges.push("NEW DRIFT RECORD!");
        }
        this.hud.renderLevelCards(
          this.currentLevelIndex,
          this.campaignProgress.getSnapshot(),
          {
            data: this.recordsManager.data,
            recentUpdatedLevels: this.recordsManager.recentUpdatedLevels,
          }
        );
        this.hud.updateTelemetry(
          this.sim,
          level,
          false,
          this.getEffectiveLives(level)
        );
        this.stateMachine.transition(GAME_STATES.WIN);
      }
    }

    recordReplayTick(dt) {
      if (this.tutorial.active || this.stateMachine.is(GAME_STATES.REPLAY)) return;
      this.sim.replaySampleAcc += dt;
      if (this.sim.replaySampleAcc >= 0.066) {
        this.sim.replaySampleAcc %= 0.066;
        const flags =
          (this.car.isDrifting ? 1 : 0) |
          (this.car.isBoosting ? 2 : 0) |
          (this.car.isBraking ? 4 : 0);
        this.sim.replayFrames.push([
          this.sim.elapsedTime,
          this.car.x,
          this.car.y,
          this.car.angle,
          this.car.speed,
          flags,
        ]);
      }
    }

    recordCompletedReplay(level) {
      if (this.tutorial.active || this.stateMachine.is(GAME_STATES.REPLAY)) return null;
      if (!this.sim.replayFrames || this.sim.replayFrames.length === 0) return null;
      const flags =
        (this.car.isDrifting ? 1 : 0) |
        (this.car.isBoosting ? 2 : 0) |
        (this.car.isBraking ? 4 : 0);
      this.sim.replayFrames.push([
        this.sim.elapsedTime,
        this.car.x,
        this.car.y,
        this.car.angle,
        this.car.speed,
        flags,
      ]);
      const highlights = Array.isArray(this.sim.replayHighlights)
        ? [...this.sim.replayHighlights]
        : [];
      highlights.push([
        Math.round(this.sim.elapsedTime * 100) / 100,
        "finish",
        "SECTOR CLEAR",
      ]);
      const saved = this.replayManager.saveReplay({
        levelIndex: level.index,
        levelCode: level.code,
        levelName: level.name,
        modeId: this.sim.gameMode || "campaign",
        duration: this.sim.elapsedTime,
        score: this.sim.score,
        cores: this.sim.energyCollected,
        frames: this.sim.replayFrames,
        highlights,
      });
      this.sim.lastReplayId = saved ? saved.id : null;
      return saved;
    }

    startReplay(replayId) {
      const rep = this.replayManager.getById(replayId);
      if (!rep || !Array.isArray(rep.frames) || rep.frames.length < 2) return false;
      this.tutorial.active = false;
      this.currentLevelIndex = clamp(rep.levelIndex, 0, LEVELS.length - 1);
      const level = this.getCurrentLevel();
      const track = this.getActiveTrack();
      this.renderer.setTrack(track);
      this.car.reset(track);
      this.hasPrevWheels = false;
      this.sim.tireMarks.length = 0;
      this.sim.particles.length = 0;
      this.sim.rings.length = 0;
      this.sim.popups.length = 0;
      this.sim.ghostPose.active = false;
      this.sim.aiRacers = [];
      this.sim.obstacles = [];
      this.sim.activePowerUp = null;
      this.sim.bannerTimer = 0;
      this.sim.gameMode = rep.modeId || "campaign";
      this.sim.elapsedTime = 0;
      this.sim.score = rep.score;
      this.sim.energyCollected = rep.cores;

      this.replayState.active = true;
      this.replayState.replayId = rep.id;
      this.replayState.data = rep;
      this.replayState.time = 0;
      this.replayState.cursor = 0;
      this.replayState.paused = false;
      this.replayState.speedIndex = 1;
      this.replayState.speed = REPLAY_SPEEDS[1];
      this.replayState.cameraMode = "auto";
      this.replayState.tracksideAnchor = { x: 0, y: 0, initialized: false };
      this.replayState.activeHighlight = null;

      this.sampleReplayPose(0);
      this.hud.setSelectedLevel(level);
      this.stateMachine.transition(GAME_STATES.REPLAY);
      this.hud.syncReplayControls(this.replayState);
      return true;
    }

    sampleReplayPose(t) {
      const rep = this.replayState.data;
      if (!rep) return;
      const pose = this._replayPoseScratch;
      pose.active = false;
      pose.finished = false;
      this.replayState.cursor = ReplayManager.sampleFrame(
        rep.frames,
        t,
        this.replayState.cursor,
        pose
      );
      this.car.x = pose.x;
      this.car.y = pose.y;
      this.car.angle = pose.angle;
      this.car.speed = pose.speed;
      this.car.vx = Math.cos(pose.angle) * pose.speed;
      this.car.vy = Math.sin(pose.angle) * pose.speed;
      this.car.isDrifting = pose.isDrifting;
      this.car.isBoosting = pose.isBoosting;
      this.car.isBraking = pose.isBraking;
      this.car.driftIntensity = pose.isDrifting ? 0.75 : 0;

      let activeHl = null;
      if (Array.isArray(rep.highlights)) {
        for (const hl of rep.highlights) {
          if (Math.abs(hl[0] - t) <= 1.4) {
            activeHl = hl;
            break;
          }
        }
      }
      this.replayState.activeHighlight = activeHl;
    }

    updateReplay(dt) {
      if (!this.replayState.active || !this.replayState.data) return;
      const rep = this.replayState.data;
      this.sim.visualTime += dt;
      if (!this.replayState.paused) {
        this.replayState.time += dt * this.replayState.speed;
        if (this.replayState.time >= rep.duration) {
          this.replayState.time = rep.duration;
          this.replayState.paused = true;
        }
      }
      this.sampleReplayPose(this.replayState.time);
      this.sim.elapsedTime = this.replayState.time;
      if (!this.replayState.paused) {
        this.updateDriftTrails();
        this.updateEffects(dt * this.replayState.speed);
      }
      this.hud.syncReplayControls(this.replayState);
    }

    toggleReplayPause() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY)) return;
      if (
        this.replayState.paused &&
        this.replayState.data &&
        this.replayState.time >= this.replayState.data.duration
      ) {
        this.replayState.time = 0;
        this.replayState.cursor = 0;
      }
      this.replayState.paused = !this.replayState.paused;
      this.hud.syncReplayControls(this.replayState);
    }

    cycleReplaySpeed() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY)) return;
      this.replayState.speedIndex =
        (this.replayState.speedIndex + 1) % REPLAY_SPEEDS.length;
      this.replayState.speed = REPLAY_SPEEDS[this.replayState.speedIndex];
      this.hud.syncReplayControls(this.replayState);
    }

    cycleReplayCamera() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY)) return;
      const idx = REPLAY_CAMERAS.indexOf(this.replayState.cameraMode);
      const next = (idx + 1) % REPLAY_CAMERAS.length;
      this.replayState.cameraMode = REPLAY_CAMERAS[next];
      this.replayState.tracksideAnchor.initialized = false;
      this.hud.syncReplayControls(this.replayState);
    }

    restartReplay() {
      if (!this.stateMachine.is(GAME_STATES.REPLAY) || !this.replayState.data) return;
      this.replayState.time = 0;
      this.replayState.cursor = 0;
      this.replayState.paused = false;
      this.sim.tireMarks.length = 0;
      this.sim.particles.length = 0;
      this.sampleReplayPose(0);
      this.hud.syncReplayControls(this.replayState);
    }

    exitReplay() {
      this.replayState.active = false;
      this.replayState.data = null;
      this.replayState.paused = false;
      this.configureLevelSession(this.currentLevelIndex, true);
      this.stateMachine.transition(GAME_STATES.MENU);
    }

    updateEffects(dt) {
      for (let i = this.sim.tireMarks.length - 1; i >= 0; i -= 1) {
        const m = this.sim.tireMarks[i];
        m.alpha -= dt * 0.14;
        if (m.alpha <= 0.01) {
          this.sim.tireMarks.splice(i, 1);
        }
      }

      for (let i = this.sim.particles.length - 1; i >= 0; i -= 1) {
        const p = this.sim.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        p.alpha = clamp(p.life / p.maxLife, 0, 1);
        if (p.life <= 0) {
          const last = this.sim.particles.pop();
          if (i < this.sim.particles.length) {
            this.sim.particles[i] = last;
          }
        }
      }

      for (let i = this.sim.rings.length - 1; i >= 0; i -= 1) {
        const ring = this.sim.rings[i];
        ring.radius += dt * 155;
        ring.alpha = clamp(1 - ring.radius / ring.maxRadius, 0, 1);
        if (ring.radius >= ring.maxRadius) {
          const last = this.sim.rings.pop();
          if (i < this.sim.rings.length) {
            this.sim.rings[i] = last;
          }
        }
      }

      for (let i = this.sim.popups.length - 1; i >= 0; i -= 1) {
        const pop = this.sim.popups[i];
        pop.y -= dt * 36;
        pop.life -= dt;
        pop.alpha = clamp(pop.life / pop.maxLife, 0, 1);
        if (pop.life <= 0) {
          const last = this.sim.popups.pop();
          if (i < this.sim.popups.length) {
            this.sim.popups[i] = last;
          }
        }
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.neonDrift = new NeonDriftEngine();
  });
})();
