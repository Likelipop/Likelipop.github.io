"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { 
  Heart, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  ArrowLeft, 
  ArrowRight, 
  ArrowUp,
  Send, 
  Shield, 
  Terminal as TerminalIcon, 
  Trophy, 
  CheckCircle2, 
  AlertTriangle, 
  Compass, 
  Sun
} from "lucide-react";
import { 
  analyzeSentiment, 
  SentimentResult,
  extractSignificantWords,
  calculateRepetitionFactor,
  calculateAffirmationPoints
} from "@/lib/sentimentEngine";
import { gameAudio } from "@/lib/gameAudio";

// ============================================================================
// WORLD & ENGINE CONSTANTS
// ============================================================================
const NUM_TILES = 3001; // World tiles 0 to 3000 (3000 Tiles vast forest)
const SPAWN_TILE = 1500; // Starting glade center
const TILE_SIZE = 64; // Pixels per tile in world space
const WORLD_WIDTH = NUM_TILES * TILE_SIZE; // 192,064 px
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;
const GROUND_Y = 410; // Top edge of ground tiles
const PRINCESS_BASE_SPEED = 210; // Base pixels per second
const POISON_DPS = 9; // HP lost per second on corrupt tiles
const SWAMP_POISON_DPS = 22; // HP lost per second when suffocating in swamp
const VINE_SCRATCH_DPS = 10; // HP lost per second when touching vine thorns
const FALSE_REALITY_BLOOD_DRAIN_DPS = 18; // HP lost per second in false reality unless standing in player-planted tree
const HEAL_HPS = 15; // HP restored per second on safe grass (+15 HP/s)
const BASE_MAX_HP = 1000;
const INITIAL_SEEDS = 8;
const GIANT_MODE_DURATION = 15.0; // Seconds
const DOOR_LIFETIME = 30.0; // 30 seconds door lifetime before crumbling
const FREQUENCY_RESET_INTERVAL = 120.0; // 2 minutes (120 seconds) frequency map decay

export type TileStatus = "corrupt" | "safe" | "purifying";
export type TileTerrain = "grass" | "swamp";
export type HazardType = "none" | "vines";
export type SeedType = "dandelion" | "ancient_oak" | "orange_tree";
export type PortalType = "real_exit" | "false_door" | "ancient_return";
export type AnomalyType = "purple_sun" | "bat_swamp" | "blood_drain";
export type WorldLayer = "plains" | "mountain" | "cavern";

export type GameState = 
  | "PLAYING"
  | "DECOMPOSING"
  | "SPIRIT_RETURNING"
  | "RECONSTITUTING"
  | "VICTORY";

export interface WorldTile {
  index: number;
  status: TileStatus;
  terrain: TileTerrain;
  hazard: HazardType;
  layer: WorldLayer;
  elevationY: number; // 410 (plains), 280-330 (mountain), 410-485 (V/W cavern)
  hasBoulder?: boolean;
  boulderHeight?: number;
  hasForegroundTree?: boolean;
  foregroundTreeType?: "willow" | "pine_large" | "pine_small";
  purifyFrame: number;
  purifyTimer: number;
}

export interface DynamicPortal {
  id: string;
  tileIndex: number;
  type: PortalType;
  timer: number;
  maxTimer: number;
  anomalyType?: AnomalyType;
  isCrumbling?: boolean;
}

export interface MountainGhost {
  id: string;
  x: number;
  y: number;
  vx: number;
  timer: number;
  maxTimer: number;
  hasHitPlayer: boolean;
  alpha: number;
}

export interface SwordSkeleton {
  id: string;
  x: number;
  y: number;
  vx: number;
  timer: number;
  attackTimer: number;
  frameIndex: number;
  isDying?: boolean;
  deathTimer?: number;
}

export type PhantomKnightType = "archer" | "sword" | "shield";

export interface PhantomArrow {
  id: string;
  x: number;
  y: number;
  vx: number;
  startX: number;
  range: number;
  damage: number;
  hasHit: boolean;
}

export interface PhantomKnight {
  id: string;
  type: PhantomKnightType;
  x: number;
  y: number;
  initialTile: number;
  facing: "left" | "right";
  anim: "idle" | "walk" | "attack" | "shield_block";
  frameIndex: number;
  animTimer: number;
  attackCooldown: number;
}

export interface CompanionDavi {
  isActive: boolean;
  x: number;
  y: number;
  vy: number;
  isGrounded: boolean;
  facing: "left" | "right";
  anim: "idle" | "walk" | "jump" | "pray";
  animTimer: number;
  frameIndex: number;
  targetOffsetX: number;
  wobbleTimer: number;
  dialogueTimer: number;
  lastSpokenText?: string;
}

export interface PlayerFlightState {
  isFlying: boolean;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  duration: number;
}

export interface PlantData {
  id: string;
  tileIndex: number;
  seedType: SeedType;
  currentPoints: number;
  targetPoints: number;
  currentAge?: number;
  targetAge?: number;
  stage: number; // 0: seed, 1: sprout, 2: growing, 3: bud, 4: bloom, -1: withered
  isBloomed: boolean;
  isWithered: boolean;
  isMegaBodhi?: boolean;
  burstAnimFrame?: number;
  burstTimer?: number;
  spokenAffirmations: string[];
  whisperTimer?: number;
}

/**
 * Calculate dynamic growth stage based on vitality progress:
 * progress = currentPoints / targetPoints
 * Stage 0 (Seed): progress < 0.20
 * Stage 1 (Sprout): 0.20 <= progress < 0.45
 * Stage 2 (Growing): 0.45 <= progress < 0.75
 * Stage 3 (Bud): 0.75 <= progress < 1.00
 * Stage 4 (Bloom): progress >= 1.00
 */
export function getPlantStage(currentPoints: number, targetPoints: number): { stage: number; stageName: string; progress: number } {
  if (targetPoints <= 0) return { stage: 0, stageName: "Seed", progress: 0 };
  const progress = currentPoints / targetPoints;
  if (progress >= 1.00) return { stage: 4, stageName: "Bloom", progress };
  if (progress >= 0.75) return { stage: 3, stageName: "Bud", progress };
  if (progress >= 0.45) return { stage: 2, stageName: "Growing", progress };
  if (progress >= 0.20) return { stage: 1, stageName: "Sprout", progress };
  return { stage: 0, stageName: "Seed", progress };
}

export interface DandelionParachute {
  id: string;
  startX: number;
  startY: number;
  targetTile: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  progress: number;
  duration: number;
  driftPhase: number;
}

export interface Bat {
  id: string;
  x: number;
  y: number;
  vx: number;
  baseY: number;
  waveOffset: number;
  waveSpeed: number;
  hasHitPlayer: boolean;
  wingFrame: number;
  wingTimer: number;
}

export interface Particle {
  x: number;
  y: number;
  baseX?: number;
  driftPhase?: number;
  driftSpeed?: number;
  driftAmp?: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  type: "sparkle" | "smoke" | "petal" | "float_text" | "burst_ring" | "soul_trail" | "golden_leaf" | "orange_drop" | "tree_whisper";
  text?: string;
  scale?: number;
}

export interface TerminalLog {
  id: string;
  time: string;
  tag: "INFO" | "ECHO" | "BLOOM" | "WITHER" | "DECAY" | "SIGNAL_LOST" | "REVIVED" | "ESCAPE_SUCCESS" | "SYSTEM" | "GIANT" | "WIND" | "EARTHQUAKE" | "SOWN" | "FALSE_DAWN" | "SANCTUARY" | "PORTAL_OPEN" | "AWAKENING" | "DAVI" | "PURIFY_MONSTER";
  message: string;
  type: "default" | "success" | "warning" | "danger" | "magic";
}

export interface GameStats {
  plantsBloomed: number;
  tilesPurified: number;
  affirmationsSpoken: number;
  damageTaken: number;
  seedsHarvested: number;
  giantTransformations: number;
  escapedFalseRealities?: number;
  skeletonsPurified?: number;
}

export interface EchoesOfBloomGameProps {
  inSplitView?: boolean;
}

// Procedural Deterministic Hazard & Multi-Tier World Generation across 3001 Tiles
export function generateInitialWorld(): WorldTile[] {
  const tiles: WorldTile[] = [];
  const safeOasisTiles = new Set([
    300, 301, 302, 600, 601, 602, 900, 901, 902, 1200, 1201, 1202,
    1800, 1801, 1802, 2100, 2101, 2102, 2400, 2401, 2402, 2700, 2701, 2702
  ]);

  function getLayerForTile(idx: number): { layer: WorldLayer; elevationY: number } {
    // Mountain Ridges (7 Mountain Zones with smooth peaks)
    const mountainZones = [
      { start: 120, end: 240, peak: 180 },
      { start: 460, end: 580, peak: 520 },
      { start: 760, end: 880, peak: 820 },
      { start: 1100, end: 1220, peak: 1160 },
      { start: 1680, end: 1800, peak: 1740 },
      { start: 2040, end: 2160, peak: 2100 },
      { start: 2480, end: 2600, peak: 2540 }
    ];

    for (const m of mountainZones) {
      if (idx >= m.start && idx <= m.end) {
        const span = (m.end - m.start) / 2;
        const prog = Math.max(0, 1 - Math.abs(idx - m.peak) / span);
        const elevationY = Math.round(410 - 130 * Math.sin(prog * Math.PI * 0.5));
        return { layer: "mountain", elevationY };
      }
    }

    // Underground Caverns with V-shape (Single deep basin) and W-shape (Double dip with central ridge)
    const cavernZones: { start: number; end: number; shape: "v" | "w" }[] = [
      { start: 310, end: 430, shape: "v" },   // V-Shape: Smooth descent to 485px, smooth ascent
      { start: 620, end: 740, shape: "w" },   // W-Shape: Down -> ridge -> down -> up
      { start: 920, end: 1040, shape: "v" },  // V-Shape
      { start: 1320, end: 1440, shape: "w" }, // W-Shape
      { start: 1860, end: 1980, shape: "w" }, // W-Shape
      { start: 2240, end: 2360, shape: "v" }, // V-Shape
      { start: 2720, end: 2840, shape: "w" }  // W-Shape
    ];

    for (const c of cavernZones) {
      if (idx >= c.start && idx <= c.end) {
        const t = (idx - c.start) / (c.end - c.start); // 0.0 to 1.0
        let elevationY = 410;
        if (c.shape === "v") {
          // V-Shape: Dips down smoothly in the middle
          const depth = Math.sin(t * Math.PI);
          elevationY = Math.round(410 + 75 * depth); // 410 -> 485 -> 410
        } else {
          // W-Shape: Double valley with rocky subterranean ridge in center
          const depth = Math.pow(Math.sin(t * Math.PI * 2), 2);
          elevationY = Math.round(410 + 75 * depth); // 410 -> 485 -> 410 -> 485 -> 410
        }
        return { layer: "cavern", elevationY };
      }
    }

    return { layer: "plains", elevationY: 410 };
  }

  for (let i = 0; i < NUM_TILES; i++) {
    const { layer, elevationY } = getLayerForTile(i);

    // Starting Safe Glade: Tiles 1495 to 1505 (Centered at 1500)
    if (i >= 1495 && i <= 1505) {
      tiles.push({
        index: i,
        status: "safe",
        terrain: "grass",
        hazard: "none",
        layer: "plains",
        elevationY: 410,
        hasBoulder: false,
        hasForegroundTree: i === 1496 || i === 1504,
        foregroundTreeType: i === 1496 ? "willow" : "pine_large",
        purifyFrame: 0,
        purifyTimer: 0
      });
      continue;
    }

    // World Edge Exits (Tile 0 & Tile 3000)
    if (i === 0 || i === 3000) {
      tiles.push({
        index: i,
        status: "safe",
        terrain: "grass",
        hazard: "none",
        layer: "plains",
        elevationY: 410,
        hasBoulder: false,
        purifyFrame: 0,
        purifyTimer: 0
      });
      continue;
    }

    // Natural Safe Oasis Pockets
    if (safeOasisTiles.has(i)) {
      tiles.push({
        index: i,
        status: "safe",
        terrain: "grass",
        hazard: "none",
        layer,
        elevationY,
        hasBoulder: false,
        hasForegroundTree: i % 2 === 0,
        foregroundTreeType: (i % 3 === 0) ? "willow" : (i % 3 === 1) ? "pine_large" : "pine_small",
        purifyFrame: 0,
        purifyTimer: 0
      });
      continue;
    }

    // Progressive Hazard Density based on distance from Center Spawn (1500)
    const distFromSpawn = Math.abs(i - SPAWN_TILE);
    const densityRatio = Math.min(0.88, (distFromSpawn / SPAWN_TILE) * 0.75 + 0.12);

    // Deterministic pseudo-random values
    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const rand1 = seed - Math.floor(seed);
    const rand2 = (seed * 3.14159) - Math.floor(seed * 3.14159);
    const rand3 = (seed * 7.1234) - Math.floor(seed * 7.1234);

    let terrain: TileTerrain = "grass";
    let hazard: HazardType = "none";

    // Progressive Swamps & Vines (Swamps only in plains/caverns, Vines everywhere)
    if (rand1 < densityRatio * 0.38 && distFromSpawn > 12 && layer !== "mountain") {
      terrain = "swamp";
    } else if (rand2 < densityRatio * 0.34 && distFromSpawn > 10) {
      hazard = "vines";
    }

    // Boulders (Tảng đá) on mountain steps and plains
    const hasBoulder = (rand1 > 0.76 && rand2 > 0.65 && terrain !== "swamp" && distFromSpawn > 8 && (i % 25 === 0 || i % 37 === 0));

    // Foreground Trees for Depth Occlusion (Willow, Grand Pine, Slender Pine)
    const hasForegroundTree = !hasBoulder && (rand3 > 0.76 && (i % 23 === 0 || i % 29 === 0 || i % 41 === 0));
    let foregroundTreeType: "willow" | "pine_large" | "pine_small" | undefined = undefined;
    if (hasForegroundTree) {
      const typeMod = Math.floor(rand1 * 3) % 3;
      foregroundTreeType = typeMod === 0 ? "willow" : typeMod === 1 ? "pine_large" : "pine_small";
    }

    tiles.push({
      index: i,
      status: "corrupt",
      terrain,
      hazard,
      layer,
      elevationY,
      hasBoulder,
      boulderHeight: hasBoulder ? 38 : undefined,
      hasForegroundTree,
      foregroundTreeType,
      purifyFrame: 0,
      purifyTimer: 0
    });
  }
  return tiles;
}

export function EchoesOfBloomGame({ inSplitView = false }: EchoesOfBloomGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // --- React UI States ---
  const [hp, setHp] = useState<number>(BASE_MAX_HP);
  const [maxHp, setMaxHp] = useState<number>(BASE_MAX_HP);
  const [seeds, setSeeds] = useState<number>(INITIAL_SEEDS);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [gameState, setGameState] = useState<GameState>("PLAYING");
  const [activeTileIndex, setActiveTileIndex] = useState<number>(SPAWN_TILE);
  const [giantTimeRemaining, setGiantTimeRemaining] = useState<number>(0);
  const [isInFalseReality, setIsInFalseReality] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>("");
  const [liveSentiment, setLiveSentiment] = useState<SentimentResult | null>(null);
  const [logs, setLogs] = useState<TerminalLog[]>([
    {
      id: "log_init_1",
      time: "00:00",
      tag: "INFO",
      message: "3000-Tile Vast Ancient Forest initialized. Center Glade at Tile 1500. Beware of Phantasm Doors that lead to False Realities!",
      type: "default"
    },
    {
      id: "log_init_2",
      time: "00:00",
      tag: "SYSTEM",
      message: "Mindful Sowing active: Press [E / Space] to sow a seed. Speak mindful affirmations into [AFFIRM_CLI] to nurture plants (2-min frequency reset).",
      type: "magic"
    }
  ]);
  const [, setStats] = useState<GameStats>({
    plantsBloomed: 0,
    tilesPurified: 0,
    affirmationsSpoken: 0,
    damageTaken: 0,
    seedsHarvested: 0,
    giantTransformations: 0,
    escapedFalseRealities: 0
  });

  // --- Mutable Engine State (Referenced in 60fps Loop) ---
  const stateRef = useRef({
    gameState: "PLAYING" as GameState,
    
    // Princess coordinates & physics
    playerX: SPAWN_TILE * TILE_SIZE + TILE_SIZE / 2,
    playerY: 410,
    playerVx: 0,
    playerVy: 0,
    isGrounded: true,
    playerFacing: "right" as "left" | "right",
    playerAnim: "idle" as "idle" | "walk" | "plant" | "pray" | "hurt" | "faint" | "win" | "dissolve",
    animTimer: 0,
    frameIndex: 0,
    frameTick: 0,
    isHurtFlicker: 0,

    // Click-to-Move Target
    targetX: null as number | null,

    // Dandelion Wind Flight State
    flight: {
      isFlying: false,
      startX: 0,
      startY: 0,
      targetX: 0,
      targetY: 0,
      progress: 0,
      duration: 0
    } as PlayerFlightState,

    // Giant Mode State
    giantTimeRemaining: 0,
    currentScale: 1.0,
    currentMaxHp: BASE_MAX_HP,

    // Swamp Mechanics State
    swampSinkTimer: 0,
    isSunk: false,

    // Bat Swarm Hazard State
    batSwarmTimer: 14.0,
    bats: [] as Bat[],

    // Mountain Ghost Stalker Hazard
    mountainGhosts: [] as MountainGhost[],
    ghostSpawnTimer: 20.0,

    // Cavern Sword Skeleton Swarm Hazard
    skeletons: [] as SwordSkeleton[],
    skeletonSpawnTimer: 16.0,

    // Phantom Knight Legion in Illusory Reality (False Dawn)
    phantomKnights: [] as PhantomKnight[],
    phantomArrows: [] as PhantomArrow[],
    phantomLegionType: "sword" as PhantomKnightType,
    phantomLegionActiveTimer: 0,
    phantomLegionCooldownTimer: 0,
    phantomLegionWave: 0,

    // Prince Davi Companion
    davi: {
      isActive: false,
      x: 1518 * TILE_SIZE + 32,
      y: 410,
      vy: 0,
      isGrounded: true,
      facing: "left",
      anim: "idle",
      animTimer: 0,
      frameIndex: 0,
      targetOffsetX: -65,
      wobbleTimer: 0,
      dialogueTimer: 25.0
    } as CompanionDavi,

    // Dandelion Parachutes in Flight
    dandelionParachutes: [] as DandelionParachute[],

    // Screen Shake Effect
    screenShakeTimer: 0,
    screenShakeIntensity: 0,

    // Decomposition & Revival State Machine
    dissolveTimer: 0,
    dissolveX: 0,
    dissolveY: 0,
    orbX: 0,
    orbY: 0,
    orbTargetX: SPAWN_TILE * TILE_SIZE + TILE_SIZE / 2,
    orbTargetY: GROUND_Y - 40,
    reconstituteTimer: 0,

    // World & Grid
    tiles: generateInitialWorld(),
    plants: new Map<number, PlantData>(),
    particles: [] as Particle[],
    cameraX: SPAWN_TILE * TILE_SIZE - CANVAS_WIDTH / 2,

    // False Reality & Phantasm Door System
    isInFalseReality: false,
    falseRealityAnomaly: "purple_sun" as AnomalyType,
    falseRealityPulse: 0,
    activePortals: [
      { id: "portal_init_1", tileIndex: 1440, type: "false_door" as PortalType, timer: DOOR_LIFETIME, maxTimer: DOOR_LIFETIME, anomalyType: "purple_sun" as AnomalyType },
      { id: "portal_init_2", tileIndex: 1560, type: "false_door" as PortalType, timer: DOOR_LIFETIME, maxTimer: DOOR_LIFETIME, anomalyType: "purple_sun" as AnomalyType }
    ] as DynamicPortal[],
    portalSpawnTimer: 35.0,
    originPlayerTileBeforeFalseReality: SPAWN_TILE,

    // Live Player Stats & Inventory
    hp: BASE_MAX_HP,
    seeds: INITIAL_SEEDS,
    stats: {
      plantsBloomed: 0,
      tilesPurified: 0,
      affirmationsSpoken: 0,
      damageTaken: 0,
      seedsHarvested: 0,
      giantTransformations: 0,
      escapedFalseRealities: 0,
      skeletonsPurified: 0
    },

    // Anti-Spam Frequency Decay & Cooldown State (2-minute rolling window)
    recentWordFrequency: new Map<string, number>(),
    decayCooldownTimer: 0,

    // Keyboard inputs
    keys: {
      left: false,
      right: false,
      up: false
    },

    lastTime: performance.now(),
    stepAudioTick: 0,
    lastPoisonLogTick: 0
  });

  // --- Sprite Asset Cache ---
  const spritesRef = useRef<{ [key: string]: HTMLImageElement }>({});
  const [, setAssetsLoaded] = useState<boolean>(false);

  // Load Sprites Once
  useEffect(() => {
    const assetSources: { [key: string]: string } = {
      // Characters
      princess_idle: "/games/echoes-of-bloom/characters/princess_idle.png",
      princess_walk: "/games/echoes-of-bloom/characters/princess_walk.png",
      princess_plant: "/games/echoes-of-bloom/characters/princess_plant.png",
      princess_pray: "/games/echoes-of-bloom/characters/princess_pray.png",
      princess_hurt: "/games/echoes-of-bloom/characters/princess_hurt.png",
      princess_faint: "/games/echoes-of-bloom/characters/princess_faint.png",
      princess_win: "/games/echoes-of-bloom/characters/princess_win.png",
      princess_dissolve: "/games/echoes-of-bloom/characters/princess_dissolve.png",
      // Environment
      bg_layer_sky: "/games/echoes-of-bloom/environment/bg_layer_sky.png",
      bg_layer_trees: "/games/echoes-of-bloom/environment/bg_layer_trees.png",
      bg_layer_day_sky: "/games/echoes-of-bloom/environment/bg_layer_day_sky.png",
      bg_layer_day_trees: "/games/echoes-of-bloom/environment/bg_layer_day_trees.png",
      tile_safe_grass: "/games/echoes-of-bloom/environment/tile_safe_grass.png",
      tile_corrupt_forest: "/games/echoes-of-bloom/environment/tile_corrupt_forest.png",
      tile_purifying: "/games/echoes-of-bloom/environment/tile_purifying.png",
      exit_portal: "/games/echoes-of-bloom/environment/exit_portal.png",
      obstacle_vines: "/games/echoes-of-bloom/environment/obstacle_vines.png",
      // Plants
      plant_stage_0_seed: "/games/echoes-of-bloom/plants/plant_stage_0_seed.png",
      plant_stage_1_sprout: "/games/echoes-of-bloom/plants/plant_stage_1_sprout.png",
      plant_stage_2_growing: "/games/echoes-of-bloom/plants/plant_stage_2_growing.png",
      plant_stage_3_bud: "/games/echoes-of-bloom/plants/plant_stage_3_bud.png",
      plant_stage_4_bloom: "/games/echoes-of-bloom/plants/plant_stage_4_bloom.png",
      ancient_oak_stages: "/games/echoes-of-bloom/plants/ancient_oak_stages.png",
      bodhi_tree_bloomed: "/games/echoes-of-bloom/plants/bodhi_tree_bloomed.png",
      plant_withered: "/games/echoes-of-bloom/plants/plant_withered.png",
      // FX & Items & UI
      seed_item: "/games/echoes-of-bloom/items/seed_item.png",
      fx_sparkle: "/games/echoes-of-bloom/fx/fx_sparkle.png",
      fx_poison_smoke: "/games/echoes-of-bloom/fx/fx_poison_smoke.png",
      fx_seed_burst: "/games/echoes-of-bloom/fx/fx_seed_burst.png",
      heart_full: "/games/echoes-of-bloom/ui/heart_full.png",
      heart_empty: "/games/echoes-of-bloom/ui/heart_empty.png",
      seed_counter_icon: "/games/echoes-of-bloom/ui/seed_counter_icon.png",
      // Foreground Trees (Pixel Art Sprites — proper PNG with transparency)
      tree_willow: "/games/echoes-of-bloom/environment/tree_willow.png",
      tree_pine_large: "/games/echoes-of-bloom/environment/tree_pine_large.png",
      tree_pine_small: "/games/echoes-of-bloom/environment/tree_pine_small.png",
      // Prince Davi Companion
      prince_davi: "/games/echoes-of-bloom/characters/prince_davi.png",
      // Phantom Knights in Illusory Reality
      phantom_archer: "/games/echoes-of-bloom/characters/phantom_archer.png",
      phantom_sword: "/games/echoes-of-bloom/characters/phantom_sword.png",
      phantom_shield: "/games/echoes-of-bloom/characters/phantom_shield.png",
      phantom_arrow: "/games/echoes-of-bloom/fx/phantom_arrow.png"
    };

    let loadedCount = 0;
    const totalCount = Object.keys(assetSources).length;

    Object.entries(assetSources).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        spritesRef.current[key] = img;
        loadedCount++;
        if (loadedCount >= totalCount) {
          setAssetsLoaded(true);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount >= totalCount) {
          setAssetsLoaded(true);
        }
      };
    });
  }, []);

  // Auto-scroll terminal log stream to latest message
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Append a message to the in-game terminal stream
  const addLog = useCallback((tag: TerminalLog["tag"], message: string, type: TerminalLog["type"] = "default") => {
    const d = new Date();
    const timeStr = `${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
    const newLog: TerminalLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      time: timeStr,
      tag,
      message,
      type
    };
    setLogs(prev => [...prev.slice(-45), newLog]);
  }, []);

  // Real-time sentiment evaluation for live preview pill
  useEffect(() => {
    if (inputText.trim()) {
      const res = analyzeSentiment(inputText);
      setLiveSentiment(res);
    } else {
      setLiveSentiment(null);
    }
  }, [inputText]);

  // Particle Spawners
  const spawnFloatingText = useCallback((x: number, y: number, text: string, color: string = "#FDE047") => {
    stateRef.current.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 15,
      vy: -40 - Math.random() * 20,
      alpha: 1.0,
      life: 0,
      maxLife: 1.5,
      size: 14,
      color,
      type: "float_text",
      text
    });
  }, []);

  const spawnSparkles = useCallback((x: number, y: number, count: number = 16) => {
    const colors = ["#FDE047", "#6EE7B7", "#93C5FD", "#F472B6", "#FFFFFF", "#FBBF24"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 80;
      stateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        alpha: 1.0,
        life: 0,
        maxLife: 0.8 + Math.random() * 0.6,
        size: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: "sparkle"
      });
    }
  }, []);

  const spawnSoulTrail = useCallback((x: number, y: number) => {
    const colors = ["#FDE047", "#FBBF24", "#FEF08A", "#FFFFFF"];
    for (let i = 0; i < 3; i++) {
      stateRef.current.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20 + 10,
        alpha: 0.9,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.4,
        size: 3 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: "soul_trail"
      });
    }
  }, []);

  const spawnPoisonSmoke = useCallback((x: number, y: number) => {
    if (Math.random() < 0.4) {
      stateRef.current.particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + 20,
        vx: (Math.random() - 0.5) * 15,
        vy: -25 - Math.random() * 20,
        alpha: 0.8,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.4,
        size: 8 + Math.random() * 8,
        color: "#9333EA",
        type: "smoke"
      });
    }
  }, []);

  const spawnSeedBurst = useCallback((x: number, y: number) => {
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 60 + Math.random() * 120;
      stateRef.current.particles.push({
        x,
        y: y - 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        alpha: 1.0,
        life: 0,
        maxLife: 1.3 + Math.random() * 0.8,
        size: 4 + Math.random() * 5,
        color: i % 2 === 0 ? "#F43F5E" : "#FBBF24",
        type: "petal"
      });
    }
    stateRef.current.particles.push({
      x,
      y: y - 10,
      vx: 0,
      vy: 0,
      alpha: 1.0,
      life: 0,
      maxLife: 0.8,
      size: 10,
      color: "#FDE047",
      type: "burst_ring"
    });
  }, []);

  const spawnPhantomLegionWave = useCallback(() => {
    const s = stateRef.current;
    const types: PhantomKnightType[] = ["archer", "sword", "shield"];
    const chosenType = types[Math.floor(Math.random() * types.length)];
    const totalCount = Math.floor(Math.random() * 11) + 10; // 10 to 20 knights
    const half = Math.floor(totalCount / 2);
    const playerTile = Math.floor(s.playerX / TILE_SIZE);
    const knights: PhantomKnight[] = [];

    // Front Squad: 100 tiles ahead, spaced 5-7 tiles apart
    let frontTile = playerTile + 100;
    for (let k = 0; k < half; k++) {
      const spacing = Math.floor(Math.random() * 3) + 5; // 5 to 7 tiles
      frontTile = Math.min(NUM_TILES - 1, frontTile + (k === 0 ? 0 : spacing));
      const elevY = s.tiles[frontTile]?.elevationY ?? 410;
      knights.push({
        id: `phantom_f_${Date.now()}_${k}`,
        type: chosenType,
        x: frontTile * TILE_SIZE + 24,
        y: elevY,
        initialTile: frontTile,
        facing: "left",
        anim: "idle",
        frameIndex: 0,
        animTimer: Math.random(),
        attackCooldown: Math.random() * 0.8
      });
    }

    // Back Squad: 100 tiles behind, spaced 5-7 tiles apart
    let backTile = playerTile - 100;
    for (let k = 0; k < (totalCount - half); k++) {
      const spacing = Math.floor(Math.random() * 3) + 5; // 5 to 7 tiles
      backTile = Math.max(0, backTile - (k === 0 ? 0 : spacing));
      const elevY = s.tiles[backTile]?.elevationY ?? 410;
      knights.push({
        id: `phantom_b_${Date.now()}_${k}`,
        type: chosenType,
        x: backTile * TILE_SIZE + 24,
        y: elevY,
        initialTile: backTile,
        facing: "right",
        anim: "idle",
        frameIndex: 0,
        animTimer: Math.random(),
        attackCooldown: Math.random() * 0.8
      });
    }

    s.phantomKnights = knights;
    s.phantomArrows = [];
    s.phantomLegionType = chosenType;
    s.phantomLegionActiveTimer = 90.0;
    s.phantomLegionCooldownTimer = 0;
    s.phantomLegionWave = (s.phantomLegionWave || 0) + 1;
  }, []);

  // Find nearest plant in reach
  const getPlantInReach = useCallback((): PlantData | null => {
    const s = stateRef.current;
    const currentTile = Math.floor(s.playerX / TILE_SIZE);
    
    if (s.plants.has(currentTile)) return s.plants.get(currentTile)!;
    if (s.plants.has(currentTile + 1)) return s.plants.get(currentTile + 1)!;
    if (s.plants.has(currentTile - 1)) return s.plants.get(currentTile - 1)!;
    
    return null;
  }, []);

  // Plant a Seed Action (Random Seed Sowing: 40% Dandelion, 30% Oak, 30% Orange Tree)
  const handlePlantSeed = useCallback(() => {
    const s = stateRef.current;
    if (s.gameState !== "PLAYING" && s.gameState !== "VICTORY") return;

    const currentTile = Math.floor(s.playerX / TILE_SIZE);
    const targetTile = Math.max(0, Math.min(NUM_TILES - 1, currentTile));

    // Check if tile already has a plant
    if (s.plants.has(targetTile)) {
      const existing = s.plants.get(targetTile)!;
      if (existing.isBloomed) {
        addLog("SYSTEM", `Tile ${targetTile} already has a fully bloomed plant [Plant Vitality: ${existing.currentPoints}/${existing.targetPoints} Pts].`, "default");
      } else if (existing.isWithered) {
        addLog("WITHER", `Plant at Tile ${targetTile} is withered [0/${existing.targetPoints} Pts]. Plant on another tile.`, "warning");
      } else {
        addLog("INFO", `Plant at Tile ${targetTile} is at [Plant Vitality: ${existing.currentPoints}/${existing.targetPoints} Pts]. Type an affirmation below!`, "magic");
      }
      return;
    }

    // Check seed inventory
    if (s.seeds <= 0) {
      addLog("SYSTEM", "Out of seeds! Nurture existing plants to harvest more seeds.", "danger");
      spawnFloatingText(s.playerX, GROUND_Y - 40, "No Seeds Left!", "#EF4444");
      return;
    }

    // Deduct seed and randomly assign seed type: 40% Dandelion, 30% Ancient Oak, 30% Orange Tree
    s.seeds -= 1;
    setSeeds(s.seeds);
    s.playerAnim = "plant";
    s.animTimer = 0.45;
    gameAudio.playPlant();

    const rand = Math.random();
    let seedType: SeedType = "dandelion";
    let plantName = "Dandelion 🌼";

    if (rand < 0.40) {
      seedType = "dandelion";
      plantName = "Dandelion 🌼";
    } else if (rand < 0.70) {
      seedType = "ancient_oak";
      plantName = "Ancient Oak 🌳";
    } else {
      seedType = "orange_tree";
      plantName = "Orange Tree 🍊";
    }

    // 10 to 30 Points Target
    const targetPoints = Math.floor(Math.random() * 21) + 10;

    const newPlant: PlantData = {
      id: `plant_${targetTile}_${Date.now()}`,
      tileIndex: targetTile,
      seedType,
      currentPoints: 0,
      targetPoints,
      stage: 0,
      isBloomed: false,
      isWithered: false,
      spokenAffirmations: [],
      whisperTimer: 1.0 + Math.random() * 2.0
    };

    s.plants.set(targetTile, newPlant);
    spawnFloatingText(targetTile * TILE_SIZE + TILE_SIZE / 2, GROUND_Y - 30, `Sown ${plantName}! (-1)`, "#10B981");
    spawnSparkles(targetTile * TILE_SIZE + TILE_SIZE / 2, GROUND_Y, 16);
    addLog("SOWN", `[SOWN] A mysterious seed takes root at Tile ${targetTile}... It appears to be a ${plantName}! [Plant Vitality: 0/${targetPoints} Pts] (Needs ${targetPoints} Pts to Bloom)`, "magic");
    
    inputRef.current?.focus();
  }, [addLog, spawnFloatingText, spawnSparkles]);

  // Click-to-Move / Tap-to-Walk Handler on Main Canvas
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const scaleX = CANVAS_WIDTH / rect.width;
    const canvasX = (e.clientX - rect.left) * scaleX;
    const worldX = canvasX + stateRef.current.cameraX;

    const s = stateRef.current;
    if (s.gameState !== "PLAYING" && s.gameState !== "VICTORY") return;

    const clampedWorldX = Math.max(24, Math.min(WORLD_WIDTH - 24, worldX));
    const clickedTile = Math.floor(clampedWorldX / TILE_SIZE);

    let targetX = clampedWorldX;
    if (s.plants.has(clickedTile) || clickedTile === 0 || clickedTile === 300) {
      targetX = clickedTile * TILE_SIZE + TILE_SIZE / 2;
    }

    s.targetX = targetX;
    s.keys.left = false;
    s.keys.right = false;

    s.particles.push({
      x: targetX,
      y: GROUND_Y - 4,
      vx: 0,
      vy: 0,
      alpha: 1.0,
      life: 0,
      maxLife: 0.6,
      size: 4,
      color: "#FDE047",
      type: "burst_ring"
    });
    spawnSparkles(targetX, GROUND_Y - 10, 8);
  }, [spawnSparkles]);

  // Submit Thoughtful Free Affirmation to Plant
  const submitAffirmation = useCallback((forcedText?: string) => {
    const textToSend = (forcedText !== undefined ? forcedText : inputText).trim();
    if (!textToSend) return;

    const s = stateRef.current;
    if (s.gameState !== "PLAYING" && s.gameState !== "VICTORY") return;

    const plant = getPlantInReach();

    if (!plant) {
      addLog("SYSTEM", "No plant in reach. Walk near a seed or plant one (Space/E).", "warning");
      spawnFloatingText(s.playerX, GROUND_Y - 40, "No plant in reach!", "#9CA3AF");
      if (forcedText === undefined) setInputText("");
      return;
    }

    if (plant.isBloomed) {
      // Even if bloomed, player can still share affirmations and plant learns it permanently!
      plant.spokenAffirmations.push(textToSend);
      s.stats.affirmationsSpoken += 1;
      s.playerAnim = "pray";
      s.animTimer = 0.6;
      gameAudio.playAffirmationSuccess();
      const plantX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;
      spawnFloatingText(plantX, GROUND_Y - 50, "Whisper Heard ✨", "#FDE047");
      spawnSparkles(plantX, GROUND_Y - 20, 14);
      addLog("ECHO", `The flourishing tree heard your whisper: '${textToSend}' [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts]`, "success");
      if (forcedText === undefined) setInputText("");
      setStats({ ...s.stats });
      return;
    }

    if (plant.isWithered) {
      addLog("WITHER", `Plant at Tile ${plant.tileIndex} has withered... Plant a new seed nearby.`, "warning");
      if (forcedText === undefined) setInputText("");
      return;
    }

    // Evaluate Sentiment
    const sentiment = analyzeSentiment(textToSend);
    s.stats.affirmationsSpoken += 1;

    const plantX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;

    if (sentiment.category === "negative") {
      // Plant withers and vitality points reset to 0
      plant.isWithered = true;
      plant.stage = -1;
      plant.currentPoints = 0;
      gameAudio.playAffirmationFail();
      spawnFloatingText(plantX, GROUND_Y - 40, "Withered... 🥀 (0 Pts)", "#EF4444");
      addLog("WITHER", `Negative sentiment detected ('${textToSend}'). The plant at Tile ${plant.tileIndex} withered and points reset to 0.`, "danger");
    } else if (sentiment.isPositive) {
      // Positive Affirmation -> Preserve Tree Memory (Permanent!)
      plant.spokenAffirmations.push(textToSend);

      // Extract significant words and compute repetition factor k
      const words = extractSignificantWords(textToSend);
      const k = calculateRepetitionFactor(words, s.recentWordFrequency);
      const basePoints = sentiment.basePoints || (sentiment.tier === "super_positive" ? 24 : 8);
      const earnedPoints = calculateAffirmationPoints(basePoints, k);

      // Update rolling frequency map for each key word
      for (const w of words) {
        s.recentWordFrequency.set(w, (s.recentWordFrequency.get(w) || 0) + 1);
      }

      // Add vitality points (capped at targetPoints)
      plant.currentPoints = Math.min(plant.targetPoints, plant.currentPoints + earnedPoints);

      s.playerAnim = "pray";
      s.animTimer = 0.7;
      gameAudio.playAffirmationSuccess();
      spawnSparkles(plantX, GROUND_Y - 20, 20);

      // Dynamic stage evaluation
      const { stage, stageName, progress } = getPlantStage(plant.currentPoints, plant.targetPoints);
      plant.stage = stage;

      // Floating text feedback
      if (k === 0 && sentiment.tier === "super_positive") {
        spawnFloatingText(plantX, GROUND_Y - 50, `+24 Vitality ✨ (${plant.currentPoints}/${plant.targetPoints} Pts)`, "#A7F3D0");
      } else if (k === 0) {
        spawnFloatingText(plantX, GROUND_Y - 50, `+8 Vitality 🌱 (${plant.currentPoints}/${plant.targetPoints} Pts)`, "#FDE047");
      } else {
        spawnFloatingText(plantX, GROUND_Y - 50, `+${earnedPoints} Vitality 🌿 (${plant.currentPoints}/${plant.targetPoints} Pts) [${k}x]`, "#FDE047");
      }

      if (progress >= 1.0) {
        // ====================================================================
        // PLANT BLOOM LIFECYCLE BY FLORA TYPE
        // ====================================================================
        plant.stage = 4;
        plant.isBloomed = true;
        plant.burstTimer = 0.8;
        plant.burstAnimFrame = 0;
        s.stats.plantsBloomed += 1;

        // 1. 🌼 DANDELION MECHANICS
        if (plant.seedType === "dandelion") {
          gameAudio.playDandelionWind();
          spawnSeedBurst(plantX, GROUND_Y - 20);
          
          // Purify current tile
          const curTile = s.tiles[plant.tileIndex];
          if (curTile && curTile.status === "corrupt") {
            curTile.status = "purifying";
            curTile.purifyFrame = 0;
            curTile.purifyTimer = 0;
            s.stats.tilesPurified += 1;
          }

          s.seeds += 2;
          s.hp = Math.min(s.currentMaxHp, s.hp + 200);
          s.stats.seedsHarvested += 2;
          setSeeds(s.seeds);
          setHp(Math.round(s.hp));

          // Spawn 3 animated parachute seeds flying to distant corrupted tiles (±15 to ±45 tiles away)
          for (let p = 0; p < 3; p++) {
            const dir = (p % 2 === 0 ? 1 : -1) * (Math.random() < 0.5 ? 1 : -1);
            const offset = dir * (Math.floor(Math.random() * 30) + 15);
            const targetTileIndex = Math.max(1, Math.min(NUM_TILES - 2, plant.tileIndex + offset));
            const targetX = targetTileIndex * TILE_SIZE + TILE_SIZE / 2;

            s.dandelionParachutes.push({
              id: `parachute_${Date.now()}_${p}`,
              startX: plantX,
              startY: GROUND_Y - 40,
              targetTile: targetTileIndex,
              targetX,
              targetY: GROUND_Y,
              currentX: plantX,
              currentY: GROUND_Y - 40,
              progress: 0,
              duration: 2.6 + p * 0.4 + Math.random() * 0.4,
              driftPhase: Math.random() * Math.PI * 2
            });
          }

          // 20% Chance for Dandelion Wind Flight
          const isFlightTriggered = Math.random() < 0.20;
          if (isFlightTriggered) {
            const flightDir = Math.random() < 0.5 ? 1 : -1;
            const flightDist = Math.floor(Math.random() * 35) + 25;
            const flightTargetTile = Math.max(1, Math.min(NUM_TILES - 2, plant.tileIndex + flightDir * flightDist));
            const flightTargetX = flightTargetTile * TILE_SIZE + TILE_SIZE / 2;
            const flightTargetY = s.tiles[flightTargetTile].elevationY;

            s.flight = {
              isFlying: true,
              startX: s.playerX,
              startY: s.playerY,
              targetX: flightTargetX,
              targetY: flightTargetY,
              progress: 0,
              duration: 3.6
            };
            s.isGrounded = false;
            gameAudio.playSparkle();
            spawnFloatingText(s.playerX, s.playerY - 80, "🌪️ DANDELION WIND FLIGHT! (SOARING HIGH!)", "#FDE047");
            addLog("WIND", `[DANDELION FLIGHT] Sacred winds lift Princess into the sky! Flying to distant Tile ${flightTargetTile}...`, "magic");
          } else {
            spawnFloatingText(plantX, s.playerY - 70, "🌼 DANDELION BLOOMED! (Winds Scatter 3 Parachutes)", "#FDE047");
            addLog("WIND", `[DANDELION] Wind gust scattered 3 parachute seeds to distant corrupted zones!`, "magic");
          }
        }

        // 2. 🌳 ANCIENT BODHI TREE MECHANICS (20% Mega Bodhi 7 Tiles)
        else if (plant.seedType === "ancient_oak") {
          gameAudio.playOakEarthquake();
          s.screenShakeTimer = 0.8;
          s.screenShakeIntensity = 7;
          const treeElevation = s.tiles[plant.tileIndex]?.elevationY ?? 410;
          spawnSeedBurst(plantX, treeElevation - 30);

          const isMega = Math.random() < 0.20;
          plant.isMegaBodhi = isMega;
          const radius = isMega ? 3 : 1; // 7 tiles vs 3 tiles

          for (let r = -radius; r <= radius; r++) {
            const tIdx = plant.tileIndex + r;
            if (tIdx >= 0 && tIdx < NUM_TILES) {
              const tile = s.tiles[tIdx];
              if (tile) {
                if (tile.status === "corrupt") {
                  tile.status = "purifying";
                  tile.purifyFrame = 0;
                  tile.purifyTimer = 0;
                  s.stats.tilesPurified += 1;
                }
                tile.hazard = "none";
                tile.terrain = "grass";
              }
            }
          }

          const seedsEarned = isMega ? 12 : 4;
          const hpEarned = isMega ? 600 : 400;
          s.seeds += seedsEarned;
          s.hp = Math.min(s.currentMaxHp, s.hp + hpEarned);
          s.stats.seedsHarvested += seedsEarned;
          setSeeds(s.seeds);
          setHp(Math.round(s.hp));

          // If in False Reality: Bodhi Tree spawns the Celestial Return Portal!
          if (s.isInFalseReality) {
            s.activePortals.push({
              id: `return_portal_${Date.now()}`,
              tileIndex: plant.tileIndex,
              type: "ancient_return",
              timer: 9999, // Stays until entered
              maxTimer: 9999
            });
            spawnFloatingText(plantX, treeElevation - 95, "🌟 BODHI RETURN PORTAL SPROUTED! 🌟", "#FDE047");
            addLog("PORTAL_OPEN", `[AWAKENING PORTAL] The Bodhi Tree resonates with truth! A celestial return portal opened inside its trunk at Tile ${plant.tileIndex}. Enter it to escape the false reality!`, "magic");
          } else {
            if (isMega) {
              spawnFloatingText(plantX, treeElevation - 90, "🌟 7-TILE MEGA BODHI BLOOMED! (+12 Seeds, +600 HP) 🌟", "#FDE047");
              addLog("EARTHQUAKE", `[MEGA BODHI TREE] Sacred ancient power unleashed! Purified 7 continuous tiles (${plant.tileIndex - 3} to ${plant.tileIndex + 3}) with lush golden bodhi leaves!`, "magic");
            } else {
              spawnFloatingText(plantX, treeElevation - 75, "🌳 BODHI TREE BLOOMED! (3 TILES PURIFIED!)", "#34D399");
              addLog("EARTHQUAKE", `[BODHI TREE] Deep earth rumble! Purified continuous 3 tiles (${plant.tileIndex - 1}, ${plant.tileIndex}, ${plant.tileIndex + 1}) into permanent lush grass!`, "magic");
            }
          }
        }

        // 3. 🍊 ORANGE TREE & GIANT MODE MECHANICS (1000 HP -> 3000 HP decaying to 1000 HP, Scale 3.0x -> 1.0x)
        else if (plant.seedType === "orange_tree") {
          gameAudio.playGiantTransform();
          spawnSeedBurst(plantX, GROUND_Y - 20);

          // Purify current tile
          const curTile = s.tiles[plant.tileIndex];
          if (curTile && curTile.status === "corrupt") {
            curTile.status = "purifying";
            curTile.purifyFrame = 0;
            curTile.purifyTimer = 0;
            s.stats.tilesPurified += 1;
          }

          // Enter Giant Mode (15.0s, 3000 HP, 3.0x Scale)
          s.giantTimeRemaining = GIANT_MODE_DURATION;
          s.hp = 3000;
          s.currentMaxHp = 3000;
          s.seeds += 3;
          s.stats.seedsHarvested += 3;
          s.stats.giantTransformations += 1;
          setSeeds(s.seeds);
          setHp(3000);
          setMaxHp(3000);
          setGiantTimeRemaining(GIANT_MODE_DURATION);

          // Spawn falling golden orange particles
          for (let o = 0; o < 14; o++) {
            s.particles.push({
              x: plantX + (Math.random() - 0.5) * 40,
              y: GROUND_Y - 60 + (Math.random() - 0.5) * 30,
              vx: (Math.random() - 0.5) * 80,
              vy: -60 - Math.random() * 40,
              alpha: 1.0,
              life: 0,
              maxLife: 1.4,
              size: 7 + Math.random() * 4,
              color: "#F97316",
              type: "orange_drop"
            });
          }

          spawnFloatingText(plantX, GROUND_Y - 75, "🍊 ORANGE TREE BLOOMED! (GIANT MODE 15s!)", "#F97316");
          addLog("GIANT", `[ORANGE TREE] Consumed radiant Sun Oranges! Entered GIANT MODE (3.0x Scale / 3,000 HP) for 15s!`, "magic");
        }

        // Bloom Log
        if (k === 0 && sentiment.tier === "super_positive") {
          addLog("ECHO", `You spoke: '${textToSend}' -> [VITALITY BOOST +24 (SUPER POSITIVE)] [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts] (BLOOM!)`, "magic");
        } else if (k === 0) {
          addLog("ECHO", `You spoke: '${textToSend}' -> [VITALITY BOOST +8] [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts] (BLOOM!)`, "success");
        } else {
          addLog("ECHO", `You spoke: '${textToSend}' -> [DIMINISHING RETURNS +${earnedPoints} (${k}x repeated)] [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts] (BLOOM!)`, "warning");
        }

      } else {
        // Growth Stage Log
        if (k === 0 && sentiment.tier === "super_positive") {
          addLog("ECHO", `You spoke: '${textToSend}' -> [VITALITY BOOST +24 (SUPER POSITIVE)] [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts] (${stageName})`, "magic");
        } else if (k === 0) {
          addLog("ECHO", `You spoke: '${textToSend}' -> [VITALITY BOOST +8] [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts] (${stageName})`, "success");
        } else {
          addLog("ECHO", `You spoke: '${textToSend}' -> [DIMINISHING RETURNS +${earnedPoints} (${k}x repeated)] [Plant Vitality: ${plant.currentPoints}/${plant.targetPoints} Pts] (${stageName})`, "warning");
        }
      }
    } else {
      spawnFloatingText(plantX, GROUND_Y - 40, "Needs more light ✨", "#9CA3AF");
      addLog("ECHO", `Your whisper '${textToSend}' lacked radiant light. Whisper hope, courage, or love.`, "default");
    }

    setStats({ ...s.stats });
    if (forcedText === undefined) setInputText("");
  }, [addLog, getPlantInReach, inputText, spawnFloatingText, spawnSparkles, spawnSeedBurst]);

  // Restart / Reset Game Action
  const restartGame = useCallback(() => {
    stateRef.current = {
      gameState: "PLAYING",
      playerX: SPAWN_TILE * TILE_SIZE + TILE_SIZE / 2,
      playerY: 410,
      playerVx: 0,
      playerVy: 0,
      isGrounded: true,
      playerFacing: "right",
      playerAnim: "idle",
      animTimer: 0,
      frameIndex: 0,
      frameTick: 0,
      isHurtFlicker: 0,
      targetX: null,
      flight: {
        isFlying: false,
        startX: 0,
        startY: 0,
        targetX: 0,
        targetY: 0,
        progress: 0,
        duration: 0
      },
      giantTimeRemaining: 0,
      currentScale: 1.0,
      currentMaxHp: BASE_MAX_HP,
      swampSinkTimer: 0,
      isSunk: false,
      batSwarmTimer: 14.0,
      bats: [],
      mountainGhosts: [],
      ghostSpawnTimer: 20.0,
      skeletons: [],
      skeletonSpawnTimer: 16.0,
      phantomKnights: [],
      phantomArrows: [],
      phantomLegionType: "sword",
      phantomLegionActiveTimer: 0,
      phantomLegionCooldownTimer: 0,
      phantomLegionWave: 0,
      davi: {
        isActive: false,
        x: 1518 * TILE_SIZE + 32,
        y: 410,
        vy: 0,
        isGrounded: true,
        facing: "left",
        anim: "idle",
        animTimer: 0,
        frameIndex: 0,
        targetOffsetX: -65,
        wobbleTimer: 0,
        dialogueTimer: 25.0
      },
      dandelionParachutes: [],
      screenShakeTimer: 0,
      screenShakeIntensity: 0,
      dissolveTimer: 0,
      dissolveX: 0,
      dissolveY: 0,
      orbX: 0,
      orbY: 0,
      orbTargetX: SPAWN_TILE * TILE_SIZE + TILE_SIZE / 2,
      orbTargetY: GROUND_Y - 40,
      reconstituteTimer: 0,
      tiles: generateInitialWorld(),
      plants: new Map<number, PlantData>(),
      particles: [],
      cameraX: SPAWN_TILE * TILE_SIZE - CANVAS_WIDTH / 2,
      isInFalseReality: false,
      falseRealityAnomaly: "purple_sun" as AnomalyType,
      falseRealityPulse: 0,
      activePortals: [
        { id: "portal_init_1", tileIndex: 1440, type: "false_door" as PortalType, timer: DOOR_LIFETIME, maxTimer: DOOR_LIFETIME, anomalyType: "purple_sun" as AnomalyType },
        { id: "portal_init_2", tileIndex: 1560, type: "false_door" as PortalType, timer: DOOR_LIFETIME, maxTimer: DOOR_LIFETIME, anomalyType: "purple_sun" as AnomalyType }
      ] as DynamicPortal[],
      portalSpawnTimer: 35.0,
      originPlayerTileBeforeFalseReality: SPAWN_TILE,
      hp: BASE_MAX_HP,
      seeds: INITIAL_SEEDS,
      stats: {
        plantsBloomed: 0,
        tilesPurified: 0,
        affirmationsSpoken: 0,
        damageTaken: 0,
        seedsHarvested: 0,
        giantTransformations: 0,
        escapedFalseRealities: 0,
        skeletonsPurified: 0
      },
      recentWordFrequency: new Map<string, number>(),
      decayCooldownTimer: 0,
      keys: { left: false, right: false, up: false },
      lastTime: performance.now(),
      stepAudioTick: 0,
      lastPoisonLogTick: 0
    };
    setHp(BASE_MAX_HP);
    setMaxHp(BASE_MAX_HP);
    setSeeds(INITIAL_SEEDS);
    setGiantTimeRemaining(0);
    setGameState("PLAYING");
    setInputText("");
    setActiveTileIndex(SPAWN_TILE);
    setStats({
      plantsBloomed: 0,
      tilesPurified: 0,
      affirmationsSpoken: 0,
      damageTaken: 0,
      seedsHarvested: 0,
      giantTransformations: 0,
      escapedFalseRealities: 0,
      skeletonsPurified: 0
    });
    addLog("INFO", "Game world reset. Starting Glade restored at Tile 1500.", "magic");
    gameAudio.startBGM();
  }, [addLog]);

  // Keyboard Event Listeners for Movement, Planting
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isInputFocused = document.activeElement === inputRef.current;

      if (!isInputFocused) {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          stateRef.current.targetX = null;
          stateRef.current.keys.left = true;
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          stateRef.current.targetX = null;
          stateRef.current.keys.right = true;
        } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          e.preventDefault();
          stateRef.current.keys.up = true;
          if (stateRef.current.isGrounded && !stateRef.current.flight.isFlying && (stateRef.current.gameState === "PLAYING" || stateRef.current.gameState === "VICTORY")) {
            stateRef.current.playerVy = -470;
            stateRef.current.isGrounded = false;
            stateRef.current.playerAnim = "plant";
            gameAudio.playSparkle();
          }
        } else if (e.key === " " || e.key === "e" || e.key === "E") {
          e.preventDefault();
          handlePlantSeed();
        }
      }

      if (e.key === "Escape") {
        inputRef.current?.blur();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        stateRef.current.keys.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        stateRef.current.keys.right = false;
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        stateRef.current.keys.up = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handlePlantSeed]);

  // --- Main 60 FPS Canvas 2D Engine Loop ---
  useEffect(() => {
    let animId: number;

    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - stateRef.current.lastTime) / 1000);
      stateRef.current.lastTime = now;

      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        animId = requestAnimationFrame(render);
        return;
      }

      // ====================================================================
      // 1. STATE MACHINE & PHYSICS UPDATES
      // ====================================================================

      // GIANT MODE DECAY & SCALING (3000 HP -> 1000 HP, 3.0x -> 1.0x over 15.0s)
      if (s.giantTimeRemaining > 0) {
        s.giantTimeRemaining = Math.max(0, s.giantTimeRemaining - dt);
        const progress = s.giantTimeRemaining / GIANT_MODE_DURATION; // 1.0 down to 0
        s.currentScale = 1.0 + 2.0 * progress; // 3.0x down to 1.0x
        s.currentMaxHp = 1000 + 2000 * progress; // 3000 down to 1000
        s.hp = Math.min(s.currentMaxHp, s.hp);
        setGiantTimeRemaining(Number(s.giantTimeRemaining.toFixed(1)));
        setMaxHp(Math.round(s.currentMaxHp));

        // Giant aura radiating particles
        if (Math.random() < 0.45) {
          s.particles.push({
            x: s.playerX + (Math.random() - 0.5) * 45 * s.currentScale,
            y: GROUND_Y - 20 * s.currentScale + (Math.random() - 0.5) * 30 * s.currentScale,
            vx: (Math.random() - 0.5) * 20,
            vy: -30 - Math.random() * 20,
            alpha: 0.85,
            life: 0,
            maxLife: 0.7,
            size: 4 * s.currentScale,
            color: "#FDE047",
            type: "sparkle"
          });
        }
      } else {
        s.currentScale = 1.0;
        s.currentMaxHp = BASE_MAX_HP;
        setGiantTimeRemaining(0);
        setMaxHp(BASE_MAX_HP);
      }

      // SCREEN SHAKE UPDATE
      if (s.screenShakeTimer > 0) {
        s.screenShakeTimer -= dt;
      }

      // Movement & Hazards in PLAYING or VICTORY states (Princess can walk freely in daylight sanctuary!)
      if (s.gameState === "PLAYING" || s.gameState === "VICTORY") {
        if (s.keys.left || s.keys.right) {
          s.targetX = null;
        }

        const currentTileIndex = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(s.playerX / TILE_SIZE)));
        setActiveTileIndex(currentTileIndex);
        const currentTile = s.tiles[currentTileIndex];

        // 1. DANDELION WIND FLIGHT PHYSICS
        if (s.flight.isFlying) {
          s.flight.progress += dt / s.flight.duration;
          const t = Math.min(1.0, s.flight.progress);
          s.playerX = s.flight.startX + (s.flight.targetX - s.flight.startX) * t;
          s.playerY = (s.flight.startY * (1 - t) + s.flight.targetY * t) - Math.sin(t * Math.PI) * 190;
          s.playerAnim = "pray";

          if (Math.random() < 0.35) {
            s.particles.push({
              x: s.playerX + (Math.random() - 0.5) * 16,
              y: s.playerY + 25 + Math.random() * 10,
              vx: (Math.random() - 0.5) * 20,
              vy: 15 + Math.random() * 20,
              alpha: 0.9,
              life: 0,
              maxLife: 0.8,
              size: 3,
              color: "#FEF08A",
              type: "sparkle"
            });
          }

          if (t >= 1.0) {
            s.flight.isFlying = false;
            s.playerY = s.flight.targetY;
            s.playerVy = 0;
            s.isGrounded = true;
            s.playerAnim = "idle";
            gameAudio.playWin();
            spawnFloatingText(s.playerX, s.playerY - 40, "✨ LANDED SAFELY! 🌱", "#34D399");
          }
        } else {
          // 2. NORMAL HORIZONTAL MOVEMENT
          let effectiveSpeed = PRINCESS_BASE_SPEED;
          const isSwamp = s.gameState !== "VICTORY" && currentTile && currentTile.terrain === "swamp" && currentTile.status !== "safe";
          if (isSwamp) {
            effectiveSpeed = PRINCESS_BASE_SPEED * 0.35; // 35% speed in swamp
          }

          if (s.keys.left && !s.keys.right) {
            s.playerVx = -effectiveSpeed;
            s.playerFacing = "left";
            if (s.animTimer <= 0) s.playerAnim = "walk";
          } else if (s.keys.right && !s.keys.left) {
            s.playerVx = effectiveSpeed;
            s.playerFacing = "right";
            if (s.animTimer <= 0) s.playerAnim = "walk";
          } else if (s.targetX !== null) {
            const dx = s.targetX - s.playerX;
            if (Math.abs(dx) > 4) {
              const dir = Math.sign(dx);
              s.playerVx = dir * effectiveSpeed;
              s.playerFacing = dir > 0 ? "right" : "left";
              if (s.animTimer <= 0) s.playerAnim = "walk";
            } else {
              s.playerX = s.targetX;
              s.targetX = null;
              s.playerVx = 0;
              if (s.animTimer <= 0) s.playerAnim = "idle";
            }
          } else {
            s.playerVx = 0;
            if (s.animTimer <= 0) s.playerAnim = "idle";
          }

          // Apply Horizontal Movement
          const nextPlayerX = Math.max(20, Math.min(WORLD_WIDTH - 20, s.playerX + s.playerVx * dt));

          // 3. MULTI-TIER ELEVATION & BOULDER COLLISION
          let groundY = currentTile?.elevationY ?? 410;
          let isBlockedByBoulder = false;

          // Check Boulders near player
          for (let bIdx = Math.max(0, currentTileIndex - 1); bIdx <= Math.min(NUM_TILES - 1, currentTileIndex + 1); bIdx++) {
            const bTile = s.tiles[bIdx];
            if (bTile && bTile.hasBoulder) {
              const bLeft = bIdx * TILE_SIZE + 12;
              const bRight = bIdx * TILE_SIZE + 52;
              const bTop = (bTile.elevationY ?? 410) - (bTile.boulderHeight ?? 38);

              if (nextPlayerX >= bLeft - 8 && nextPlayerX <= bRight + 8) {
                // If player is on top or falling on top of boulder
                if (s.playerY <= bTop + 12 && s.playerVy >= 0) {
                  groundY = bTop;
                } else if (s.playerY > bTop + 12) {
                  // Block horizontal penetration
                  isBlockedByBoulder = true;
                  if (s.playerVx > 0 && s.playerX < bLeft) {
                    s.playerX = bLeft - 9;
                  } else if (s.playerVx < 0 && s.playerX > bRight) {
                    s.playerX = bRight + 9;
                  }
                }
              }
            }
          }

          if (!isBlockedByBoulder) {
            s.playerX = nextPlayerX;
          }

          // Vertical Gravity & Jumping Integration
          if (!s.isGrounded) {
            s.playerVy += 1100 * dt; // Gravity
            s.playerY += s.playerVy * dt;

            if (s.playerY >= groundY) {
              s.playerY = groundY;
              s.playerVy = 0;
              s.isGrounded = true;
              if (s.animTimer <= 0) s.playerAnim = "idle";
            }
          } else {
            // Grounded: follow terrain slope
            if (s.playerY < groundY - 6) {
              s.isGrounded = false; // Walked off ledge
            } else {
              s.playerY = groundY;
            }
          }

          // Footstep Audio
          if (s.playerVx !== 0 && s.isGrounded) {
            s.stepAudioTick += dt;
            if (s.stepAudioTick > 0.28) {
              s.stepAudioTick = 0;
              gameAudio.playStep();
            }
          }
        }

        // ====================================================================
        // 4. PRINCE DAVI COMPANION AI
        // ====================================================================
        if (!s.davi.isActive) {
          // Check if Princess reaches Davi at starting glade/grove
          if (Math.abs(s.playerX - s.davi.x) < 85) {
            s.davi.isActive = true;
            gameAudio.playWin();
            spawnFloatingText(s.davi.x, s.davi.y - 65, "👑 PRINCE DAVI JOINED YOUR JOURNEY! 👑", "#60A5FA");
            addLog("DAVI", "[COMPANION ACTIVATED] Prince Davi bowed: 'Greetings Princess! I will protect and accompany you through this sacred land.'", "magic");
          }
        } else {
          // Follow Princess with natural organic spacing
          const targetOffset = s.playerFacing === "right" ? -68 : 68;
          let daviTargetX = s.playerX + targetOffset;

          // Prevent overlapping Princess
          if (Math.abs(daviTargetX - s.playerX) < 42) {
            daviTargetX = s.playerX + (s.davi.x < s.playerX ? -48 : 48);
          }

          const daviDx = daviTargetX - s.davi.x;
          if (Math.abs(daviDx) > 8) {
            s.davi.x += daviDx * Math.min(1.0, dt * 4.2);
            s.davi.facing = daviDx > 0 ? "right" : "left";
            s.davi.anim = "walk";
          } else {
            s.davi.anim = "idle";
          }

          // Davi ground elevation & jumping over boulders
          const daviTileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(s.davi.x / TILE_SIZE)));
          const daviTile = s.tiles[daviTileIdx];
          let daviGroundY = daviTile?.elevationY ?? 410;
          if (daviTile?.hasBoulder) {
            daviGroundY = (daviTile.elevationY ?? 410) - (daviTile.boulderHeight ?? 38);
          }
          s.davi.y += (daviGroundY - s.davi.y) * Math.min(1.0, dt * 8.0);

          // Davi Ambient Dialogue
          s.davi.dialogueTimer -= dt;
          if (s.davi.dialogueTimer <= 0) {
            s.davi.dialogueTimer = 35.0 + Math.random() * 20;
            const lines = [
              "Your words breathe life into these trees, Princess.",
              "Stay strong! The light of truth guides us.",
              "I will guard our path through the shadows.",
              "Look! The flowers bloom with pure hope."
            ];
            const chosenLine = lines[Math.floor(Math.random() * lines.length)];
            spawnFloatingText(s.davi.x, s.davi.y - 50, `💙 "${chosenLine}"`, "#93C5FD");
            addLog("DAVI", `[PRINCE DAVI] "${chosenLine}"`, "default");
          }
        }

        // ====================================================================
        // 5. MOUNTAIN GHOST STALKER AI (Mountain Layer: 30s, -300 HP)
        // ====================================================================
        if (s.gameState !== "VICTORY" && currentTile?.layer === "mountain") {
          s.ghostSpawnTimer -= dt;
          if (s.ghostSpawnTimer <= 0 && s.mountainGhosts.length < 2) {
            s.ghostSpawnTimer = 22.0 + Math.random() * 12;
            const dir = Math.random() < 0.5 ? 1 : -1;
            const gX = s.playerX + dir * 280;
            s.mountainGhosts.push({
              id: `ghost_${Date.now()}`,
              x: gX,
              y: (currentTile.elevationY ?? 320) - 48,
              vx: -dir * 65,
              timer: 30.0,
              maxTimer: 30.0,
              hasHitPlayer: false,
              alpha: 0.95
            });
            addLog("DECAY", "👻 A sinister Mountain Ghost materializes from the mountain fog (30s lifetime)! Run!", "danger");
          }
        }

        for (let gIdx = s.mountainGhosts.length - 1; gIdx >= 0; gIdx--) {
          const ghost = s.mountainGhosts[gIdx];
          ghost.timer -= dt;
          if (ghost.timer <= 0) {
            // Dissolve into purple smoke
            for (let p = 0; p < 8; p++) {
              s.particles.push({
                x: ghost.x + (Math.random() - 0.5) * 20,
                y: ghost.y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 30,
                vy: -20 - Math.random() * 20,
                alpha: 0.8,
                life: 0,
                maxLife: 0.8,
                size: 4,
                color: "#A855F7",
                type: "smoke"
              });
            }
            s.mountainGhosts.splice(gIdx, 1);
            continue;
          }

          // Ghost moves slowly toward Princess
          const gDx = s.playerX - ghost.x;
          ghost.x += Math.sign(gDx) * 65 * dt;
          ghost.y += Math.sin(now * 0.005 + gIdx) * 0.8;

          // Ghost collision with Princess (-300 HP damage)
          if (!ghost.hasHitPlayer && Math.abs(ghost.x - s.playerX) < 26 && Math.abs(ghost.y - (s.playerY - 24)) < 32 && s.hp > 0) {
            ghost.hasHitPlayer = true;
            s.hp = Math.max(0, s.hp - 300);
            s.stats.damageTaken += 300;
            s.screenShakeTimer = 0.9;
            s.screenShakeIntensity = 12;
            s.isHurtFlicker = 0.3;
            gameAudio.playOakEarthquake();
            spawnFloatingText(s.playerX, s.playerY - 70, "-300 HP 👻 MOUNTAIN GHOST!", "#EF4444");
            addLog("DECAY", `Mountain Ghost cursed vessel with chilling terror (-300 HP)! Current HP: ${Math.round(s.hp)}`, "danger");

            if (s.hp <= 0) {
              s.hp = 0;
              s.targetX = null;
              s.gameState = "DECOMPOSING";
              s.dissolveTimer = 0;
              s.dissolveX = s.playerX;
              s.dissolveY = s.playerY;
              s.playerAnim = "dissolve";
              setGameState("DECOMPOSING");
              gameAudio.playDissolve();
              addLog("SIGNAL_LOST", "[SIGNAL_LOST] Soul drained by Mountain Ghost. Reviving...", "danger");
            }
            s.mountainGhosts.splice(gIdx, 1);
          }
        }

        // ====================================================================
        // 6. CAVERN SWORD SKELETON SWARM (Cavern Layer: Purified by Plants)
        // ====================================================================
        if (s.gameState !== "VICTORY" && currentTile?.layer === "cavern") {
          s.skeletonSpawnTimer -= dt;
          if (s.skeletonSpawnTimer <= 0 && s.skeletons.length < 3) {
            s.skeletonSpawnTimer = 16.0 + Math.random() * 8;
            const dir = Math.random() < 0.5 ? 1 : -1;
            for (let sk = 0; sk < 2; sk++) {
              s.skeletons.push({
                id: `skel_${Date.now()}_${sk}`,
                x: s.playerX + dir * (200 + sk * 36),
                y: 445,
                vx: -dir * 140,
                timer: 30.0,
                attackTimer: 0,
                frameIndex: 0
              });
            }
            addLog("DECAY", "⚔️ A squad of sword-wielding skeletons attacks in the dark cavern! Plant flora to purge them!", "warning");
          }
        }

        for (let skIdx = s.skeletons.length - 1; skIdx >= 0; skIdx--) {
          const skel = s.skeletons[skIdx];
          skel.timer -= dt;
          if (skel.timer <= 0) {
            s.skeletons.splice(skIdx, 1);
            continue;
          }

          // Check if Skeleton is standing on a tile with a living plant
          const skelTileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(skel.x / TILE_SIZE)));
          const plantOnSkelTile = s.plants.get(skelTileIdx);
          if (plantOnSkelTile && !plantOnSkelTile.isWithered && plantOnSkelTile.stage >= 1) {
            // FLORAL PURIFICATION: Skeleton crumbles into bone dust
            for (let p = 0; p < 12; p++) {
              s.particles.push({
                x: skel.x + (Math.random() - 0.5) * 20,
                y: skel.y - 20 + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 40,
                vy: -30 - Math.random() * 30,
                alpha: 0.9,
                life: 0,
                maxLife: 0.9,
                size: 3.5,
                color: "#6EE7B7",
                type: "sparkle"
              });
            }
            s.seeds += 1;
            s.stats.skeletonsPurified = (s.stats.skeletonsPurified || 0) + 1;
            s.stats.seedsHarvested += 1;
            setSeeds(s.seeds);
            gameAudio.playSparkle();
            spawnFloatingText(skel.x, skel.y - 45, "+PURIFIED SKELETON! ✨ (+1 Seed)", "#34D399");
            addLog("PURIFY_MONSTER", `[FLORAL PURIFICATION] Holy flora destroyed sword skeleton at Tile ${skelTileIdx}! (+1 Seed)`, "magic");
            s.skeletons.splice(skIdx, 1);
            continue;
          }

          // Skeleton runs toward Princess
          const skDx = s.playerX - skel.x;
          skel.x += Math.sign(skDx) * 140 * dt;
          skel.attackTimer += dt;

          // Attack Princess if close
          if (Math.abs(skel.x - s.playerX) < 22 && Math.abs(skel.y - s.playerY) < 30 && s.hp > 0) {
            if (skel.attackTimer > 0.75) {
              skel.attackTimer = 0;
              s.hp = Math.max(0, s.hp - 16);
              s.stats.damageTaken += 16;
              s.isHurtFlicker = 0.2;
              gameAudio.playHurt();
              spawnFloatingText(s.playerX, s.playerY - 45, "-16 HP ⚔️", "#F43F5E");

              if (s.hp <= 0) {
                s.hp = 0;
                s.targetX = null;
                s.gameState = "DECOMPOSING";
                s.dissolveTimer = 0;
                s.dissolveX = s.playerX;
                s.dissolveY = s.playerY;
                s.playerAnim = "dissolve";
                setGameState("DECOMPOSING");
                gameAudio.playDissolve();
                addLog("SIGNAL_LOST", "[SIGNAL_LOST] Defeated by sword skeletons in the cavern. Reviving...", "danger");
              }
            }
          }
        }

        // ====================================================================
        // 6B. PHANTOM KNIGHT LEGION IN ILLUSORY REALITY (Binh Đoàn Kỵ Sĩ Ma)
        // ====================================================================
        if (s.isInFalseReality && s.gameState === "PLAYING") {
          // Legion Wave Lifecycle Management (90s active, 30s cooldown)
          if (s.phantomLegionActiveTimer > 0) {
            s.phantomLegionActiveTimer -= dt;
            if (s.phantomLegionActiveTimer <= 0) {
              // Dissolve knights into ethereal mist
              s.phantomKnights.forEach(k => {
                for (let p = 0; p < 8; p++) {
                  s.particles.push({
                    x: k.x + (Math.random() - 0.5) * 32,
                    y: k.y - 30 + (Math.random() - 0.5) * 32,
                    vx: (Math.random() - 0.5) * 40,
                    vy: -20 - Math.random() * 30,
                    alpha: 0.85,
                    life: 0,
                    maxLife: 0.9,
                    size: 4 + Math.random() * 3,
                    color: "#A855F7",
                    type: "smoke"
                  });
                }
              });
              s.phantomKnights = [];
              s.phantomArrows = [];
              s.phantomLegionCooldownTimer = 30.0;
              addLog("INFO", "[PHANTOM LEGION] The phantom legion has dissipated into the spectral mist. Next wave in 30s...", "warning");
            }
          } else if (s.phantomLegionCooldownTimer > 0) {
            s.phantomLegionCooldownTimer -= dt;
            if (s.phantomLegionCooldownTimer <= 0) {
              spawnPhantomLegionWave();
              addLog("FALSE_DAWN", `[PHANTOM LEGION] A new legion of ${s.phantomLegionType.toUpperCase()}S has materialized in the mist!`, "danger");
            }
          }

          // Movement Tempo: Does the Princess take action / move?
          const isPrincessMoving = s.playerAnim === "walk" || (s.targetX !== null && Math.abs(s.targetX - s.playerX) > 4) || s.keys.left || s.keys.right;

          // Update Phantom Knights
          for (let pIdx = s.phantomKnights.length - 1; pIdx >= 0; pIdx--) {
            const knight = s.phantomKnights[pIdx];
            knight.animTimer += dt;
            if (knight.attackCooldown > 0) knight.attackCooldown -= dt;

            const inView = knight.x >= s.cameraX - 120 && knight.x <= s.cameraX + CANVAS_WIDTH + 120;
            const distToPlayer = Math.abs(knight.x - s.playerX);
            const dirToPlayer = Math.sign(s.playerX - knight.x);
            if (dirToPlayer !== 0) {
              knight.facing = dirToPlayer < 0 ? "left" : "right";
            }

            // Step Forward Toward Princess ONLY when in view & Princess is moving
            if (inView && isPrincessMoving) {
              const isMeleeBlocked = (knight.type === "shield" && distToPlayer < 36) || (knight.type === "sword" && distToPlayer < 30);
              if (!isMeleeBlocked) {
                const moveStep = 45 * dt;
                knight.x += dirToPlayer * moveStep;
                const curTile = Math.floor(knight.x / TILE_SIZE);
                knight.y = s.tiles[curTile]?.elevationY ?? 410;
                knight.anim = "walk";
                knight.frameIndex = Math.floor(now * 0.005) % 2;
              }
            } else if (!isPrincessMoving) {
              knight.anim = "idle";
              knight.frameIndex = Math.floor(now * 0.003) % 2;
            }

            // Proximity & Attack Logic
            // 1. Archer: Range 4 tiles (<= 192 px), deals 10 HP damage per arrow
            if (knight.type === "archer") {
              if (distToPlayer <= 192 && Math.abs(knight.y - s.playerY) < 60) {
                if (isPrincessMoving && knight.attackCooldown <= 0) {
                  knight.anim = "attack";
                  knight.frameIndex = 2 + (Math.floor(now * 0.008) % 2);
                  knight.attackCooldown = 1.8;
                  s.phantomArrows.push({
                    id: `arr_${Date.now()}_${Math.random()}`,
                    x: knight.x + (knight.facing === "left" ? -24 : 24),
                    y: knight.y - 28,
                    vx: (knight.facing === "left" ? -320 : 320),
                    startX: knight.x,
                    range: 260,
                    damage: 10,
                    hasHit: false
                  });
                  gameAudio.playPlant();
                }
              }
            }
            // 2. Swordsman: Range 1 tile (<= 48 px), deals 20 HP damage on slash
            else if (knight.type === "sword") {
              if (distToPlayer <= 48 && Math.abs(knight.y - s.playerY) < 40) {
                if (isPrincessMoving && knight.attackCooldown <= 0) {
                  knight.anim = "attack";
                  knight.frameIndex = 2 + (Math.floor(now * 0.008) % 2);
                  knight.attackCooldown = 1.2;
                  s.hp = Math.max(0, s.hp - 20);
                  s.stats.damageTaken += 20;
                  s.isHurtFlicker = Math.max(s.isHurtFlicker, 0.28);
                  gameAudio.playHurt();
                  spawnFloatingText(s.playerX, s.playerY - 50, "-20 HP ⚔️", "#EF4444");
                  for (let sp = 0; sp < 6; sp++) {
                    s.particles.push({
                      x: s.playerX + (Math.random() - 0.5) * 16,
                      y: s.playerY - 20 + (Math.random() - 0.5) * 16,
                      vx: (Math.random() - 0.5) * 60,
                      vy: -30 - Math.random() * 30,
                      alpha: 0.9,
                      life: 0,
                      maxLife: 0.5,
                      size: 3.5,
                      color: "#EF4444",
                      type: "sparkle"
                    });
                  }
                }
              }
            }
            // 3. Shieldbearer: Adjacent (<= 40 px), blocks princess from passing
            else if (knight.type === "shield") {
              if (distToPlayer <= 40 && Math.abs(knight.y - s.playerY) < 40) {
                knight.anim = "shield_block";
                knight.frameIndex = 2 + (Math.floor(now * 0.004) % 2);
                if (knight.x > s.playerX) {
                  s.playerX = Math.min(s.playerX, knight.x - 36);
                } else {
                  s.playerX = Math.max(s.playerX, knight.x + 36);
                }
                if (s.targetX !== null && Math.sign(s.targetX - s.playerX) === dirToPlayer) {
                  s.targetX = null;
                }
              }
            }
          }

          // Update Phantom Arrows
          for (let aIdx = s.phantomArrows.length - 1; aIdx >= 0; aIdx--) {
            const arr = s.phantomArrows[aIdx];
            arr.x += arr.vx * dt;

            if (Math.abs(arr.x - arr.startX) > arr.range) {
              s.phantomArrows.splice(aIdx, 1);
              continue;
            }

            if (!arr.hasHit && Math.abs(arr.x - s.playerX) < 18 && Math.abs(arr.y - (s.playerY - 16)) < 24 && s.hp > 0) {
              arr.hasHit = true;
              s.hp = Math.max(0, s.hp - arr.damage);
              s.stats.damageTaken += arr.damage;
              s.isHurtFlicker = Math.max(s.isHurtFlicker, 0.22);
              gameAudio.playHurt();
              spawnFloatingText(s.playerX, s.playerY - 45, `-${arr.damage} HP 🏹`, "#F87171");
              for (let sp = 0; sp < 6; sp++) {
                s.particles.push({
                  x: arr.x,
                  y: arr.y,
                  vx: (Math.random() - 0.5) * 50,
                  vy: -20 - Math.random() * 20,
                  alpha: 0.9,
                  life: 0,
                  maxLife: 0.5,
                  size: 3,
                  color: "#38BDF8",
                  type: "sparkle"
                });
              }
              s.phantomArrows.splice(aIdx, 1);
            }
          }
        } else if (!s.isInFalseReality && s.phantomKnights.length > 0) {
          s.phantomKnights = [];
          s.phantomArrows = [];
          s.phantomLegionActiveTimer = 0;
          s.phantomLegionCooldownTimer = 0;
        }

        // ====================================================================
        // 7. HAZARDS ENGINE (Swamp, Vines, Bats, Miasma)
        // ====================================================================
        if (s.gameState !== "VICTORY") {
          // Swamp Suffocation
          const isSwamp = currentTile && currentTile.terrain === "swamp" && currentTile.status !== "safe";
          if (isSwamp) {
            s.swampSinkTimer += dt;
            if (s.swampSinkTimer > 3.5) {
              s.isSunk = true;
              const sinkDmg = SWAMP_POISON_DPS * dt;
              s.hp -= sinkDmg;
              s.stats.damageTaken += sinkDmg;
              s.isHurtFlicker = 0.15;
              spawnPoisonSmoke(s.playerX, s.playerY);

              if (Math.random() < 0.08) {
                gameAudio.playHurt();
              }

              s.lastPoisonLogTick += dt;
              if (s.lastPoisonLogTick > 3.0 && s.hp > 0) {
                s.lastPoisonLogTick = 0;
                addLog("DECAY", `Suffocating in deep swamp! Move to firm ground! (-22 HP/s). HP: ${Math.round(s.hp)}`, "danger");
              }

              if (s.hp <= 0) {
                s.hp = 0;
                s.targetX = null;
                s.gameState = "DECOMPOSING";
                s.dissolveTimer = 0;
                s.dissolveX = s.playerX;
                s.dissolveY = s.playerY;
                s.playerAnim = "dissolve";
                setGameState("DECOMPOSING");
                gameAudio.playDissolve();
                addLog("SIGNAL_LOST", "[SIGNAL_LOST] Vessel sunk and suffocated in the swamp. Reviving...", "danger");
              }
            }
          } else {
            s.swampSinkTimer = 0;
            s.isSunk = false;
          }

          // Violet Vines Gravitational Pull & Scratch
          const minTileSearch = Math.max(0, currentTileIndex - 4);
          const maxTileSearch = Math.min(NUM_TILES - 1, currentTileIndex + 4);
          for (let t = minTileSearch; t <= maxTileSearch; t++) {
            const tile = s.tiles[t];
            if (tile && tile.hazard === "vines" && tile.status !== "safe") {
              const vineX = t * TILE_SIZE + TILE_SIZE / 2;
              const dx = vineX - s.playerX;
              const dist = Math.abs(dx);

              if (dist < 192 && dist > 1) {
                const pullForce = Math.sign(dx) * Math.min(180, 2400 / Math.max(20, dist));
                s.playerX += pullForce * dt;

                if (dist < 22) {
                  const scratchDmg = VINE_SCRATCH_DPS * dt;
                  s.hp -= scratchDmg;
                  s.stats.damageTaken += scratchDmg;
                  s.isHurtFlicker = 0.15;
                  if (Math.random() < 0.05) gameAudio.playHurt();
                  if (s.hp <= 0) {
                    s.hp = 0;
                    s.targetX = null;
                    s.gameState = "DECOMPOSING";
                    s.dissolveTimer = 0;
                    s.dissolveX = s.playerX;
                    s.dissolveY = s.playerY;
                    s.playerAnim = "dissolve";
                    setGameState("DECOMPOSING");
                    gameAudio.playDissolve();
                    addLog("SIGNAL_LOST", "[SIGNAL_LOST] Entangled by violet thorns. Reviving...", "danger");
                  }
                }
              }
            }
          }

          // Bat Swarms
          if (currentTile && currentTile.status === "corrupt" && currentTile.layer === "plains") {
            s.batSwarmTimer -= dt;
            if (s.batSwarmTimer <= 0) {
              s.batSwarmTimer = 14.0 + Math.random() * 8.0;
              const dir = Math.random() < 0.5 ? 1 : -1;
              const startX = dir > 0 ? s.cameraX - 80 : s.cameraX + CANVAS_WIDTH + 80;
              const baseY = s.playerY - 85 + (Math.random() - 0.5) * 30;

              for (let b = 0; b < 4; b++) {
                s.bats.push({
                  id: `bat_${Date.now()}_${b}`,
                  x: startX - dir * (b * 36 + Math.random() * 10),
                  y: baseY,
                  vx: dir * 280,
                  baseY,
                  waveOffset: b * 0.85,
                  waveSpeed: 4.8 + Math.random() * 0.6,
                  hasHitPlayer: false,
                  wingFrame: 0,
                  wingTimer: 0
                });
              }
              gameAudio.playBatSwoosh();
              addLog("DECAY", "A swarm of shadow bats swoops through the canopy!", "warning");
            }
          }

          // Update bats
          for (let i = s.bats.length - 1; i >= 0; i--) {
            const bat = s.bats[i];
            bat.x += bat.vx * dt;
            bat.y = bat.baseY + Math.sin(now * 0.005 * bat.waveSpeed + bat.waveOffset) * 28;
            bat.wingTimer += dt;
            if (bat.wingTimer > 0.07) {
              bat.wingTimer = 0;
              bat.wingFrame = (bat.wingFrame + 1) % 4;
            }

            if (!bat.hasHitPlayer && s.hp > 0) {
              if (Math.abs(bat.x - s.playerX) < 28 && Math.abs(bat.y - (s.playerY - 24)) < 30) {
                bat.hasHitPlayer = true;
                s.hp = Math.max(0, s.hp - 25);
                s.stats.damageTaken += 25;
                s.isHurtFlicker = 0.22;
                gameAudio.playBatSwoosh();
                spawnFloatingText(s.playerX, s.playerY - 50, "-25 HP 🦇", "#F43F5E");
                addLog("DECAY", `Shadow bat clawed Princess! (-25 HP). HP: ${Math.round(s.hp)}`, "danger");

                if (s.hp <= 0) {
                  s.hp = 0;
                  s.targetX = null;
                  s.gameState = "DECOMPOSING";
                  s.dissolveTimer = 0;
                  s.dissolveX = s.playerX;
                  s.dissolveY = s.playerY;
                  s.playerAnim = "dissolve";
                  setGameState("DECOMPOSING");
                  gameAudio.playDissolve();
                  addLog("SIGNAL_LOST", "[SIGNAL_LOST] Overwhelmed by bat swarm. Reviving...", "danger");
                }
              }
            }

            if (bat.x < s.cameraX - 160 || bat.x > s.cameraX + CANVAS_WIDTH + 160) {
              s.bats.splice(i, 1);
            }
          }

          // Corrupt Miasma Poison
          if (currentTile && currentTile.status === "corrupt" && !s.isSunk) {
            const dmg = POISON_DPS * dt;
            s.hp -= dmg;
            s.stats.damageTaken += dmg;
            s.isHurtFlicker = 0.15;
            spawnPoisonSmoke(s.playerX, s.playerY);

            if (Math.random() < 0.04) gameAudio.playHurt();

            s.lastPoisonLogTick += dt;
            if (s.lastPoisonLogTick > 4.0 && s.hp > 0) {
              s.lastPoisonLogTick = 0;
              addLog("DECAY", `Corrupted void miasma damaging vessel (-12 HP/s). Current HP: ${Math.round(s.hp)}/${Math.round(s.currentMaxHp)}`, "danger");
            }

            if (s.hp <= 0) {
              s.hp = 0;
              s.targetX = null;
              s.gameState = "DECOMPOSING";
              s.dissolveTimer = 0;
              s.dissolveX = s.playerX;
              s.dissolveY = s.playerY;
              s.playerAnim = "dissolve";
              setGameState("DECOMPOSING");
              gameAudio.playDissolve();
              addLog("SIGNAL_LOST", "[SIGNAL_LOST] Vessel consumed by the dark forest. You will revive...", "danger");
            }
          } else if (currentTile && currentTile.status === "safe") {
            if (s.hp < s.currentMaxHp) {
              s.hp = Math.min(s.currentMaxHp, s.hp + HEAL_HPS * dt);
            }
          }

          // False Reality Sanctuary Healing & Miasma Status (No Blood Drain in False Reality)
          if (s.isInFalseReality && (s.gameState === "PLAYING")) {
            s.falseRealityPulse += dt;
            const plantOnTile = s.plants.get(currentTileIndex) || s.plants.get(currentTileIndex - 1) || s.plants.get(currentTileIndex + 1);
            const isInSanctuary = Boolean(plantOnTile && !plantOnTile.isWithered && plantOnTile.stage >= 1);

            if (isInSanctuary) {
              if (s.hp < s.currentMaxHp) {
                s.hp = Math.min(s.currentMaxHp, s.hp + HEAL_HPS * dt);
              }
              if (Math.random() < 0.2) {
                s.particles.push({
                  x: s.playerX + (Math.random() - 0.5) * 24,
                  y: s.playerY - 10 - Math.random() * 25,
                  vx: (Math.random() - 0.5) * 10,
                  vy: -15 - Math.random() * 15,
                  alpha: 0.85,
                  life: 0,
                  maxLife: 0.9,
                  size: 3,
                  color: "#34D399",
                  type: "sparkle"
                });
              }
            }

            if (s.hp <= 0) {
              s.hp = 0;
              s.targetX = null;
              s.gameState = "DECOMPOSING";
              s.dissolveTimer = 0;
              s.dissolveX = s.playerX;
              s.dissolveY = s.playerY;
              s.playerAnim = "dissolve";
              s.phantomKnights = [];
              s.phantomArrows = [];
              s.phantomLegionActiveTimer = 0;
              s.phantomLegionCooldownTimer = 0;
              setGameState("DECOMPOSING");
              gameAudio.playDissolve();
              addLog("SIGNAL_LOST", "[SIGNAL_LOST] Vessel fell in the illusory dimension. Reviving in the true glade...", "danger");
            }
          }

          // Dynamic Portals Interaction
          for (let pIdx = s.activePortals.length - 1; pIdx >= 0; pIdx--) {
            const portal = s.activePortals[pIdx];
            if (portal.type !== "ancient_return") {
              portal.timer -= dt;
              if (portal.timer <= 0) {
                const px = portal.tileIndex * TILE_SIZE + 24;
                for (let k = 0; k < 12; k++) {
                  s.particles.push({
                    x: px + (Math.random() - 0.5) * 32,
                    y: (s.tiles[portal.tileIndex]?.elevationY ?? 410) - 20 + (Math.random() - 0.5) * 32,
                    vx: (Math.random() - 0.5) * 50,
                    vy: 10 + Math.random() * 30,
                    alpha: 0.85,
                    life: 0,
                    maxLife: 1.0,
                    size: 3 + Math.random() * 4,
                    color: portal.type === "false_door" ? "#A855F7" : "#38BDF8",
                    type: "smoke"
                  });
                }
                s.activePortals.splice(pIdx, 1);
                continue;
              }
            }

            const portalX = portal.tileIndex * TILE_SIZE + 24;
            if (Math.abs(s.playerX - portalX) < 28 && s.hp > 0) {
              if (portal.type === "real_exit") {
                s.gameState = "VICTORY";
                setGameState("VICTORY");
                gameAudio.playWin();
                s.tiles.forEach(tile => {
                  tile.status = "safe";
                  tile.terrain = "grass";
                  tile.hazard = "none";
                  tile.purifyFrame = 0;
                  tile.purifyTimer = 0;
                });
                s.bats = [];
                s.mountainGhosts = [];
                s.skeletons = [];
                s.phantomKnights = [];
                s.phantomArrows = [];
                s.swampSinkTimer = 0;
                s.isSunk = false;
                addLog("ESCAPE_SUCCESS", "[DAYLIGHT SANCTUARY] Radiant dawn breaks over all 3000 tiles! All shadows dissolved into eternal peace.", "magic");
                s.activePortals.splice(pIdx, 1);
                break;
              } else if (portal.type === "false_door") {
                s.isInFalseReality = true;
                s.falseRealityAnomaly = portal.anomalyType || "purple_sun";
                s.originPlayerTileBeforeFalseReality = Math.floor(s.playerX / TILE_SIZE);
                s.screenShakeTimer = 1.0;
                s.screenShakeIntensity = 10;
                gameAudio.playOakEarthquake();
                spawnFloatingText(s.playerX, s.playerY - 80, "⚠️ ENTERED ILLUSORY REALITY! (FALSE DAWN)", "#C084FC");

                // Spawn Phantom Legion Wave (10 to 20 knights, ±100 tiles away, homogeneous type)
                spawnPhantomLegionWave();

                addLog("FALSE_DAWN", `[ILLUSORY REALITY] You entered a false dawn! No miasma drain here, but a ghostly PHANTOM LEGION of ${s.phantomLegionType.toUpperCase()}S has appeared ±100 tiles away! Bloom a Bodhi Tree to escape!`, "danger");
                s.activePortals.splice(pIdx, 1);
                break;
              } else if (portal.type === "ancient_return") {
                s.isInFalseReality = false;
                s.phantomKnights = [];
                s.phantomArrows = [];
                s.phantomLegionActiveTimer = 0;
                s.phantomLegionCooldownTimer = 0;
                s.hp = Math.min(s.currentMaxHp, s.hp + 500);
                s.seeds += 6;
                s.stats.escapedFalseRealities = (s.stats.escapedFalseRealities || 0) + 1;
                s.screenShakeTimer = 0.8;
                s.screenShakeIntensity = 6;
                gameAudio.playWin();
                spawnFloatingText(s.playerX, s.playerY - 90, "✨ ESCAPED FALSE REALITY! (+500 HP, +6 SEEDS)", "#34D399");
                spawnSparkles(s.playerX, s.playerY - 30, 30);
                addLog("AWAKENING", "[SANCTUARY RESTORED] You stepped through the Bodhi Tree's portal of truth and broke the illusory dimension! Welcome back to reality.", "magic");
                s.activePortals.splice(pIdx, 1);
                break;
              }
            }
          }

          // Dynamic Portal Spawner (every 45s)
          if (!s.isInFalseReality) {
            s.portalSpawnTimer -= dt;
            if (s.portalSpawnTimer <= 0) {
              s.portalSpawnTimer = 45.0 + Math.random() * 20;
              if (s.activePortals.length < 3) {
                const dir = Math.random() < 0.5 ? 1 : -1;
                const offset = dir * (Math.floor(Math.random() * 25) + 20);
                const spawnTile = Math.max(10, Math.min(NUM_TILES - 11, currentTileIndex + offset));
                const isFake = Math.random() < 0.7;
                s.activePortals.push({
                  id: `portal_${Date.now()}`,
                  tileIndex: spawnTile,
                  type: isFake ? "false_door" : "real_exit",
                  timer: DOOR_LIFETIME,
                  maxTimer: DOOR_LIFETIME,
                  anomalyType: "purple_sun"
                });
                addLog("INFO", `A shimmering mystical door materialized in the distant forest (30s lifetime)...`, "magic");
              }
            }
          }

          // Win Condition Check (Tile 0 or Tile 3000)
          if (!s.isInFalseReality && ((currentTileIndex === 0 && s.playerX < 56) || (currentTileIndex === NUM_TILES - 1 && s.playerX > WORLD_WIDTH - 56))) {
            s.gameState = "VICTORY";
            setGameState("VICTORY");
            gameAudio.playWin();

            s.tiles.forEach(tile => {
              tile.status = "safe";
              tile.terrain = "grass";
              tile.hazard = "none";
              tile.purifyFrame = 0;
              tile.purifyTimer = 0;
            });
            s.bats = [];
            s.mountainGhosts = [];
            s.skeletons = [];
            s.swampSinkTimer = 0;
            s.isSunk = false;

            s.plants.forEach(plant => {
              if (plant.isWithered) {
                plant.isWithered = false;
                plant.stage = 4;
                plant.isBloomed = true;
              }
              if (plant.spokenAffirmations.length === 0) {
                plant.spokenAffirmations.push("Radiant sunlight fills this ancient land.");
              }
            });

            addLog("ESCAPE_SUCCESS", "[DAYLIGHT SANCTUARY] Radiant dawn breaks over all 3000 tiles! All shadows, swamps, and thorns have dissolved into eternal peace.", "magic");
          }
        }

        setHp(Math.round(s.hp));
        setIsInFalseReality(s.isInFalseReality);

        // Smooth Camera Follow
        const targetCamX = s.playerX - CANVAS_WIDTH / 2;
        s.cameraX += (targetCamX - s.cameraX) * 0.1;
        s.cameraX = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_WIDTH, s.cameraX));

      } else if (s.gameState === "DECOMPOSING") {
        s.dissolveTimer += dt;
        
        if (Math.random() < 0.6) {
          s.particles.push({
            x: s.dissolveX + (Math.random() - 0.5) * 32,
            y: GROUND_Y - 20 + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 20,
            vy: 20 + Math.random() * 30,
            alpha: 0.8,
            life: 0,
            maxLife: 0.9,
            size: 4 + Math.random() * 5,
            color: "#A855F7",
            type: "smoke"
          });
        }

        if (s.dissolveTimer >= 2.4) {
          s.gameState = "SPIRIT_RETURNING";
          s.orbX = s.dissolveX;
          s.orbY = GROUND_Y - 28;
          setGameState("SPIRIT_RETURNING");
        }

      } else if (s.gameState === "SPIRIT_RETURNING") {
        // Soul Orb travels toward Spawn Glade (Tile 150)
        const targetX = s.orbTargetX;
        const dx = targetX - s.orbX;
        const dist = Math.abs(dx);
        // Speed is directly proportional to distance: max(baseSpeed, dist * factor)
        // so that long distances (e.g. 50,000 - 150,000 px) return smoothly in ~1.8-2.5 seconds
        const baseSpeed = 560; // Minimum return speed px/s
        const dynamicSpeed = Math.max(baseSpeed, dist * 0.95);

        if (dist > 8) {
          const dir = Math.sign(dx);
          s.orbX += dir * Math.min(dist, dynamicSpeed * dt);
          s.orbY = (GROUND_Y - 40) + Math.sin(now * 0.006) * 12;
          spawnSoulTrail(s.orbX, s.orbY);
        } else {
          s.orbX = targetX;
          s.gameState = "RECONSTITUTING";
          s.reconstituteTimer = 0;
          s.playerX = targetX;
          setGameState("RECONSTITUTING");
          gameAudio.playRevive();
          spawnSparkles(targetX, GROUND_Y - 20, 30);
        }

        const targetCamX = s.orbX - CANVAS_WIDTH / 2;
        // Camera tracks closely with speed scaling so it never falls behind
        const camTrackingFactor = Math.min(1.0, 0.18 + (dynamicSpeed / 6000) * 0.5);
        s.cameraX += (targetCamX - s.cameraX) * camTrackingFactor;
        s.cameraX = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_WIDTH, s.cameraX));

      } else if (s.gameState === "RECONSTITUTING") {
        s.reconstituteTimer += dt;
        spawnSparkles(s.playerX, GROUND_Y - 20, 2);

        if (s.reconstituteTimer >= 1.6) {
          s.hp = BASE_MAX_HP;
          s.currentMaxHp = BASE_MAX_HP;
          s.giantTimeRemaining = 0;
          s.currentScale = 1.0;
          s.swampSinkTimer = 0;
          s.isSunk = false;
          s.seeds = Math.max(s.seeds, 4);
          s.playerAnim = "idle";
          s.gameState = "PLAYING";
          setHp(BASE_MAX_HP);
          setMaxHp(BASE_MAX_HP);
          setSeeds(s.seeds);
          setGameState("PLAYING");
          addLog("REVIVED", "[REVIVED] Safe Glade at Tile 150 restored your spirit. Proceed on your journey.", "magic");
        }

        const targetCamX = s.playerX - CANVAS_WIDTH / 2;
        s.cameraX += (targetCamX - s.cameraX) * 0.1;
        s.cameraX = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_WIDTH, s.cameraX));
      }

      // ====================================================================
      // FLOATING TREE WHISPERS PARTICLE EMITTER (When Princess near <= 2 tiles or during Victory)
      // ====================================================================
      const currentPrincessTile = Math.floor(s.playerX / TILE_SIZE);
      s.plants.forEach(plant => {
        const isNear = Math.abs(plant.tileIndex - currentPrincessTile) <= 2;
        const shouldWhisper = (isNear || s.gameState === "VICTORY") && !plant.isWithered && plant.spokenAffirmations.length > 0;

        if (shouldWhisper) {
          plant.whisperTimer = (plant.whisperTimer || 0) - dt;
          if (plant.whisperTimer <= 0) {
            plant.whisperTimer = s.gameState === "VICTORY" ? (1.5 + Math.random() * 2.0) : (2.5 + Math.random() * 2.5);
            const whisperText = plant.spokenAffirmations[Math.floor(Math.random() * plant.spokenAffirmations.length)];
            const plantCenterX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;
            const plantTopY = GROUND_Y - (plant.seedType === "ancient_oak" && plant.isBloomed ? 120 : plant.isBloomed ? 80 : 40);

            s.particles.push({
              x: plantCenterX + (Math.random() - 0.5) * 20,
              y: plantTopY - 10 - Math.random() * 10,
              baseX: plantCenterX,
              driftPhase: Math.random() * Math.PI * 2,
              driftSpeed: 1.2 + Math.random() * 1.0,
              driftAmp: 12 + Math.random() * 12,
              vx: 0,
              vy: -16 - Math.random() * 6, // rises slowly into the sky (~16-22px/s)
              alpha: 0.01,
              life: 0,
              maxLife: 4.5 + Math.random() * 1.5,
              size: 13,
              color: plant.isBloomed ? "#FEF08A" : "#6EE7B7",
              type: "tree_whisper",
              text: whisperText
            });
          }
        }
      });

      // ====================================================================
      // DANDELION PARACHUTES IN FLIGHT UPDATES
      // ====================================================================
      for (let i = s.dandelionParachutes.length - 1; i >= 0; i--) {
        const para = s.dandelionParachutes[i];
        para.progress += dt / para.duration;
        const t = Math.min(1.0, para.progress);
        
        para.currentX = para.startX + (para.targetX - para.startX) * t + Math.sin(t * Math.PI * 4 + para.driftPhase) * 18;
        para.currentY = (para.startY * (1 - t) + para.targetY * t) - Math.sin(t * Math.PI) * 150;

        if (Math.random() < 0.25) {
          spawnSparkles(para.currentX, para.currentY, 1);
        }

        // Landed on distant tile! Germinate new Dandelion sprout
        if (para.progress >= 1.0) {
          const targetTile = para.targetTile;
          const existing = s.plants.get(targetTile);
          if (!existing || existing.isWithered) {
            const targetPoints = Math.floor(Math.random() * 21) + 10;
            const currentPoints = Math.max(1, Math.round(targetPoints * 0.25));
            s.plants.set(targetTile, {
              id: `dandelion_${targetTile}_${Date.now()}`,
              tileIndex: targetTile,
              seedType: "dandelion",
              currentPoints,
              targetPoints,
              stage: 1,
              isBloomed: false,
              isWithered: false,
              spokenAffirmations: ["A gentle wind carried me here."],
              whisperTimer: 2.0
            });
            spawnFloatingText(para.targetX, GROUND_Y - 35, `+Dandelion Sprout! 🌱 (${currentPoints}/${targetPoints} Pts)`, "#6EE7B7");
            spawnSparkles(para.targetX, GROUND_Y - 10, 16);
            addLog("BLOOM", `Parachute seed germinated at Tile ${targetTile}! [Plant Vitality: ${currentPoints}/${targetPoints} Pts] (Sprout Stage 1)`, "magic");
          }
          s.dandelionParachutes.splice(i, 1);
        }
      }

      // 2-Minute (120-Second) Word Frequency Decay Cooldown Timer
      s.decayCooldownTimer += dt;
      if (s.decayCooldownTimer >= FREQUENCY_RESET_INTERVAL) {
        s.recentWordFrequency.clear();
        s.decayCooldownTimer = 0;
        addLog("INFO", "[COOLDOWN_RESET] Word frequencies refreshed (2-minute cycle). Your affirmations regain full vitality (+8 to +24 Pts).", "magic");
      }

      // Universal Frame Tickers
      if (s.animTimer > 0) {
        s.animTimer -= dt;
        if (s.animTimer <= 0 && (s.gameState === "PLAYING" || s.gameState === "VICTORY")) {
          s.playerAnim = "idle";
        }
      }

      s.frameTick += dt;
      if (s.frameTick > 0.14) {
        s.frameTick = 0;
        s.frameIndex = (s.frameIndex + 1) % 16;
      }

      // Update Purifying Tiles
      s.tiles.forEach(t => {
        if (t.status === "purifying") {
          t.purifyTimer += dt;
          if (t.purifyTimer > 0.12) {
            t.purifyTimer = 0;
            t.purifyFrame += 1;
            if (t.purifyFrame >= 5) {
              t.status = "safe";
            }
          }
        }
      });

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          s.particles.splice(i, 1);
          continue;
        }

        if (p.type === "tree_whisper") {
          p.y += p.vy * dt;
          p.x = (p.baseX ?? p.x) + Math.sin(now * 0.002 * (p.driftSpeed ?? 1) + (p.driftPhase ?? 0)) * (p.driftAmp ?? 12);
          const lifeProgress = p.life / p.maxLife;
          p.alpha = Math.sin(lifeProgress * Math.PI); // smooth bell curve fade in and out
          if (Math.random() < 0.05) {
            spawnSparkles(p.x, p.y, 1);
          }
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.alpha = 1.0 - (p.life / p.maxLife);
          if (p.type === "burst_ring") {
            p.size += 180 * dt;
          } else if (p.type === "orange_drop") {
            p.vy += 180 * dt; // Gravity
          }
        }
      }

      // ====================================================================
      // 2. RENDERING CANVAS SCENE (WITH 100px VIEWPORT CULLING)
      // ====================================================================
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.imageSmoothingEnabled = false;

      // Camera shake translation
      ctx.save();
      if (s.screenShakeTimer > 0) {
        const shakeMag = s.screenShakeIntensity * (s.screenShakeTimer / 0.8);
        const shakeX = (Math.random() - 0.5) * shakeMag * 2;
        const shakeY = (Math.random() - 0.5) * shakeMag * 2;
        ctx.translate(shakeX, shakeY);
      }

      // Parallax Sky (Daylight vs Dark Sky vs False Reality Purple Sky)
      const isDaylight = s.gameState === "VICTORY";
      const isFalseReality = s.isInFalseReality;

      if (isFalseReality) {
        // Illusory False Reality: Ominous Violet Sky & Purple Sun
        const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        grad.addColorStop(0, "#1E0A38");
        grad.addColorStop(0.5, "#3B0764");
        grad.addColorStop(0.85, "#581C87");
        grad.addColorStop(1, "#7E22CE");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Purple Sun (Dị thường Mặt Trời Tím)
        const sunPulse = Math.sin(now * 0.005) * 4;
        const coronaGrad = ctx.createRadialGradient(CANVAS_WIDTH * 0.75, 75, 15, CANVAS_WIDTH * 0.75, 75, 65 + sunPulse);
        coronaGrad.addColorStop(0, "rgba(216, 180, 254, 0.95)");
        coronaGrad.addColorStop(0.4, "rgba(168, 85, 247, 0.5)");
        coronaGrad.addColorStop(1, "rgba(88, 28, 135, 0)");
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH * 0.75, 75, 65 + sunPulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FAF5FF";
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH * 0.75, 75, 34, 0, Math.PI * 2);
        ctx.fill();

        // Atmospheric Banner
        ctx.fillStyle = "rgba(192, 132, 252, 0.9)";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("⚠️ ILLUSORY REALITY: PURPLE SUN DRAIN ACTIVE - SEEK TREE SANCTUARY", CANVAS_WIDTH / 2, 24);
      } else {
        const skyImg = isDaylight ? (spritesRef.current["bg_layer_day_sky"] || spritesRef.current["bg_layer_sky"]) : spritesRef.current["bg_layer_sky"];
        
        if (skyImg && skyImg.complete && skyImg.naturalWidth > 0) {
          const skyOffset = (s.cameraX * 0.08) % CANVAS_WIDTH;
          ctx.drawImage(skyImg, -skyOffset, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          ctx.drawImage(skyImg, CANVAS_WIDTH - skyOffset, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else {
          if (isDaylight) {
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            grad.addColorStop(0, "#38BDF8");
            grad.addColorStop(0.5, "#7DD3FC");
            grad.addColorStop(0.85, "#BAE6FD");
            grad.addColorStop(1, "#FEF08A");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            // Radiant Sun
            ctx.fillStyle = "#FFFBEB";
            ctx.beginPath();
            ctx.arc(CANVAS_WIDTH * 0.75, 75, 40, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            grad.addColorStop(0, "#090D16");
            grad.addColorStop(0.6, "#15133C");
            grad.addColorStop(1, "#2D0A4E");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          }
        }
      }

      // Parallax Distant Trees
      const treesImg = isDaylight ? (spritesRef.current["bg_layer_day_trees"] || spritesRef.current["bg_layer_trees"]) : spritesRef.current["bg_layer_trees"];
      if (treesImg && treesImg.complete && treesImg.naturalWidth > 0) {
        const treeOffset = (s.cameraX * 0.3) % CANVAS_WIDTH;
        ctx.drawImage(treesImg, -treeOffset, GROUND_Y - 180, CANVAS_WIDTH, 180);
        ctx.drawImage(treesImg, CANVAS_WIDTH - treeOffset, GROUND_Y - 180, CANVAS_WIDTH, 180);
      }

      // ENTER CAMERA WORLD COORDINATES
      ctx.save();
      ctx.translate(-s.cameraX, 0);

      // VIEWPORT CULLING BOUNDS [-100px, +100px]
      const minVisibleTile = Math.max(0, Math.floor((s.cameraX - 100) / TILE_SIZE));
      const maxVisibleTile = Math.min(NUM_TILES - 1, Math.ceil((s.cameraX + CANVAS_WIDTH + 100) / TILE_SIZE));

      // Draw Ground Tiles & Hazards within Viewport
      const safeTileImg = spritesRef.current["tile_safe_grass"];
      const corruptTileImg = spritesRef.current["tile_corrupt_forest"];
      const purifySheetImg = spritesRef.current["tile_purifying"];

      for (let i = minVisibleTile; i <= maxVisibleTile; i++) {
        const t = s.tiles[i];
        if (!t) continue;

        const tileX = t.index * TILE_SIZE;
        const tileY = t.elevationY ?? 410;

        // 1. Tile Base Surface (In False Reality, corrupt tiles deceptively show grass, but anomalies remain)
        const appearSafe = t.status === "safe" || s.isInFalseReality;

        if (t.status === "purifying" && purifySheetImg && purifySheetImg.complete && purifySheetImg.naturalWidth > 0) {
          const frame = Math.min(4, t.purifyFrame);
          ctx.drawImage(purifySheetImg, frame * 32, 0, 32, 32, tileX, tileY, TILE_SIZE, TILE_SIZE);
        } else if (appearSafe && t.terrain !== "swamp") {
          if (safeTileImg && safeTileImg.complete && safeTileImg.naturalWidth > 0) {
            ctx.drawImage(safeTileImg, tileX, tileY, TILE_SIZE, TILE_SIZE);
          } else {
            ctx.fillStyle = s.isInFalseReality ? "#166534" : t.layer === "mountain" ? "#15803D" : "#15803D";
            ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = t.layer === "mountain" ? "#86EFAC" : "#4ADE80";
            ctx.fillRect(tileX, tileY, TILE_SIZE, 8);
          }
        } else {
          // Corrupt base
          if (t.terrain === "swamp") {
            // Swamp Tile (Murky bubbling toxic water)
            ctx.fillStyle = "#1B2A26";
            ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#0F766E";
            ctx.fillRect(tileX, tileY, TILE_SIZE, 6);

            // Water ripple & toxic bubbles
            const bubbleY = tileY + 4 + Math.sin(now * 0.006 + i * 2) * 3;
            ctx.fillStyle = "#2DD4BF";
            ctx.beginPath();
            ctx.arc(tileX + 16, bubbleY, 3, 0, Math.PI * 2);
            ctx.arc(tileX + 44, bubbleY + 2, 2.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            if (corruptTileImg && corruptTileImg.complete && corruptTileImg.naturalWidth > 0) {
              ctx.drawImage(corruptTileImg, tileX, tileY, TILE_SIZE, TILE_SIZE);
            } else {
              ctx.fillStyle = t.layer === "mountain" ? "#3B0764" : t.layer === "cavern" ? "#1E1B4B" : "#4C1D95";
              ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);
              ctx.fillStyle = "#A855F7";
              ctx.fillRect(tileX, tileY, TILE_SIZE, 6);
            }
          }
        }

        // Draw Multi-Tier Cliffs / Steps between adjacent tiles of different elevations
        if (i < NUM_TILES - 1) {
          const nextTile = s.tiles[i + 1];
          if (nextTile && nextTile.elevationY !== tileY) {
            const cliffTop = Math.min(tileY, nextTile.elevationY);
            const cliffBottom = Math.max(tileY, nextTile.elevationY);
            ctx.fillStyle = "#374151";
            ctx.fillRect(tileX + TILE_SIZE - 6, cliffTop, 12, cliffBottom - cliffTop + 32);
            ctx.fillStyle = "#6B7280";
            ctx.fillRect(tileX + TILE_SIZE - 4, cliffTop, 8, 4);
          }
        }

        // Draw Dynamic Cavern Roof & Hanging Stalactites for Cavern Layer
        if (t.layer === "cavern") {
          const cavernRoofY = Math.max(150, tileY - 145);
          // Dark rocky cavern ceiling solid mass
          ctx.fillStyle = "#0F172A";
          ctx.fillRect(tileX, 0, TILE_SIZE, cavernRoofY);
          ctx.fillStyle = "#1E293B";
          ctx.fillRect(tileX, cavernRoofY - 8, TILE_SIZE, 8);

          // Hanging jagged stalactites
          ctx.fillStyle = "#334155";
          ctx.beginPath();
          ctx.moveTo(tileX + 8, cavernRoofY);
          ctx.lineTo(tileX + 20, cavernRoofY + (i % 3 === 0 ? 36 : i % 2 === 0 ? 24 : 16));
          ctx.lineTo(tileX + 32, cavernRoofY);
          ctx.closePath();
          ctx.fill();

          if (i % 2 === 0) {
            ctx.fillStyle = "#475569";
            ctx.beginPath();
            ctx.moveTo(tileX + 36, cavernRoofY);
            ctx.lineTo(tileX + 48, cavernRoofY + 28);
            ctx.lineTo(tileX + 58, cavernRoofY);
            ctx.closePath();
            ctx.fill();
          }

          // Occasional ground stalagmites pointing up
          if (i % 7 === 0 && !t.hasBoulder) {
            ctx.fillStyle = "#334155";
            ctx.beginPath();
            ctx.moveTo(tileX + 16, tileY);
            ctx.lineTo(tileX + 26, tileY - 22);
            ctx.lineTo(tileX + 36, tileY);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Draw Solid Boulder (Tảng đá)
        if (t.hasBoulder) {
          const bX = tileX + 14;
          const bY = tileY - 38;
          ctx.save();
          // Shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
          ctx.beginPath();
          ctx.ellipse(bX + 18, tileY + 4, 20, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          // Granite Boulder Body
          const rockGrad = ctx.createRadialGradient(bX + 12, bY + 12, 4, bX + 18, bY + 19, 24);
          rockGrad.addColorStop(0, "#9CA3AF");
          rockGrad.addColorStop(0.6, "#4B5563");
          rockGrad.addColorStop(1, "#1F2937");
          ctx.fillStyle = rockGrad;
          ctx.beginPath();
          ctx.roundRect(bX, bY, 36, 38, [12, 14, 4, 4]);
          ctx.fill();

          // Mossy overgrown top
          ctx.fillStyle = t.status === "safe" ? "#4ADE80" : "#7E22CE";
          ctx.beginPath();
          ctx.roundRect(bX + 2, bY, 32, 7, 4);
          ctx.fill();

          // Stone fissure lines
          ctx.strokeStyle = "#111827";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(bX + 10, bY + 8);
          ctx.lineTo(bX + 18, bY + 22);
          ctx.lineTo(bX + 26, bY + 34);
          ctx.stroke();
          ctx.restore();
        }

        // Draw Sanctuary Light Dome for tiles with player's living plants
        const plantOnTile = s.plants.get(t.index);
        if (plantOnTile && !plantOnTile.isWithered && plantOnTile.stage >= 1) {
          ctx.save();
          const auraPulse = Math.sin(now * 0.006 + t.index) * 0.05 + 0.15;
          ctx.fillStyle = `rgba(52, 211, 153, ${auraPulse})`;
          ctx.strokeStyle = "rgba(110, 231, 183, 0.7)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(tileX + TILE_SIZE / 2, tileY, 44, Math.PI, 0);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // 2. Violet Blackberry Briar Obstacles (Bụi Cỏ Mâm Xôi Gai Tím)
        if (t.hazard === "vines" && t.status !== "safe") {
          const vineSprite = spritesRef.current["obstacle_vines"];
          const vineCenterX = tileX + TILE_SIZE / 2;
          const vFrame = (Math.floor(now * 0.0035 + i * 0.6) % 4);

          ctx.save();
          if (vineSprite && vineSprite.complete && vineSprite.naturalWidth > 0) {
            const frameW = vineSprite.naturalWidth / 4;
            const frameH = vineSprite.naturalHeight;
            // Draw thorny blackberry briar bush spanning the tile
            ctx.drawImage(vineSprite, vFrame * frameW, 0, frameW, frameH, tileX, tileY - 40, TILE_SIZE, 48);
          } else {
            ctx.fillStyle = "#581C87";
            ctx.fillRect(tileX + 2, tileY - 24, TILE_SIZE - 4, 24);
            ctx.fillStyle = "#C084FC";
            ctx.fillRect(tileX + 6, tileY - 18, TILE_SIZE - 12, 8);
          }

          // Dynamic thorny brambles grasping & whipping towards player when near
          const distToPlayer = Math.abs(vineCenterX - s.playerX);
          if (distToPlayer < 120 && Math.abs(tileY - s.playerY) < 60) {
            const pullAlpha = (1.0 - distToPlayer / 120) * 0.85;
            // Draw multiple chaotic grasping blackberry briar tendrils with barbs
            ctx.strokeStyle = `rgba(168, 85, 247, ${pullAlpha})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(vineCenterX - 12, tileY - 14);
            ctx.bezierCurveTo(
              vineCenterX - 6, tileY - 32,
              s.playerX + (i % 2 === 0 ? 8 : -8), s.playerY - 15,
              s.playerX, s.playerY - 18
            );
            ctx.stroke();

            ctx.strokeStyle = `rgba(232, 121, 249, ${pullAlpha * 0.9})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(vineCenterX + 14, tileY - 18);
            ctx.bezierCurveTo(
              vineCenterX + 4, tileY - 36,
              s.playerX - 6, s.playerY - 24,
              s.playerX, s.playerY - 20
            );
            ctx.stroke();

            // Toxic purple scratch sparks around player's feet
            if (distToPlayer < 36 && Math.random() < 0.4) {
              ctx.fillStyle = "#F472B6";
              ctx.beginPath();
              ctx.arc(s.playerX + (Math.random() - 0.5) * 16, s.playerY - 12 + (Math.random() - 0.5) * 12, 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // Soil Depth
        ctx.fillStyle = t.status === "safe" ? "#14532D" : t.terrain === "swamp" ? "#0F172A" : "#3B0764";
        ctx.fillRect(tileX, tileY + TILE_SIZE, TILE_SIZE, CANVAS_HEIGHT - (tileY + TILE_SIZE));

        // Tile Index number for easy navigation
        ctx.fillStyle = i === SPAWN_TILE ? "#FDE047" : "rgba(255, 255, 255, 0.3)";
        ctx.font = i === SPAWN_TILE ? "bold 11px monospace" : "10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${t.index}`, tileX + TILE_SIZE / 2, tileY + TILE_SIZE + 18);
      }

      // Draw World Edge Portals (Tile 0 and Tile 3000)
      const portalImg = spritesRef.current["exit_portal"];
      const portalFrame = s.frameIndex % 4;
      const portalFrameW = (portalImg && portalImg.naturalWidth > 0) ? portalImg.naturalWidth / 4 : 64;
      const portalFrameH = (portalImg && portalImg.naturalHeight > 0) ? portalImg.naturalHeight : 80;
      const portalDrawW = 64;
      const portalDrawH = 80;

      [0, NUM_TILES - 1].forEach(portalIndex => {
        const pTileY = s.tiles[portalIndex]?.elevationY ?? 410;
        const px = portalIndex * TILE_SIZE + (TILE_SIZE - portalDrawW) / 2;
        const py = pTileY - portalDrawH + 8;
        if (px >= s.cameraX - 100 && px <= s.cameraX + CANVAS_WIDTH + 100) {
          if (portalImg && portalImg.complete && portalImg.naturalWidth > 0) {
            ctx.drawImage(portalImg, portalFrame * portalFrameW, 0, portalFrameW, portalFrameH, px, py, portalDrawW, portalDrawH);
          } else {
            ctx.fillStyle = "#60A5FA";
            ctx.beginPath();
            ctx.ellipse(px + portalDrawW / 2, py + portalDrawH / 2, 24, 34, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = "#93C5FD";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🌟 WORLD EXIT", px + portalDrawW / 2, py - 8);
        }
      });

      // Draw Dynamic Active Portals (30s Lifetime & Phantasm Doors)
      s.activePortals.forEach(portal => {
        const pTileY = s.tiles[portal.tileIndex]?.elevationY ?? 410;
        const px = portal.tileIndex * TILE_SIZE + (TILE_SIZE - portalDrawW) / 2;
        const py = pTileY - portalDrawH + 8;
        if (px >= s.cameraX - 100 && px <= s.cameraX + CANVAS_WIDTH + 100) {
          if (portal.type === "ancient_return") {
            // Celestial Divine Bodhi Return Portal
            const beamGrad = ctx.createLinearGradient(px + portalDrawW / 2, 0, px + portalDrawW / 2, pTileY);
            beamGrad.addColorStop(0, "rgba(253, 224, 71, 0.95)");
            beamGrad.addColorStop(0.5, "rgba(52, 211, 153, 0.7)");
            beamGrad.addColorStop(1, "rgba(253, 224, 71, 0.1)");
            ctx.fillStyle = beamGrad;
            ctx.fillRect(px + 12, 0, 40, pTileY);

            // Ancient Portal Tree Gateway Sprite
            if (portalImg && portalImg.complete && portalImg.naturalWidth > 0) {
              ctx.drawImage(portalImg, portalFrame * portalFrameW, 0, portalFrameW, portalFrameH, px, py, portalDrawW, portalDrawH);
            }

            ctx.fillStyle = "#FDE047";
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("🌟 BODHI RETURN PORTAL", px + portalDrawW / 2, py - 18);
          } else {
            // Standard or False Door with 30s Countdown Ring
            if (portalImg && portalImg.complete && portalImg.naturalWidth > 0) {
              ctx.save();
              if (portal.type === "false_door") {
                // Purple void hue shift for false door
                ctx.filter = "hue-rotate(90deg) brightness(1.2)";
              }
              ctx.drawImage(portalImg, portalFrame * portalFrameW, 0, portalFrameW, portalFrameH, px, py, portalDrawW, portalDrawH);
              ctx.restore();
            } else {
              ctx.fillStyle = portal.type === "false_door" ? "#C084FC" : "#60A5FA";
              ctx.beginPath();
              ctx.ellipse(px + portalDrawW / 2, py + portalDrawH / 2, 20, 30, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            // 30-Second Countdown Halo
            const timeLeft = Math.max(0, portal.timer);
            const progress = timeLeft / portal.maxTimer;

            ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(px + portalDrawW / 2, py - 20, 11, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = timeLeft <= 5 ? "#EF4444" : "#FDE047";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(px + portalDrawW / 2, py - 20, 11, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = "#FDE047";
            ctx.font = "bold 9px monospace";
            ctx.textAlign = "center";
            ctx.fillText(`${Math.ceil(timeLeft)}s`, px + portalDrawW / 2, py - 17);

            ctx.fillStyle = portal.type === "false_door" ? "#C084FC" : "#93C5FD";
            ctx.font = "bold 10px sans-serif";
            ctx.fillText(portal.type === "false_door" ? "🚪 MYSTICAL DOOR" : "🚪 SHORTCUT DOOR", px + portalDrawW / 2, py - 34);
          }
        }
      });

      // Target Waypoint Indicator
      if (s.targetX !== null && (s.gameState === "PLAYING" || s.gameState === "VICTORY")) {
        const pulse = Math.sin(now * 0.01) * 3;
        const tx = s.targetX;
        const targetTileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(tx / TILE_SIZE)));
        const ty = s.tiles[targetTileIdx]?.elevationY ?? 410;

        ctx.save();
        ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 14 + pulse, 6 + pulse * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(253, 224, 71, 0.9)";
        ctx.beginPath();
        ctx.ellipse(tx, ty, 4, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        const beamGrad = ctx.createLinearGradient(tx, ty - 36, tx, ty);
        beamGrad.addColorStop(0, "rgba(253, 224, 71, 0)");
        beamGrad.addColorStop(1, "rgba(253, 224, 71, 0.6)");
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty - 36);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      }

      // Draw Plants on Tiles (Flora Diversity & Sacred Bodhi Trees)
      s.plants.forEach(plant => {
        const plantX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;
        if (plantX < s.cameraX - 240 || plantX > s.cameraX + CANVAS_WIDTH + 240) return;

        const plantY = s.tiles[plant.tileIndex]?.elevationY ?? 410;

        // 1. SACRED BODHI ANCIENT TREE (3 Tiles or 7-Tile Mega Bodhi)
        if (plant.seedType === "ancient_oak" && plant.isBloomed) {
          ctx.save();
          const isMega = Boolean(plant.isMegaBodhi);
          const bodhiImg = spritesRef.current["bodhi_tree_bloomed"];
          const bodhiFrame = Math.floor(now * 0.0016 + plant.tileIndex * 0.7) % 2;
          const swayAngle = Math.sin(now * 0.0016 + plant.tileIndex * 0.7) * (isMega ? 0.018 : 0.025);

          const w = isMega ? 256 : 160;
          const h = isMega ? 256 : 160;
          const yGroundOffset = isMega ? 16 : 10;

          // Divine Celestial Light Rays Streaming Down
          ctx.fillStyle = isMega ? "rgba(253, 224, 71, 0.22)" : "rgba(253, 224, 71, 0.15)";
          ctx.beginPath();
          ctx.moveTo(plantX - w * 0.25, plantY - h * 0.85);
          ctx.lineTo(plantX - w * 0.65, plantY);
          ctx.lineTo(plantX + w * 0.65, plantY);
          ctx.lineTo(plantX + w * 0.25, plantY - h * 0.85);
          ctx.closePath();
          ctx.fill();

          if (bodhiImg && bodhiImg.complete && bodhiImg.naturalWidth > 0) {
            const frameW = bodhiImg.naturalWidth / 2;
            const frameH = bodhiImg.naturalHeight;

            ctx.translate(plantX, plantY + yGroundOffset);
            ctx.rotate(swayAngle);
            ctx.drawImage(
              bodhiImg,
              bodhiFrame * frameW, 0, frameW, frameH,
              -w / 2, -h, w, h
            );
          } else {
            // Fallback silhouette
            const trunkW = isMega ? 68 : 44;
            const trunkH = isMega ? 120 : 80;
            const canopyW = isMega ? 210 : 96;
            const canopyH = isMega ? 140 : 68;
            ctx.fillStyle = "#78350F";
            ctx.fillRect(plantX - trunkW / 2, plantY - trunkH, trunkW, trunkH);
            ctx.fillStyle = "#34D399";
            ctx.beginPath();
            ctx.ellipse(plantX, plantY - trunkH - 20, canopyW, canopyH, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

        } else if (plant.seedType === "orange_tree" && plant.isBloomed) {
          // 2. ORANGE TREE BLOOM CANOPY
          ctx.save();
          ctx.fillStyle = "#78350F";
          ctx.fillRect(plantX - 12, plantY - 60, 24, 60);

          const orangeGrad = ctx.createRadialGradient(plantX, plantY - 70, 10, plantX, plantY - 70, 50);
          orangeGrad.addColorStop(0, "#4ADE80");
          orangeGrad.addColorStop(0.8, "#16A34A");
          orangeGrad.addColorStop(1, "#14532D");

          ctx.fillStyle = orangeGrad;
          ctx.beginPath();
          ctx.arc(plantX, plantY - 70, 46, 0, Math.PI * 2);
          ctx.fill();

          const orangeOffsets = [[-22, -80], [18, -85], [-10, -60], [24, -62], [-28, -55], [6, -92], [0, -72]];
          orangeOffsets.forEach(([ox, oy]) => {
            ctx.fillStyle = "#EA580C";
            ctx.beginPath();
            ctx.arc(plantX + ox, plantY + oy, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#FDBA74";
            ctx.beginPath();
            ctx.arc(plantX + ox - 1.5, plantY + oy - 1.5, 2, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();

        } else if (plant.seedType === "dandelion" && plant.isBloomed) {
          // 3. DANDELION BLOOM
          ctx.save();
          ctx.strokeStyle = "#22C55E";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(plantX, plantY);
          ctx.lineTo(plantX, plantY - 45);
          ctx.stroke();

          const danGrad = ctx.createRadialGradient(plantX, plantY - 50, 4, plantX, plantY - 50, 26);
          danGrad.addColorStop(0, "#FEF08A");
          danGrad.addColorStop(0.5, "#FFFFFF");
          danGrad.addColorStop(1, "rgba(255, 255, 255, 0.4)");

          ctx.fillStyle = danGrad;
          ctx.beginPath();
          ctx.arc(plantX, plantY - 50, 24, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          ctx.lineWidth = 1.5;
          for (let a = 0; a < 12; a++) {
            const angle = (a / 12) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(plantX, plantY - 50);
            ctx.lineTo(plantX + Math.cos(angle) * 28, plantY - 50 + Math.sin(angle) * 28);
            ctx.stroke();
          }
          ctx.restore();

        } else {
          // Standard Growth Stages
          if (plant.isWithered) {
            const plantImg = spritesRef.current["plant_withered"];
            if (plantImg && plantImg.complete && plantImg.naturalWidth > 0) {
              ctx.drawImage(plantImg, plantX - 24, plantY - 48, 48, 48);
            } else {
              ctx.fillStyle = "#78716C";
              ctx.beginPath();
              ctx.arc(plantX, plantY - 16, 12, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (plant.seedType === "ancient_oak") {
            // Dedicated Ancient Bodhi 5-stage growth spritesheet
            const oakImg = spritesRef.current["ancient_oak_stages"];
            const stageIdx = Math.min(4, Math.max(0, plant.stage));
            if (oakImg && oakImg.complete && oakImg.naturalWidth > 0) {
              ctx.drawImage(oakImg, stageIdx * 48, 0, 48, 48, plantX - 24, plantY - 48, 48, 48);
            } else {
              ctx.fillStyle = "#F59E0B";
              ctx.beginPath();
              ctx.arc(plantX, plantY - 16, 14, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            let plantImgKey = "plant_stage_0_seed";
            let drawWidth = 48;
            let drawHeight = 48;
            let offsetY = 48;

            if (plant.stage === 3) {
              plantImgKey = "plant_stage_3_bud";
            } else if (plant.stage === 2) {
              plantImgKey = "plant_stage_2_growing";
            } else if (plant.stage === 1) {
              plantImgKey = "plant_stage_1_sprout";
            } else {
              plantImgKey = "plant_stage_0_seed";
              drawWidth = 32;
              drawHeight = 32;
              offsetY = 32;
            }

            const plantImg = spritesRef.current[plantImgKey];
            if (plantImg && plantImg.complete && plantImg.naturalWidth > 0) {
              ctx.drawImage(plantImg, plantX - drawWidth / 2, plantY - offsetY, drawWidth, drawHeight);
            } else {
              ctx.fillStyle = "#22C55E";
              ctx.beginPath();
              ctx.arc(plantX, plantY - 16, 12, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Plant Vitality HUD Pill
        if (!plant.isWithered) {
          const typeIcon = plant.seedType === "dandelion" ? "🌼" : plant.isMegaBodhi ? "🌟" : plant.seedType === "ancient_oak" ? "🌳" : "🍊";
          const pillOffsetY = plant.isBloomed && plant.isMegaBodhi ? 210 : plant.isBloomed && plant.seedType === "ancient_oak" ? 170 : plant.isBloomed ? 85 : 55;

          const pillWidth = plant.isMegaBodhi ? 130 : 96;
          const pillHeight = 20;

          ctx.save();
          ctx.fillStyle = "rgba(10, 15, 30, 0.85)";
          ctx.beginPath();
          ctx.roundRect(plantX - pillWidth / 2, plantY - pillOffsetY, pillWidth, pillHeight, 10);
          ctx.fill();

          ctx.strokeStyle = plant.isMegaBodhi ? "#FDE047" : plant.isBloomed ? "rgba(244, 114, 182, 0.7)" : "rgba(253, 224, 71, 0.6)";
          ctx.lineWidth = plant.isMegaBodhi ? 2 : 1;
          ctx.stroke();

          ctx.fillStyle = plant.isMegaBodhi ? "#FDE047" : plant.isBloomed ? "#F472B6" : "#FDE047";
          ctx.font = "bold 10px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`${typeIcon} ${plant.isMegaBodhi ? "MEGA BODHI " : ""}${plant.currentPoints}/${plant.targetPoints} Pts`, plantX, plantY - pillOffsetY + 14);
          ctx.restore();
        }
      });

      // Draw Mountain Ghosts (Bóng Ma Núi)
      s.mountainGhosts.forEach(g => {
        ctx.save();
        const ghostPulse = Math.sin(now * 0.008) * 3;
        // Purple Ethereal Phantom Aura
        const gGrad = ctx.createRadialGradient(g.x, g.y, 4, g.x, g.y, 24 + ghostPulse);
        gGrad.addColorStop(0, "rgba(232, 121, 249, 0.95)");
        gGrad.addColorStop(0.5, "rgba(147, 51, 234, 0.6)");
        gGrad.addColorStop(1, "rgba(88, 28, 135, 0)");
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.arc(g.x, g.y, 24 + ghostPulse, 0, Math.PI * 2);
        ctx.fill();

        // Ghostly Robe & Face
        ctx.fillStyle = "#F3E8FF";
        ctx.beginPath();
        ctx.arc(g.x, g.y - 6, 12, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Crimson Eyes
        ctx.fillStyle = "#EF4444";
        ctx.fillRect(g.x - 4, g.y - 7, 3, 3);
        ctx.fillRect(g.x + 2, g.y - 7, 3, 3);

        // 30s Countdown Ring
        const timeLeft = Math.max(0, g.timer);
        ctx.fillStyle = "#F43F5E";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`👻 ${Math.ceil(timeLeft)}s`, g.x, g.y - 32);
        ctx.restore();
      });

      // Draw Cavern Sword Skeletons (Toán Bộ Xương Cầm Gươm)
      s.skeletons.forEach(sk => {
        ctx.save();
        const skX = sk.x;
        const skY = sk.y;

        // Bony Body & Skull
        ctx.fillStyle = "#F3F4F6";
        ctx.beginPath();
        ctx.arc(skX, skY - 36, 8, 0, Math.PI * 2); // Skull
        ctx.fill();

        // Glowing Red Eye Sockets
        ctx.fillStyle = "#EF4444";
        ctx.fillRect(skX - 3, skY - 38, 2, 2);
        ctx.fillRect(skX + 1, skY - 38, 2, 2);

        // Ribcage
        ctx.strokeStyle = "#E5E7EB";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(skX, skY - 28);
        ctx.lineTo(skX, skY - 14);
        ctx.stroke();

        // Iron Broadsword
        ctx.strokeStyle = "#94A3B8";
        ctx.lineWidth = 3;
        const swordSwing = Math.sin(now * 0.015) * 12;
        ctx.beginPath();
        ctx.moveTo(skX + 6, skY - 24);
        ctx.lineTo(skX + 22, skY - 34 + swordSwing);
        ctx.stroke();

        // Timer
        ctx.fillStyle = "#FBBF24";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`⚔️ ${Math.ceil(sk.timer)}s`, skX, skY - 48);
        ctx.restore();
      });

      // Draw Phantom Knight Legion (Binh Đoàn Kỵ Sĩ Ma in Illusory Reality)
      if (s.phantomKnights.length > 0) {
        s.phantomKnights.forEach(knight => {
          const kX = knight.x;
          const kY = knight.y;
          const inView = kX >= s.cameraX - 100 && kX <= s.cameraX + CANVAS_WIDTH + 100;
          if (!inView) return;

          ctx.save();
          // Ethereal purple ground shadow
          ctx.fillStyle = "rgba(147, 51, 234, 0.35)";
          ctx.beginPath();
          ctx.ellipse(kX, kY, 22, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          // Sprite Rendering (2x scale: 64x64 px)
          const spriteKey = knight.type === "archer" ? "phantom_archer" : knight.type === "shield" ? "phantom_shield" : "phantom_sword";
          const sprite = spritesRef.current[spriteKey];
          const frameIndex = knight.frameIndex % 4;

          ctx.save();
          ctx.translate(kX, kY);
          if (knight.facing === "right") {
            ctx.scale(-1, 1);
          }

          if (sprite && sprite.complete && sprite.naturalWidth > 0) {
            ctx.drawImage(sprite, frameIndex * 64, 0, 64, 64, -32, -60, 64, 64);
          } else {
            // High-detail fallback silhouette
            ctx.fillStyle = "#3B0764";
            ctx.fillRect(-16, -56, 32, 56);
            ctx.fillStyle = "#67E8F9";
            ctx.fillRect(-8, -48, 4, 3);
            ctx.fillRect(4, -48, 4, 3);
            if (knight.type === "shield") {
              ctx.fillStyle = "#FBBF24";
              ctx.fillRect(-22, -45, 10, 42);
            } else if (knight.type === "sword") {
              ctx.fillStyle = "#67E8F9";
              ctx.fillRect(16, -50, 4, 48);
            } else {
              ctx.fillStyle = "#A855F7";
              ctx.beginPath();
              ctx.arc(-18, -32, 16, Math.PI * 0.5, Math.PI * 1.5);
              ctx.stroke();
            }
          }
          ctx.restore();

          // Overhead Status & Type Badge
          const badgeColor = knight.type === "archer" ? "#38BDF8" : knight.type === "shield" ? "#FBBF24" : "#F43F5E";
          const badgeIcon = knight.type === "archer" ? "🏹 ARCHER" : knight.type === "shield" ? "🛡️ SHIELD" : "⚔️ SWORD";
          ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
          ctx.beginPath();
          ctx.roundRect(kX - 42, kY - 76, 84, 16, 8);
          ctx.fill();
          ctx.strokeStyle = badgeColor;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = badgeColor;
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.fillText(badgeIcon, kX, kY - 64);

          ctx.restore();
        });
      }

      // Draw Phantom Arrows
      if (s.phantomArrows.length > 0) {
        const arrowSprite = spritesRef.current["phantom_arrow"];
        s.phantomArrows.forEach(arr => {
          ctx.save();
          ctx.translate(arr.x, arr.y);
          if (arr.vx < 0) {
            ctx.scale(-1, 1);
          }
          if (arrowSprite && arrowSprite.complete && arrowSprite.naturalWidth > 0) {
            ctx.drawImage(arrowSprite, -16, -8, 32, 16);
          } else {
            ctx.fillStyle = "#38BDF8";
            ctx.fillRect(-12, -2, 24, 4);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(8, -3, 6, 6);
          }
          ctx.restore();
        });
      }

      // Draw Prince Davi (Hoàng Tử Davi - Bạn Đồng Hành)
      if (s.davi.isActive) {
        ctx.save();
        const daviX = s.davi.x;
        const daviY = s.davi.y;
        const daviW = 52;
        const daviH = 72;
        const daviDrawX = daviX - daviW / 2;
        const daviDrawY = daviY - daviH;

        // Lantern Warm Golden Ambient Glow
        const lanternGrad = ctx.createRadialGradient(
          daviX + (s.davi.facing === "right" ? 20 : -20), daviY - 26,
          4, daviX, daviY - 24, 64
        );
        lanternGrad.addColorStop(0, "rgba(254, 240, 138, 0.5)");
        lanternGrad.addColorStop(0.6, "rgba(245, 158, 11, 0.18)");
        lanternGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = lanternGrad;
        ctx.beginPath();
        ctx.arc(daviX, daviY - 24, 64, 0, Math.PI * 2);
        ctx.fill();

        // Draw Pixel Art Sprite — PNG with proper alpha transparency
        const daviSprite = spritesRef.current["prince_davi"];
        if (daviSprite && daviSprite.complete && daviSprite.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = 0.97;
          if (s.davi.facing === "left") {
            ctx.translate(daviX, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(daviSprite, -daviW / 2, daviDrawY, daviW, daviH);
          } else {
            ctx.drawImage(daviSprite, daviDrawX, daviDrawY, daviW, daviH);
          }
          ctx.restore();
        } else {
          // Fallback: Minimal Davi silhouette while sprite loads
          ctx.fillStyle = "#1E40AF";
          ctx.fillRect(daviDrawX + 8, daviDrawY + 22, 20, 26);
          ctx.fillStyle = "#FDE68A";
          ctx.beginPath();
          ctx.arc(daviX, daviDrawY + 14, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#78350F";
          ctx.beginPath();
          ctx.arc(daviX, daviDrawY + 10, 9, Math.PI, 0);
          ctx.fill();
        }

        // Name tag
        ctx.fillStyle = "#93C5FD";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.shadowColor = "#1e3a5f";
        ctx.shadowBlur = 4;
        ctx.fillText("👑 DAVI", daviX, daviDrawY - 8);
        ctx.restore();
      }

      // Draw Princess (With Jumping, Flying Dandelion, Giant Mode)
      if (s.gameState === "PLAYING" || s.gameState === "VICTORY") {
        let princessImgKey = "princess_idle";
        let frameCount = 4;
        if (s.flight.isFlying) {
          princessImgKey = "princess_pray";
          frameCount = 4;
        } else if (s.playerAnim === "walk") {
          princessImgKey = "princess_walk";
          frameCount = 6;
        } else if (s.playerAnim === "plant") {
          princessImgKey = "princess_plant";
          frameCount = 3;
        } else if (s.playerAnim === "pray") {
          princessImgKey = "princess_pray";
          frameCount = 4;
        } else if (s.playerAnim === "hurt") {
          princessImgKey = "princess_hurt";
          frameCount = 2;
        } else if (s.playerAnim === "win") {
          princessImgKey = "princess_win";
          frameCount = 4;
        }

        const princessImg = spritesRef.current[princessImgKey];
        const pFrame = s.frameIndex % frameCount;
        const scale = s.currentScale;
        const pWidth = 56 * scale;
        const pHeight = 56 * scale;
        const sinkOffset = s.isSunk ? 16 : 0;
        const pDrawX = s.playerX - pWidth / 2;
        const pDrawY = s.playerY - pHeight + sinkOffset;

        ctx.save();
        if (s.playerFacing === "left") {
          ctx.translate(s.playerX, 0);
          ctx.scale(-1, 1);
          ctx.translate(-s.playerX, 0);
        }

        // Dandelion Wind Flight Parachute above Princess
        if (s.flight.isFlying) {
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(s.playerX, pDrawY - 32, 26, Math.PI, 0);
          ctx.fill();

          ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(s.playerX - 22, pDrawY - 32);
          ctx.lineTo(s.playerX, pDrawY + 6);
          ctx.moveTo(s.playerX + 22, pDrawY - 32);
          ctx.lineTo(s.playerX, pDrawY + 6);
          ctx.stroke();
        }

        // Giant Mode Golden Glow Aura
        if (s.giantTimeRemaining > 0) {
          const auraGrad = ctx.createRadialGradient(s.playerX, pDrawY + pHeight / 2, 10, s.playerX, pDrawY + pHeight / 2, pWidth * 0.8);
          auraGrad.addColorStop(0, "rgba(254, 240, 138, 0.6)");
          auraGrad.addColorStop(0.6, "rgba(245, 158, 11, 0.3)");
          auraGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(s.playerX, pDrawY + pHeight / 2, pWidth * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }

        if (princessImg && princessImg.complete && princessImg.naturalWidth > 0) {
          ctx.drawImage(
            princessImg,
            pFrame * 32, 0, 32, 32,
            pDrawX, pDrawY, pWidth, pHeight
          );
        } else {
          ctx.fillStyle = "#EC4899";
          ctx.fillRect(pDrawX + 12 * scale, pDrawY + 12 * scale, 32 * scale, 44 * scale);
        }
        ctx.restore();

        // Action Floating Bubble near plant or soil
        const nearPlant = getPlantInReach();
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 1.5;
        const promptY = pDrawY - 32;

        if (!nearPlant) {
          const promptText = "🌱 [E/Space] Sow Seed | [↑/W] Jump";
          ctx.beginPath();
          ctx.roundRect(s.playerX - 105, promptY, 210, 24, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#FDE047";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(promptText, s.playerX, promptY + 16);
        } else if (!nearPlant.isBloomed && !nearPlant.isWithered) {
          const promptText = "💬 [CLI] Affirmation";
          ctx.beginPath();
          ctx.roundRect(s.playerX - 75, promptY, 150, 24, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#6EE7B7";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(promptText, s.playerX, promptY + 16);
        }
      } else if (s.gameState === "DECOMPOSING") {
        const dissolveImg = spritesRef.current["princess_dissolve"];
        const progress = Math.min(1.0, s.dissolveTimer / 2.4);
        const dissolveFrame = Math.min(7, Math.floor(progress * 8));
        const pWidth = 56;
        const pHeight = 56;
        const pDrawX = s.dissolveX - pWidth / 2;
        const pDrawY = GROUND_Y - pHeight;

        if (dissolveImg && dissolveImg.complete && dissolveImg.naturalWidth > 0) {
          ctx.drawImage(
            dissolveImg,
            dissolveFrame * 32, 0, 32, 32,
            pDrawX, pDrawY, pWidth, pHeight
          );
        }

        // Pulsing Golden Soul Orb coalescing in center
        if (progress > 0.4) {
          const orbProgress = (progress - 0.4) / 0.6;
          const orbY = GROUND_Y - 24;
          const grad = ctx.createRadialGradient(s.dissolveX, orbY, 2, s.dissolveX, orbY, 18 * orbProgress);
          grad.addColorStop(0, "#FFFFFF");
          grad.addColorStop(0.4, "#FDE047");
          grad.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.dissolveX, orbY, 18 * orbProgress, 0, Math.PI * 2);
          ctx.fill();
        }

      } else if (s.gameState === "SPIRIT_RETURNING") {
        // Draw Traveling Celestial Soul Orb
        ctx.save();
        const orbRadius = 22 + Math.sin(now * 0.015) * 4;
        const grad = ctx.createRadialGradient(s.orbX, s.orbY, 3, s.orbX, s.orbY, orbRadius);
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.3, "#FDE047");
        grad.addColorStop(0.7, "#F59E0B");
        grad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.orbX, s.orbY, orbRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FDE047";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("CELESTIAL SOUL ORB", s.orbX, s.orbY - 28);
        ctx.restore();

      } else if (s.gameState === "RECONSTITUTING") {
        const progress = Math.min(1.0, s.reconstituteTimer / 1.6);
        ctx.save();
        const beamGrad = ctx.createLinearGradient(s.playerX, 0, s.playerX, GROUND_Y);
        beamGrad.addColorStop(0, "rgba(253, 224, 71, 0.1)");
        beamGrad.addColorStop(0.7, "rgba(253, 224, 71, 0.4)");
        beamGrad.addColorStop(1, "rgba(255, 255, 255, 0.9)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(s.playerX - 24, 0, 48, GROUND_Y);

        const idleImg = spritesRef.current["princess_idle"];
        const pWidth = 56;
        const pHeight = 56;
        const pDrawX = s.playerX - pWidth / 2;
        const pDrawY = GROUND_Y - pHeight;

        ctx.globalAlpha = Math.min(1.0, progress);
        if (idleImg && idleImg.complete && idleImg.naturalWidth > 0) {
          ctx.drawImage(idleImg, 0, 0, 32, 32, pDrawX, pDrawY, pWidth, pHeight);
        }
        ctx.restore();
      }

      // ====================================================================
      // 8. FOREGROUND CANOPY OCCLUSION PASS (Grand Willow & Pine Trees)
      // ====================================================================
      for (let i = minVisibleTile; i <= maxVisibleTile; i++) {
        const t = s.tiles[i];
        if (t && t.hasForegroundTree) {
          const fX = t.index * TILE_SIZE + 4;
          const fY = t.elevationY ?? 410;
          const treeType = t.foregroundTreeType || "willow";
          ctx.save();

          // --- SPRITE-BASED PIXEL ART TREE RENDERING (2-State Swaying Spritesheet) ---
          const spriteKey = treeType === "willow" ? "tree_willow" : treeType === "pine_large" ? "tree_pine_large" : "tree_pine_small";
          const treeSprite = spritesRef.current[spriteKey];

          if (treeSprite && treeSprite.complete && treeSprite.naturalWidth > 0) {
            // Each tree is a 2-frame 32-bit pixel spritesheet (Frame 0 & Frame 1 sway states)
            const frameCount = 2;
            const frameW = treeSprite.naturalWidth / frameCount;
            const frameH = treeSprite.naturalHeight;
            const spriteAspect = frameH / frameW;

            // Sway frame alternates smoothly with tile-based phase offset
            const treeFrame = Math.floor(now * 0.0018 + i * 0.7) % frameCount;

            // Organic trunk pivot sway rotation
            const swayAngle = Math.sin(now * 0.0018 + i * 0.7) * 0.035;

            let w = 160;
            let h = w * spriteAspect;
            let yGroundOffset = 8;

            if (treeType === "willow") {
              w = 170;
              h = w * spriteAspect;
              yGroundOffset = 10;
            } else if (treeType === "pine_large") {
              w = 150;
              h = w * spriteAspect;
              yGroundOffset = 8;
            } else {
              w = 100;
              h = w * spriteAspect;
              yGroundOffset = 6;
            }

            ctx.globalAlpha = 0.98;
            // Translate to trunk base pivot point on ground
            ctx.translate(fX + 32, fY + yGroundOffset);
            ctx.rotate(swayAngle);
            ctx.drawImage(
              treeSprite,
              treeFrame * frameW, 0, frameW, frameH,
              -w / 2, -h, w, h
            );
          } else {
            // Fallback silhouette while sprite loads
            ctx.globalAlpha = 0.88;
            ctx.fillStyle = treeType === "willow" ? "#0F2415" : "#0A1A10";
            if (treeType === "willow") {
              ctx.beginPath();
              ctx.ellipse(fX + 24, fY - 140, 80, 120, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillRect(fX + 14, fY - 60, 20, 80);
            } else if (treeType === "pine_large") {
              ctx.beginPath();
              ctx.moveTo(fX + 24, fY - 220);
              ctx.lineTo(fX + 104, fY);
              ctx.lineTo(fX - 56, fY);
              ctx.closePath();
              ctx.fill();
              ctx.fillRect(fX + 16, fY, 16, 30);
            } else {
              ctx.beginPath();
              ctx.moveTo(fX + 12, fY - 180);
              ctx.lineTo(fX + 56, fY);
              ctx.lineTo(fX - 32, fY);
              ctx.closePath();
              ctx.fill();
            }
          }

          ctx.restore();
        }
      }

      // Draw Particles & Floating Tree Whispers in Canvas World Space
      s.particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

        if (p.type === "tree_whisper" && p.text) {
          // Floating Tree Whisper: Organic ethereal text rising into sky
          ctx.font = "italic 13px 'Georgia', serif, sans-serif";
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(253, 224, 71, 0.95)";
          ctx.shadowBlur = 10;
          ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
          ctx.lineWidth = 3.5;
          ctx.strokeText(`“${p.text}”`, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(`“${p.text}”`, p.x, p.y);
        } else if (p.type === "float_text" && p.text) {
          ctx.fillStyle = p.color;
          ctx.font = "bold 14px monospace";
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0,0,0,0.9)";
          ctx.shadowBlur = 4;
          ctx.fillText(p.text, p.x, p.y);
        } else if (p.type === "burst_ring") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.type === "smoke") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === "orange_drop") {
          ctx.fillStyle = "#F97316";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FEF08A";
          ctx.beginPath();
          ctx.arc(p.x - 1, p.y - 1, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      ctx.restore(); // Restore world translation
      ctx.restore(); // Restore shake translation

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [addLog, getPlantInReach, spawnPoisonSmoke, spawnSparkles, spawnSoulTrail, spawnFloatingText]);

  // Zone check for HUD
  const isSafeZone = gameState === "VICTORY" || (activeTileIndex >= 148 && activeTileIndex <= 152) || (stateRef.current.tiles[activeTileIndex]?.status === "safe");
  const currentTerrain = stateRef.current.tiles[activeTileIndex]?.terrain;
  const currentHazard = stateRef.current.tiles[activeTileIndex]?.hazard;

  return (
    <div className={`relative w-full ${inSplitView ? "h-full flex flex-col justify-between max-w-none rounded-none border-0 shadow-none" : "max-w-5xl mx-auto rounded-2xl border border-slate-800 shadow-2xl"} select-none font-sans text-slate-100 bg-slate-950 overflow-hidden`}>
      {/* ======================================================== */}
      {/* 1. TOP STATUS BAR (HUD)                                  */}
      {/* ======================================================== */}
      <div className={`flex flex-wrap items-center justify-between gap-2 ${inSplitView ? "p-2 text-xs" : "p-3 text-xs sm:text-sm"} bg-slate-900/95 backdrop-blur-md border-b border-slate-800 font-mono`}>
        {/* HP Bar (1000 HP Max Pool) */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800 shrink-0">
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${hp < 250 ? "text-rose-500 animate-pulse" : "text-rose-400"}`} fill="currentColor" />
          <span className="font-bold text-slate-300 text-[11px] sm:text-xs">HP:</span>
          <div className={`${inSplitView ? "w-16 sm:w-20" : "w-20 sm:w-28"} h-2 sm:h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700`}>
            <div 
              className={`h-full transition-all duration-200 ${
                giantTimeRemaining > 0
                  ? "bg-gradient-to-r from-amber-400 to-yellow-300 shadow-[0_0_10px_#FDE047]"
                  : hp > 500 ? "bg-gradient-to-r from-emerald-500 to-green-400" : hp > 250 ? "bg-gradient-to-r from-amber-500 to-yellow-400" : "bg-gradient-to-r from-rose-600 to-red-500"
              }`}
              style={{ width: `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%` }}
            />
          </div>
          <span className="font-bold text-slate-100 text-[11px] sm:text-xs">{Math.round(hp)}/{maxHp}</span>
        </div>

        {/* Seeds Inventory */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800 shrink-0">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          <span className="font-bold text-slate-300 text-[11px] sm:text-xs">SEEDS:</span>
          <span className="font-extrabold text-amber-300 text-sm sm:text-base">{seeds}</span>
        </div>

        {/* Sowing Random Seed Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800 text-[10px] sm:text-xs text-slate-300 font-bold shrink-0">
          <span className="text-amber-400">RANDOM SOW:</span>
          <span>40% 🌼 / 30% 🌳 / 30% 🍊</span>
        </div>

        {/* Giant Mode Active Banner */}
        {giantTimeRemaining > 0 && (
          <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/30 to-yellow-500/30 border border-yellow-400/70 px-2.5 py-1 rounded-xl text-[10px] sm:text-xs font-bold text-yellow-300 shadow-[0_0_12px_rgba(253,224,71,0.3)] animate-pulse shrink-0">
            <span>👑 GIANT MODE:</span>
            <span>{giantTimeRemaining.toFixed(1)}s</span>
          </div>
        )}

        {/* Zone Badge */}
        <div className={`flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 rounded-xl border font-bold text-[10px] sm:text-xs shrink-0 ${
          gameState === "VICTORY"
            ? "bg-amber-950/70 border-amber-500/50 text-amber-300"
            : isInFalseReality
            ? "bg-fuchsia-950/90 border-fuchsia-500/80 text-fuchsia-300 shadow-[0_0_12px_rgba(192,132,252,0.35)] animate-pulse"
            : isSafeZone 
            ? "bg-emerald-950/70 border-emerald-700/50 text-emerald-300"
            : currentTerrain === "swamp"
            ? "bg-teal-950/70 border-teal-700/50 text-teal-300"
            : currentHazard === "vines"
            ? "bg-purple-950/70 border-purple-700/50 text-purple-300"
            : "bg-indigo-950/70 border-indigo-700/50 text-indigo-300"
        }`}>
          {gameState === "VICTORY" ? (
            <Sun className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-400" />
          ) : isInFalseReality ? (
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-fuchsia-400" />
          ) : (
            <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          )}
          <span>
            {gameState === "VICTORY" 
              ? "DAYLIGHT SANCTUARY" 
              : isInFalseReality
              ? `🔮 ILLUSORY REALITY (${stateRef.current.phantomLegionType ? stateRef.current.phantomLegionType.toUpperCase() : "PHANTOM"}S)`
              : isSafeZone 
              ? "SAFE GLADE" 
              : currentTerrain === "swamp" 
              ? "MURKY SWAMP" 
              : currentHazard === "vines" 
              ? "PURPLE BRAMBLES" 
              : "CORRUPT VOID"}
          </span>
        </div>

        {/* Position */}
        <div className="hidden sm:flex items-center gap-1.5 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800 text-[11px] sm:text-xs shrink-0">
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">TILE:</span>
          <span className="font-bold text-cyan-300">{activeTileIndex}/3000</span>
        </div>

        {/* Audio Toggle & Reset */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              const muted = gameAudio.toggleMute();
              setIsMuted(muted);
            }}
            className="p-1 sm:p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition border border-slate-700"
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />}
          </button>

          <button
            onClick={restartGame}
            className="p-1 sm:p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition border border-slate-700"
            title="Reset World"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. 3000-TILE MINI MAP PROGRESS TRACK (MYSTERIOUS RADAR)  */}
      {/* ======================================================== */}
      <div className="w-full bg-slate-950 px-2 sm:px-3 py-1.5 border-b border-slate-800 font-mono text-[10px]">
        <div className="flex items-center justify-between text-slate-400 mb-1 px-1">
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            START GLADE (TILE 1500)
          </span>
          <span className="text-cyan-300 font-bold">
            FOREST DEPTH: TILE {activeTileIndex} / 3000
          </span>
        </div>
        <div 
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const targetTile = Math.floor(clickRatio * NUM_TILES);
            stateRef.current.targetX = targetTile * TILE_SIZE + TILE_SIZE / 2;
          }}
          className="relative w-full h-4 bg-slate-900 rounded-md border border-slate-800 overflow-hidden cursor-pointer flex items-center"
          title="Click to walk to tile"
        >
          {/* Tile Status Pixels (Subsampled across 3000 tiles) */}
          {stateRef.current.tiles.map((t, idx) => {
            if (idx % 15 !== 0 && idx !== 0 && idx !== 1500 && idx !== 3000) return null;
            const isPortal = idx === 0 || idx === 3000;
            const isGlade = idx >= 1495 && idx <= 1505;
            const plant = stateRef.current.plants.get(idx);

            let bg = "bg-purple-950";
            if (gameState === "VICTORY" || t.status === "safe") bg = "bg-emerald-600";
            else if (t.terrain === "swamp") bg = "bg-teal-900";
            else if (t.hazard === "vines") bg = "bg-fuchsia-800";
            if (plant && plant.isBloomed) bg = "bg-amber-400";

            return (
              <div
                key={idx}
                style={{ left: `${(idx / NUM_TILES) * 100}%` }}
                className={`absolute top-0 bottom-0 w-[2px] ${bg} ${isPortal ? "bg-cyan-400 w-[3px]" : ""} ${isGlade ? "bg-emerald-400" : ""}`}
              />
            );
          })}

          {/* Princess Position Marker Dot */}
          <div
            style={{ left: `${(activeTileIndex / NUM_TILES) * 100}%` }}
            className="absolute top-0 bottom-0 w-2.5 bg-yellow-300 border border-white rounded-full -translate-x-1/2 shadow-[0_0_8px_#FDE047] z-10 transition-all duration-75"
          />
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. MAIN GAME CANVAS (Point & Click Navigation)           */}
      {/* ======================================================== */}
      <div className={`relative w-full bg-black ${inSplitView ? "aspect-[16/9] sm:aspect-video shrink-0" : "aspect-video"} overflow-hidden`}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full block cursor-crosshair"
          style={{ imageRendering: "pixelated" }}
          onPointerDown={handleCanvasClick}
        />

        {/* Victory Celebration Header Banner with Restart Button */}
        {gameState === "VICTORY" && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/85 backdrop-blur-md border border-amber-400/60 rounded-2xl shadow-2xl p-3 flex items-center gap-3 z-20 animate-in fade-in slide-in-from-top-4 duration-500 max-w-xl">
            <Trophy className="w-8 h-8 text-yellow-300 shrink-0 animate-bounce" />
            <div className="text-left">
              <h2 className="text-sm sm:text-base font-black text-amber-300">DAYLIGHT SANCTUARY RESTORED!</h2>
              <p className="text-[11px] sm:text-xs text-slate-200">The 3000-tile forest is peaceful and bathed in warm sunshine. Walk freely across your thriving sanctuary!</p>
            </div>
            <button
              onClick={restartGame}
              className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-bold text-white rounded-xl shadow-lg transition flex items-center gap-1.5 text-xs shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESTART JOURNEY</span>
            </button>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 4. IN-GAME TERMINAL CONSOLE LOG STREAM                   */}
      {/* ======================================================== */}
      <div className="bg-slate-950 border-t border-slate-800 p-2 sm:p-2.5 font-mono text-xs">
        <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-900 text-[10px] sm:text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
            <TerminalIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>CONSOLE STREAM</span>
          </div>
          <span className="text-[10px] text-slate-500 hidden sm:inline">Freely type positive words &bull; Tap canvas to move &bull; Sown trees whisper your words</span>
        </div>

        <div 
          ref={logContainerRef}
          className={`${inSplitView ? "h-16 sm:h-20" : "h-20 sm:h-24"} overflow-y-auto space-y-1 pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-slate-950 text-[10px] sm:text-[11px]`}
        >
          {logs.map(log => {
            let tagColor = "text-cyan-400";
            let msgColor = "text-slate-300";

            if (log.type === "magic" || log.tag === "BLOOM" || log.tag === "REVIVED" || log.tag === "ESCAPE_SUCCESS" || log.tag === "GIANT" || log.tag === "WIND" || log.tag === "EARTHQUAKE" || log.tag === "SOWN") {
              tagColor = "text-emerald-400 font-bold";
              msgColor = "text-emerald-200";
            } else if (log.type === "danger" || log.tag === "SIGNAL_LOST" || log.tag === "WITHER") {
              tagColor = "text-rose-400 font-bold animate-pulse";
              msgColor = "text-rose-200";
            } else if (log.type === "warning") {
              tagColor = "text-amber-400";
              msgColor = "text-amber-200";
            } else if (log.tag === "ECHO") {
              tagColor = "text-yellow-400 font-bold";
              msgColor = "text-yellow-100";
            }

            return (
              <div key={log.id} className="leading-relaxed">
                <span className="text-slate-500 mr-1.5">[{log.time}]</span>
                <span className={`${tagColor} mr-1.5`}>[{log.tag}]</span>
                <span className={msgColor}>{log.message}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 5. TERMINAL BOTTOM INPUT DOCK & MINDFUL CLI              */}
      {/* ======================================================== */}
      <div className={`bg-slate-900/95 border-t border-slate-800 ${inSplitView ? "p-2 space-y-2" : "p-3 space-y-2.5"}`}>
        {/* Main Mindful Free Typing CLI Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAffirmation();
          }}
          className="flex items-center gap-1.5 sm:gap-2"
        >
          {/* Movement & Sowing Action Buttons */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                stateRef.current.targetX = null;
                stateRef.current.keys.left = true;
              }}
              onPointerUp={() => { stateRef.current.keys.left = false; }}
              onPointerLeave={() => { stateRef.current.keys.left = false; }}
              onPointerCancel={() => { stateRef.current.keys.left = false; }}
              className="p-2 sm:px-2.5 sm:py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-xl border border-slate-700 active:border-cyan-500 transition flex items-center justify-center select-none shadow-md"
              title="Move Left (A / ◄)"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                stateRef.current.targetX = null;
                stateRef.current.keys.right = true;
              }}
              onPointerUp={() => { stateRef.current.keys.right = false; }}
              onPointerLeave={() => { stateRef.current.keys.right = false; }}
              onPointerCancel={() => { stateRef.current.keys.right = false; }}
              className="p-2 sm:px-2.5 sm:py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-xl border border-slate-700 active:border-cyan-500 transition flex items-center justify-center select-none shadow-md"
              title="Move Right (D / ►)"
            >
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300" />
            </button>

            {/* Jump Button */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                if (stateRef.current.isGrounded && !stateRef.current.flight.isFlying && (stateRef.current.gameState === "PLAYING" || stateRef.current.gameState === "VICTORY")) {
                  stateRef.current.playerVy = -470;
                  stateRef.current.isGrounded = false;
                  stateRef.current.playerAnim = "plant";
                  gameAudio.playSparkle();
                }
              }}
              className="p-2 sm:px-2.5 sm:py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-xl border border-slate-700 active:border-cyan-500 transition flex items-center justify-center select-none shadow-md"
              title="Jump (W / ▲)"
            >
              <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
            </button>

            {/* Plant / Sow Seed Button */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handlePlantSeed();
              }}
              className="px-2.5 sm:px-3 py-2 bg-emerald-900/80 hover:bg-emerald-800 active:bg-emerald-700 text-emerald-200 font-bold rounded-xl border border-emerald-700 text-[11px] sm:text-xs transition flex items-center gap-1.5 shadow-md select-none"
              title="Sow Seed (Space / E)"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Sow Seed</span>
            </button>
          </div>

          {/* Thoughtful Text Input Field */}
          <div className="relative flex-1 flex items-center bg-slate-950 border border-slate-700 focus-within:border-emerald-500 rounded-xl overflow-hidden transition shadow-inner min-w-0">
            <span className="pl-2.5 sm:pl-3 text-[10px] sm:text-xs font-mono font-bold text-emerald-400 shrink-0 select-none">
              [AFFIRM_CLI] &gt;
            </span>
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your thoughtful, positive affirmation..."
              className="w-full px-2 sm:px-2.5 py-2 sm:py-2.5 bg-transparent text-slate-100 text-xs sm:text-sm font-mono focus:outline-none placeholder:text-slate-600"
            />
          </div>

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white text-xs sm:text-sm font-mono font-bold rounded-xl shadow-lg transition active:scale-95 shrink-0 border border-emerald-400/30"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">SEND</span>
          </button>
        </form>

        {/* Live Sentiment Evaluation Preview Pill & Decay Points Feedback */}
        <div className="flex items-center justify-between gap-1.5 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2">
            {liveSentiment ? (
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold text-[10px] sm:text-[11px] ${
                liveSentiment.category === "positive"
                  ? "bg-emerald-950/80 border-emerald-600 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                  : liveSentiment.category === "negative"
                  ? "bg-rose-950/80 border-rose-600 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.2)]"
                  : "bg-slate-800 border-slate-600 text-slate-300"
              }`}>
                {liveSentiment.category === "positive" && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />}
                {liveSentiment.category === "negative" && <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />}
                <span>
                  [{liveSentiment.score >= 0 ? `+${liveSentiment.score.toFixed(2)}` : liveSentiment.score.toFixed(2)} {liveSentiment.category.toUpperCase()}]
                </span>

                {/* Live Points Feedback with Dynamic Frequency Decay */}
                {liveSentiment.category === "positive" && (() => {
                  const words = extractSignificantWords(inputText);
                  const k = calculateRepetitionFactor(words, stateRef.current.recentWordFrequency);
                  const basePts = liveSentiment.basePoints || (liveSentiment.tier === "super_positive" ? 24 : 8);
                  const estPts = calculateAffirmationPoints(basePts, k);

                  if (k === 0 && liveSentiment.tier === "super_positive") {
                    return (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-800/90 text-emerald-100 text-[10px] font-extrabold border border-emerald-500">
                        [VITALITY BOOST +24 (SUPER POSITIVE)]
                      </span>
                    );
                  } else if (k === 0) {
                    return (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-800/90 text-emerald-100 text-[10px] font-extrabold border border-emerald-500">
                        [VITALITY BOOST +8]
                      </span>
                    );
                  } else {
                    return (
                      <span className="px-1.5 py-0.5 rounded bg-amber-900/90 text-amber-200 text-[10px] font-extrabold border border-amber-500">
                        [DIMINISHING RETURNS +{estPts} ({k}x repeated)]
                      </span>
                    );
                  }
                })()}

                <span className="text-[10px] text-slate-400 font-normal hidden lg:inline ml-1">
                  {liveSentiment.explanation}
                </span>
              </div>
            ) : (
              <div className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950 text-slate-500 text-[10px] sm:text-[11px]">
                [EVAL: WAITING FOR MINDFUL INPUT]
              </div>
            )}

            {/* Plant HUD Indicator for Plant in Reach */}
            {(() => {
              const plant = getPlantInReach();
              if (plant && !plant.isWithered) {
                return (
                  <div className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-700/60 text-cyan-300 text-[10px] font-bold">
                    [Plant Vitality: {plant.currentPoints}/{plant.targetPoints} Pts]
                  </div>
                );
              }
              return null;
            })()}
          </div>

          <span className="text-[10px] text-slate-500 hidden sm:inline">
            Speak encouragement, hope & love to nourish the flora 🌱
          </span>
        </div>
      </div>
    </div>
  );
}

export default EchoesOfBloomGame;
