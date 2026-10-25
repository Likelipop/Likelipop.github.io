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
  Shield, 
  Terminal as TerminalIcon, 
  Trophy, 
  Compass, 
  Sun,
  RefreshCw
} from "lucide-react";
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
export type TileTerrain = "grass" | "swamp" | "river_rapids" | "cave_moss" | "ice_snow" | "waterfall_pool";
export type HazardType = "none" | "vines" | "rapids_current" | "blizzard_chill";
export type SeedType = "dandelion" | "ancient_oak" | "orange_tree";
export type PortalType = "real_exit" | "false_door" | "ancient_return";
export type AnomalyType = "purple_sun" | "bat_swamp" | "blood_drain";
export type WorldLayer = "plains" | "mountain" | "cavern" | "waterfall_grove" | "son_doong" | "raging_river" | "snowy_mountain";

export interface DriftingLog {
  id: string;
  x: number;
  y: number;
  vx: number;
  width: number;
  height: number;
  sinkTimer: number;
  isSunk: boolean;
  bobPhase: number;
  wrapMinX?: number;
  wrapMaxX?: number;
}

export interface FloralBridge {
  id: string;
  startTile: number;
  endTile: number;
  startX: number;
  endX: number;
  y: number;
  flowersBloomed: boolean;
}

export interface AncientBrazier {
  id: string;
  tileIndex: number;
  x: number;
  y: number;
  isLit: boolean;
  flamePulse: number;
}

export interface SnowflakeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  swirl: number;
}

export interface WaterMistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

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
  isDoline?: boolean;
  isWaterfallCurtain?: boolean;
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
  anim: "idle" | "walk" | "attack" | "kiss" | "faint" | "spirit" | "jump" | "pray";
  animTimer: number;
  frameIndex: number;
  targetOffsetX: number;
  wobbleTimer: number;
  dialogueTimer: number;
  lastSpokenText?: string;
  attackCooldown: number;
  attackAnimTimer: number;
  kissCooldown: number;
  kissCount: number;
  kissAnimTimer: number;
  faintTimer: number;
  isDead: boolean;
  isSpirit: boolean;
  spiritAngle: number;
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

export type ThiefSpecies = "monkey" | "dog" | "fox";

export interface AnimalThief {
  id: string;
  species: ThiefSpecies;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  facing: "left" | "right";
  animTimer: number;
  frameIndex: number;
  hasStolen: boolean;
  stolenCount: number;
  hopOffset: number;
  hopSpeed: number;
  speedMultiplier: number;
  tailWagOffset: number;
  sizeScale: number;
}

export interface EasternOracleVerse {
  title: string;
  verse: string;
  meaning: string;
}

export interface PlantData {
  id: string;
  tileIndex: number;
  seedType: SeedType;
  growthDuration: number; // Thời gian sinh trưởng tự nhiên: ngẫu nhiên 5.0s - 10.0s
  growthTimer: number; // Thời gian đã sinh trưởng (0 -> growthDuration)
  stage: number; // 0: hạt mầm, 1: nảy mầm, 2: cây con, 3: đơm nụ, 4: hoa nở rực rỡ, -1: héo úa
  isBloomed: boolean;
  isWithered: boolean;
  isMegaBodhi?: boolean;
  burstAnimFrame?: number;
  burstTimer?: number;
  oracleVerse?: EasternOracleVerse;
  whisperTimer?: number;
  lifespan?: number; // Tuổi thọ (giây) sau khi nở hoa (cho bồ công anh: random 10 - 20s)
  lifespanTimer?: number; // Thời gian đã sống sau khi nở hoa
}

// Danh sách các Quẻ Xăm Phương Đông Ẩn Dụ (Sấm thi / Linh xăm cổ truyền)
export const EASTERN_ORACLE_VERSES: EasternOracleVerse[] = [
  {
    title: "Quẻ Thượng Cát • Khô Mộc Phùng Xuân",
    verse: "Khô mộc phùng xuân hoa tự khai, Vân khai kiến nguyệt rạng non đài.",
    meaning: "Cây khô gặp tiết xuân đơm bông kết trái; mây mù tan hết vầng trăng sáng tỏ non sông."
  },
  {
    title: "Quẻ Đại Cát • Mai Hoa Nghinh Tuyết",
    verse: "Bảo kiếm phong tòng ma lệ xuất, Mai hoa hương tự khổ hàn lai.",
    meaning: "Gươm báu sắc bén nhờ rèn dũa; hoa mai ngát hương nhờ kiên cường vượt qua gió lạnh tuyết sương."
  },
  {
    title: "Quẻ Cát Tường • Liễu Ám Hoa Minh",
    verse: "Sơn trùng thủy phục nghi vô lộ, Liễu ám hoa minh hựu nhất thôn.",
    meaning: "Núi non sông nước ngỡ cùng đường bí lối; liễu biếc hoa hồng bỗng hé mở lối thôn làng an vui."
  },
  {
    title: "Quẻ An Nhiên • Tiêu Dao Thương Hải",
    verse: "Đằng vân giá vũ quá thương hải, Nhất tiếu trần gian vạn sự an.",
    meaning: "Cưỡi mây vượt gió qua biển lớn bao la; một nụ cười thanh thản giữa hồng trần xua tan muôn nỗi ưu phiền."
  },
  {
    title: "Quẻ Thượng Thượng • Tuyết Trúc Vươn Xa",
    verse: "Tuyết hàn xuất trúc tâm bất biến, Xuân chí hoa khai ý tự thành.",
    meaning: "Trời đông lạnh giá cành trúc vẫn kiên tâm đứng thẳng; xuân sang hoa nở mọi ước nguyện tự khắc viên thành."
  },
  {
    title: "Quẻ Thượng Cát • Thủy Đáo Cừ Thành",
    verse: "Thủy đáo cừ thành quang tự tại, Duyên sinh tịnh độ kết liên hoa.",
    meaning: "Nước chảy đủ sâu ắt thành sông lớn; duyên lành hội tụ đài sen tự khắc trổ hoa ngát hương."
  },
  {
    title: "Quẻ Hóa Hung Vi Cát • Tùy Cơ Ứng Biến",
    verse: "Ngộ biến tùng quyền tùy phong khởi, Hóa nguy vi an chiếu nhật quang.",
    meaning: "Gặp biến cố tùy cơ mà xoay chuyển; hóa giải hiểm nguy thành bình an dưới ánh mặt trời rạng rỡ."
  },
  {
    title: "Quẻ Kiên Định • Tùng Bách Ngạo Tuyết",
    verse: "Phong xuy bất tận tùng bách thúy, Tuế nguyệt trầm luân ngọc tự minh.",
    meaning: "Gió bão ngập trời tùng bách càng thêm xanh ngát; qua năm tháng thăng trầm viên ngọc quý càng sáng long lanh."
  },
  {
    title: "Quẻ Bao Dung • Hải Nạp Bách Xuyên",
    verse: "Hải nạp bách xuyên dung nãi đại, Tâm khoan vạn trượng phước tự lai.",
    meaning: "Biển lớn ôm trọn trăm ngàn dòng suối; lòng người rộng mở bao dung thì phúc đức tự khắc tìm về."
  },
  {
    title: "Quẻ Đắc Lộc • Thiện Tâm Vĩnh Cửu",
    verse: "Thiên địa vô tư sinh vạn vật, Thiện tâm thường tại đắc trường xuân.",
    meaning: "Đất trời vô tư nuôi dưỡng muôn loài sinh sôi; giữ trọn tâm thiện lương ắt hưởng trọn mùa xuân thanh bình."
  },
  {
    title: "Quẻ Khai Ngộ • Nhất Diệp Nhất Như Lai",
    verse: "Nhất hoa nhất diệp tri thiên địa, Vạn tượng thanh tân khởi phúc duyên.",
    meaning: "Một nhành hoa một phiến lá thấu tỏ lẽ đất trời; muôn cảnh sắc đổi mới đón nhận phước duyên đong đầy."
  },
  {
    title: "Quẻ Tái Sinh • Vạn Mộc Đón Xuân",
    verse: "Trầm chu trắc bạn thiên phàm quá, Bệnh thụ tiền đầu vạn mộc xuân.",
    meaning: "Bên chiếc thuyền chìm nghìn cánh buồm lướt gió; trước cây già khô cằn muôn chồi non đón xuân phục sinh."
  },
  {
    title: "Quẻ Tĩnh Lặng • Tĩnh Thủy Lưu Thâm",
    verse: "Tĩnh thủy lưu thâm hành viễn lộ, Trí giả an nhiên chuyển kiền khôn.",
    meaning: "Nước sâu tĩnh lặng chảy êm đềm đi xa vạn dặm; bậc trí giả an nhiên tĩnh lặng xoay chuyển càn khôn."
  },
  {
    title: "Quẻ Hóa Long • Cá Vượt Vũ Môn",
    verse: "Kim lân bản thị long môn khách, Nhất độ phong vân hóa cẩm long.",
    meaning: "Cá chép vàng vốn là khách của cửa rồng Vũ Môn; một phen gặp gió mây liền hóa rồng bay lượn trên mây xanh."
  },
  {
    title: "Quẻ Tịnh Thổ • Tâm An Vạn Sự An",
    verse: "Tâm an vạn sự tòng tâm định, Địa linh nhân kiệt phúc trùng trùng.",
    meaning: "Tâm an định thì muôn sự trên đời tự khắc hanh thông; đất lành chim đậu sinh sôi ngập tràn phước báu."
  },
  {
    title: "Quẻ Thượng Cát • Ngọc Xuất Lam Sơn",
    verse: "Ngọc tòng thạch xuất quang hoa hiển, Đạo tự gian nan hạnh phúc sinh.",
    meaning: "Ngọc quý ẩn trong đá thô mài giũa mới tỏa hào quang; vượt qua gian nan rèn luyện mới đạt được hạnh phúc vững bền."
  },
  {
    title: "Quẻ Hòa Khí • Xuân Phong Hóa Vũ",
    verse: "Xuân phong hóa vũ nhuận vạn vật, Hỷ khí nghinh tường chiếu thái hòa.",
    meaning: "Gió xuân hóa cơn mưa lành tưới mát muôn hoa cỏ; điềm lành mở lối chan hòa khắp cõi trần gian."
  },
  {
    title: "Quẻ Đắc Lộ • Quý Nhân Tương Trợ",
    verse: "Chí tại cao phong vô hiểm trở, Lộ thông tứ hải hữu quý nhân.",
    meaning: "Chí hướng vươn lên đỉnh núi cao chẳng ngại gập ghềnh; đường đi bốn biển ắt có quý nhân soi đường chỉ lối."
  },
  {
    title: "Quẻ Hoan Hỷ • Bộ Bộ Khai Hoa",
    verse: "Bộ bộ liên hoa tâm hoan hỷ, Tiêu dao thiên địa chuyển thanh tân.",
    meaning: "Mỗi bước đi nở đóa hoa sen lòng tràn đầy hoan hỷ; ung dung tự tại giữa đất trời đổi mới vạn sự."
  },
  {
    title: "Quẻ Thoái Bước • Hải Khoát Thiên Không",
    verse: "Nhẫn đắc nhất thời phong bình lãng, Thoái hậu nhất bộ hải khoát không.",
    meaning: "Nhẫn nại một thời gió yên sóng lặng; lùi lại một bước trời biển thênh thang rộng mở muôn lối đi."
  },
  {
    title: "Quẻ Minh Kính • Tâm Như Gương Sáng",
    verse: "Tâm như minh kính vô trần nhiễm, Khí tự hàm quang chiếu cẩm hà.",
    meaning: "Lòng trong sáng tựa gương soi không vướng bụi trần; khí chất tỏa sáng tựa ánh mây ngũ sắc rạng ngời."
  },
  {
    title: "Quẻ Trưởng Dưỡng • Thiện Căn Đơm Hoa",
    verse: "Thiện căn đắp bồi sinh huệ mạng, Trượng thừa thiên ý kết cát tường.",
    meaning: "Rễ thiện dày công vun đắp sinh trí tuệ sáng ngời; thuận theo ý trời gặt hái điềm lành cát tường như ý."
  },
  {
    title: "Quẻ Từ Bi • Hoa Khai Hóa Trần",
    verse: "Hoa khai kiến Phật tri không tịch, Tâm khởi từ bi chuyển hóa trần.",
    meaning: "Hoa sen nở ngộ miền tịch tịnh; lòng dấy niềm từ bi hóa giải muôn nỗi muộn phiền của nhân gian."
  },
  {
    title: "Quẻ Vọng Viễn • Tầm Nhìn Khoáng Đạt",
    verse: "Đăng cao vọng viễn khai tầm mắt, Thuận cảnh nghịch hành tự tại tâm.",
    meaning: "Lên cao nhìn xa trông rộng mở tầm mắt; cảnh thuận hay nghịch lòng vẫn an nhiên tự tại tiến bước."
  },
  {
    title: "Quẻ Diên Niên • An Lạc Tiên Cảnh",
    verse: "Nhất nhật thanh nhàn nhất nhật tiên, Tùy duyên tiêu sái hưởng thiên niên.",
    meaning: "Một ngày thanh thản thảnh thơi là một ngày thần tiên; tùy duyên tiêu sái hưởng trọn niềm an lạc nghìn năm."
  }
];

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
  tag: "INFO" | "ECHO" | "BLOOM" | "WITHER" | "DECAY" | "SIGNAL_LOST" | "REVIVED" | "ESCAPE_SUCCESS" | "SYSTEM" | "GIANT" | "WIND" | "EARTHQUAKE" | "SOWN" | "FALSE_DAWN" | "SANCTUARY" | "PORTAL_OPEN" | "AWAKENING" | "DAVI" | "PURIFY_MONSTER" | "SACRIFICE" | "WATERFALL" | "SON_DOONG" | "RIVER" | "BLIZZARD" | "ORACLE" | "THIEF_PACK" | "WORLD_TREE";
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

// Helper: Initialize Drifting Logs across all 6 Raging Rivers
export function createInitialDriftingLogs(): DriftingLog[] {
  const riverZones = [
    { idPrefix: "river_w1", startTile: 160, endTile: 225 },
    { idPrefix: "river_w2", startTile: 700, endTile: 765 },
    { idPrefix: "river_w3", startTile: 1250, endTile: 1315 },
    { idPrefix: "river_e1", startTile: 1740, endTile: 1805 },
    { idPrefix: "river_e2", startTile: 2270, endTile: 2335 },
    { idPrefix: "river_e3", startTile: 2830, endTile: 2895 }
  ];

  const logs: DriftingLog[] = [];
  riverZones.forEach(r => {
    const span = r.endTile - r.startTile;
    const wrapMinX = (r.startTile - 2) * TILE_SIZE;
    const wrapMaxX = (r.endTile + 2) * TILE_SIZE;

    logs.push(
      {
        id: `${r.idPrefix}_log1`,
        x: (r.startTile + Math.round(span * 0.25)) * TILE_SIZE,
        y: 428,
        vx: 36,
        width: 78,
        height: 18,
        sinkTimer: 2.2,
        isSunk: false,
        bobPhase: 0,
        wrapMinX,
        wrapMaxX
      },
      {
        id: `${r.idPrefix}_log2`,
        x: (r.startTile + Math.round(span * 0.55)) * TILE_SIZE,
        y: 428,
        vx: 42,
        width: 84,
        height: 18,
        sinkTimer: 2.2,
        isSunk: false,
        bobPhase: 1.2,
        wrapMinX,
        wrapMaxX
      },
      {
        id: `${r.idPrefix}_log3`,
        x: (r.startTile + Math.round(span * 0.85)) * TILE_SIZE,
        y: 428,
        vx: 38,
        width: 76,
        height: 18,
        sinkTimer: 2.2,
        isSunk: false,
        bobPhase: 2.4,
        wrapMinX,
        wrapMaxX
      }
    );
  });
  return logs;
}

// Helper: Initialize Ancient Hearth Braziers across all 5 Snowy Mountain ranges
export function createInitialBraziers(): AncientBrazier[] {
  const mountainZones = [
    { id: "mnt_w1", b1: 465, b2: 515 },
    { id: "mnt_w2", b1: 875, b2: 920 },
    { id: "mnt_e1", b1: 1630, b2: 1675 },
    { id: "mnt_e2", b1: 2150, b2: 2195 },
    { id: "mnt_e3", b1: 2550, b2: 2600 }
  ];

  const getBrazierY = (tileIdx: number) => {
    const snowZones = [
      { start: 440, end: 540, peak: 490 },
      { start: 850, end: 945, peak: 895 },
      { start: 1610, end: 1695, peak: 1650 },
      { start: 2130, end: 2215, peak: 2170 },
      { start: 2530, end: 2620, peak: 2575 }
    ];
    for (const sz of snowZones) {
      if (tileIdx >= sz.start && tileIdx <= sz.end) {
        const span = (sz.end - sz.start) / 2;
        const prog = Math.max(0, 1 - Math.abs(tileIdx - sz.peak) / span);
        return Math.round(410 - 135 * Math.sin(prog * Math.PI * 0.5));
      }
    }
    return 290;
  };

  const braziers: AncientBrazier[] = [];
  mountainZones.forEach(m => {
    const y1 = getBrazierY(m.b1);
    const y2 = getBrazierY(m.b2);
    braziers.push(
      {
        id: `${m.id}_brazier1`,
        tileIndex: m.b1,
        x: m.b1 * TILE_SIZE + 32,
        y: y1,
        isLit: true,
        flamePulse: 0
      },
      {
        id: `${m.id}_brazier2`,
        tileIndex: m.b2,
        x: m.b2 * TILE_SIZE + 32,
        y: y2,
        isLit: true,
        flamePulse: 1.5
      }
    );
  });
  return braziers;
}

// Procedural Deterministic Hazard & Multi-Tier World Generation across 3001 Tiles
export function generateInitialWorld(): WorldTile[] {
  const tiles: WorldTile[] = [];
  const safeOasisTiles = new Set([
    300, 301, 302, 600, 601, 602, 900, 901, 902, 1200, 1201, 1202,
    1800, 1801, 1802, 2100, 2101, 2102, 2400, 2401, 2402, 2700, 2701, 2702
  ]);

  function getLayerForTile(idx: number): {
    layer: WorldLayer;
    elevationY: number;
    isDoline?: boolean;
    isWaterfallPool?: boolean;
    isWaterfallCurtain?: boolean;
    isRapids?: boolean;
    isSnowy?: boolean;
  } {
    // ========================================================================
    // 🌳 1. CENTER SANCTUARY GLADE (Tiles 1440 - 1560): CLEAR & TRANQUIL
    // ========================================================================
    if (idx >= 1440 && idx <= 1560) {
      return { layer: "plains", elevationY: 410 };
    }

    // ========================================================================
    // 🌊 2. SACRED WATERFALL POOLS (6 Wonders across West & East)
    // ========================================================================
    const waterfallZones = [
      { start: 70, end: 115, curtainStart: 82, curtainEnd: 98 },
      { start: 590, end: 645, curtainStart: 605, curtainEnd: 625 },
      { start: 1140, end: 1195, curtainStart: 1155, curtainEnd: 1175 },
      { start: 1850, end: 1905, curtainStart: 1865, curtainEnd: 1885 },
      { start: 2410, end: 2465, curtainStart: 2425, curtainEnd: 2445 },
      { start: 2930, end: 2975, curtainStart: 2942, curtainEnd: 2962 }
    ];
    for (const wf of waterfallZones) {
      if (idx >= wf.start && idx <= wf.end) {
        const isCurtain = idx >= wf.curtainStart && idx <= wf.curtainEnd;
        return {
          layer: "waterfall_grove",
          elevationY: 418,
          isWaterfallPool: true,
          isWaterfallCurtain: isCurtain
        };
      }
    }

    // ========================================================================
    // 🪨 3. SƠN ĐOÒNG CAVERNS & SUNBEAM DOLINES (4 Grand Wonders)
    // ========================================================================
    const sonDoongZones = [
      { start: 280, end: 380, dolineStart: 315, dolineEnd: 345 },
      { start: 990, end: 1090, dolineStart: 1025, dolineEnd: 1055 },
      { start: 1950, end: 2050, dolineStart: 1985, dolineEnd: 2015 },
      { start: 2680, end: 2780, dolineStart: 2715, dolineEnd: 2745 }
    ];
    for (const sd of sonDoongZones) {
      if (idx >= sd.start && idx <= sd.end) {
        const t = (idx - sd.start) / (sd.end - sd.start);
        const depth = Math.sin(t * Math.PI);
        const elevationY = Math.round(410 + 55 * depth);
        const isDoline = idx >= sd.dolineStart && idx <= sd.dolineEnd;
        return { layer: "son_doong", elevationY, isDoline };
      }
    }

    // ========================================================================
    // 🌊 4. RAGING RIVER RAPIDS (6 Raging Rivers across West & East)
    // ========================================================================
    const rapidsZones = [
      { start: 160, end: 225 },
      { start: 700, end: 765 },
      { start: 1250, end: 1315 },
      { start: 1740, end: 1805 },
      { start: 2270, end: 2335 },
      { start: 2830, end: 2895 }
    ];
    for (const r of rapidsZones) {
      if (idx >= r.start && idx <= r.end) {
        return { layer: "raging_river", elevationY: 428, isRapids: true };
      }
    }

    // ========================================================================
    // ❄️ 5. SNOWY MOUNTAIN PEAKS & BLIZZARDS (5 Imposing Mountain Peaks)
    // ========================================================================
    const snowZones = [
      { start: 440, end: 540, peak: 490 },
      { start: 850, end: 945, peak: 895 },
      { start: 1610, end: 1695, peak: 1650 },
      { start: 2130, end: 2215, peak: 2170 },
      { start: 2530, end: 2620, peak: 2575 }
    ];
    for (const sz of snowZones) {
      if (idx >= sz.start && idx <= sz.end) {
        const span = (sz.end - sz.start) / 2;
        const prog = Math.max(0, 1 - Math.abs(idx - sz.peak) / span);
        const elevationY = Math.round(410 - 135 * Math.sin(prog * Math.PI * 0.5));
        return { layer: "snowy_mountain", elevationY, isSnowy: true };
      }
    }

    // ========================================================================
    // 🏔️ 6. NATURAL INTERMEDIATE MOUNTAINS & CAVERNS
    // ========================================================================
    const mountainZones = [
      { start: 20, end: 55, peak: 38 },
      { start: 390, end: 430, peak: 410 },
      { start: 780, end: 840, peak: 810 },
      { start: 1350, end: 1420, peak: 1385 },
      { start: 2065, end: 2120, peak: 2090 },
      { start: 2475, end: 2515, peak: 2495 }
    ];
    for (const m of mountainZones) {
      if (idx >= m.start && idx <= m.end) {
        const span = (m.end - m.start) / 2;
        const prog = Math.max(0, 1 - Math.abs(idx - m.peak) / span);
        const elevationY = Math.round(410 - 120 * Math.sin(prog * Math.PI * 0.5));
        return { layer: "mountain", elevationY };
      }
    }

    const cavernZones: { start: number; end: number; shape: "v" | "w" }[] = [
      { start: 650, end: 690, shape: "v" },
      { start: 1100, end: 1135, shape: "w" },
      { start: 1200, end: 1240, shape: "v" },
      { start: 1815, end: 1845, shape: "w" },
      { start: 2345, end: 2400, shape: "v" }
    ];
    for (const c of cavernZones) {
      if (idx >= c.start && idx <= c.end) {
        const t = (idx - c.start) / (c.end - c.start);
        let elevationY = 410;
        if (c.shape === "v") {
          const depth = Math.sin(t * Math.PI);
          elevationY = Math.round(410 + 70 * depth);
        } else {
          const depth = Math.pow(Math.sin(t * Math.PI * 2), 2);
          elevationY = Math.round(410 + 70 * depth);
        }
        return { layer: "cavern", elevationY };
      }
    }

    return { layer: "plains", elevationY: 410 };
  }

  for (let i = 0; i < NUM_TILES; i++) {
    const { layer, elevationY, isDoline, isWaterfallPool, isWaterfallCurtain, isRapids, isSnowy } = getLayerForTile(i);

    // Starting Safe Glade under Giant World Tree (Tiles 1440 to 1560) - CLEAR & TRANQUIL
    if (i >= 1440 && i <= 1560) {
      tiles.push({
        index: i,
        status: "safe",
        terrain: "grass",
        hazard: "none",
        layer: "plains",
        elevationY: 410,
        hasBoulder: false,
        hasForegroundTree: (i % 8 === 0 && Math.abs(i - 1500) > 4),
        foregroundTreeType: (i % 16 === 0) ? "willow" : "pine_large",
        isDoline: false,
        isWaterfallCurtain: false,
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
        isDoline: false,
        isWaterfallCurtain: false,
        purifyFrame: 0,
        purifyTimer: 0
      });
      continue;
    }

    // Natural Safe Oasis Pockets & Sơn Đoòng Sunbeam Doline Sanctuary
    if (safeOasisTiles.has(i) || isDoline) {
      tiles.push({
        index: i,
        status: "safe",
        terrain: isDoline ? "cave_moss" : "grass",
        hazard: "none",
        layer,
        elevationY,
        hasBoulder: false,
        hasForegroundTree: !isDoline && (i % 2 === 0),
        foregroundTreeType: (i % 3 === 0) ? "willow" : (i % 3 === 1) ? "pine_large" : "pine_small",
        isDoline,
        isWaterfallCurtain: false,
        purifyFrame: 0,
        purifyTimer: 0
      });
      continue;
    }

    // Progressive Hazard Density based on distance from Center Spawn (1500)
    const distFromSpawn = Math.abs(i - SPAWN_TILE);
    const densityRatio = Math.min(0.88, (distFromSpawn / SPAWN_TILE) * 0.75 + 0.12);

    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const rand1 = seed - Math.floor(seed);
    const rand2 = (seed * 3.14159) - Math.floor(seed * 3.14159);
    const rand3 = (seed * 7.1234) - Math.floor(seed * 7.1234);

    let terrain: TileTerrain = "grass";
    let hazard: HazardType = "none";

    // Terrain Assignment based on Biome
    if (isWaterfallPool) {
      terrain = "waterfall_pool";
      hazard = "none";
    } else if (isRapids) {
      terrain = "river_rapids";
      hazard = "rapids_current";
    } else if (isSnowy) {
      terrain = "ice_snow";
      hazard = "blizzard_chill";
    } else if (layer === "son_doong") {
      terrain = "cave_moss";
      if (rand2 < 0.2) hazard = "vines";
    } else if (rand1 < densityRatio * 0.38 && distFromSpawn > 12 && layer !== "mountain") {
      terrain = "swamp";
    } else if (rand2 < densityRatio * 0.34 && distFromSpawn > 10) {
      hazard = "vines";
    }

    // Boulders
    const hasBoulder = (rand1 > 0.76 && rand2 > 0.65 && terrain !== "swamp" && terrain !== "river_rapids" && terrain !== "waterfall_pool" && distFromSpawn > 8 && (i % 25 === 0 || i % 37 === 0));

    // Foreground Trees
    const hasForegroundTree = !hasBoulder && terrain !== "river_rapids" && terrain !== "waterfall_pool" && (rand3 > 0.76 && (i % 23 === 0 || i % 29 === 0 || i % 41 === 0));
    let foregroundTreeType: "willow" | "pine_large" | "pine_small" | undefined = undefined;
    if (hasForegroundTree) {
      const typeMod = Math.floor(rand1 * 3) % 3;
      foregroundTreeType = typeMod === 0 ? "willow" : typeMod === 1 ? "pine_large" : "pine_small";
    }

    tiles.push({
      index: i,
      status: isWaterfallPool ? "safe" : "corrupt",
      terrain,
      hazard,
      layer,
      elevationY,
      hasBoulder,
      boulderHeight: hasBoulder ? 38 : undefined,
      hasForegroundTree,
      foregroundTreeType,
      isDoline,
      isWaterfallCurtain,
      purifyFrame: 0,
      purifyTimer: 0
    });
  }
  return tiles;
}

// ====================================================================
// 32-BIT PIXEL ART PROCEDURAL MASTERPIECE RENDERERS
// ====================================================================

/**
 * 32-bit Pixel Art Cascading Waterfall & Sacred Pool
 * Features:
 * - Multi-tiered falling water curtain (3 speeds) with translucent depth
 * - Churning plunge pool foam with concentric expanding ripples
 * - Floating pixel lotus pads with blooming flowers
 * - Prismatic 5-band rainbow arc over waterfall spray with shimmer
 */
export function draw32BitWaterfall(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  i: number,
  now: number,
  isWaterfallCurtain: boolean
) {
  // 1. Deep Pool Bed (Rich 32-bit gradient with caustics)
  const poolGrad = ctx.createLinearGradient(tileX, tileY, tileX, tileY + TILE_SIZE);
  poolGrad.addColorStop(0, "#082F49");   // Deep abyss
  poolGrad.addColorStop(0.3, "#0369A1"); // Luminous azure
  poolGrad.addColorStop(0.7, "#0284C7"); // Sky blue
  poolGrad.addColorStop(1, "#075985");   // Ambient basin
  ctx.fillStyle = poolGrad;
  ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);

  // Pixel caustics lattice in water bed
  ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
  for (let cx = 4; cx < TILE_SIZE - 4; cx += 12) {
    const cy = tileY + 12 + Math.sin(now * 0.003 + (tileX + cx) * 0.1) * 6;
    ctx.fillRect(tileX + cx, cy, 8, 3);
  }

  // Floating Water Lily Pads (Bèo Hoa Sen Pixel 32-bit)
  if (i % 2 === 0) {
    const padBob = Math.sin(now * 0.004 + i) * 2;
    const padX = tileX + 14 + (i % 3) * 12;
    const padY = tileY + 18 + padBob;

    // Dark green pad base with cutout
    ctx.fillStyle = "#064E3B";
    ctx.fillRect(padX - 8, padY - 4, 16, 8);
    ctx.fillStyle = "#10B981";
    ctx.fillRect(padX - 7, padY - 3, 14, 6);
    ctx.fillStyle = "#6EE7B7"; // Rim highlight
    ctx.fillRect(padX - 5, padY - 3, 4, 2);

    // Lotus flower on pad
    if (i % 4 === 0) {
      ctx.fillStyle = "#F472B6";
      ctx.fillRect(padX - 2, padY - 6, 5, 4);
      ctx.fillStyle = "#FFF1F2";
      ctx.fillRect(padX - 1, padY - 7, 3, 3);
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(padX, padY - 5, 1, 1);
    }
  }

  // Surface water foam line
  ctx.fillStyle = "#38BDF8";
  ctx.fillRect(tileX, tileY, TILE_SIZE, 6);
  const waveY = tileY + 2 + Math.sin(now * 0.008 + i * 1.5) * 2.5;
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fillRect(tileX + 2, waveY, TILE_SIZE - 4, 2.5);

  // 2. Cascading Waterfall Curtains (Tiles 1510-1518 and 1562-1568)
  if (isWaterfallCurtain) {
    // Background translucent water curtain
    const fallGrad = ctx.createLinearGradient(tileX, 0, tileX, tileY);
    fallGrad.addColorStop(0, "rgba(14, 165, 233, 0.65)");
    fallGrad.addColorStop(0.4, "rgba(56, 189, 248, 0.85)");
    fallGrad.addColorStop(0.8, "rgba(224, 242, 254, 0.95)");
    fallGrad.addColorStop(1, "rgba(255, 255, 255, 0.95)");
    ctx.fillStyle = fallGrad;
    ctx.fillRect(tileX, 0, TILE_SIZE, tileY);

    // Layer 2: Fast-falling vertical stream lines (3 speeds)
    const speed1 = (now * 0.55) % tileY;
    const speed2 = (now * 0.85) % tileY;
    const speed3 = (now * 0.35) % tileY;

    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    for (let col = 0; col < 4; col++) {
      const colX = tileX + col * 15 + 3;
      const y1 = (speed1 + col * 28) % tileY;
      const y2 = (speed2 + col * 45) % tileY;
      const y3 = (speed3 + col * 18) % tileY;
      ctx.fillRect(colX, y1, 4, 22);
      ctx.fillRect(colX + 5, y2, 3, 30);
      ctx.fillRect(colX + 9, y3, 2, 16);
    }

    // Layer 3: Plunge Pool Foam Impact Zone
    const foamPulse = Math.sin(now * 0.012 + i) * 3;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(tileX + TILE_SIZE / 2, tileY, TILE_SIZE / 2 + 6, 8 + foamPulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(186, 230, 253, 0.8)";
    ctx.beginPath();
    ctx.ellipse(tileX + TILE_SIZE / 2, tileY + 4, TILE_SIZE / 2 + 12, 12 + foamPulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Splashing water beads
    ctx.fillStyle = "#FFFFFF";
    for (let s = 0; s < 5; s++) {
      const splashX = tileX + ((s * 13 + (now * 0.08)) % TILE_SIZE);
      const splashY = tileY - 8 - Math.abs(Math.sin(now * 0.01 + s * 1.5)) * 24;
      ctx.fillRect(splashX, splashY, 3, 3);
    }

    // Rising Water Mist Puffs
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    const mistY = tileY - 20 - ((now * 0.03 + i * 15) % 60);
    ctx.beginPath();
    ctx.arc(tileX + 24, mistY, 18, 0, Math.PI * 2);
    ctx.arc(tileX + 44, mistY - 6, 22, 0, Math.PI * 2);
    ctx.fill();

    // 3. Prismatic Rainbow Arc (At Center Waterfall Tiles 1514 & 1565)
    if (i === 1514 || i === 1565) {
      const rainbowShimmer = 0.38 + Math.sin(now * 0.005) * 0.1;
      const rainbowColors = [
        `rgba(244, 63, 94, ${rainbowShimmer})`,   // Rose Red
        `rgba(251, 191, 36, ${rainbowShimmer})`,  // Amber
        `rgba(34, 197, 94, ${rainbowShimmer})`,   // Emerald
        `rgba(56, 189, 248, ${rainbowShimmer})`,  // Cyan
        `rgba(168, 85, 247, ${rainbowShimmer})`,  // Purple
      ];

      for (let r = 0; r < rainbowColors.length; r++) {
        ctx.strokeStyle = rainbowColors[r];
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(tileX, tileY - 15, 120 + r * 5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    }
  }
}

/**
 * 32-bit Pixel Art Raging River Rapids & Drift Logs
 * Features:
 * - Churning azure-white rapids with multi-frequency foaming crests
 * - Horizontal streaming current lines rushing downstream
 * - Buoyant driftwood logs bobbing dynamically on current with wake foam
 * - Swaying river reeds along riverbanks
 */
export function draw32BitRiverRapids(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  i: number,
  now: number
) {
  // Deep river water gradient
  const riverGrad = ctx.createLinearGradient(tileX, tileY, tileX, tileY + TILE_SIZE);
  riverGrad.addColorStop(0, "#0C4A6E");
  riverGrad.addColorStop(0.35, "#0369A1");
  riverGrad.addColorStop(0.7, "#0284C7");
  riverGrad.addColorStop(1, "#075985");
  ctx.fillStyle = riverGrad;
  ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);

  // Fast current streaks rushing right
  const currentSpeed = (now * 0.45 + i * 16) % TILE_SIZE;
  ctx.fillStyle = "rgba(125, 211, 252, 0.45)";
  ctx.fillRect(tileX + currentSpeed, tileY + 12, 28, 2.5);
  ctx.fillRect(tileX + ((currentSpeed + 36) % TILE_SIZE), tileY + 24, 22, 2.5);

  // Animated Whitewater Wave Crests
  const wavePhase1 = now * 0.014 + i * 2.2;
  const wavePhase2 = now * 0.02 + i * 3.1;
  const waveH1 = Math.sin(wavePhase1) * 5;
  const waveH2 = Math.cos(wavePhase2) * 3;

  // Base wave ribbon
  ctx.fillStyle = "#0284C7";
  ctx.fillRect(tileX, tileY, TILE_SIZE, 8);

  // Churning whitewater crest
  ctx.fillStyle = "#E0F2FE";
  ctx.beginPath();
  ctx.moveTo(tileX, tileY + 4);
  ctx.quadraticCurveTo(tileX + 16, tileY + waveH1, tileX + 32, tileY + 4);
  ctx.quadraticCurveTo(tileX + 48, tileY - waveH2, tileX + 64, tileY + 4);
  ctx.lineTo(tileX + 64, tileY + 12);
  ctx.lineTo(tileX, tileY + 12);
  ctx.closePath();
  ctx.fill();

  // Pure white foam spray along crest
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(tileX + 10, tileY + waveH1 - 2, 14, 3);
  ctx.fillRect(tileX + 42, tileY - waveH2 - 2, 12, 3);

  // Driftwood Log (Bè Gỗ / Khúc Gỗ Trôi)
  if (i % 3 === 0) {
    const logBob = Math.sin(now * 0.007 + i * 2.5) * 3.5;
    const logX = tileX + 10;
    const logY = tileY + 14 + logBob;

    // Log Body (32-bit shaded timber bark)
    ctx.fillStyle = "#451A03"; // Dark shadow
    ctx.fillRect(logX, logY + 5, 44, 4);
    ctx.fillStyle = "#78350F"; // Main timber
    ctx.fillRect(logX, logY + 1, 44, 5);
    ctx.fillStyle = "#B45309"; // Top rim highlight
    ctx.fillRect(logX + 2, logY, 40, 2);

    // End cut ring of log
    ctx.fillStyle = "#92400E";
    ctx.fillRect(logX + 41, logY, 4, 9);
    ctx.fillStyle = "#D97706";
    ctx.fillRect(logX + 42, logY + 2, 2, 5);

    // Foaming V-wake around the log
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.fillRect(logX - 4, logY + 3, 4, 3);
    ctx.fillRect(logX + 45, logY + 4, 6, 2.5);
  }

  // Riverbank Reeds / Thảo Mộc Ven Sông (at edges)
  if (i % 2 === 0) {
    const reedSway = Math.sin(now * 0.006 + i) * 5;
    ctx.strokeStyle = "#16A34A";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tileX + 4, tileY + 6);
    ctx.quadraticCurveTo(tileX + 6 + reedSway, tileY - 10, tileX + 8 + reedSway * 1.4, tileY - 18);
    ctx.stroke();

    // Cattail head
    ctx.fillStyle = "#78350F";
    ctx.fillRect(tileX + 7 + reedSway * 1.4, tileY - 20, 3, 7);
  }
}

/**
 * 32-bit Pixel Art Sơn Đoòng Cavern Floor
 * Features:
 * - Subterranean limestone strata with velvety emerald moss
 * - Bioluminescent spore particles glowing and pulsing
 * - Ancient cavern ferns with detailed fronds
 */
export function draw32BitSonDoongCavernFloor(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  i: number,
  now: number
) {
  // Dark limestone cavern floor base
  const floorGrad = ctx.createLinearGradient(tileX, tileY, tileX, tileY + TILE_SIZE);
  floorGrad.addColorStop(0, "#064E3B");
  floorGrad.addColorStop(0.3, "#022C22");
  floorGrad.addColorStop(0.7, "#0F172A");
  floorGrad.addColorStop(1, "#020617");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);

  // Velvety Cave Moss Surface
  ctx.fillStyle = "#047857";
  ctx.fillRect(tileX, tileY, TILE_SIZE, 8);
  ctx.fillStyle = "#10B981";
  ctx.fillRect(tileX, tileY, TILE_SIZE, 4);

  // Bioluminescent Spore Sparkles (Bào tử dạ quang Sơn Đoòng)
  const sporePulse = Math.sin(now * 0.005 + i * 2) * 0.35 + 0.65;
  ctx.fillStyle = `rgba(110, 231, 183, ${sporePulse})`;
  ctx.beginPath();
  ctx.arc(tileX + 16, tileY + 12, 2.5, 0, Math.PI * 2);
  ctx.arc(tileX + 44, tileY + 16, 2, 0, Math.PI * 2);
  ctx.arc(tileX + 30, tileY + 24, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Cavern Ferns (Dương xỉ cổ đại trong lòng đất)
  if (i % 3 === 0) {
    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tileX + 50, tileY + 3);
    ctx.quadraticCurveTo(tileX + 56, tileY - 8, tileX + 60, tileY - 14);
    ctx.stroke();

    ctx.fillStyle = "#34D399";
    ctx.fillRect(tileX + 58, tileY - 14, 4, 3);
    ctx.fillRect(tileX + 55, tileY - 10, 3, 2.5);
  }
}

/**
 * 32-bit Pixel Art Sơn Đoòng Cavern Roof & Stalactites / Giếng Trời Doline
 * Features:
 * - 3D chiseled limestone ceiling with faceted highlights
 * - Hanging stalactites with animated water droplets dripping & splashing
 * - Bioluminescent crystal clusters with radial breathing glow
 * - Spectacular Volumetric God Rays & dancing golden dust motes for Doline
 */
export function draw32BitSonDoongCavernRoof(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  i: number,
  now: number,
  isDoline: boolean
) {
  const cavernRoofY = Math.max(140, tileY - 145);

  if (!isDoline) {
    // Solid 3D Chiseled Limestone Ceiling Mass
    const ceilingGrad = ctx.createLinearGradient(tileX, 0, tileX, cavernRoofY);
    ceilingGrad.addColorStop(0, "#020617");
    ceilingGrad.addColorStop(0.6, "#0F172A");
    ceilingGrad.addColorStop(1, "#1E293B");
    ctx.fillStyle = ceilingGrad;
    ctx.fillRect(tileX, 0, TILE_SIZE, cavernRoofY);

    // Chiseled Rock Facet Edge
    ctx.fillStyle = "#334155";
    ctx.fillRect(tileX, cavernRoofY - 10, TILE_SIZE, 10);
    ctx.fillStyle = "#475569";
    ctx.fillRect(tileX, cavernRoofY - 3, TILE_SIZE, 3);

    // 3D Hanging Stalactite Spikes
    const stalactiteLen = i % 3 === 0 ? 44 : i % 2 === 0 ? 30 : 20;
    const stalX = tileX + 16;

    // Shadow facet (right side)
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.moveTo(stalX + 8, cavernRoofY);
    ctx.lineTo(stalX + 8, cavernRoofY + stalactiteLen);
    ctx.lineTo(stalX + 16, cavernRoofY);
    ctx.closePath();
    ctx.fill();

    // Highlight facet (left side)
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(stalX, cavernRoofY);
    ctx.lineTo(stalX + 8, cavernRoofY + stalactiteLen);
    ctx.lineTo(stalX + 8, cavernRoofY);
    ctx.closePath();
    ctx.fill();

    // Tip highlight
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(stalX + 7, cavernRoofY + stalactiteLen - 2, 2, 2);

    // Bioluminescent Crystal Cluster at stalactite base
    if (i % 2 === 0) {
      const crystalColor = i % 4 === 0 ? "#C084FC" : "#22D3EE";
      ctx.fillStyle = crystalColor;
      ctx.beginPath();
      ctx.moveTo(stalX - 6, cavernRoofY);
      ctx.lineTo(stalX - 2, cavernRoofY + 12);
      ctx.lineTo(stalX + 2, cavernRoofY);
      ctx.closePath();
      ctx.fill();
    }

    // Animated Dripping Water Drop
    if (i % 3 === 0) {
      const dripProgress = ((now * 0.08 + i * 25) % 180);
      const dripY = cavernRoofY + stalactiteLen + dripProgress;
      if (dripY < tileY) {
        ctx.fillStyle = "#A5F3FC";
        ctx.fillRect(stalX + 7, dripY, 2.5, 4);
      } else {
        // Splash ripple when drop hits ground
        ctx.strokeStyle = "rgba(165, 243, 252, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(stalX + 8, tileY + 2, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else {
    // ☀️ SƠN ĐOÒNG DOLINE GIẾNG TRỜI: Volumetric God Rays
    const rayGrad = ctx.createLinearGradient(tileX - 40, 0, tileX + 40, tileY);
    rayGrad.addColorStop(0, "rgba(254, 240, 138, 0.55)");
    rayGrad.addColorStop(0.4, "rgba(253, 224, 71, 0.32)");
    rayGrad.addColorStop(0.85, "rgba(254, 240, 138, 0.12)");
    rayGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(tileX - 25, 0);
    ctx.lineTo(tileX + 45, 0);
    ctx.lineTo(tileX + 80, tileY);
    ctx.lineTo(tileX - 45, tileY);
    ctx.closePath();
    ctx.fill();

    // Golden dust motes dancing in the sunbeams
    for (let d = 0; d < 3; d++) {
      const moteX = tileX + ((d * 22 + (now * 0.02)) % TILE_SIZE);
      const moteY = ((now * 0.03 + d * 45) % tileY);
      const moteAlpha = Math.sin(now * 0.005 + d) * 0.4 + 0.6;
      ctx.fillStyle = `rgba(254, 240, 138, ${moteAlpha})`;
      ctx.fillRect(moteX, moteY, 2, 2);
    }
  }
}

/**
 * 32-bit Pixel Art Snowy Mountain & Glacial Peaks
 * Features:
 * - Chiseled blue-ice shelves with diagonal specular highlights and deep frost fissures
 * - Soft undulating snowdrifts with ambient blue shadows
 * - Animated drifting snow flurries and frost sparkles
 * - Ancient Stone Brazier with roaring 32-bit pixel flame and warm glow
 */
export function draw32BitSnowyMountain(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  i: number,
  now: number
) {
  // Glacial Ice & Permafrost Strata
  const iceGrad = ctx.createLinearGradient(tileX, tileY, tileX, tileY + TILE_SIZE);
  iceGrad.addColorStop(0, "#F8FAFC");   // Powdery snow
  iceGrad.addColorStop(0.2, "#E0F2FE"); // Frost rim
  iceGrad.addColorStop(0.6, "#38BDF8"); // Glacial cyan
  iceGrad.addColorStop(1, "#0284C7");   // Deep blue permafrost
  ctx.fillStyle = iceGrad;
  ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);

  // Diagonal Specular Ice Highlights
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.fillRect(tileX + 2, tileY + 1, TILE_SIZE - 4, 3);
  ctx.fillRect(tileX + 8, tileY + 6, 14, 2);
  ctx.fillRect(tileX + 32, tileY + 10, 18, 2);

  // Crystalline Diamond Glints (✦)
  if (i % 2 === 0) {
    const glintPulse = Math.sin(now * 0.008 + i * 3);
    if (glintPulse > 0.7) {
      const gx = tileX + 24;
      const gy = tileY + 5;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(gx - 2, gy, 5, 1);
      ctx.fillRect(gx, gy - 2, 1, 5);
    }
  }

  // Animated Drifting Snow Flurry
  const flurryX = (tileX + (now * 0.12 + i * 20)) % (TILE_SIZE * 2);
  const flurryY = tileY - 8 + Math.sin(now * 0.006 + i) * 6;
  ctx.fillStyle = "rgba(240, 249, 255, 0.85)";
  ctx.fillRect(flurryX, flurryY, 2.5, 2.5);

  // Ancient Stone Brazier with Roaring Fire (Đuốc Đá Cổ Xưa)
  if (i % 6 === 0) {
    const brazierX = tileX + 24;
    const brazierY = tileY;

    // Stone Pedestal
    ctx.fillStyle = "#334155";
    ctx.fillRect(brazierX - 8, brazierY - 14, 16, 14);
    ctx.fillStyle = "#475569";
    ctx.fillRect(brazierX - 6, brazierY - 12, 12, 10);
    ctx.fillStyle = "#64748B"; // Top rim
    ctx.fillRect(brazierX - 10, brazierY - 16, 20, 3);

    // Warm radial fire glow
    const fireFlicker = Math.sin(now * 0.02 + i) * 3;
    const glowGrad = ctx.createRadialGradient(brazierX, brazierY - 22, 4, brazierX, brazierY - 22, 28 + fireFlicker);
    glowGrad.addColorStop(0, "rgba(254, 240, 138, 0.45)");
    glowGrad.addColorStop(0.5, "rgba(249, 115, 22, 0.25)");
    glowGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(brazierX, brazierY - 22, 28 + fireFlicker, 0, Math.PI * 2);
    ctx.fill();

    // 32-Bit Animated Pixel Flame (3-color core)
    const flameH = 12 + Math.sin(now * 0.025 + i) * 3;
    // Outer crimson flame
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(brazierX - 6, brazierY - 16 - flameH, 12, flameH);
    // Mid orange flame
    ctx.fillStyle = "#F97316";
    ctx.fillRect(brazierX - 4, brazierY - 15 - flameH * 0.8, 8, flameH * 0.8);
    // Inner brilliant yellow core
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(brazierX - 2, brazierY - 14 - flameH * 0.5, 4, flameH * 0.5);

    // Rising fire ember
    const emberY = brazierY - 20 - ((now * 0.05 + i * 10) % 24);
    ctx.fillStyle = "#FDE047";
    ctx.fillRect(brazierX - 1 + Math.sin(now * 0.01) * 4, emberY, 2, 2);
  }
}

/**
 * 32-bit Pixel Art Multi-Tier Cliffs & Elevation Connectors
 * Features:
 * - Layered sedimentary bedrock strata with chiseled 32-bit bevels
 * - Overhanging moss cushions & cascading ivy vines (or icicles in snow)
 * - Eliminates all visual gaps/voids between different elevation steps
 */
export function draw32BitCliffs(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  nextElevationY: number,
  terrain: TileTerrain,
  now: number
) {
  const cliffTop = Math.min(tileY, nextElevationY);
  const cliffBottom = Math.max(tileY, nextElevationY);
  const cliffHeight = cliffBottom - cliffTop + 32;
  const isSnow = terrain === "ice_snow";

  const cliffWidth = 14;
  const cliffX = tileX + TILE_SIZE - 7;

  // Rock strata gradient
  const cliffGrad = ctx.createLinearGradient(cliffX, cliffTop, cliffX + cliffWidth, cliffBottom);
  if (isSnow) {
    cliffGrad.addColorStop(0, "#BAE6FD");
    cliffGrad.addColorStop(0.4, "#38BDF8");
    cliffGrad.addColorStop(1, "#0369A1");
  } else {
    cliffGrad.addColorStop(0, "#4B5563");
    cliffGrad.addColorStop(0.3, "#374151");
    cliffGrad.addColorStop(0.7, "#1F2937");
    cliffGrad.addColorStop(1, "#111827");
  }
  ctx.fillStyle = cliffGrad;
  ctx.fillRect(cliffX, cliffTop, cliffWidth, cliffHeight);

  // Horizontal Sedimentary Courses / Chiseled Brick Lines
  ctx.fillStyle = isSnow ? "rgba(255, 255, 255, 0.65)" : "rgba(156, 163, 175, 0.4)";
  for (let course = cliffTop; course < cliffBottom + 32; course += 12) {
    ctx.fillRect(cliffX, course, cliffWidth, 1.5);
  }

  // Top Ledge Bevel Highlight
  ctx.fillStyle = isSnow ? "#FFFFFF" : "#9CA3AF";
  ctx.fillRect(cliffX, cliffTop, cliffWidth, 3);

  // Hanging Ivy Vines or Icicles
  if (isSnow) {
    // Hanging Icicles
    ctx.fillStyle = "#E0F2FE";
    for (let ic = 0; ic < 3; ic++) {
      const icX = cliffX + ic * 4 + 1;
      const icLen = 6 + ((ic * 5) % 8);
      ctx.beginPath();
      ctx.moveTo(icX, cliffTop);
      ctx.lineTo(icX + 1.5, cliffTop + icLen);
      ctx.lineTo(icX + 3, cliffTop);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Cascading Moss / Ivy Tendrils
    ctx.fillStyle = "#15803D";
    ctx.fillRect(cliffX + 2, cliffTop, 4, 8);
    ctx.fillRect(cliffX + 7, cliffTop, 3, 12);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(cliffX + 3, cliffTop + 4, 2, 3);
    ctx.fillRect(cliffX + 8, cliffTop + 8, 2, 2.5);
  }
}

/**
 * 32-bit Pixel Art Swamp & Bioluminescent Miasma
 */
export function draw32BitSwamp(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  i: number,
  now: number
) {
  const swampGrad = ctx.createLinearGradient(tileX, tileY, tileX, tileY + TILE_SIZE);
  swampGrad.addColorStop(0, "#134E4A");
  swampGrad.addColorStop(0.4, "#042F2E");
  swampGrad.addColorStop(1, "#0A0A0A");
  ctx.fillStyle = swampGrad;
  ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);

  // Murky algae film
  ctx.fillStyle = "#115E59";
  ctx.fillRect(tileX, tileY, TILE_SIZE, 6);

  // Bubbling Swamp Gas Puffs
  const bubblePhase = now * 0.006 + i * 2.3;
  const bubbleY = tileY + 4 + Math.sin(bubblePhase) * 4;
  ctx.fillStyle = "#2DD4BF";
  ctx.beginPath();
  ctx.arc(tileX + 16, bubbleY, 3, 0, Math.PI * 2);
  ctx.arc(tileX + 46, bubbleY + 2, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

// ============================================================================
// 32-BIT MASTERPIECE PIXEL ART: CÂY ĐẠI THỤ THẦN MỘC (WORLD TREE - TILE 1500)
// ============================================================================
/**
 * Authentic high-end 32-bit pixel art World Tree at Tile 1500:
 * - Colossal gnarled ancient trunk with massive buttress roots, fissures, knots & shelf fungi
 * - Ancient tree hollow with glowing mystic depths
 * - Twisting lianas & wind-swayed hanging vines with leaves and buds
 * - Bird nest with hungry baby chicks & animated songbird mother
 * - Exquisite pixel snake with diamond scales, ruby eyes, flicking forked tongue slithering back & forth
 * - Expansive multi-tiered lush pixel leaf canopy with realistic leaf clumping & serrated pixel edges
 * - Drifting animated leaves & floating sacred forest spores
 */
export function draw32BitWorldTree(
  ctx: CanvasRenderingContext2D,
  worldTreeX: number,
  worldTreeY: number,
  now: number,
  isDaylight: boolean
) {
  ctx.save();

  // Helper: Draw a chunky stepped pixel foliage cluster
  const drawPixelCluster = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    palette: {
      shadow: string;
      dark: string;
      mid: string;
      light: string;
      highlight: string;
    }
  ) => {
    const stepY = 4;
    // Core stepped mass
    for (let dy = -ry; dy <= ry; dy += stepY) {
      const normY = dy / ry;
      const spanW = Math.round(Math.sqrt(Math.max(0, 1 - normY * normY)) * rx);
      if (spanW <= 2) continue;

      const x1 = Math.round((cx - spanW) / 4) * 4;
      const x2 = Math.round((cx + spanW) / 4) * 4;
      const y = Math.round((cy + dy) / 4) * 4;
      const w = x2 - x1;

      // Vertical 4-tier shading
      if (normY > 0.45) {
        ctx.fillStyle = palette.shadow;
      } else if (normY > 0.05) {
        ctx.fillStyle = palette.dark;
      } else if (normY > -0.55) {
        ctx.fillStyle = palette.mid;
      } else {
        ctx.fillStyle = palette.light;
      }
      ctx.fillRect(x1, y, w, stepY);
    }

    // Top sunlit rim
    const topRimW = Math.round(rx * 0.45 / 4) * 4;
    ctx.fillStyle = palette.highlight;
    ctx.fillRect(cx - topRimW, cy - ry, topRimW * 2, 4);

    // Internal leaf clump highlights (gives lush clumpy texture)
    ctx.fillStyle = palette.light;
    ctx.fillRect(cx - Math.round(rx * 0.4), cy - Math.round(ry * 0.3), Math.round(rx * 0.35), 6);
    ctx.fillRect(cx + Math.round(rx * 0.1), cy - Math.round(ry * 0.2), Math.round(rx * 0.4), 6);
    ctx.fillRect(cx - Math.round(rx * 0.2), cy + Math.round(ry * 0.1), Math.round(rx * 0.3), 5);

    // Serrated pixel leaf tips along perimeter (natural foliage silhouette)
    ctx.fillStyle = palette.mid;
    for (let angle = 0; angle < Math.PI * 2; angle += 0.52) {
      const px = Math.round((cx + Math.cos(angle) * rx) / 4) * 4;
      const py = Math.round((cy + Math.sin(angle) * ry) / 4) * 4;
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }
  };

  // --------------------------------------------------------------------------
  // PALETTES
  // --------------------------------------------------------------------------
  const backFoliagePalette = {
    shadow: "#031F14",
    dark: "#062E1E",
    mid: "#0A442C",
    light: "#0E5A3B",
    highlight: "#15803D"
  };

  const midFoliagePalette = {
    shadow: "#062E1E",
    dark: "#0F5132",
    mid: "#15803D",
    light: "#16A34A",
    highlight: "#22C55E"
  };

  const foreFoliagePalette = {
    shadow: "#0F5132",
    dark: "#15803D",
    mid: "#22C55E",
    light: "#4ADE80",
    highlight: "#86EFAC"
  };

  const sunlitFoliagePalette = {
    shadow: "#15803D",
    dark: "#22C55E",
    mid: "#4ADE80",
    light: "#86EFAC",
    highlight: "#FEF08A"
  };

  // ==========================================================================
  // LAYER 1: DEEP BACKGROUND CANOPY (Silhouettes & distant leaf masses)
  // ==========================================================================
  const bgClusters = [
    { x: -280, y: -260, rx: 75, ry: 60 },
    { x: -200, y: -310, rx: 90, ry: 70 },
    { x: -90, y: -360, rx: 110, ry: 80 },
    { x: 40, y: -370, rx: 115, ry: 85 },
    { x: 160, y: -330, rx: 95, ry: 75 },
    { x: 260, y: -280, rx: 80, ry: 65 },
    { x: -330, y: -210, rx: 65, ry: 50 },
    { x: 310, y: -220, rx: 70, ry: 55 },
    { x: -140, y: -230, rx: 80, ry: 55 },
    { x: 120, y: -240, rx: 85, ry: 60 },
    { x: 0, y: -420, rx: 90, ry: 70 },
    { x: -100, y: -410, rx: 80, ry: 65 },
    { x: 100, y: -410, rx: 80, ry: 65 }
  ];

  bgClusters.forEach(c => {
    drawPixelCluster(
      worldTreeX + c.x,
      worldTreeY + c.y,
      c.rx,
      c.ry,
      backFoliagePalette
    );
  });

  // ==========================================================================
  // LAYER 2: ANCIENT GNARLED TRUNK & COLOSSAL PRIMARY BRANCHES
  // ==========================================================================
  // 1. Sprawling Buttress Roots (Rễ bạnh vè khổng lồ)
  const rootColorDeep = "#1E0B05";
  const rootColorMid = "#451A03";
  const rootColorBark = "#78350F";
  const rootColorLight = "#B45309";
  const mossColor = "#15803D";
  const mossLight = "#4ADE80";

  // Base root platform shadow on ground
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.beginPath();
  ctx.ellipse(worldTreeX, worldTreeY + 4, 250, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Root Claws (Stepped pixel contours anchoring into ground)
  const drawRoot = (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    thickness: number,
    isMossy: boolean
  ) => {
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = Math.round((startX + (endX - startX) * t) / 4) * 4;
      const y = Math.round((startY + (endY - startY) * (t * t)) / 4) * 4;
      const w = Math.round((thickness * (1.1 - t * 0.4)) / 4) * 4;

      // Dark shadow underside
      ctx.fillStyle = rootColorDeep;
      ctx.fillRect(x - w / 2, y, w, 5);

      // Mid bark body
      ctx.fillStyle = rootColorMid;
      ctx.fillRect(x - w / 2 + 2, y - 2, w - 4, 4);

      // Bark ridge highlight
      ctx.fillStyle = rootColorLight;
      ctx.fillRect(x - w / 2 + 4, y - 3, Math.max(3, w - 8), 2);

      // Moss cushion on root top
      if (isMossy && t > 0.4) {
        ctx.fillStyle = mossColor;
        ctx.fillRect(x - w / 2 + 2, y - 5, w - 4, 3);
        ctx.fillStyle = mossLight;
        ctx.fillRect(x - w / 2 + 4, y - 6, Math.max(2, w - 8), 2);
      }
    }
  };

  // Far Left Root
  drawRoot(worldTreeX - 60, worldTreeY - 90, worldTreeX - 230, worldTreeY, 34, true);
  // Mid Left Root
  drawRoot(worldTreeX - 45, worldTreeY - 60, worldTreeX - 150, worldTreeY, 40, true);
  // Center Left Root
  drawRoot(worldTreeX - 20, worldTreeY - 40, worldTreeX - 70, worldTreeY, 44, true);
  // Center Right Root
  drawRoot(worldTreeX + 15, worldTreeY - 50, worldTreeX + 80, worldTreeY, 44, true);
  // Mid Right Root
  drawRoot(worldTreeX + 45, worldTreeY - 70, worldTreeX + 165, worldTreeY, 38, true);
  // Far Right Root
  drawRoot(worldTreeX + 65, worldTreeY - 100, worldTreeX + 240, worldTreeY, 32, true);

  // 2. Colossal Ancient Trunk Core
  const trunkBaseY = worldTreeY;
  const trunkTopY = worldTreeY - 260;
  const trunkLevels = 30;

  for (let lvl = 0; lvl <= trunkLevels; lvl++) {
    const t = lvl / trunkLevels;
    const y = Math.round((trunkBaseY - (trunkBaseY - trunkTopY) * t) / 4) * 4;

    // Waist taper from 210px at base to 130px at middle, flaring to 170px at crown forks
    let halfW = 105 - 45 * Math.sin(t * Math.PI) + 18 * (t * t);
    halfW = Math.round(halfW / 4) * 4;

    // Bark deep base
    ctx.fillStyle = rootColorDeep;
    ctx.fillRect(worldTreeX - halfW, y, halfW * 2, 8);

    // Dark bark core
    ctx.fillStyle = rootColorMid;
    ctx.fillRect(worldTreeX - halfW + 6, y, halfW * 2 - 12, 8);

    // Textured bark furrows (Rãnh nứt dọc sần sùi)
    ctx.fillStyle = rootColorBark;
    ctx.fillRect(worldTreeX - halfW + 16, y, halfW * 2 - 32, 8);

    // Weathered highlights on left-mid flank
    ctx.fillStyle = rootColorLight;
    ctx.fillRect(worldTreeX - Math.round(halfW * 0.4), y, 12, 8);
    ctx.fillRect(worldTreeX + Math.round(halfW * 0.2), y, 8, 8);

    // Deep vertical bark fissures (stepped pixel lines)
    ctx.fillStyle = rootColorDeep;
    const fissure1X = worldTreeX - Math.round(halfW * 0.6);
    const fissure2X = worldTreeX - Math.round(halfW * 0.15);
    const fissure3X = worldTreeX + Math.round(halfW * 0.45);
    ctx.fillRect(fissure1X, y, 3, 8);
    ctx.fillRect(fissure2X, y, 3, 8);
    ctx.fillRect(fissure3X, y, 3, 8);

    // Lichen & moss patches on shaded bark flank
    if (lvl % 4 === 0 && lvl > 3 && lvl < 26) {
      ctx.fillStyle = mossColor;
      ctx.fillRect(worldTreeX - halfW + 4, y, 14, 6);
      ctx.fillStyle = mossLight;
      ctx.fillRect(worldTreeX - halfW + 6, y, 8, 3);
    }
  }

  // 3. Ancient Tree Knots (Mắt gỗ sần sùi)
  const drawTreeKnot = (kx: number, ky: number, kw: number, kh: number) => {
    ctx.fillStyle = rootColorDeep;
    ctx.fillRect(kx - kw / 2, ky - kh / 2, kw, kh);
    ctx.fillStyle = "#260F05";
    ctx.fillRect(kx - kw / 2 + 2, ky - kh / 2 + 2, kw - 4, kh - 4);
    ctx.fillStyle = rootColorLight;
    ctx.fillRect(kx - 2, ky - kh / 2 - 2, kw - 2, 2);
    ctx.fillRect(kx + kw / 2, ky - 2, 2, kh - 2);
  };
  drawTreeKnot(worldTreeX - 42, worldTreeY - 195, 16, 12);
  drawTreeKnot(worldTreeX + 38, worldTreeY - 240, 14, 10);
  drawTreeKnot(worldTreeX - 22, worldTreeY - 110, 18, 14);

  // 4. Shelf Fungi / Bracket Mushrooms (Nấm linh chi pixel)
  const drawShelfFungus = (fx: number, fy: number, fw: number, fh: number) => {
    // Underside shadow
    ctx.fillStyle = "#271007";
    ctx.fillRect(fx, fy + 2, fw, fh);
    // Dark woody bracket
    ctx.fillStyle = "#451A03";
    ctx.fillRect(fx + 1, fy, fw - 2, fh);
    // Rich amber band
    ctx.fillStyle = "#92400E";
    ctx.fillRect(fx + 2, fy - 1, fw - 4, Math.max(2, fh - 2));
    // Gold rim
    ctx.fillStyle = "#D97706";
    ctx.fillRect(fx + 3, fy - 2, fw - 6, 2);
    // Pale margin
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(fx + 4, fy - 2, Math.max(2, fw - 8), 1);
  };
  drawShelfFungus(worldTreeX - 68, worldTreeY - 145, 24, 7);
  drawShelfFungus(worldTreeX - 78, worldTreeY - 215, 26, 8);
  drawShelfFungus(worldTreeX + 64, worldTreeY - 170, 22, 7);
  drawShelfFungus(worldTreeX + 54, worldTreeY - 105, 20, 6);
  drawShelfFungus(worldTreeX - 125, worldTreeY - 180, 24, 7);

  // 5. Ancient Tree Hollow (Hốc cây cổ thụ bí ẩn)
  const hollowX = worldTreeX + 6;
  const hollowY = worldTreeY - 145;
  const hollowW = 34;
  const hollowH = 50;

  // Outer dark rim
  ctx.fillStyle = "#1E0B05";
  ctx.fillRect(hollowX - hollowW / 2 - 3, hollowY - hollowH / 2 - 3, hollowW + 6, hollowH + 6);
  // Deep interior cavern
  ctx.fillStyle = "#0A0301";
  ctx.fillRect(hollowX - hollowW / 2, hollowY - hollowH / 2, hollowW, hollowH);
  // Interior gradient depth
  ctx.fillStyle = "#1A0A04";
  ctx.fillRect(hollowX - hollowW / 2 + 4, hollowY - hollowH / 2 + 6, hollowW - 8, hollowH - 12);

  // Glowing mystical crystal spore inside hollow
  const hollowPulse = Math.sin(now * 0.005) * 0.35 + 0.65;
  ctx.fillStyle = `rgba(110, 231, 183, ${hollowPulse * 0.8})`;
  ctx.fillRect(hollowX - 3, hollowY + 6, 6, 8);
  ctx.fillStyle = `rgba(52, 211, 153, ${hollowPulse})`;
  ctx.fillRect(hollowX - 1, hollowY + 4, 3, 5);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(hollowX, hollowY + 5, 1, 2);

  // 6. Colossal Primary Branches (Cành đại thụ vươn xa)
  const drawBranch = (
    bx1: number,
    by1: number,
    bx2: number,
    by2: number,
    thickness: number
  ) => {
    const bSteps = 16;
    for (let bs = 0; bs <= bSteps; bs++) {
      const bt = bs / bSteps;
      const x = Math.round((bx1 + (bx2 - bx1) * bt) / 4) * 4;
      // Slight arch
      const arch = Math.sin(bt * Math.PI) * 12;
      const y = Math.round((by1 + (by2 - by1) * bt - arch) / 4) * 4;
      const w = Math.round((thickness * (1.1 - bt * 0.45)) / 4) * 4;

      // Bottom shadow
      ctx.fillStyle = rootColorDeep;
      ctx.fillRect(x - w / 2, y, w, 6);
      // Mid bark
      ctx.fillStyle = rootColorMid;
      ctx.fillRect(x - w / 2 + 2, y - 2, w - 4, 5);
      // Top bark highlight
      ctx.fillStyle = rootColorBark;
      ctx.fillRect(x - w / 2 + 3, y - 4, w - 6, 3);
      // Moss ridge on branch top
      ctx.fillStyle = mossColor;
      ctx.fillRect(x - w / 2 + 3, y - 6, Math.max(3, w - 7), 2);
    }
  };

  // Major Left Branch
  drawBranch(worldTreeX - 50, worldTreeY - 170, worldTreeX - 250, worldTreeY - 195, 30);
  // Major Right Branch (Carries snake & bird nest)
  drawBranch(worldTreeX + 40, worldTreeY - 160, worldTreeX + 260, worldTreeY - 190, 32);
  // Upper Left Bough
  drawBranch(worldTreeX - 35, worldTreeY - 240, worldTreeX - 170, worldTreeY - 320, 24);
  // Upper Right Bough
  drawBranch(worldTreeX + 35, worldTreeY - 240, worldTreeX + 180, worldTreeY - 330, 26);
  // Center Crown Bough
  drawBranch(worldTreeX - 5, worldTreeY - 250, worldTreeX + 10, worldTreeY - 360, 28);

  // ==========================================================================
  // LAYER 3: CON RẮN PIXEL BÒ QUA BÒ LẠI (Authentic Pixel Art Snake)
  // ==========================================================================
  /**
   * Continuous patrol back and forth along the sturdy branch traversing the trunk.
   * Features:
   * - Undulating sinusoidal wave body
   * - 18 articulated segments tapering to tail
   * - Dorsal emerald scales with golden diamond patterns
   * - Pale yellow belly scales
   * - Triangular viper head with ruby eyes and animated forked tongue
   */
  const snakePatrolPeriod = 11000; // 11s per round trip
  const snakeProgress = (now % snakePatrolPeriod) / snakePatrolPeriod;
  const snakePhase = Math.sin(snakeProgress * Math.PI * 2);
  const snakeMovingRight = Math.cos(snakeProgress * Math.PI * 2) >= 0;

  const snakeMinX = worldTreeX - 95;
  const snakeMaxX = worldTreeX + 90;
  const snakeHeadX = (snakeMinX + snakeMaxX) / 2 + snakePhase * ((snakeMaxX - snakeMinX) / 2);
  const snakeBaseY = worldTreeY - 150;

  const numSegments = 18;
  const segmentSpacing = 3.4;

  // Draw snake body segments from tail to head
  for (let k = numSegments - 1; k >= 0; k--) {
    const segDir = snakeMovingRight ? -1 : 1;
    const segX = Math.round((snakeHeadX + segDir * k * segmentSpacing) / 2) * 2;
    // Sinusoidal wave slither motion
    const slitherWave = Math.sin(segX * 0.08 + (snakeMovingRight ? -now : now) * 0.007) * 4.4;
    // Subtle branch arch
    const archOffset = Math.sin(((segX - (worldTreeX - 100)) / 200) * Math.PI) * 5;
    const segY = Math.round((snakeBaseY - archOffset + slitherWave) / 2) * 2;

    // Segment sizing (tapering from head to tail)
    let segW = 6;
    let segH = 5;
    if (k === 0) {
      // Head handled separately
      continue;
    } else if (k <= 2) {
      segW = 5;
      segH = 4;
    } else if (k <= 9) {
      segW = 7;
      segH = 6;
    } else if (k <= 14) {
      segW = 5;
      segH = 4;
    } else if (k <= 16) {
      segW = 3;
      segH = 3;
    } else {
      segW = 2;
      segH = 2;
    }

    // 1. Shadow outline / underside
    ctx.fillStyle = "#022C22";
    ctx.fillRect(segX - segW / 2, segY - segH / 2, segW, segH);

    // 2. Deep emerald body
    ctx.fillStyle = "#065F46";
    ctx.fillRect(segX - segW / 2 + 1, segY - segH / 2, segW - 2, segH);

    // 3. Vibrant emerald dorsal scale
    ctx.fillStyle = "#10B981";
    ctx.fillRect(segX - segW / 2 + 1, segY - segH / 2 + 1, segW - 2, Math.max(2, segH - 2));

    // 4. Highlight ridge on top
    ctx.fillStyle = "#34D399";
    ctx.fillRect(segX - segW / 2 + 1, segY - segH / 2, segW - 2, 1);

    // 5. Ventral belly scale (pale butter yellow visible underneath)
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(segX - segW / 2 + 1, segY + segH / 2 - 1, segW - 2, 1);

    // 6. Dorsal Diamond Patterns (Vảy hoa văn kim cương vàng óng)
    if (k >= 3 && k <= 14 && k % 2 === 1) {
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(segX - 1, segY - segH / 2 + 1, 2, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(segX, segY - segH / 2 + 1, 1, 1);
    }
  }

  // Draw Snake Head (Đầu rắn hổ lục pixel)
  const headArchOffset = Math.sin(((snakeHeadX - (worldTreeX - 100)) / 200) * Math.PI) * 5;
  const headSlither = Math.sin(snakeHeadX * 0.08 + (snakeMovingRight ? -now : now) * 0.007) * 4.4;
  const headY = Math.round((snakeBaseY - headArchOffset + headSlither) / 2) * 2;
  const headDir = snakeMovingRight ? 1 : -1;

  // Head Silhouette (Triangular viper shape)
  ctx.fillStyle = "#022C22";
  ctx.fillRect(snakeHeadX - 4, headY - 4, 8, 8);
  // Snout extension
  if (headDir > 0) {
    ctx.fillRect(snakeHeadX + 4, headY - 2, 2, 4);
  } else {
    ctx.fillRect(snakeHeadX - 6, headY - 2, 2, 4);
  }

  // Emerald head scale
  ctx.fillStyle = "#10B981";
  ctx.fillRect(snakeHeadX - 3, headY - 3, 6, 6);
  if (headDir > 0) {
    ctx.fillRect(snakeHeadX + 3, headY - 1, 2, 2);
  } else {
    ctx.fillRect(snakeHeadX - 5, headY - 1, 2, 2);
  }

  // Light crown highlight
  ctx.fillStyle = "#6EE7B7";
  ctx.fillRect(snakeHeadX - 2, headY - 3, 4, 2);

  // Ruby-Red Eye with gold glint
  const eyeX = headDir > 0 ? snakeHeadX + 1 : snakeHeadX - 3;
  const eyeY = headY - 2;
  ctx.fillStyle = "#DC2626";
  ctx.fillRect(eyeX, eyeY, 2, 2);
  ctx.fillStyle = "#FEF08A";
  ctx.fillRect(headDir > 0 ? eyeX + 1 : eyeX, eyeY, 1, 1);

  // Animated Forked Tongue (Lưỡi rắn chẻ đôi thè thụt)
  const tongueCycle = Math.sin(now * 0.009);
  const isTongueOut = tongueCycle > 0.3;
  if (isTongueOut) {
    ctx.fillStyle = "#EF4444";
    if (headDir > 0) {
      const tongueRootX = snakeHeadX + 6;
      ctx.fillRect(tongueRootX, headY, 3, 1);
      ctx.fillRect(tongueRootX + 3, headY - 1, 2, 1);
      ctx.fillRect(tongueRootX + 3, headY + 1, 2, 1);
    } else {
      const tongueRootX = snakeHeadX - 6;
      ctx.fillRect(tongueRootX - 3, headY, 3, 1);
      ctx.fillRect(tongueRootX - 5, headY - 1, 2, 1);
      ctx.fillRect(tongueRootX - 5, headY + 1, 2, 1);
    }
  }

  // ==========================================================================
  // LAYER 4: CHIM LÀM TỔ & CHIM MẸ (Bird Nest & Mother Bird)
  // ==========================================================================
  const nestX = worldTreeX + 130;
  const nestY = worldTreeY - 202;

  // 1. Woven Twig Nest Basket (Tổ chim bện cành)
  // Shadow underside
  ctx.fillStyle = "#1A0B05";
  ctx.fillRect(nestX - 16, nestY + 3, 32, 10);
  ctx.fillRect(nestX - 12, nestY + 12, 24, 4);

  // Dark brown basket base
  ctx.fillStyle = "#451A03";
  ctx.fillRect(nestX - 15, nestY, 30, 10);
  ctx.fillRect(nestX - 11, nestY + 9, 22, 4);

  // Intertwined mid-tone twigs
  ctx.fillStyle = "#78350F";
  ctx.fillRect(nestX - 14, nestY + 1, 28, 7);
  // Cross-hatch twig weave details
  ctx.fillStyle = "#92400E";
  ctx.fillRect(nestX - 10, nestY + 2, 4, 5);
  ctx.fillRect(nestX - 2, nestY + 3, 5, 4);
  ctx.fillRect(nestX + 6, nestY + 2, 4, 5);

  // Straw & dried grass rim highlights
  ctx.fillStyle = "#D97706";
  ctx.fillRect(nestX - 14, nestY, 28, 2);
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(nestX - 12, nestY, 8, 1);
  ctx.fillRect(nestX + 4, nestY, 8, 1);

  // Soft down lining inside cup
  ctx.fillStyle = "#F1F5F9";
  ctx.fillRect(nestX - 8, nestY + 1, 16, 2);

  // 2. Baby Chicks inside Nest (Chim non há mỏ nhấp nhô)
  for (let chickIdx = 0; chickIdx < 2; chickIdx++) {
    const chickOffset = chickIdx === 0 ? -5 : 4;
    const chickBob = Math.round(Math.sin(now * 0.007 + chickIdx * 2) * 2);
    const cx = nestX + chickOffset;
    const cy = nestY - 2 + chickBob;

    // Down body
    ctx.fillStyle = "#FED7AA";
    ctx.fillRect(cx - 3, cy - 3, 6, 5);
    ctx.fillStyle = "#FB923C";
    ctx.fillRect(cx - 2, cy - 2, 4, 3);

    // Tiny black eye
    ctx.fillStyle = "#000000";
    ctx.fillRect(cx - 1, cy - 2, 1, 1);

    // Open hungry beak (pointing up)
    ctx.fillStyle = "#F97316";
    ctx.fillRect(cx, cy - 5, 2, 2);
    ctx.fillStyle = "#FDE047";
    ctx.fillRect(cx, cy - 4, 1, 1);
  }

  // 3. Mother Bird Perched Beside Nest (Chim mẹ đậu trên cành)
  const motherBirdX = nestX + 24;
  const motherBirdY = nestY - 6;
  const birdLookingLeft = Math.floor(now / 2200) % 2 === 0;
  const birdDir = birdLookingLeft ? -1 : 1;
  const birdTailWag = Math.round(Math.sin(now * 0.006) * 2);

  // Talons grasping branch
  ctx.fillStyle = "#451A03";
  ctx.fillRect(motherBirdX - 2, motherBirdY + 6, 2, 3);
  ctx.fillRect(motherBirdX + 2, motherBirdY + 6, 2, 3);

  // Azure body & back
  ctx.fillStyle = "#0369A1";
  ctx.fillRect(motherBirdX - 4, motherBirdY - 2, 8, 8);
  ctx.fillStyle = "#0284C7";
  ctx.fillRect(motherBirdX - 3, motherBirdY - 1, 6, 6);

  // Golden-apricot breast
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(motherBirdX + birdDir * 1, motherBirdY, 3, 5);
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(motherBirdX + birdDir * 2, motherBirdY + 1, 2, 3);

  // Wing on flank (with flight bar)
  ctx.fillStyle = "#075985";
  ctx.fillRect(motherBirdX - birdDir * 2, motherBirdY, 4, 5);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(motherBirdX - birdDir * 1, motherBirdY + 2, 3, 1);

  // Tail feathers extending down-back
  ctx.fillStyle = "#075985";
  ctx.fillRect(motherBirdX - birdDir * 5, motherBirdY + 3 + birdTailWag, 3, 5);
  ctx.fillStyle = "#0369A1";
  ctx.fillRect(motherBirdX - birdDir * 6, motherBirdY + 5 + birdTailWag, 2, 4);

  // Avian Head
  const bHeadX = motherBirdX + birdDir * 3;
  const bHeadY = motherBirdY - 4;
  ctx.fillStyle = "#0284C7";
  ctx.fillRect(bHeadX - 2, bHeadY - 2, 5, 5);
  ctx.fillStyle = "#38BDF8";
  ctx.fillRect(bHeadX - 1, bHeadY - 2, 3, 2);

  // Eye
  ctx.fillStyle = "#000000";
  ctx.fillRect(bHeadX + birdDir * 1, bHeadY - 1, 1, 1);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(bHeadX + birdDir * 1, bHeadY - 2, 1, 1);

  // Sharp Golden Beak
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(bHeadX + birdDir * 3, bHeadY, 2, 2);
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(bHeadX + birdDir * 4, bHeadY, 1, 1);

  // Tiny Musical Note / Chirp Sparkle floating from nest
  const notePhase = (now * 0.0012) % 3.5;
  if (notePhase < 2.0) {
    const noteY = nestY - 12 - notePhase * 14;
    const noteX = nestX + Math.sin(notePhase * 3) * 6;
    ctx.fillStyle = "#FDE047";
    ctx.font = "bold 10px monospace";
    ctx.fillText("♪", noteX, noteY);
  }

  // ==========================================================================
  // LAYER 5: DÂY LEO CỔ THỤ (Twisting Lianas & Swaying Hanging Vines)
  // ==========================================================================
  // 1. Twisting Woody Lianas wrapped around trunk
  const drawLiana = (x1: number, y1: number, x2: number, y2: number, phase: number) => {
    const lSteps = 24;
    for (let ls = 0; ls <= lSteps; ls++) {
      const lt = ls / lSteps;
      const x = Math.round((x1 + (x2 - x1) * lt + Math.sin(lt * Math.PI * 4 + phase) * 14) / 4) * 4;
      const y = Math.round((y1 + (y2 - y1) * lt) / 4) * 4;

      // Stem
      ctx.fillStyle = "#260F05";
      ctx.fillRect(x, y, 4, 4);
      ctx.fillStyle = "#15803D";
      ctx.fillRect(x + 1, y + 1, 2, 2);

      // Sprouting leaves
      if (ls % 4 === 0) {
        ctx.fillStyle = "#4ADE80";
        ctx.fillRect(x + (ls % 2 === 0 ? 3 : -3), y, 3, 2);
      }
    }
  };
  drawLiana(worldTreeX - 120, worldTreeY, worldTreeX + 50, worldTreeY - 240, 0);
  drawLiana(worldTreeX + 110, worldTreeY, worldTreeX - 40, worldTreeY - 220, 2.5);

  // 2. Hanging Vines (7 animated strands swaying in the breeze)
  const hangingVines = [
    { anchorX: -220, anchorY: -190, len: 75, budColor: "#F472B6" },
    { anchorX: -150, anchorY: -220, len: 105, budColor: "#FDE047" },
    { anchorX: -60, anchorY: -260, len: 125, budColor: "" },
    { anchorX: 30, anchorY: -270, len: 90, budColor: "#F472B6" },
    { anchorX: 175, anchorY: -200, len: 115, budColor: "#FDE047" },
    { anchorX: 235, anchorY: -180, len: 70, budColor: "" },
    { anchorX: -300, anchorY: -220, len: 65, budColor: "#F472B6" }
  ];

  hangingVines.forEach((v, vIdx) => {
    const vSteps = Math.round(v.len / 6);
    let prevX = worldTreeX + v.anchorX;
    let prevY = worldTreeY + v.anchorY;

    for (let vs = 1; vs <= vSteps; vs++) {
      const vt = vs / vSteps;
      const sway = Math.sin(now * 0.0018 + vIdx * 1.3 + vs * 0.22) * (vs * 1.4);
      const currX = Math.round((worldTreeX + v.anchorX + sway) / 2) * 2;
      const currY = Math.round((worldTreeY + v.anchorY + vs * 6) / 2) * 2;

      // Vine segment
      ctx.fillStyle = "#166534";
      ctx.fillRect(currX - 1, currY - 1, 3, 3);
      ctx.fillStyle = "#22C55E";
      ctx.fillRect(currX, currY, 2, 2);

      // Alternating leaves
      if (vs % 3 === 0) {
        const leafDir = vs % 2 === 0 ? 1 : -1;
        ctx.fillStyle = "#15803D";
        ctx.fillRect(currX + leafDir * 2, currY, 3, 2);
        ctx.fillStyle = "#4ADE80";
        ctx.fillRect(currX + leafDir * 2, currY - 1, 2, 1);
      }

      // Tip bud
      if (vs === vSteps && v.budColor) {
        ctx.fillStyle = v.budColor;
        ctx.fillRect(currX - 1, currY + 1, 3, 3);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(currX, currY + 1, 1, 1);
      }

      prevX = currX;
      prevY = currY;
    }
  });

  // ==========================================================================
  // LAYER 6: MIDGROUND & FOREGROUND LUSH CANOPY (Tán lá sum suê, lá thật sự)
  // ==========================================================================
  // 1. Midground Lush Clusters
  const midClusters = [
    { x: -260, y: -230, rx: 70, ry: 55, pal: midFoliagePalette },
    { x: -190, y: -270, rx: 80, ry: 65, pal: midFoliagePalette },
    { x: -120, y: -310, rx: 90, ry: 70, pal: midFoliagePalette },
    { x: -30, y: -340, rx: 100, ry: 75, pal: midFoliagePalette },
    { x: 50, y: -340, rx: 95, ry: 75, pal: midFoliagePalette },
    { x: 140, y: -300, rx: 85, ry: 65, pal: midFoliagePalette },
    { x: 230, y: -260, rx: 75, ry: 60, pal: midFoliagePalette },
    { x: -310, y: -190, rx: 60, ry: 48, pal: midFoliagePalette },
    { x: 290, y: -200, rx: 65, ry: 50, pal: midFoliagePalette },
    { x: 0, y: -390, rx: 85, ry: 65, pal: midFoliagePalette },
    { x: -80, y: -380, rx: 75, ry: 60, pal: midFoliagePalette },
    { x: 80, y: -380, rx: 75, ry: 60, pal: midFoliagePalette }
  ];

  midClusters.forEach(c => {
    drawPixelCluster(
      worldTreeX + c.x,
      worldTreeY + c.y,
      c.rx,
      c.ry,
      c.pal
    );
  });

  // 2. Foreground Sunlit Leaf Clusters (overlapping branches with bright highlights)
  const foreClusters = [
    { x: -220, y: -200, rx: 55, ry: 45, pal: foreFoliagePalette },
    { x: -150, y: -240, rx: 65, ry: 52, pal: foreFoliagePalette },
    { x: -70, y: -280, rx: 75, ry: 58, pal: sunlitFoliagePalette },
    { x: 10, y: -300, rx: 80, ry: 60, pal: sunlitFoliagePalette },
    { x: 90, y: -270, rx: 70, ry: 55, pal: sunlitFoliagePalette },
    { x: 180, y: -230, rx: 60, ry: 48, pal: foreFoliagePalette },
    { x: 250, y: -180, rx: 50, ry: 40, pal: foreFoliagePalette },
    { x: -100, y: -350, rx: 65, ry: 50, pal: sunlitFoliagePalette },
    { x: 20, y: -365, rx: 70, ry: 54, pal: sunlitFoliagePalette },
    { x: -280, y: -160, rx: 45, ry: 36, pal: foreFoliagePalette },
    { x: 320, y: -170, rx: 48, ry: 38, pal: foreFoliagePalette },
    { x: -40, y: -430, rx: 55, ry: 42, pal: sunlitFoliagePalette },
    { x: 40, y: -430, rx: 55, ry: 42, pal: sunlitFoliagePalette }
  ];

  foreClusters.forEach(c => {
    drawPixelCluster(
      worldTreeX + c.x,
      worldTreeY + c.y,
      c.rx,
      c.ry,
      c.pal
    );
  });

  // 3. Protruding Pixel Leaf Sprigs (Chùm lá nhô ra viền cành và rìa tán)
  const drawLeafSprig = (lx: number, ly: number, dirX: number, dirY: number) => {
    ctx.fillStyle = "#15803D";
    ctx.fillRect(lx, ly, 4, 4);
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(lx + dirX * 3, ly + dirY * 2, 4, 3);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(lx + dirX * 6, ly + dirY * 4, 3, 3);
    ctx.fillStyle = "#86EFAC";
    ctx.fillRect(lx + dirX * 6 + 1, ly + dirY * 4 - 1, 2, 1);
  };

  drawLeafSprig(worldTreeX - 350, worldTreeY - 210, -1, 1);
  drawLeafSprig(worldTreeX - 320, worldTreeY - 260, -1, -1);
  drawLeafSprig(worldTreeX - 250, worldTreeY - 330, -1, -1);
  drawLeafSprig(worldTreeX - 160, worldTreeY - 390, -1, -1);
  drawLeafSprig(worldTreeX + 160, worldTreeY - 390, 1, -1);
  drawLeafSprig(worldTreeX + 260, worldTreeY - 340, 1, -1);
  drawLeafSprig(worldTreeX + 340, worldTreeY - 260, 1, -1);
  drawLeafSprig(worldTreeX + 360, worldTreeY - 210, 1, 1);
  drawLeafSprig(worldTreeX + 290, worldTreeY - 150, 1, 1);
  drawLeafSprig(worldTreeX - 270, worldTreeY - 140, -1, 1);

  // ==========================================================================
  // LAYER 7: ENVIRONMENTAL PARTICLES (Drifting Leaves & Luminous Spores)
  // ==========================================================================
  // 1. Drifting Pixel Leaves (Lá rơi bay lượn theo gió)
  const numDriftingLeaves = 16;
  for (let l = 0; l < numDriftingLeaves; l++) {
    // Deterministic loop based on now
    const leafSpeed = 0.035 + (l % 4) * 0.012;
    const leafLoop = 460;
    const leafYRaw = ((l * 29 + now * leafSpeed) % leafLoop);
    const leafY = worldTreeY - 420 + leafYRaw;

    const swayFreq = 0.0025 + (l % 3) * 0.0008;
    const swayAmp = 18 + (l % 5) * 6;
    const leafX = worldTreeX - 240 + (l * 33) % 480 + Math.sin(now * swayFreq + l * 1.7) * swayAmp;

    // Small rotating pixel leaf
    const leafFrame = Math.floor(now * 0.005 + l) % 3;
    const leafColor = l % 4 === 0 ? "#86EFAC" : l % 4 === 1 ? "#4ADE80" : l % 4 === 2 ? "#22C55E" : "#FDE047";
    ctx.fillStyle = leafColor;

    if (leafFrame === 0) {
      ctx.fillRect(leafX, leafY, 4, 2);
      ctx.fillRect(leafX + 1, leafY - 1, 2, 4);
    } else if (leafFrame === 1) {
      ctx.fillRect(leafX, leafY, 3, 3);
      ctx.fillRect(leafX + 2, leafY + 1, 1, 1);
    } else {
      ctx.fillRect(leafX, leafY, 2, 4);
      ctx.fillRect(leafX - 1, leafY + 1, 4, 2);
    }
  }

  // 2. Luminous Forest Spores (Bào tử thiêng lơ lửng)
  const numSpores = 12;
  for (let sp = 0; sp < numSpores; sp++) {
    const sporeSpeed = 0.02 + (sp % 3) * 0.008;
    const sporeYRaw = (sp * 37 + now * sporeSpeed) % 320;
    const sporeY = worldTreeY - 30 - sporeYRaw;
    const sporeX = worldTreeX - 160 + (sp * 29) % 320 + Math.sin(now * 0.003 + sp) * 12;
    const sporeAlpha = Math.sin((sporeYRaw / 320) * Math.PI) * 0.75;

    ctx.fillStyle = `rgba(110, 231, 183, ${sporeAlpha})`;
    ctx.fillRect(sporeX, sporeY, 3, 3);
    ctx.fillStyle = `rgba(254, 240, 138, ${sporeAlpha * 0.9})`;
    ctx.fillRect(sporeX + 1, sporeY + 1, 1, 1);
  }

  // 3. Glowing Ancient Emerald Runes along Tree Trunk
  const runePulse = Math.sin(now * 0.004) * 0.25 + 0.75;
  ctx.strokeStyle = `rgba(110, 231, 183, ${runePulse * 0.85})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(worldTreeX - 28, worldTreeY - 70);
  ctx.lineTo(worldTreeX - 12, worldTreeY - 130);
  ctx.lineTo(worldTreeX + 18, worldTreeY - 190);
  ctx.lineTo(worldTreeX + 4, worldTreeY - 245);
  ctx.stroke();

  // Runes glyph ticks
  ctx.fillStyle = `rgba(110, 231, 183, ${runePulse})`;
  ctx.fillRect(worldTreeX - 32, worldTreeY - 72, 8, 3);
  ctx.fillRect(worldTreeX - 16, worldTreeY - 132, 8, 3);
  ctx.fillRect(worldTreeX + 14, worldTreeY - 192, 8, 3);
  ctx.fillRect(worldTreeX, worldTreeY - 247, 8, 3);

  // ==========================================================================
  // LAYER 8: NAME BANNER TAG (Retro Arcade Pixel Styling)
  // ==========================================================================
  const bannerY = worldTreeY - 455;
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(worldTreeX - 170, bannerY - 16, 340, 24);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 2;
  ctx.strokeRect(worldTreeX - 170, bannerY - 16, 340, 24);

  // Gold corner brackets
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(worldTreeX - 170, bannerY - 16, 4, 4);
  ctx.fillRect(worldTreeX + 166, bannerY - 16, 4, 4);
  ctx.fillRect(worldTreeX - 170, bannerY + 4, 4, 4);
  ctx.fillRect(worldTreeX + 166, bannerY + 4, 4, 4);

  ctx.fillStyle = "#FDE047";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.shadowColor = "#000000";
  ctx.shadowBlur = 6;
  ctx.fillText("🌳 CÂY ĐẠI THỤ THẦN MỘC (WORLD TREE)", worldTreeX, bannerY);

  ctx.restore();
}

// ============================================================================
// 32-BIT MASTERPIECE PIXEL ART: CÂY CAM CỔ THỤ (ANCIENT ORANGE TREE)
// ============================================================================
/**
 * Authentic high-end 32-bit pixel art Ancient Orange Tree:
 * - Cây cam già: Weathered, knobby gnarled trunk with rough textured bark, vertical fissures, burls/knots, lichen & buttress roots gripping ground
 * - Heavy twisting ancient branches supporting a towering multi-tiered lush canopy (~160px tall)
 * - Tán lá dày, cao: 6 multi-tiered voluminous foliage lobes with stepped pixel bands, 5-tier citrus green shading & serrated leaf tips
 * - Mỗi tán lá có một vài trái cam: Each foliage cluster is generously nestled with clusters of round 32-bit pixel oranges (ripe orange body, radiant highlight, shadow rim, dark green calyx & stem)
 * - Cây đung đưa trong gió: Organic wind swaying physics where trunk is grounded, upper branches and foliage lobes sway gently with height-based harmonic lag, hanging oranges swing with subtle pendulum motion
 * - Hay có quả cam rớt xuống (thay vì lá rớt xuống): Ripe oranges periodically detach from canopy, freefall under gravity while rotating, bounce twice on the grass with golden juice splashes, and settle beneath the tree
 */
export function draw32BitAncientOrangeTree(
  ctx: CanvasRenderingContext2D,
  plantX: number,
  plantY: number,
  now: number,
  tileIndex: number
) {
  ctx.save();

  // --------------------------------------------------------------------------
  // 1. WIND SWAY PHYSICS (Đung đưa trong gió)
  // --------------------------------------------------------------------------
  const seed = (tileIndex * 67.3) % 100;
  const windTime = now * 0.0017 + seed;
  // Natural dual-harmonic breeze
  const baseSway = Math.sin(windTime) * 0.75 + Math.sin(windTime * 0.43) * 0.25;

  // Height-based sway offsets
  const swayBase = 0;
  const swayTrunkMid = baseSway * 1.5;
  const swayFork = baseSway * 2.8;
  const swayCanopyMid = baseSway * 4.2;
  const swayCanopyTop = baseSway * 5.8;

  // --------------------------------------------------------------------------
  // 2. COLOR PALETTES
  // --------------------------------------------------------------------------
  // Bark Palette (Vỏ sần sùi, già nua)
  const barkDeepCrevice = "#180C05";
  const barkDarkWood = "#3B1E0C";
  const barkMidTone = "#613516";
  const barkSunlit = "#8A4E23";
  const barkHighlight = "#B26B36";
  const barkLichenShade = "#425628";
  const barkLichenMid = "#65803C";
  const barkLichenLight = "#8DAA56";

  // Foliage Palettes (Tán lá dày, xanh mướt nhiều tầng)
  const backFoliagePalette = {
    shadow: "#041C0E",
    dark: "#08301B",
    mid: "#0E4829",
    light: "#166439",
    highlight: "#1F824C"
  };

  const mainFoliagePalette = {
    shadow: "#062816",
    dark: "#0C4426",
    mid: "#14683A",
    light: "#218E52",
    highlight: "#34B36A",
    rim: "#6EE7B7"
  };

  const topFoliagePalette = {
    shadow: "#0A3D22",
    dark: "#125E34",
    mid: "#1B854A",
    light: "#28AC60",
    highlight: "#42CF7B",
    rim: "#A7F3D0"
  };

  // --------------------------------------------------------------------------
  // 3. PIXEL DRAWING HELPERS
  // --------------------------------------------------------------------------
  // Stepped Pixel Foliage Cluster
  const drawOrangeFoliageCluster = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    palette: { shadow: string; dark: string; mid: string; light: string; highlight: string; rim?: string }
  ) => {
    const stepY = 4;
    for (let dy = -ry; dy <= ry; dy += stepY) {
      const normY = dy / ry;
      const spanW = Math.round(Math.sqrt(Math.max(0, 1 - normY * normY)) * rx);
      if (spanW <= 2) continue;

      const x1 = Math.round((cx - spanW) / 4) * 4;
      const x2 = Math.round((cx + spanW) / 4) * 4;
      const y = Math.round((cy + dy) / 4) * 4;
      const w = x2 - x1;

      // 4-tier vertical sunlight shading
      if (normY > 0.42) {
        ctx.fillStyle = palette.shadow;
      } else if (normY > 0.05) {
        ctx.fillStyle = palette.dark;
      } else if (normY > -0.55) {
        ctx.fillStyle = palette.mid;
      } else {
        ctx.fillStyle = palette.light;
      }
      ctx.fillRect(x1, y, w, stepY);
    }

    // Top sunlit rim
    const rimW = Math.round((rx * 0.45) / 4) * 4;
    ctx.fillStyle = palette.rim || palette.highlight;
    ctx.fillRect(cx - rimW, cy - ry, rimW * 2, 4);

    // Internal glossy leaf clump highlights
    ctx.fillStyle = palette.highlight;
    ctx.fillRect(cx - Math.round(rx * 0.35), cy - Math.round(ry * 0.28), Math.round(rx * 0.32), 6);
    ctx.fillRect(cx + Math.round(rx * 0.12), cy - Math.round(ry * 0.20), Math.round(rx * 0.36), 6);
    ctx.fillRect(cx - Math.round(rx * 0.18), cy + Math.round(ry * 0.12), Math.round(rx * 0.28), 5);

    // Serrated pixel leaf tips along perimeter
    ctx.fillStyle = palette.mid;
    for (let angle = 0; angle < Math.PI * 2; angle += 0.58) {
      const px = Math.round((cx + Math.cos(angle) * rx) / 4) * 4;
      const py = Math.round((cy + Math.sin(angle) * ry) / 4) * 4;
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }
  };

  // Authentic 32-Bit Pixel Orange Fruit
  const drawPixelOrange = (
    ox: number,
    oy: number,
    size: 5 | 6 | 7 = 6,
    isDangling: boolean = false,
    fruitIdx: number = 0
  ) => {
    // Subtle pendulum lag sway for fruits
    const fruitSwayX = Math.sin(windTime - 0.35 + fruitIdx * 0.45) * 2.2;
    const fx = Math.round(ox + fruitSwayX);
    const fy = Math.round(oy);

    // Green Calyx & Stem
    if (isDangling) {
      ctx.fillStyle = "#15803D";
      ctx.fillRect(fx - 1, fy - 5, 2, 4);
      ctx.fillStyle = "#22C55E";
      ctx.fillRect(fx, fy - 4, 2, 2);
    } else {
      ctx.fillStyle = "#166534";
      ctx.fillRect(fx - 1, fy - 2, 3, 2);
      ctx.fillStyle = "#22C55E";
      ctx.fillRect(fx, fy - 3, 2, 1);
    }

    // Orange Body Footprint (Stepped pixel circle)
    if (size === 7) {
      // 7x7 Stepped Circle
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(fx - 2, fy + 3, 5, 1);
      ctx.fillRect(fx - 3, fy + 2, 7, 1);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(fx - 3, fy - 1, 7, 3);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(fx - 2, fy - 3, 5, 3);
      ctx.fillStyle = "#FDBA74";
      ctx.fillRect(fx - 1, fy - 2, 2, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(fx, fy - 2, 1, 1);
    } else if (size === 6) {
      // 6x6 Stepped Circle
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(fx - 2, fy + 2, 4, 1);
      ctx.fillRect(fx - 3, fy + 1, 6, 1);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(fx - 3, fy - 1, 6, 2);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(fx - 2, fy - 2, 4, 2);
      ctx.fillStyle = "#FDBA74";
      ctx.fillRect(fx - 1, fy - 2, 2, 1);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(fx, fy - 2, 1, 1);
    } else {
      // 5x5 Small Fruit
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(fx - 2, fy + 1, 4, 1);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(fx - 2, fy - 1, 4, 2);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(fx - 1, fy - 2, 3, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(fx, fy - 1, 1, 1);
    }
  };

  // --------------------------------------------------------------------------
  // 4. LAYER 1: BACKDROP DEEP CANOPY (Lớp Tán Nền Chiều Sâu)
  // --------------------------------------------------------------------------
  const backCanopyY = plantY - 110;
  drawOrangeFoliageCluster(plantX - 36 + swayCanopyMid * 0.7, backCanopyY + 6, 32, 26, backFoliagePalette);
  drawOrangeFoliageCluster(plantX + 38 + swayCanopyMid * 0.7, backCanopyY + 4, 34, 26, backFoliagePalette);
  drawOrangeFoliageCluster(plantX + swayCanopyTop * 0.7, plantY - 140, 32, 24, backFoliagePalette);

  // --------------------------------------------------------------------------
  // 5. LAYER 2: BUTTRESS ROOTS & GNARLED BASE (Gốc Rễ Cổ Thụ Bám Đất)
  // --------------------------------------------------------------------------
  // Ground Shadow under base
  ctx.fillStyle = "rgba(10, 5, 2, 0.45)";
  ctx.beginPath();
  ctx.ellipse(plantX + 2, plantY - 1, 38, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Buttress Root flaring out
  const drawRoot = (startX: number, startY: number, endX: number, endY: number, width: number) => {
    const steps = 7;
    for (let r = 0; r <= steps; r++) {
      const rt = r / steps;
      const rx = Math.round(startX + (endX - startX) * rt);
      const ry = Math.round(startY + (endY - startY) * rt);
      const rw = Math.max(3, Math.round(width * (1 - rt * 0.55)));

      // Root under-shadow
      ctx.fillStyle = barkDeepCrevice;
      ctx.fillRect(rx - Math.floor(rw / 2), ry, rw, 3);
      // Root mid bark
      ctx.fillStyle = barkDarkWood;
      ctx.fillRect(rx - Math.floor(rw / 2) + 1, ry - 1, rw - 1, 3);
      // Top sunlit ridge
      ctx.fillStyle = barkMidTone;
      ctx.fillRect(rx - Math.floor(rw / 2) + 1, ry - 3, Math.max(2, rw - 3), 2);
      // Lichen / moss crest where wood meets ground
      if (r >= 3) {
        ctx.fillStyle = barkLichenMid;
        ctx.fillRect(rx - 1, ry - 4, 3, 2);
        ctx.fillStyle = barkLichenLight;
        ctx.fillRect(rx, ry - 4, 1, 1);
      }
    }
  };

  drawRoot(plantX - 8, plantY - 22, plantX - 32, plantY, 9);
  drawRoot(plantX + 8, plantY - 24, plantX + 30, plantY, 10);
  drawRoot(plantX - 2, plantY - 16, plantX - 12, plantY + 1, 7);

  // --------------------------------------------------------------------------
  // 6. LAYER 3: GNARLED WEATHERED TRUNK (Thân Cây Già Nua, Vỏ Sần Sùi)
  // --------------------------------------------------------------------------
  const trunkSegments = 16;
  const trunkStepH = 5;

  for (let s = 0; s < trunkSegments; s++) {
    const st = s / trunkSegments; // 0 at ground, 1 at branch split
    const curY = plantY - (s * trunkStepH);

    // Dynamic horizontal sway based on height
    const curSway = swayBase + (swayFork - swayBase) * (st * st);
    // Sinuous natural organic curve of ancient trunk
    const curveOffset = Math.sin(st * Math.PI) * 3.5;
    const curX = Math.round(plantX + curSway + curveOffset);

    // Tapering width: 30px at base -> 21px mid -> 24px flare at split
    const curW = Math.round(30 - st * 12 + (st > 0.75 ? (st - 0.75) * 20 : 0));
    const halfW = Math.floor(curW / 2);

    // 1. Base Dark Wood Core
    ctx.fillStyle = barkDarkWood;
    ctx.fillRect(curX - halfW, curY - trunkStepH, curW, trunkStepH);

    // 2. Deep Vertical Bark Fissures (Rãnh nứt vỏ sần sùi)
    ctx.fillStyle = barkDeepCrevice;
    // Fissure 1 (Left groove)
    const fiss1X = curX - Math.floor(halfW * 0.5) + (s % 3 === 0 ? 1 : -1);
    ctx.fillRect(fiss1X, curY - trunkStepH, 2, trunkStepH);
    // Fissure 2 (Center groove)
    if (s >= 3 && s <= 13) {
      const fiss2X = curX + (s % 2 === 0 ? 1 : 0);
      ctx.fillRect(fiss2X, curY - trunkStepH, 2, trunkStepH);
    }
    // Fissure 3 (Right shade groove)
    const fiss3X = curX + Math.floor(halfW * 0.45);
    ctx.fillRect(fiss3X, curY - trunkStepH, 2, trunkStepH);

    // 3. Rough Bark Plates (Thớ gỗ sần sùi)
    ctx.fillStyle = barkMidTone;
    ctx.fillRect(curX - halfW + 3, curY - trunkStepH + 1, Math.floor(halfW * 0.6), trunkStepH - 1);
    ctx.fillRect(curX + 2, curY - trunkStepH, Math.floor(halfW * 0.6), trunkStepH - 1);

    // 4. Sunlit Bark Ridge (Vỏ đón nắng bên phải)
    ctx.fillStyle = barkSunlit;
    ctx.fillRect(curX + halfW - 4, curY - trunkStepH, 3, trunkStepH);
    ctx.fillStyle = barkHighlight;
    ctx.fillRect(curX + halfW - 2, curY - trunkStepH + 1, 1, trunkStepH - 2);

    // 5. Ancient Lichen & Moss Patches (Rêu mốc bám vỏ cây già bên trái)
    if (s % 2 === 0) {
      ctx.fillStyle = barkLichenShade;
      ctx.fillRect(curX - halfW, curY - trunkStepH, 3, trunkStepH);
      ctx.fillStyle = barkLichenMid;
      ctx.fillRect(curX - halfW + 1, curY - trunkStepH + 1, 2, trunkStepH - 2);
    }
  }

  // Weathered Knots / Tree Burls (Mắt Cây Cổ Thụ Gồ Ghề)
  // Lower Knot
  const knot1X = plantX + swayTrunkMid - 3;
  const knot1Y = plantY - 38;
  ctx.fillStyle = barkDeepCrevice;
  ctx.fillRect(knot1X - 3, knot1Y - 3, 6, 6);
  ctx.fillStyle = barkDarkWood;
  ctx.fillRect(knot1X - 2, knot1Y - 2, 4, 4);
  ctx.fillStyle = barkHighlight;
  ctx.fillRect(knot1X - 4, knot1Y - 2, 1, 4);
  ctx.fillRect(knot1X + 3, knot1Y - 1, 1, 3);
  ctx.fillStyle = barkLichenMid;
  ctx.fillRect(knot1X - 2, knot1Y - 4, 4, 1);

  // Upper Knot
  const knot2X = plantX + swayFork * 0.75 + 5;
  const knot2Y = plantY - 60;
  ctx.fillStyle = barkDeepCrevice;
  ctx.fillRect(knot2X - 2, knot2Y - 2, 5, 5);
  ctx.fillStyle = barkSunlit;
  ctx.fillRect(knot2X - 3, knot2Y - 1, 1, 3);
  ctx.fillStyle = barkHighlight;
  ctx.fillRect(knot2X + 2, knot2Y - 1, 1, 3);

  // --------------------------------------------------------------------------
  // 7. LAYER 4: GNARLED TWISTING BRANCHES (Cành Cổ Thụ Vươn Đỡ Tán)
  // --------------------------------------------------------------------------
  const forkX = plantX + swayFork;
  const forkY = plantY - 76;

  const drawBranchSegment = (bx1: number, by1: number, bx2: number, by2: number, bw: number) => {
    const steps = 8;
    for (let b = 0; b <= steps; b++) {
      const bt = b / steps;
      const bx = Math.round(bx1 + (bx2 - bx1) * bt);
      const by = Math.round(by1 + (by2 - by1) * bt);
      const w = Math.max(3, Math.round(bw * (1 - bt * 0.55)));

      // Branch underside shadow
      ctx.fillStyle = barkDeepCrevice;
      ctx.fillRect(bx - Math.floor(w / 2), by, w, 3);
      // Mid bark
      ctx.fillStyle = barkDarkWood;
      ctx.fillRect(bx - Math.floor(w / 2) + 1, by - 1, w - 1, 3);
      // Sunlit upper surface
      ctx.fillStyle = barkSunlit;
      ctx.fillRect(bx - Math.floor(w / 2) + 1, by - 3, Math.max(2, w - 2), 2);
      // Moss ridge on top
      if (b % 2 === 0) {
        ctx.fillStyle = barkLichenMid;
        ctx.fillRect(bx - 1, by - 4, 3, 2);
      }
    }
  };

  // Lower-Left Major Bough
  drawBranchSegment(forkX - 4, forkY, plantX - 48 + swayCanopyMid * 0.9, plantY - 96, 9);
  // Lower-Right Major Bough
  drawBranchSegment(forkX + 6, forkY, plantX + 50 + swayCanopyMid * 0.9, plantY - 94, 9);
  // Upper-Left Bough
  drawBranchSegment(forkX - 2, forkY - 4, plantX - 22 + swayCanopyTop * 0.85, plantY - 124, 7);
  // Upper-Right Bough
  drawBranchSegment(forkX + 4, forkY - 4, plantX + 24 + swayCanopyTop * 0.85, plantY - 126, 7);
  // Central Crown Spire
  drawBranchSegment(forkX + 1, forkY - 6, plantX + 3 + swayCanopyTop, plantY - 146, 6);

  // --------------------------------------------------------------------------
  // 8. LAYER 5: TOWERING THICK CANOPY (Tán Lá Dày, Cao - Đa Tầng 32-Bit)
  // --------------------------------------------------------------------------
  // Lobe 1: Lower-Left Canopy (Tán Trái Thấp)
  const l1X = plantX - 48 + swayCanopyMid;
  const l1Y = plantY - 98;
  drawOrangeFoliageCluster(l1X, l1Y, 32, 25, mainFoliagePalette);

  // Lobe 2: Lower-Right Canopy (Tán Phải Thấp)
  const l2X = plantX + 50 + swayCanopyMid;
  const l2Y = plantY - 96;
  drawOrangeFoliageCluster(l2X, l2Y, 34, 26, mainFoliagePalette);

  // Lobe 3: Mid-Left Heart Canopy (Tán Giữa Trái)
  const l3X = plantX - 24 + swayCanopyMid * 1.1;
  const l3Y = plantY - 120;
  drawOrangeFoliageCluster(l3X, l3Y, 36, 28, mainFoliagePalette);

  // Lobe 4: Mid-Right Heart Canopy (Tán Giữa Phải)
  const l4X = plantX + 26 + swayCanopyMid * 1.1;
  const l4Y = plantY - 118;
  drawOrangeFoliageCluster(l4X, l4Y, 38, 28, mainFoliagePalette);

  // Lobe 5: Upper Crown Canopy (Tán Cao Trung Tâm)
  const l5X = plantX - 6 + swayCanopyTop * 0.95;
  const l5Y = plantY - 142;
  drawOrangeFoliageCluster(l5X, l5Y, 34, 26, topFoliagePalette);

  // Lobe 6: Towering Spire Canopy (Tán Đỉnh Vươn Cao)
  const l6X = plantX + 4 + swayCanopyTop;
  const l6Y = plantY - 160;
  drawOrangeFoliageCluster(l6X, l6Y, 28, 22, topFoliagePalette);

  // Outward Leaf Sprigs (Chùm lá nhô ra rìa tán)
  const drawLeafSprig = (lx: number, ly: number, dx: number, dy: number) => {
    ctx.fillStyle = "#166534";
    ctx.fillRect(lx, ly, 3, 3);
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(lx + dx * 2, ly + dy * 2, 3, 2);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(lx + dx * 4, ly + dy * 3, 2, 2);
  };
  drawLeafSprig(l1X - 32, l1Y + 4, -1, 1);
  drawLeafSprig(l2X + 34, l2Y + 4, 1, 1);
  drawLeafSprig(l3X - 36, l3Y - 6, -1, -1);
  drawLeafSprig(l4X + 38, l4Y - 6, 1, -1);
  drawLeafSprig(l6X - 26, l6Y - 10, -1, -1);
  drawLeafSprig(l6X + 26, l6Y - 10, 1, -1);
  drawLeafSprig(l6X, l6Y - 22, 0, -1);

  // --------------------------------------------------------------------------
  // 9. LAYER 6: RIPE ORANGES IN EACH CANOPY CLUSTER (Mỗi Tán Lá Có Vài Trái Cam)
  // --------------------------------------------------------------------------
  // Lobe 1 Oranges (3 fruits nestled in lower-left)
  drawPixelOrange(l1X - 10, l1Y + 6, 7, false, 0);
  drawPixelOrange(l1X + 8, l1Y + 10, 6, false, 1);
  drawPixelOrange(l1X + 16, l1Y - 4, 6, false, 2);

  // Lobe 2 Oranges (3 fruits nestled in lower-right)
  drawPixelOrange(l2X - 12, l2Y + 8, 6, false, 3);
  drawPixelOrange(l2X + 8, l2Y + 10, 7, false, 4);
  drawPixelOrange(l2X - 4, l2Y - 4, 6, false, 5);

  // Lobe 3 Oranges (3 fruits nestled in mid-left)
  drawPixelOrange(l3X - 14, l3Y + 6, 7, false, 6);
  drawPixelOrange(l3X + 4, l3Y + 12, 6, false, 7);
  drawPixelOrange(l3X - 2, l3Y - 8, 6, false, 8);

  // Lobe 4 Oranges (3 fruits nestled in mid-right)
  drawPixelOrange(l4X - 8, l4Y + 8, 6, false, 9);
  drawPixelOrange(l4X + 14, l4Y + 4, 7, false, 10);
  drawPixelOrange(l4X + 4, l4Y - 8, 6, false, 11);

  // Lobe 5 Oranges (3 fruits in upper crown)
  drawPixelOrange(l5X - 12, l5Y + 4, 6, false, 12);
  drawPixelOrange(l5X + 8, l5Y + 6, 7, false, 13);
  drawPixelOrange(l5X + 2, l5Y - 6, 6, false, 14);

  // Lobe 6 Oranges (2 fruits in towering spire)
  drawPixelOrange(l6X - 6, l6Y + 2, 6, false, 15);
  drawPixelOrange(l6X + 8, l6Y - 2, 6, false, 16);

  // Dangling Exposed Oranges hanging beneath foliage with stems
  drawPixelOrange(l1X - 2, l1Y + 22, 6, true, 17);
  drawPixelOrange(l2X + 2, l2Y + 22, 6, true, 18);
  drawPixelOrange(plantX + swayFork + 2, plantY - 84, 7, true, 19);

  // --------------------------------------------------------------------------
  // 10. LAYER 7: FALLING ORANGES ANIMATION (Hay Có Quả Cam Rớt Xuống Thay Vì Lá Rớt)
  // --------------------------------------------------------------------------
  /**
   * Staggered falling oranges:
   * 3 independent drop streams on a 4.5s cycle.
   * Features:
   * - Detachment from canopy branches
   * - Accelerated freefall under gravity with air resistance & wind drift
   * - Rotating highlight gleam during descent
   * - Authentic bounce on grass with squash & stretch
   * - Citrus juice splash burst upon ground impact
   * - Settling into grass before absorbing into fertile ground
   */
  const dropStreams = [
    { startRelX: -26, startRelY: -115, endRelX: -22, seedOff: 0 },
    { startRelX: 30, startRelY: -110, endRelX: 34, seedOff: 1500 },
    { startRelX: 2, startRelY: -140, endRelX: 4, seedOff: 3000 }
  ];

  const cycleDuration = 4500; // 4.5 seconds per cycle

  dropStreams.forEach((stream, idx) => {
    const streamTime = (now + stream.seedOff + seed * 80) % cycleDuration;
    const progress = streamTime / cycleDuration;

    const startX = plantX + stream.startRelX + swayCanopyMid;
    const startY = plantY + stream.startRelY;
    const groundY = plantY - 3;
    const targetX = plantX + stream.endRelX;

    // Phase 1: Freefall (0.00 <= progress < 0.42)
    if (progress < 0.42) {
      const t = progress / 0.42;
      // Gravity acceleration curve (y = y0 + g * t^2)
      const curY = Math.round(startY + (groundY - startY) * (t * t));
      // Horizontal drift with wind
      const curX = Math.round(startX + (targetX - startX) * t + Math.sin(t * 8 + idx) * 3);

      // Trailing subtle citrus aroma sparkle
      if (t > 0.15) {
        ctx.fillStyle = "rgba(254, 240, 138, 0.6)";
        ctx.fillRect(curX - 1, curY - 8, 2, 2);
      }

      // Tumbling orange: rotating highlight gleam
      const rot = Math.floor(t * 16 + idx) % 4;
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(curX - 2, curY + 2, 4, 1);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(curX - 3, curY - 1, 6, 2);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(curX - 2, curY - 2, 4, 2);
      // Rotating shine dot
      const shineOffsets = [[-1, -2], [1, -2], [1, 0], [-1, 0]];
      const [shX, shY] = shineOffsets[rot];
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(curX + shX, curY + shY, 1, 1);
    }
    // Phase 2: Ground Bounce & Juice Splash (0.42 <= progress < 0.65)
    else if (progress < 0.65) {
      const bounceT = (progress - 0.42) / 0.23;
      let bounceY = groundY;
      let bounceW = 6;
      let bounceH = 6;

      if (bounceT < 0.55) {
        // First large bounce (arcs up 13px)
        const arc = Math.sin((bounceT / 0.55) * Math.PI);
        bounceY = groundY - Math.round(arc * 13);
        bounceW = arc > 0.3 ? 5 : 7;
        bounceH = arc > 0.3 ? 7 : 4;
      } else {
        // Second micro bounce (arcs up 4px)
        const arc = Math.sin(((bounceT - 0.55) / 0.45) * Math.PI);
        bounceY = groundY - Math.round(arc * 4);
        bounceW = 6;
        bounceH = 5;
      }

      const rollX = Math.round(targetX + bounceT * 8);

      // Citrus Juice Splash on impact
      if (bounceT < 0.35) {
        const splashProgress = bounceT / 0.35;
        const splashColors = ["#F97316", "#FEF08A", "#FB923C", "#EA580C"];
        for (let sp = 0; sp < 4; sp++) {
          const spAngle = (sp / 4) * Math.PI - Math.PI / 8;
          const spDist = splashProgress * 12;
          const spX = Math.round(targetX + Math.cos(spAngle) * spDist * (sp % 2 === 0 ? 1 : -1));
          const spY = Math.round(groundY - Math.sin(spAngle) * spDist * 0.7);
          ctx.fillStyle = splashColors[sp];
          ctx.fillRect(spX, spY, 2, 2);
        }
      }

      // Drawing bouncing fruit
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(rollX - Math.floor(bounceW / 2) + 1, bounceY + Math.floor(bounceH / 2) - 1, bounceW - 2, 1);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(rollX - Math.floor(bounceW / 2), bounceY - Math.floor(bounceH / 2) + 1, bounceW, bounceH - 2);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(rollX - Math.floor(bounceW / 2) + 1, bounceY - Math.floor(bounceH / 2), bounceW - 2, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(rollX, bounceY - 1, 1, 1);
    }
    // Phase 3: Resting in Grass (0.65 <= progress < 0.90)
    else if (progress < 0.90) {
      const settledX = targetX + 8;
      const settledY = groundY;

      // Ripe fruit resting on grass
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(settledX - 2, settledY + 2, 5, 1);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(settledX - 3, settledY, 6, 2);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(settledX - 2, settledY - 2, 5, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(settledX - 1, settledY - 1, 1, 1);
      // Small green leaf fallen beside it
      ctx.fillStyle = "#22C55E";
      ctx.fillRect(settledX + 3, settledY - 1, 2, 1);
      ctx.fillStyle = "#15803D";
      ctx.fillRect(settledX + 4, settledY, 2, 1);
    }
    // Phase 4: Dissolve & Re-absorb into soil (0.90 <= progress <= 1.0)
    else {
      const dissolveT = (progress - 0.90) / 0.10;
      const alpha = 1.0 - dissolveT;
      const settledX = targetX + 8;
      const settledY = groundY;

      ctx.fillStyle = `rgba(249, 115, 22, ${alpha})`;
      ctx.fillRect(settledX - 2, settledY - 1, 5, 3);
      // Golden nutrient sparkles ascending
      ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
      ctx.fillRect(settledX - 1, settledY - 3 - Math.round(dissolveT * 8), 2, 2);
    }
  });

  // --------------------------------------------------------------------------
  // 11. LAYER 8: PERMANENT FALLEN ORANGES NESTLED AT BASE
  // --------------------------------------------------------------------------
  // Two juicy ripe fallen oranges naturally nestled in grass under the ancient tree
  const drawFallenGrassOrange = (gx: number, gy: number, flip: boolean) => {
    ctx.fillStyle = "rgba(10, 5, 2, 0.4)";
    ctx.fillRect(gx - 2, gy + 3, 6, 1);
    ctx.fillStyle = "#7C2D12";
    ctx.fillRect(gx - 2, gy + 2, 5, 1);
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(gx - 3, gy, 6, 2);
    ctx.fillStyle = "#F97316";
    ctx.fillRect(gx - 2, gy - 2, 5, 2);
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(gx - 1, gy - 1, 1, 1);
    // Green stem leaf
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(flip ? gx - 4 : gx + 3, gy - 1, 2, 1);
  };

  drawFallenGrassOrange(plantX - 20, plantY - 2, true);
  drawFallenGrassOrange(plantX + 18, plantY - 3, false);

  ctx.restore();
}

// ============================================================================
// 32-BIT MASTERPIECE PIXEL ART: THÚ RỪNG ĂN TRỘM HẠT GIỐNG (MONKEY, DOG, FOX)
// ============================================================================
/**
 * Authentic high-detail pixel art models based on biological characteristics:
 * 1. 🐒 KHỈ (Monkey):
 *    - Lông sần sùi (coarse, shaggy fur with rugged notches on back and rump)
 *    - Đuôi dài cong vút qua lưng (prehensile arching curling tail that swishes)
 *    - Mặt hồng hiếu kỳ (pinkish face, curious dark eyes with gleam, round ears)
 *    - Dáng nhảy 4 chân thoăn thoắt (scampering gallop)
 *    - Nếu đã trộm hạt: phồng má to (stuffed cheek pouch) hoặc hai tay ôm khư khư hạt vàng
 *
 * 2. 🐕 CHÓ SĂN (Wild Hound):
 *    - Chó có tai (distinct erect perked ears reacting to wind)
 *    - Thân hình săn chắc thon dài, chân sải dài phi nước đại với tốc độ rất nhanh (galloping leap)
 *    - Đuôi vểnh cao ngoe nguẩy, mõm há thè lưỡi hồng thở hào hển
 *    - Nếu đã trộm hạt: ngậm chặt hạt giống vàng trong mõm
 *
 * 3. 🦊 CÁO LỬA (Red Fox):
 *    - Đuôi to xù bông (magnificent voluminous bushy tail with snowy white brush tip)
 *    - Đôi tai nhọn hình tam giác viền đen, mõm nhọn thanh thoát với yếm ngực trắng
 *    - Bộ lông cam lửa óng ả, 4 chân mang "bít tất đen" (black stockings)
 *    - Bước chạy luồn lách uyển chuyển, nếu đã trộm hạt ngậm hạt vàng lấp lánh
 */
export function drawAnimalThief(
  ctx: CanvasRenderingContext2D,
  thief: AnimalThief,
  now: number
) {
  ctx.save();
  const tx = Math.round(thief.x);
  const ty = Math.round(thief.y);
  ctx.translate(tx, ty);

  // Direction: if moving left (or facing left), flip horizontally
  if (thief.facing === "left") {
    ctx.scale(-1, 1);
  }

  const f = thief.frameIndex % 4;

  // --------------------------------------------------------------------------
  // 1. 🐒 MONKEY (Khỉ rừng - Lông sần sùi, đuôi cong, phồng má ngậm hạt)
  // --------------------------------------------------------------------------
  if (thief.species === "monkey") {
    // Ground Shadow
    ctx.fillStyle = "rgba(15, 10, 5, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const bobY = (f === 1 || f === 3) ? -2 : 0;
    const tailWag = Math.sin(now * 0.012 + thief.tailWagOffset) * 3;

    // A. Curled Prehensile Tail (Đuôi cong tít trên lưng)
    ctx.fillStyle = "#3E2312";
    ctx.fillRect(-7, -8 + bobY, 3, 3);
    ctx.fillRect(-9, -11 + bobY, 3, 3);
    ctx.fillRect(-10, -14 + bobY + tailWag * 0.3, 3, 3);
    ctx.fillRect(-9, -17 + bobY + tailWag * 0.6, 3, 3);
    ctx.fillRect(-6, -19 + bobY + tailWag, 3, 3);
    ctx.fillRect(-3, -18 + bobY + tailWag, 3, 2);
    // Tail fur highlight
    ctx.fillStyle = "#6B3F1B";
    ctx.fillRect(-8, -12 + bobY, 2, 2);
    ctx.fillRect(-8, -16 + bobY, 2, 2);
    ctx.fillRect(-5, -18 + bobY + tailWag, 2, 1);

    // B. Shaggy Body (Lông sần sùi - viền pixel gồ ghề)
    ctx.fillStyle = "#3E2312";
    ctx.fillRect(-6, -12 + bobY, 12, 8);
    ctx.fillRect(-8, -10 + bobY, 2, 4); // Shaggy rump tuft
    ctx.fillRect(-7, -13 + bobY, 3, 2); // Shaggy shoulder tuft

    // Mid coarse fur
    ctx.fillStyle = "#6B3F1B";
    ctx.fillRect(-5, -11 + bobY, 10, 6);
    // Shaggy fur jagged notches
    ctx.fillStyle = "#965C2C";
    ctx.fillRect(-4, -13 + bobY, 3, 2);
    ctx.fillRect(0, -13 + bobY, 3, 2);
    ctx.fillRect(-6, -9 + bobY, 2, 2);

    // Pale underbelly
    ctx.fillStyle = "#D4A373";
    ctx.fillRect(-2, -7 + bobY, 6, 3);

    // C. Limbs (Chân tay thoăn thoắt nhảy chồm)
    ctx.fillStyle = "#3E2312";
    if (f === 0) {
      // Gallop frame 0: Front paws reach forward, back paws push back
      ctx.fillRect(-7, -5 + bobY, 3, 5);
      ctx.fillRect(-9, 0 + bobY, 4, 2);
      ctx.fillRect(4, -6 + bobY, 3, 6);
      ctx.fillRect(6, 0 + bobY, 3, 2);
    } else if (f === 1) {
      // Gallop frame 1: Air hop
      ctx.fillRect(-5, -7 + bobY, 3, 5);
      ctx.fillRect(2, -8 + bobY, 3, 5);
    } else if (f === 2) {
      // Gallop frame 2: Front paws land, back legs tuck
      ctx.fillRect(-4, -6 + bobY, 3, 5);
      ctx.fillRect(5, -4 + bobY, 3, 5);
      ctx.fillRect(5, 0 + bobY, 4, 2);
    } else {
      // Gallop frame 3: Back legs drive forward
      ctx.fillRect(-6, -4 + bobY, 3, 5);
      ctx.fillRect(-5, 0 + bobY, 3, 2);
      ctx.fillRect(2, -6 + bobY, 3, 5);
    }

    // D. Head & Expressive Face (Mặt hồng tinh ranh, tai tròn vểnh)
    ctx.fillStyle = "#3E2312";
    ctx.fillRect(3, -15 + bobY, 8, 8);
    ctx.fillStyle = "#6B3F1B";
    ctx.fillRect(4, -14 + bobY, 6, 6);

    // Round Monkey Ears
    ctx.fillStyle = "#FBCFE8";
    ctx.fillRect(2, -14 + bobY, 2, 3);
    ctx.fillStyle = "#BE185D";
    ctx.fillRect(2, -13 + bobY, 1, 1);

    // Pinkish Face Plate
    ctx.fillStyle = "#FBCFE8";
    ctx.fillRect(6, -13 + bobY, 5, 5);
    ctx.fillRect(7, -14 + bobY, 3, 1);

    // Inquisitive Dark Eye with shine
    ctx.fillStyle = "#180C05";
    ctx.fillRect(8, -12 + bobY, 2, 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(8, -12 + bobY, 1, 1);

    // Snout / Muzzle
    ctx.fillStyle = "#D4A373";
    ctx.fillRect(9, -10 + bobY, 3, 3);
    ctx.fillStyle = "#180C05";
    ctx.fillRect(11, -10 + bobY, 1, 1);

    // E. Stealing Feature: Puffed Cheek / Stolen Golden Seed
    if (thief.hasStolen) {
      // Puffed bulging cheek pouch
      ctx.fillStyle = "#F472B6";
      ctx.fillRect(7, -9 + bobY, 4, 4);
      // Golden seed held in paw or gleaming in cheek
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(11, -8 + bobY, 4, 4);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(12, -7 + bobY, 2, 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(11, -8 + bobY, 1, 1);
    }
  }

  // --------------------------------------------------------------------------
  // 2. 🐕 WILD HOUND (Chó săn - Tai vểnh, chạy rất nhanh, thân hình săn chắc)
  // --------------------------------------------------------------------------
  else if (thief.species === "dog") {
    // Ground Shadow
    ctx.fillStyle = "rgba(15, 10, 5, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const bobY = (f === 1) ? -3 : (f === 3) ? -1 : 0;
    const tailWag = Math.sin(now * 0.024 + thief.tailWagOffset) * 4;

    // A. Upright Wagging Tail (Đuôi vểnh cao ngoe nguẩy)
    ctx.fillStyle = "#78350F";
    ctx.fillRect(-10, -9 + bobY, 3, 3);
    ctx.fillRect(-13, -12 + bobY + tailWag * 0.5, 3, 3);
    ctx.fillRect(-15, -16 + bobY + tailWag, 3, 4);
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(-14, -17 + bobY + tailWag, 2, 2);

    // B. Lean Streamlined Body (Thân hình săn chắc thon dài)
    ctx.fillStyle = "#78350F";
    ctx.fillRect(-8, -11 + bobY, 16, 7);
    ctx.fillRect(-6, -12 + bobY, 12, 8);
    // Warm tawny mid-coat
    ctx.fillStyle = "#B45309";
    ctx.fillRect(-7, -11 + bobY, 14, 6);
    // Sunlit dorsal flank
    ctx.fillStyle = "#D97706";
    ctx.fillRect(-5, -12 + bobY, 10, 2);
    // Creamy white chest & throat
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(4, -9 + bobY, 4, 5);
    ctx.fillRect(-2, -6 + bobY, 8, 2);

    // C. High-Speed Galloping Legs (Chạy nhanh - sải chân dài phi nước đại)
    ctx.fillStyle = "#78350F";
    if (f === 0) {
      // Full extension stride: paws stretched wide
      ctx.fillRect(-11, -7 + bobY, 3, 5);
      ctx.fillRect(-14, -3 + bobY, 4, 2);
      ctx.fillRect(7, -7 + bobY, 3, 5);
      ctx.fillRect(10, -3 + bobY, 4, 2);
    } else if (f === 1) {
      // In-air leap: airborne forward thrust
      ctx.fillRect(-8, -9 + bobY, 3, 5);
      ctx.fillRect(5, -9 + bobY, 3, 5);
    } else if (f === 2) {
      // Contracted stride: legs tucked under torso
      ctx.fillRect(-4, -6 + bobY, 3, 6);
      ctx.fillRect(-4, 0 + bobY, 4, 2);
      ctx.fillRect(3, -6 + bobY, 3, 6);
      ctx.fillRect(3, 0 + bobY, 4, 2);
    } else {
      // Push-off stride: front legs reaching forward
      ctx.fillRect(-9, -5 + bobY, 3, 6);
      ctx.fillRect(6, -6 + bobY, 3, 6);
      ctx.fillRect(8, -1 + bobY, 4, 2);
    }

    // D. Head & Alert Ears (Chó có tai - đôi tai vểnh cao)
    ctx.fillStyle = "#78350F";
    ctx.fillRect(6, -14 + bobY, 8, 7);
    ctx.fillStyle = "#B45309";
    ctx.fillRect(7, -13 + bobY, 6, 5);

    // Erect Pointed Ears (Tai vểnh nhọn)
    ctx.fillStyle = "#78350F";
    ctx.fillRect(6, -18 + bobY, 3, 5);
    ctx.fillRect(8, -17 + bobY, 2, 4);
    ctx.fillStyle = "#FDA4AF";
    ctx.fillRect(7, -16 + bobY, 1, 3);

    // Dark canine eye
    ctx.fillStyle = "#180C05";
    ctx.fillRect(9, -12 + bobY, 2, 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(9, -12 + bobY, 1, 1);

    // Tapered Muzzle & Open Mouth
    ctx.fillStyle = "#78350F";
    ctx.fillRect(11, -11 + bobY, 5, 4);
    ctx.fillStyle = "#180C05";
    ctx.fillRect(15, -11 + bobY, 2, 2);

    // Pink lolling tongue (Thè lưỡi thở hào hển)
    ctx.fillStyle = "#F472B6";
    ctx.fillRect(13, -7 + bobY, 3, 2);

    // E. Stealing Feature: Golden Seed clamped in Jaws
    if (thief.hasStolen) {
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(14, -9 + bobY, 4, 4);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(15, -8 + bobY, 2, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(14, -9 + bobY, 1, 1);
    }
  }

  // --------------------------------------------------------------------------
  // 3. 🦊 RED FOX (Cáo lửa - Đuôi to xù bông, tai nhọn tam giác, bít tất đen)
  // --------------------------------------------------------------------------
  else {
    // Ground Shadow
    ctx.fillStyle = "rgba(15, 10, 5, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const bobY = (f === 1 || f === 3) ? -2 : 0;
    const tailWave = Math.sin(now * 0.014 + thief.tailWagOffset) * 4;

    // A. Giant Bushy Plume Tail (Đuôi to xù bông đồ sộ với chỏm trắng)
    ctx.fillStyle = "#9A3412";
    ctx.fillRect(-9, -9 + bobY, 4, 4);
    // Mid massive bushy body of tail (đuôi to xù)
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(-15, -13 + bobY + tailWave * 0.5, 7, 7);
    ctx.fillRect(-20, -16 + bobY + tailWave * 0.8, 8, 8);
    // Fiery orange tail highlight
    ctx.fillStyle = "#F97316";
    ctx.fillRect(-14, -12 + bobY + tailWave * 0.5, 5, 5);
    ctx.fillRect(-19, -15 + bobY + tailWave * 0.8, 6, 6);

    // Snowy White Brush Tip (Chỏm đuôi trắng tinh khôi)
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-24, -17 + bobY + tailWave, 5, 6);
    ctx.fillRect(-26, -16 + bobY + tailWave, 3, 4);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-23, -15 + bobY + tailWave, 2, 3);

    // B. Slender Fiery Body (Thân hình uyển chuyển cam lửa)
    ctx.fillStyle = "#9A3412";
    ctx.fillRect(-7, -10 + bobY, 14, 6);
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(-6, -11 + bobY, 12, 6);
    ctx.fillStyle = "#F97316";
    ctx.fillRect(-4, -12 + bobY, 8, 2);

    // White Chest Bib & Underbelly (Yếm ngực trắng)
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(3, -9 + bobY, 4, 5);
    ctx.fillRect(-2, -6 + bobY, 6, 2);

    // C. Slender Legs with Black Stockings (4 chân mang bít tất đen)
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(-6, -6 + bobY, 3, 3);
    ctx.fillRect(4, -6 + bobY, 3, 3);
    // Lower leg & paws: pitch-black stockings
    ctx.fillStyle = "#0F172A";
    if (f === 0) {
      ctx.fillRect(-7, -3 + bobY, 3, 4);
      ctx.fillRect(-9, 0 + bobY, 3, 2);
      ctx.fillRect(6, -4 + bobY, 3, 5);
      ctx.fillRect(7, 0 + bobY, 3, 2);
    } else if (f === 1) {
      ctx.fillRect(-5, -5 + bobY, 3, 4);
      ctx.fillRect(4, -6 + bobY, 3, 4);
    } else if (f === 2) {
      ctx.fillRect(-3, -4 + bobY, 3, 5);
      ctx.fillRect(2, -4 + bobY, 3, 5);
    } else {
      ctx.fillRect(-8, -4 + bobY, 3, 5);
      ctx.fillRect(5, -5 + bobY, 3, 5);
      ctx.fillRect(6, 0 + bobY, 3, 2);
    }

    // D. Head & Triangular Ears (Tai nhọn tam giác, mõm nhọn)
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(5, -13 + bobY, 7, 6);
    ctx.fillStyle = "#F97316";
    ctx.fillRect(6, -12 + bobY, 5, 4);

    // Sharp Triangular Ears with Black Backs
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(6, -17 + bobY, 3, 5);
    ctx.fillRect(5, -16 + bobY, 1, 3);
    // White inner ear fluff
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(7, -15 + bobY, 1, 3);

    // White Cheek Ruff & Pointed Snout
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(8, -9 + bobY, 3, 3);
    ctx.fillRect(6, -8 + bobY, 2, 2);

    // Slender Muzzle
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(10, -10 + bobY, 4, 3);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(13, -10 + bobY, 2, 2);

    // Golden Amber Fox Eye
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(8, -12 + bobY, 2, 2);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(9, -12 + bobY, 1, 2);

    // E. Stealing Feature: Golden Seed held in mouth
    if (thief.hasStolen) {
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(12, -8 + bobY, 4, 4);
      ctx.fillStyle = "#EA580C";
      ctx.fillRect(13, -7 + bobY, 2, 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(12, -8 + bobY, 1, 1);
    }
  }

  ctx.restore();
}

export function EchoesOfBloomGame({ inSplitView = false }: EchoesOfBloomGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logContainerRef = useRef<HTMLDivElement | null>(null);
  // --- React UI States ---
  const [hp, setHp] = useState<number>(BASE_MAX_HP);
  const [maxHp, setMaxHp] = useState<number>(BASE_MAX_HP);
  const [seeds, setSeeds] = useState<number>(INITIAL_SEEDS);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [gameState, setGameState] = useState<GameState>("PLAYING");
  const [activeTileIndex, setActiveTileIndex] = useState<number>(SPAWN_TILE);
  const [giantTimeRemaining, setGiantTimeRemaining] = useState<number>(0);
  const [isInFalseReality, setIsInFalseReality] = useState<boolean>(false);
  const [isClient, setIsClient] = useState<boolean>(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const [logs, setLogs] = useState<TerminalLog[]>([
    {
      id: "log_init_1",
      time: "00:00",
      tag: "INFO",
      message: "3000-Tile Vast Ancient Forest initialized. Center Glade at Tile 1500. 32-bit pixel art sanctuary online!",
      type: "default"
    },
    {
      id: "log_init_2",
      time: "00:00",
      tag: "SYSTEM",
      message: "Trồng cây tự nhiên: Nhấn [E / Space] hoặc nút [🌱 Gieo Mầm] để trồng cây. Cây sẽ tự động sinh trưởng trong 5 đến 10 giây rồi nở hoa rực rỡ và ban tặng Quẻ Xăm Phương Đông ẩn dụ!",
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

    // Animal Thief Packs (Bầy Khỉ / Bầy Chó / Bầy Cáo)
    animalThieves: [] as AnimalThief[],
    animalPackTimer: 25.0,
    worldTreeGiftCooldown: 0,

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
      dialogueTimer: 25.0,
      attackCooldown: 0,
      attackAnimTimer: 0,
      kissCooldown: 0,
      kissCount: 0,
      kissAnimTimer: 0,
      faintTimer: 0,
      isDead: false,
      isSpirit: false,
      spiritAngle: 0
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

    // Interactive Landmark Biomes Systems
    driftingLogs: createInitialDriftingLogs(),
    floralBridges: [] as FloralBridge[],
    ancientBraziers: createInitialBraziers(),
    snowflakes: [] as SnowflakeParticle[],
    waterMists: [] as WaterMistParticle[],
    hasCrystalShield: false,
    crystalShieldTimer: 0,
    rainbowSpeedTimer: 0,
    frostChillTimer: 0,
    blizzardGustTimer: 0,
    blizzardGustStrength: 0,
    waterfallCleansedTimer: 0,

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
      prince_idle: "/games/echoes-of-bloom/characters/prince_idle.png",
      prince_walk: "/games/echoes-of-bloom/characters/prince_walk.png",
      prince_attack: "/games/echoes-of-bloom/characters/prince_attack.png",
      prince_kiss: "/games/echoes-of-bloom/characters/prince_kiss.png",
      prince_faint: "/games/echoes-of-bloom/characters/prince_faint.png",
      prince_dissolve: "/games/echoes-of-bloom/characters/prince_dissolve.png",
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
  // Trigger bloom effects when plant reaches stage 4
  const triggerPlantBloom = useCallback((plant: PlantData) => {
    const s = stateRef.current;
    const plantX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;

    plant.stage = 4;
    plant.isBloomed = true;
    plant.burstTimer = 0.8;
    plant.burstAnimFrame = 0;
    s.stats.plantsBloomed += 1;

    // Quẻ Xăm Phương Đông Ẩn Dụ khi cây trưởng thành nở rộ
    if (!plant.oracleVerse) {
      plant.oracleVerse = EASTERN_ORACLE_VERSES[Math.floor(Math.random() * EASTERN_ORACLE_VERSES.length)];
    }
    const verse = plant.oracleVerse;
    spawnFloatingText(plantX, GROUND_Y - 95, `📜 ${verse.title}`, "#FDE047");
    spawnFloatingText(plantX, GROUND_Y - 75, `"${verse.verse}"`, "#E0E7FF");
    addLog("ORACLE", `[LINH XĂM CỔ THỤ] ${verse.title}: "${verse.verse}" — ${verse.meaning}`, "magic");

    // 1. 🌼 DANDELION MECHANICS (Lifespan 10-20s & 0 or 1 Seed, No flight)
    if (plant.seedType === "dandelion") {
      spawnSeedBurst(plantX, GROUND_Y - 20);

      // Thiết lập vòng đời 10.0 đến 20.0 giây (có sinh có tử)
      if (plant.lifespan === undefined) {
        plant.lifespan = Math.round((10.0 + Math.random() * 10.0) * 10) / 10;
        plant.lifespanTimer = 0;
      }

      // Purify current tile
      const curTile = s.tiles[plant.tileIndex];
      if (curTile && curTile.status === "corrupt") {
        curTile.status = "purifying";
        curTile.purifyFrame = 0;
        curTile.purifyTimer = 0;
        s.stats.tilesPurified += 1;
      }

      s.seeds += 1;
      s.hp = Math.min(s.currentMaxHp, s.hp + 200);
      s.stats.seedsHarvested += 1;
      setSeeds(s.seeds);
      setHp(Math.round(s.hp));

      // Random ngẫu nhiên phát tán 0 hoặc 1 hạt giống
      const numParachutes = Math.random() < 0.5 ? 1 : 0;
      for (let p = 0; p < numParachutes; p++) {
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

      if (numParachutes > 0) {
        spawnFloatingText(plantX, s.playerY - 70, `🌼 BỒ CÔNG ANH NỞ RỘ! (+1 Hạt Dù, Vòng đời ${plant.lifespan}s)`, "#FDE047");
        addLog("WIND", `[DANDELION] Cơn gió thần phát tán 1 hạt dù bay xa! Cây có vòng đời ${plant.lifespan}s (Có sinh có tử).`, "magic");
      } else {
        spawnFloatingText(plantX, s.playerY - 70, `🌼 BỒ CÔNG ANH NỞ RỘ! (Vòng đời ${plant.lifespan}s)`, "#FDE047");
        addLog("WIND", `[DANDELION] Hoa bồ công anh nở rộ thanh tịnh (0 hạt phát tán). Cây có vòng đời ${plant.lifespan}s.`, "magic");
      }
    }
    // 2. 🌳 ANCIENT BODHI TREE MECHANICS (20% Mega Bodhi 7 Tiles)
    else if (plant.seedType === "ancient_oak") {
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

      if (s.isInFalseReality) {
        s.activePortals.push({
          id: `return_portal_${Date.now()}`,
          tileIndex: plant.tileIndex,
          type: "ancient_return",
          timer: 9999,
          maxTimer: 9999
        });
        spawnFloatingText(plantX, treeElevation - 95, "🌟 CỔNG THẦN BỒ ĐỀ XUẤT HIỆN! 🌟", "#FDE047");
        addLog("PORTAL_OPEN", `[AWAKENING PORTAL] Cây Bồ Đề mở cổng thần bí thoát khỏi cõi mộng ảo!`, "magic");
      } else {
        if (isMega) {
          spawnFloatingText(plantX, treeElevation - 90, "🌟 ĐẠI THỤ BỒ ĐỀ 7 Ô NỞ RỘ! (+12 Hạt, +600 HP) 🌟", "#FDE047");
          addLog("EARTHQUAKE", `[MEGA BODHI TREE] Sức mạnh đại ngàn thanh tẩy 7 ô liên tiếp (${plant.tileIndex - 3} đến ${plant.tileIndex + 3})!`, "magic");
        } else {
          spawnFloatingText(plantX, treeElevation - 75, "🌳 CÂY BỒ ĐỀ NỞ RỘ! (3 Ô THANH TẨY)", "#34D399");
          addLog("EARTHQUAKE", `[BODHI TREE] Đất mẹ rung chuyển! Thanh tẩy 3 ô liên tiếp (${plant.tileIndex - 1} đến ${plant.tileIndex + 1})!`, "magic");
        }
      }
    }
    // 3. 🍊 ORANGE TREE & GIANT MODE MECHANICS (15s Giant Mode)
    else if (plant.seedType === "orange_tree") {
      spawnSeedBurst(plantX, GROUND_Y - 20);

      const curTile = s.tiles[plant.tileIndex];
      if (curTile && curTile.status === "corrupt") {
        curTile.status = "purifying";
        curTile.purifyFrame = 0;
        curTile.purifyTimer = 0;
        s.stats.tilesPurified += 1;
      }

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

      spawnFloatingText(plantX, GROUND_Y - 75, "🍊 CÂY CAM THẦN: HÓA THÂN KHỔNG LỒ 15S!", "#F97316");
      addLog("GIANT", `[ORANGE TREE] Ăn quả Cam Thần! Tiến vào trạng thái Khổng Lồ (3000 HP) trong 15s!`, "magic");
    }

    // 4. 🌸 FLORAL VINE BRIDGE GENERATION (Adjacent to all 6 Raging Rivers)
    const riverZones = [
      { startTile: 160, endTile: 225 },
      { startTile: 700, endTile: 765 },
      { startTile: 1250, endTile: 1315 },
      { startTile: 1740, endTile: 1805 },
      { startTile: 2270, endTile: 2335 },
      { startTile: 2830, endTile: 2895 }
    ];

    for (const r of riverZones) {
      const isNearBank =
        (plant.tileIndex >= r.startTile - 6 && plant.tileIndex <= r.startTile + 2) ||
        (plant.tileIndex >= r.endTile - 2 && plant.tileIndex <= r.endTile + 6);
      if (isNearBank && !s.floralBridges.some((b) => b.startTile === r.startTile)) {
        s.floralBridges.push({
          id: `bridge_${r.startTile}_${Date.now()}`,
          startTile: r.startTile,
          endTile: r.endTile,
          startX: r.startTile * TILE_SIZE,
          endX: r.endTile * TILE_SIZE,
          y: 414,
          flowersBloomed: true
        });
        gameAudio.playBloomFanfare();
        spawnFloatingText(plantX, s.playerY - 80, "🌸 CẦU HOA VƯỢT DÒNG SÔNG XUẤT HIỆN! 🌿", "#F472B6");
        addLog("RIVER", `[FLORAL BRIDGE] Dây leo nở hoa bắc qua dòng sông cuộn trào (Tile ${r.startTile}-${r.endTile}), tạo lối đi an toàn!`, "magic");
      }
    }

    setStats({ ...s.stats });
  }, [addLog, spawnFloatingText, spawnSeedBurst]);

  // Plant a Seed Action / Interact with existing plant (Natural growth in 5-10 seconds)
  const handlePlantSeed = useCallback(() => {
    const s = stateRef.current;
    if (s.gameState !== "PLAYING" && s.gameState !== "VICTORY") return;

    const currentTile = Math.floor(s.playerX / TILE_SIZE);
    const targetTile = Math.max(0, Math.min(NUM_TILES - 1, currentTile));

    // Check if tile or adjacent tile already has a living plant
    const exactPlant = s.plants.get(targetTile);
    const adjacentPlant = s.plants.get(targetTile + 1) || s.plants.get(targetTile - 1);

    if (exactPlant && !exactPlant.isWithered) {
      if (exactPlant.isBloomed) {
        spawnFloatingText(exactPlant.tileIndex * TILE_SIZE + 32, GROUND_Y - 40, "🌸 Cây đã nở hoa rực rỡ!", "#34D399");
        if (exactPlant.oracleVerse) {
          spawnFloatingText(exactPlant.tileIndex * TILE_SIZE + 32, GROUND_Y - 65, `"${exactPlant.oracleVerse.verse}"`, "#FDE047");
          addLog("ORACLE", `[LINH XĂM] ${exactPlant.oracleVerse.title}: "${exactPlant.oracleVerse.verse}" — ${exactPlant.oracleVerse.meaning}`, "magic");
        }
      } else {
        const timeLeft = Math.max(0, exactPlant.growthDuration - exactPlant.growthTimer);
        const stageName = exactPlant.stage === 0 ? "Hạt mầm 🌱" : exactPlant.stage === 1 ? "Nảy mầm 🌿" : exactPlant.stage === 2 ? "Cây con 🌳" : "Đơm nụ 🌸";
        spawnFloatingText(s.playerX, GROUND_Y - 40, `⏳ ${stageName} (${timeLeft.toFixed(1)}s còn lại)...`, "#FDE047");
      }
      return;
    } else if (!exactPlant && adjacentPlant && !adjacentPlant.isWithered) {
      spawnFloatingText(s.playerX, GROUND_Y - 40, "Quá gần một cây đang lớn!", "#FDE047");
      return;
    }

    // Check seed inventory
    if (s.seeds <= 0) {
      addLog("SYSTEM", "Hết hạt giống! Nở thêm hoa để thu hoạch thêm hạt.", "danger");
      spawnFloatingText(s.playerX, GROUND_Y - 40, "Hết Hạt Giống!", "#EF4444");
      return;
    }

    // Deduct seed and randomly assign seed type: 40% Dandelion, 30% Ancient Oak, 30% Orange Tree
    s.seeds -= 1;
    setSeeds(s.seeds);
    s.playerAnim = "plant";
    s.animTimer = 0.45;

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

    // Thời gian sinh trưởng tự nhiên ngẫu nhiên từ 5.0 đến 10.0 giây
    const growthDuration = Math.round((5.0 + Math.random() * 5.0) * 10) / 10;

    const newPlant: PlantData = {
      id: `plant_${targetTile}_${Date.now()}`,
      tileIndex: targetTile,
      seedType,
      growthDuration,
      growthTimer: 0,
      stage: 0,
      isBloomed: false,
      isWithered: false,
      whisperTimer: 1.0 + Math.random() * 2.0
    };

    s.plants.set(targetTile, newPlant);
    const targetElevation = s.tiles[targetTile]?.elevationY ?? 410;
    spawnFloatingText(targetTile * TILE_SIZE + TILE_SIZE / 2, targetElevation - 30, `Đã gieo ${plantName}! (Lớn trong ${growthDuration.toFixed(1)}s)`, "#10B981");
    spawnSparkles(targetTile * TILE_SIZE + TILE_SIZE / 2, targetElevation, 16);
    addLog("SOWN", `[SOWN] Hạt mầm ${plantName} bén rễ tại Tile ${targetTile}! Cây sẽ nở hoa và ban Linh Xăm sau ${growthDuration.toFixed(1)}s!`, "magic");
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

    // If clicked on a plant, show status or whisper oracle
    if (s.plants.has(clickedTile)) {
      const p = s.plants.get(clickedTile)!;
      if (!p.isBloomed && !p.isWithered) {
        const timeLeft = Math.max(0, p.growthDuration - p.growthTimer);
        const stageName = p.stage === 0 ? "Hạt mầm 🌱" : p.stage === 1 ? "Nảy mầm 🌿" : p.stage === 2 ? "Cây con 🌳" : "Đơm nụ 🌸";
        spawnFloatingText(p.tileIndex * TILE_SIZE + 32, GROUND_Y - 40, `⏳ ${stageName} (${timeLeft.toFixed(1)}s)...`, "#FDE047");
      } else if (p.isBloomed && p.oracleVerse) {
        spawnFloatingText(p.tileIndex * TILE_SIZE + 32, GROUND_Y - 55, `📜 ${p.oracleVerse.title}`, "#FDE047");
        spawnFloatingText(p.tileIndex * TILE_SIZE + 32, GROUND_Y - 35, `"${p.oracleVerse.verse}"`, "#E0E7FF");
      }
    }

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
  }, [spawnSparkles, spawnFloatingText]);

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
      animalThieves: [],
      animalPackTimer: 25.0,
      worldTreeGiftCooldown: 0,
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
        dialogueTimer: 25.0,
        attackCooldown: 0,
        attackAnimTimer: 0,
        kissCooldown: 0,
        kissCount: 0,
        kissAnimTimer: 0,
        faintTimer: 0,
        isDead: false,
        isSpirit: false,
        spiritAngle: 0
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
      driftingLogs: createInitialDriftingLogs(),
      floralBridges: [],
      ancientBraziers: createInitialBraziers(),
      snowflakes: [],
      waterMists: [],
      hasCrystalShield: false,
      crystalShieldTimer: 0,
      rainbowSpeedTimer: 0,
      frostChillTimer: 0,
      blizzardGustTimer: 0,
      blizzardGustStrength: 0,
      waterfallCleansedTimer: 0,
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
          const curTileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(stateRef.current.playerX / TILE_SIZE)));
          const curTile = stateRef.current.tiles[curTileIdx];
          const jumpPower = curTile?.terrain === "ice_snow" ? -540 : -470;
          stateRef.current.playerVy = jumpPower;
          stateRef.current.isGrounded = false;
          stateRef.current.playerAnim = "plant";
          gameAudio.playSparkle();
        }
      } else if (e.key === " " || e.key === "e" || e.key === "E") {
        e.preventDefault();
        handlePlantSeed();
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
          // 2. INTERACTIVE BIOMES & HORIZONTAL MOVEMENT
          let effectiveSpeed = PRINCESS_BASE_SPEED;

          // Rainbow Speed Mist Buff (+25% Speed)
          if (s.rainbowSpeedTimer > 0) {
            s.rainbowSpeedTimer = Math.max(0, s.rainbowSpeedTimer - dt);
            effectiveSpeed *= 1.25;
            if (Math.random() < 0.25) {
              s.particles.push({
                x: s.playerX + (Math.random() - 0.5) * 16,
                y: s.playerY - 15 + (Math.random() - 0.5) * 16,
                vx: (Math.random() - 0.5) * 20,
                vy: -15,
                alpha: 0.85,
                life: 0,
                maxLife: 0.6,
                size: 3,
                color: Math.random() < 0.33 ? "#F43F5E" : Math.random() < 0.66 ? "#38BDF8" : "#FDE047",
                type: "sparkle"
              });
            }
          }

          // Biome speed adjustments
          const isSwamp = s.gameState !== "VICTORY" && currentTile && currentTile.terrain === "swamp" && currentTile.status !== "safe";
          const isRapids = currentTile && currentTile.terrain === "river_rapids";
          const isIce = currentTile && currentTile.terrain === "ice_snow";

          if (isSwamp) {
            effectiveSpeed = PRINCESS_BASE_SPEED * 0.35;
          } else if (isRapids) {
            effectiveSpeed = PRINCESS_BASE_SPEED * 0.65;
          } else if (isIce) {
            effectiveSpeed = PRINCESS_BASE_SPEED * 1.12;
          }

          // Key inputs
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
            // Ice sliding physics: glide with high momentum
            if (isIce && Math.abs(s.playerVx) > 5) {
              s.playerVx *= Math.pow(0.985, dt * 60);
              if (s.animTimer <= 0) s.playerAnim = "walk";
            } else {
              s.playerVx = 0;
              if (s.animTimer <= 0) s.playerAnim = "idle";
            }
          }

          // ------------------------------------------------------------------
          // 2A. DRIFTING LOGS & FLORAL BRIDGES (Raging River Rapids)
          // ------------------------------------------------------------------
          let isOnLogOrBridge = false;
          let bridgeGroundY: number | null = null;

          // Update & check Drifting Logs
          s.driftingLogs.forEach((log) => {
            log.bobPhase += dt * 3.2;
            log.x += log.vx * dt;

            // Wrap logs across river spans
            if (log.wrapMaxX && log.x > log.wrapMaxX) {
              log.x = log.wrapMinX ?? log.x;
              log.isSunk = false;
              log.sinkTimer = 2.2;
            }

            // Player standing on log
            if (
              !log.isSunk &&
              s.playerX >= log.x - 6 &&
              s.playerX <= log.x + log.width + 6 &&
              s.playerY >= log.y - 18 &&
              s.playerY <= log.y + 24
            ) {
              isOnLogOrBridge = true;
              bridgeGroundY = log.y - 4 + Math.sin(log.bobPhase) * 3.5;
              log.sinkTimer = Math.max(0, log.sinkTimer - dt);
              if (log.sinkTimer <= 0) {
                log.isSunk = true;
                gameAudio.playSwampSlosh();
              }
              // Carry player downstream with log
              s.playerX += log.vx * dt;
            } else if (log.isSunk) {
              log.sinkTimer += dt * 0.45;
              if (log.sinkTimer >= 2.2) log.isSunk = false;
            }
          });

          // Check Floral Bridges
          s.floralBridges.forEach((bridge) => {
            if (s.playerX >= bridge.startX - 8 && s.playerX <= bridge.endX + 8) {
              isOnLogOrBridge = true;
              bridgeGroundY = bridge.y;
            }
          });

          // River Rapid Currents: Sweep player downstream if in water
          if (isRapids && !isOnLogOrBridge) {
            s.playerX += 135 * dt;
            if (Math.random() < 0.3) {
              s.particles.push({
                x: s.playerX + (Math.random() - 0.5) * 20,
                y: s.playerY + 2,
                vx: 40 + Math.random() * 40,
                vy: -15 - Math.random() * 20,
                alpha: 0.8,
                life: 0,
                maxLife: 0.5,
                size: 3,
                color: "#BAE6FD",
                type: "smoke"
              });
            }
          }

          // ------------------------------------------------------------------
          // 2B. WATERFALL BATH & SACRED WATER CLEANSING
          // ------------------------------------------------------------------
          const inWaterfallZone = currentTile?.terrain === "waterfall_pool" || currentTile?.layer === "waterfall_grove";
          if (inWaterfallZone) {
            // Cleanses poison & regenerates health
            s.hp = Math.min(s.currentMaxHp, s.hp + 22 * dt);
            setHp(Math.round(s.hp));
            s.rainbowSpeedTimer = 15.0;

            if (s.waterfallCleansedTimer <= 0) {
              s.waterfallCleansedTimer = 1.0;
              gameAudio.playWaterfallRoar();
              spawnFloatingText(s.playerX, s.playerY - 55, "🌊 WATERFALL CLEANSING! (+22 HP/s & 🌈 Swift)", "#38BDF8");
              addLog("WATERFALL", "[SACRED WATERFALL] The holy cascading waters washed away all miasma and energized the Princess!", "magic");
            } else {
              s.waterfallCleansedTimer = Math.max(0, s.waterfallCleansedTimer - dt);
            }

            // Waterfall mist particles
            if (Math.random() < 0.4) {
              s.particles.push({
                x: s.playerX + (Math.random() - 0.5) * 35,
                y: s.playerY - 15 + (Math.random() - 0.5) * 25,
                vx: (Math.random() - 0.5) * 15,
                vy: -20 - Math.random() * 15,
                alpha: 0.75,
                life: 0,
                maxLife: 0.7,
                size: 3.5,
                color: "#E0F2FE",
                type: "sparkle"
              });
            }
          } else {
            s.waterfallCleansedTimer = 0;
          }

          // ------------------------------------------------------------------
          // 2C. SƠN ĐOÒNG DOLINE SANCTUARY & CRYSTAL STALACTITES
          // ------------------------------------------------------------------
          if (currentTile?.layer === "son_doong") {
            const nearStalactite = Boolean(currentTile.isDoline) || (currentTileIndex % 16 >= 3 && currentTileIndex % 16 <= 6);
            if (nearStalactite && !s.hasCrystalShield) {
              s.hasCrystalShield = true;
              s.crystalShieldTimer = 35.0;
              gameAudio.playCrystalShield();
              gameAudio.playCaveDripReverb();
              spawnFloatingText(s.playerX, s.playerY - 55, "💎 SƠN ĐOÒNG CRYSTAL WARD ACQUIRED!", "#67E8F9");
              addLog("SON_DOONG", "[SƠN ĐOÒNG CAVE] A radiant crystal dewdrop fell from the ancient stalactite, blessing you with a protective Crystal Ward!", "magic");
            }
          }

          // ------------------------------------------------------------------
          // 2D. SNOWY MOUNTAIN BLIZZARD & ANCIENT BRAZIERS (Tiles 460-580 & 2460-2580)
          // ------------------------------------------------------------------
          if (currentTile?.layer === "snowy_mountain") {
            // Check warmth from nearby lit brazier or bloomed plant
            let hasWarmth = false;
            s.ancientBraziers.forEach((brazier) => {
              const distToBrazier = Math.abs(s.playerX - brazier.x);
              if (distToBrazier < 38 && !brazier.isLit) {
                brazier.isLit = true;
                gameAudio.playFireWarmth();
                spawnFloatingText(brazier.x, brazier.y - 40, "🔥 HEARTH BRAZIER IGNITED!", "#F97316");
                addLog("BLIZZARD", "[ANCIENT HEARTH] You kindled the ancient brazier! Its warm golden flames dispel the blizzard's chill.", "magic");
              }
              if (brazier.isLit && distToBrazier < 170) {
                hasWarmth = true;
                brazier.flamePulse += dt * 4;
              }
            });

            // Check warmth from bloomed plants
            const plantOnTile = s.plants.get(currentTileIndex);
            if (plantOnTile && plantOnTile.isBloomed) {
              hasWarmth = true;
            }

            // If not in warmth: Blizzard gusts push against player
            if (!hasWarmth) {
              s.blizzardGustTimer += dt;
              s.frostChillTimer += dt;
              const gustStrength = Math.sin(s.blizzardGustTimer * 1.5);
              if (gustStrength > 0.3) {
                s.playerX -= 65 * dt * gustStrength; // Pushback
              }
            } else {
              s.frostChillTimer = Math.max(0, s.frostChillTimer - dt * 2);
              s.hp = Math.min(s.currentMaxHp, s.hp + 8 * dt); // Warmth healing
            }
          }

          // Apply Horizontal Movement
          const nextPlayerX = Math.max(20, Math.min(WORLD_WIDTH - 20, s.playerX + s.playerVx * dt));

          // 3. MULTI-TIER ELEVATION & BOULDER COLLISION
          let groundY = bridgeGroundY ?? (currentTile?.elevationY ?? 410);
          let isBlockedByBoulder = false;

          // Check Boulders near player
          for (let bIdx = Math.max(0, currentTileIndex - 1); bIdx <= Math.min(NUM_TILES - 1, currentTileIndex + 1); bIdx++) {
            const bTile = s.tiles[bIdx];
            if (bTile && bTile.hasBoulder) {
              const bLeft = bIdx * TILE_SIZE + 12;
              const bRight = bIdx * TILE_SIZE + 52;
              const bTop = (bTile.elevationY ?? 410) - (bTile.boulderHeight ?? 38);

              if (nextPlayerX >= bLeft - 8 && nextPlayerX <= bRight + 8) {
                if (s.playerY <= bTop + 12 && s.playerVy >= 0) {
                  groundY = bTop;
                } else if (s.playerY > bTop + 12) {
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
        // 4. PRINCE DAVI COMPANION AI (Heroic Protector & Kiss of Devotion)
        // ====================================================================
        if (!s.davi.isActive) {
          // Check if Princess reaches Davi at starting glade/grove
          if (Math.abs(s.playerX - s.davi.x) < 85) {
            s.davi.isActive = true;
            gameAudio.playWin();
            spawnFloatingText(s.davi.x, s.davi.y - 65, "👑 PRINCE DAVI JOINED YOUR JOURNEY! 👑", "#60A5FA");
            addLog("DAVI", "[COMPANION ACTIVATED] Prince Davi drew his rapier and vowed: 'Greetings Princess! I will protect your light and defend you with my life.'", "magic");
          }
        } else {
          // ==================================================================
          // CASE 1: CELESTIAL GUARDIAN SPIRIT FORM (After Ultimate Sacrifice)
          // ==================================================================
          if (s.davi.isSpirit) {
            s.davi.spiritAngle += dt * 2.4;
            // Orbits gracefully around Princess
            s.davi.x = s.playerX + Math.cos(s.davi.spiritAngle) * 36;
            s.davi.y = s.playerY - 48 + Math.sin(s.davi.spiritAngle * 1.5) * 14;

            // Continuous shimmering stardust trail
            if (Math.random() < 0.3) {
              s.particles.push({
                x: s.davi.x + (Math.random() - 0.5) * 12,
                y: s.davi.y + (Math.random() - 0.5) * 12,
                vx: (Math.random() - 0.5) * 15,
                vy: -15 - Math.random() * 15,
                alpha: 0.9,
                life: 0,
                maxLife: 0.8,
                size: 3,
                color: Math.random() < 0.5 ? "#FDE047" : "#60A5FA",
                type: "sparkle"
              });
            }

            // Spirit Guardian Purge: Vaporizes any close monster trying to hurt Princess
            for (let bIdx = s.bats.length - 1; bIdx >= 0; bIdx--) {
              const bat = s.bats[bIdx];
              if (Math.abs(bat.x - s.playerX) < 45 && Math.abs(bat.y - (s.playerY - 24)) < 45) {
                spawnSparkles(bat.x, bat.y, 12);
                spawnFloatingText(bat.x, bat.y - 30, "✨ SPIRIT OF DAVI SHIELDS YOU! 🦇", "#FDE047");
                gameAudio.playSparkle();
                s.bats.splice(bIdx, 1);
              }
            }

            for (let gIdx = s.mountainGhosts.length - 1; gIdx >= 0; gIdx--) {
              const ghost = s.mountainGhosts[gIdx];
              if (Math.abs(ghost.x - s.playerX) < 45) {
                spawnSparkles(ghost.x, ghost.y, 16);
                spawnFloatingText(ghost.x, ghost.y - 35, "✨ SPIRIT BANISHES GHOST! 👻", "#FDE047");
                gameAudio.playSparkle();
                s.mountainGhosts.splice(gIdx, 1);
              }
            }

            for (let skIdx = s.skeletons.length - 1; skIdx >= 0; skIdx--) {
              const skel = s.skeletons[skIdx];
              if (Math.abs(skel.x - s.playerX) < 45) {
                spawnSparkles(skel.x, skel.y - 20, 14);
                spawnFloatingText(skel.x, skel.y - 35, "✨ SPIRIT SMITES SKELETON! ⚔️", "#FDE047");
                gameAudio.playSparkle();
                s.skeletons.splice(skIdx, 1);
              }
            }
          }
          // ==================================================================
          // CASE 2: FAINT / SACRIFICE DEATH ANIMATION (Quá 3 lần trao nụ hôn)
          // ==================================================================
          else if (s.davi.anim === "faint") {
            s.davi.faintTimer -= dt;
            s.davi.frameIndex = Math.min(3, Math.floor((2.4 - s.davi.faintTimer) / 2.4 * 4));

            // Rising golden stardust essence
            if (Math.random() < 0.5) {
              s.particles.push({
                x: s.davi.x + (Math.random() - 0.5) * 24,
                y: s.davi.y - 20 + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 20,
                vy: -25 - Math.random() * 25,
                alpha: 0.9,
                life: 0,
                maxLife: 1.0,
                size: 3.5,
                color: "#FDE047",
                type: "sparkle"
              });
            }

            if (s.davi.faintTimer <= 0) {
              s.davi.anim = "spirit";
              s.davi.isSpirit = true;
              s.davi.spiritAngle = 0;
              spawnSparkles(s.davi.x, s.davi.y - 30, 30);
              addLog("SACRIFICE", "[ETERNAL GUARDIAN] Prince Davi ascended as an immortal Guardian Spirit of Starlight! His eternal love will shield the Princess forever.", "magic");
            }
          }
          // ==================================================================
          // CASE 3: ACTIVE KISS OF DEVOTION ANIMATION
          // ==================================================================
          else if (s.davi.anim === "kiss") {
            s.davi.kissAnimTimer -= dt;
            s.davi.facing = s.playerX > s.davi.x ? "right" : "left";
            s.davi.frameIndex = Math.min(3, Math.floor((1.5 - s.davi.kissAnimTimer) / 1.5 * 4));

            // Floating hearts & romantic sparkles
            if (Math.random() < 0.45) {
              s.particles.push({
                x: (s.davi.x + s.playerX) / 2 + (Math.random() - 0.5) * 20,
                y: s.davi.y - 32 + (Math.random() - 0.5) * 16,
                vx: (Math.random() - 0.5) * 15,
                vy: -30 - Math.random() * 20,
                alpha: 0.95,
                life: 0,
                maxLife: 1.2,
                size: 4,
                color: Math.random() < 0.6 ? "#FB7185" : "#FDE047",
                type: "sparkle"
              });
            }

            if (s.davi.kissAnimTimer <= 0) {
              // If kissCount > 3, trigger sacrifice ending!
              if (s.davi.kissCount > 3) {
                s.davi.isDead = true;
                s.davi.anim = "faint";
                s.davi.faintTimer = 2.4;
                s.davi.frameIndex = 0;
                gameAudio.playPrinceSacrifice();
                spawnFloatingText(s.davi.x, s.davi.y - 75, "💔 PRINCE DAVI SACRIFICED HIS LIFE FOR YOU... 👑✨", "#F43F5E");
                addLog("SACRIFICE", "[TRAGIC SACRIFICE] Prince Davi fell to his knees with a serene smile: 'My love... I have given you my all. Walk into the dawn... I will forever watch over you.'", "danger");
              } else {
                s.davi.anim = "idle";
              }
            }
          }
          // ==================================================================
          // CASE 4: ATTACK ANIMATION FOLLOW-THROUGH
          // ==================================================================
          else if (s.davi.anim === "attack") {
            s.davi.attackAnimTimer -= dt;
            s.davi.frameIndex = Math.min(3, Math.floor((0.45 - s.davi.attackAnimTimer) / 0.45 * 4));
            if (s.davi.attackAnimTimer <= 0) {
              s.davi.anim = "idle";
            }
          }
          // ==================================================================
          // CASE 5: LIVING MORTAL COMPANION AI (Combat, Kiss Trigger, Follow)
          // ==================================================================
          else if (!s.davi.isDead) {
            // Update cooldowns
            if (s.davi.kissCooldown > 0) s.davi.kissCooldown -= dt;
            if (s.davi.attackCooldown > 0) s.davi.attackCooldown -= dt;
            s.davi.animTimer += dt;
            s.davi.frameIndex = Math.floor(s.davi.animTimer * 6) % (s.davi.anim === "walk" ? 6 : 4);

            // Ground elevation & jumping over boulders
            const daviTileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(s.davi.x / TILE_SIZE)));
            const daviTile = s.tiles[daviTileIdx];
            let daviGroundY = daviTile?.elevationY ?? 410;
            if (daviTile?.hasBoulder) {
              daviGroundY = (daviTile.elevationY ?? 410) - (daviTile.boulderHeight ?? 38);
            }
            s.davi.y += (daviGroundY - s.davi.y) * Math.min(1.0, dt * 8.0);

            // ----------------------------------------------------------------
            // 4A. KISS OF DEVOTION: Trigger when Princess HP < 500 & Cooldown <= 0
            // ----------------------------------------------------------------
            const needsKiss = s.hp < 500 && s.hp > 0 && s.davi.kissCooldown <= 0;

            if (needsKiss) {
              const targetKissX = s.playerX + (s.davi.x < s.playerX ? -22 : 22);
              const kissDx = targetKissX - s.davi.x;

              if (Math.abs(kissDx) > 8) {
                // Rush to Princess's side
                s.davi.x += Math.sign(kissDx) * 220 * dt;
                s.davi.facing = kissDx > 0 ? "right" : "left";
                s.davi.anim = "walk";
              } else {
                // Reached Princess -> Perform Kiss!
                s.davi.anim = "kiss";
                s.davi.kissAnimTimer = 1.5;
                s.davi.kissCooldown = 60.0;
                s.davi.kissCount += 1;
                s.davi.frameIndex = 0;
                s.davi.facing = s.playerX > s.davi.x ? "right" : "left";

                // Heal Princess +300 HP
                s.hp = Math.min(s.currentMaxHp, s.hp + 300);
                setHp(Math.round(s.hp));
                gameAudio.playPrinceKiss();

                // Sparkles and love particles
                spawnSparkles(s.playerX, s.playerY - 20, 20);

                if (s.davi.kissCount === 1) {
                  spawnFloatingText(s.playerX, s.playerY - 65, "💋 ROYAL KISS! +300 HP ❤️ (Kiss 1/3)", "#FB7185");
                  addLog("DAVI", "[KISS OF DEVOTION] Prince Davi embraced and kissed the Princess (+300 HP)! 'Stay strong, my love. I will always protect your light.'", "magic");
                } else if (s.davi.kissCount === 2) {
                  spawnFloatingText(s.playerX, s.playerY - 65, "💋 ROYAL KISS! +300 HP ❤️ (Kiss 2/3)", "#FB7185");
                  addLog("DAVI", "[KISS OF DEVOTION] Prince Davi kissed the Princess (+300 HP)! 'My heartbeat is intertwined with yours...'", "magic");
                } else if (s.davi.kissCount === 3) {
                  spawnFloatingText(s.playerX, s.playerY - 65, "💋 ROYAL KISS! +300 HP ❤️ (Kiss 3/3 - FINAL STRENGTH)", "#F59E0B");
                  addLog("DAVI", "[KISS OF DEVOTION] Prince Davi kissed the Princess (+300 HP)! 'My life force is near its limit... This is the last strength I have to give.'", "warning");
                } else {
                  spawnFloatingText(s.playerX, s.playerY - 75, "💔 THE FINAL KISS OF SACRIFICE... +300 HP 👑", "#EF4444");
                  addLog("SACRIFICE", "[FINAL SACRIFICE] Prince Davi gave his last drop of life essence in a final kiss (+300 HP)...", "danger");
                }
              }
            }
            // ----------------------------------------------------------------
            // 4B. COMBAT AI: Intercept & Slay Villains/Hazards to Protect Princess
            // ----------------------------------------------------------------
            else {
              // Find closest active threat
              let closestThreat: { x: number; y: number; type: "bat" | "ghost" | "skeleton" | "knight" | "arrow"; index: number } | null = null;
              let minThreatDist = 180; // Combat scan radius

              // Scan bats
              s.bats.forEach((bat, idx) => {
                const distToDavi = Math.abs(bat.x - s.davi.x);
                const distToPlayer = Math.abs(bat.x - s.playerX);
                if ((distToDavi < minThreatDist || distToPlayer < 90) && distToDavi < minThreatDist) {
                  minThreatDist = distToDavi;
                  closestThreat = { x: bat.x, y: bat.y, type: "bat", index: idx };
                }
              });

              // Scan mountain ghosts
              s.mountainGhosts.forEach((ghost, idx) => {
                const distToDavi = Math.abs(ghost.x - s.davi.x);
                const distToPlayer = Math.abs(ghost.x - s.playerX);
                if ((distToDavi < minThreatDist || distToPlayer < 100) && distToDavi < minThreatDist) {
                  minThreatDist = distToDavi;
                  closestThreat = { x: ghost.x, y: ghost.y, type: "ghost", index: idx };
                }
              });

              // Scan cavern skeletons
              s.skeletons.forEach((skel, idx) => {
                const distToDavi = Math.abs(skel.x - s.davi.x);
                const distToPlayer = Math.abs(skel.x - s.playerX);
                if ((distToDavi < minThreatDist || distToPlayer < 100) && distToDavi < minThreatDist) {
                  minThreatDist = distToDavi;
                  closestThreat = { x: skel.x, y: skel.y, type: "skeleton", index: idx };
                }
              });

              // Scan phantom knights
              s.phantomKnights.forEach((knight, idx) => {
                const distToDavi = Math.abs(knight.x - s.davi.x);
                const distToPlayer = Math.abs(knight.x - s.playerX);
                if ((distToDavi < minThreatDist || distToPlayer < 90) && distToDavi < minThreatDist) {
                  minThreatDist = distToDavi;
                  closestThreat = { x: knight.x, y: knight.y, type: "knight", index: idx };
                }
              });

              // Scan phantom arrows
              s.phantomArrows.forEach((arr, idx) => {
                if (!arr.hasHit) {
                  const distToDavi = Math.abs(arr.x - s.davi.x);
                  const distToPlayer = Math.abs(arr.x - s.playerX);
                  if ((distToDavi < 80 || distToPlayer < 50) && distToDavi < minThreatDist) {
                    minThreatDist = distToDavi;
                    closestThreat = { x: arr.x, y: arr.y, type: "arrow", index: idx };
                  }
                }
              });

              if (closestThreat !== null) {
                const threat = closestThreat as { x: number; y: number; type: "bat" | "ghost" | "skeleton" | "knight" | "arrow"; index: number };
                const threatDx = threat.x - s.davi.x;
                s.davi.facing = threatDx > 0 ? "right" : "left";

                if (Math.abs(threatDx) > 34) {
                  // Charge towards threat
                  s.davi.x += Math.sign(threatDx) * 230 * dt;
                  s.davi.anim = "walk";
                } else if (s.davi.attackCooldown <= 0) {
                  // Execute Holy Rapier Strike!
                  s.davi.anim = "attack";
                  s.davi.attackCooldown = 0.65;
                  s.davi.attackAnimTimer = 0.45;
                  s.davi.frameIndex = 2;
                  gameAudio.playPrinceSlash();

                  // Slay / neutralize threat
                  if (threat.type === "bat" && s.bats[threat.index]) {
                    const bat = s.bats[threat.index];
                    spawnSparkles(bat.x, bat.y, 10);
                    spawnFloatingText(bat.x, bat.y - 35, "⚔️ DAVI SLAYS BAT! 🦇 (+1 Seed)", "#60A5FA");
                    s.seeds += 1;
                    setSeeds(s.seeds);
                    s.bats.splice(threat.index, 1);
                    addLog("DAVI", "[GUARDIAN STRIKE] Prince Davi struck down a shadow bat with a swift slash!", "magic");
                  } else if (threat.type === "ghost" && s.mountainGhosts[threat.index]) {
                    const ghost = s.mountainGhosts[threat.index];
                    spawnSparkles(ghost.x, ghost.y, 16);
                    spawnFloatingText(ghost.x, ghost.y - 45, "⚔️ DAVI BANISHED GHOST! 👻 (+2 Seeds)", "#60A5FA");
                    s.seeds += 2;
                    setSeeds(s.seeds);
                    s.mountainGhosts.splice(threat.index, 1);
                    addLog("DAVI", "[GUARDIAN STRIKE] Prince Davi banished the mountain ghost into holy light!", "magic");
                  } else if (threat.type === "skeleton" && s.skeletons[threat.index]) {
                    const skel = s.skeletons[threat.index];
                    spawnSparkles(skel.x, skel.y - 20, 14);
                    spawnFloatingText(skel.x, skel.y - 40, "⚔️ DAVI SMASHED SKELETON! ⚔️ (+1 Seed)", "#60A5FA");
                    s.seeds += 1;
                    setSeeds(s.seeds);
                    s.skeletons.splice(threat.index, 1);
                    addLog("DAVI", "[GUARDIAN STRIKE] Prince Davi parried and shattered the cavern skeleton!", "magic");
                  } else if (threat.type === "knight" && s.phantomKnights[threat.index]) {
                    const knight = s.phantomKnights[threat.index];
                    spawnSparkles(knight.x, knight.y - 30, 16);
                    spawnFloatingText(knight.x, knight.y - 45, "⚔️ DAVI SMOTE PHANTOM! 🛡️ (+2 Seeds)", "#60A5FA");
                    s.seeds += 2;
                    setSeeds(s.seeds);
                    s.phantomKnights.splice(threat.index, 1);
                    addLog("DAVI", "[GUARDIAN STRIKE] Prince Davi smote the phantom knight with holy steel!", "magic");
                  } else if (threat.type === "arrow" && s.phantomArrows[threat.index]) {
                    const arr = s.phantomArrows[threat.index];
                    arr.hasHit = true;
                    spawnSparkles(arr.x, arr.y, 8);
                    spawnFloatingText(arr.x, arr.y - 25, "🛡️ ARROW DEFLECTED!", "#60A5FA");
                    addLog("DAVI", "[DEFLECT] Prince Davi deflected a deadly phantom arrow to protect the Princess!", "magic");
                  }
                }
              }
              // --------------------------------------------------------------
              // 4C. PEACEFUL FOLLOW AI
              // --------------------------------------------------------------
              else {
                const targetOffset = s.playerFacing === "right" ? -68 : 68;
                let daviTargetX = s.playerX + targetOffset;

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

                // Ambient Dialogue
                s.davi.dialogueTimer -= dt;
                if (s.davi.dialogueTimer <= 0) {
                  s.davi.dialogueTimer = 35.0 + Math.random() * 20;
                  const lines = [
                    "Your words breathe life into these trees, Princess.",
                    "Stay strong! No shadow shall harm you while I stand.",
                    "I will guard our path with my blade.",
                    "Look! The flowers bloom with pure hope."
                  ];
                  const chosenLine = lines[Math.floor(Math.random() * lines.length)];
                  spawnFloatingText(s.davi.x, s.davi.y - 50, `💙 "${chosenLine}"`, "#93C5FD");
                  addLog("DAVI", `[PRINCE DAVI] "${chosenLine}"`, "default");
                }
              }
            }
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

          // ==================================================================
          // 7B. ANIMAL THIEF PACKS (Bầy Khỉ / Bầy Chó / Bầy Cáo Trộm Hạt)
          // ==================================================================
          // Probability of pack encounter scales with number of seeds carried
          if (!s.isInFalseReality && s.gameState === "PLAYING") {
            s.animalPackTimer -= dt;
            if (s.animalPackTimer <= 0) {
              // Next interval: faster if player has more seeds!
              const baseInterval = Math.max(12.0, 40.0 - Math.min(26.0, s.seeds * 0.8));
              s.animalPackTimer = baseInterval + Math.random() * 6.0;

              // Choose species: Monkeys heavily attracted if player has >= 15 seeds
              let species: ThiefSpecies = "monkey";
              const r = Math.random();
              if (s.seeds >= 15) {
                species = r < 0.50 ? "monkey" : r < 0.75 ? "dog" : "fox";
              } else if (s.seeds >= 6) {
                species = r < 0.40 ? "monkey" : r < 0.70 ? "dog" : "fox";
              } else {
                species = r < 0.33 ? "monkey" : r < 0.66 ? "dog" : "fox";
              }

              // Herd size: 28 to 32 animals (~30 individuals)
              const packSize = 28 + Math.floor(Math.random() * 5);
              const dir = Math.random() < 0.5 ? 1 : -1; // 1: left to right, -1: right to left
              const spawnOriginX = dir > 0 ? s.cameraX - 90 : s.cameraX + CANVAS_WIDTH + 90;

              // Base running speed based on biological traits:
              // Chó chạy nhanh nhất (260 px/s), Cáo thoăn thoắt (215 px/s), Khỉ nhảy chồm (175 px/s)
              const baseSpeed = species === "dog" ? 260 : species === "fox" ? 215 : 175;

              for (let a = 0; a < packSize; a++) {
                const spreadX = a * 25 + Math.random() * 12;
                const animalX = spawnOriginX - dir * spreadX;
                const tileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(animalX / TILE_SIZE)));
                const groundY = s.tiles[tileIdx]?.elevationY ?? 410;
                const speedMult = 0.88 + Math.random() * 0.24;

                s.animalThieves.push({
                  id: `thief_${Date.now()}_${a}`,
                  species,
                  x: animalX,
                  y: groundY,
                  baseY: groundY,
                  vx: dir * (baseSpeed * speedMult),
                  facing: dir > 0 ? "right" : "left",
                  animTimer: Math.random() * 2,
                  frameIndex: Math.floor(Math.random() * 4),
                  hasStolen: false,
                  stolenCount: 0,
                  hopOffset: Math.random() * Math.PI * 2,
                  hopSpeed: 5.0 + Math.random() * 2.0,
                  speedMultiplier: speedMult,
                  tailWagOffset: Math.random() * 10,
                  sizeScale: 1.0
                });
              }

              // Thematic announcement and log
              const speciesIcon = species === "monkey" ? "🐒" : species === "dog" ? "🐕" : "🦊";
              const speciesName = species === "monkey" ? "BẦY KHỈ" : species === "dog" ? "BẦY CHÓ SĂN" : "BẦY CÁO LỬA";
              spawnFloatingText(s.playerX, s.playerY - 65, `⚠️ ${speciesName} 30 CON ĐANG LAO TỚI! ${speciesIcon}💨`, "#F59E0B");
              addLog("THIEF_PACK", `${speciesIcon} [${speciesName}] Một đàn ${packSize} con đánh hơi thấy hạt giống, đang phi nước đại ngang qua! Cẩn thận bị giật mất hạt!`, "warning");
            }

            // Update Animals in the Pack
            for (let aIdx = s.animalThieves.length - 1; aIdx >= 0; aIdx--) {
              const animal = s.animalThieves[aIdx];
              animal.x += animal.vx * dt;
              animal.animTimer += dt;
              const animSpeed = animal.species === "dog" ? 10 : 7;
              animal.frameIndex = Math.floor(animal.animTimer * animSpeed) % 4;

              // Match terrain elevation
              const tIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(animal.x / TILE_SIZE)));
              const targetGroundY = s.tiles[tIdx]?.elevationY ?? 410;
              animal.y += (targetGroundY - animal.y) * Math.min(1.0, dt * 10);

              // Check steal collision with player (Princess)
              if (!animal.hasStolen && Math.abs(animal.x - s.playerX) < 26 && Math.abs(animal.y - s.playerY) < 36 && s.hp > 0) {
                const toSteal = Math.min(s.seeds, 2);
                if (toSteal > 0) {
                  s.seeds -= toSteal;
                  animal.hasStolen = true;
                  animal.stolenCount = toSteal;
                  animal.vx *= 1.25; // Flee faster with loot!
                  setSeeds(s.seeds);

                  const icon = animal.species === "monkey" ? "🐒" : animal.species === "dog" ? "🐕" : "🦊";
                  spawnFloatingText(s.playerX, s.playerY - 50, `-${toSteal} Hạt! ${icon}`, "#FBBF24");

                  // Golden seed particles flying from player to animal
                  for (let p = 0; p < 4; p++) {
                    s.particles.push({
                      x: s.playerX + (Math.random() - 0.5) * 10,
                      y: s.playerY - 20 + (Math.random() - 0.5) * 10,
                      vx: (animal.vx > 0 ? 40 : -40) + (Math.random() - 0.5) * 40,
                      vy: -30 - Math.random() * 25,
                      alpha: 1.0,
                      life: 0,
                      maxLife: 0.6,
                      size: 3.5,
                      color: "#FDE047",
                      type: "sparkle"
                    });
                  }
                } else {
                  animal.hasStolen = true; // Checked, player had 0 seeds
                }
              }

              // Cull animals that have run far offscreen
              const offLeft = animal.vx < 0 && animal.x < s.cameraX - 350;
              const offRight = animal.vx > 0 && animal.x > s.cameraX + CANVAS_WIDTH + 350;
              if (offLeft || offRight) {
                s.animalThieves.splice(aIdx, 1);
              }
            }
          }

          // ==================================================================
          // 7C. TILE 1500 (CÂY ĐẠI THỤ) - ƠN LÀNH BAN TẶNG 1 HẠT GIỐNG KHI CÓ 0 HẠT
          // ==================================================================
          if (s.worldTreeGiftCooldown > 0) {
            s.worldTreeGiftCooldown -= dt;
          }
          const tile1500WorldX = SPAWN_TILE * TILE_SIZE + 32;
          const distToWorldTree = Math.abs(s.playerX - tile1500WorldX);
          if (distToWorldTree <= 72 && s.seeds === 0 && s.worldTreeGiftCooldown <= 0 && s.hp > 0 && s.gameState === "PLAYING") {
            s.seeds = 1;
            s.worldTreeGiftCooldown = 6.0;
            setSeeds(s.seeds);
            spawnSparkles(s.playerX, s.playerY - 25, 24);
            spawnFloatingText(s.playerX, s.playerY - 65, "🌱 ĐẠI THỤ BAN TẶNG: +1 HẠT GIỐNG! 🌟", "#FDE047");
            addLog("WORLD_TREE", "[THẦN MỘC TỪ BI] Cây Đại Thụ (Tile 1500) rung chuyển cành lá thiêng, ban tặng 1 Hạt Mầm Sinh Mệnh để bạn tiếp tục hành trình!", "magic");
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
                s.animalThieves = [];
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
              if (!plant.oracleVerse) {
                plant.oracleVerse = EASTERN_ORACLE_VERSES[0];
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
      // FLOATING TREE WHISPERS & AUTOMATIC PLANT GROWTH (5 to 10 seconds)
      // ====================================================================
      const currentPrincessTile = Math.floor(s.playerX / TILE_SIZE);
      s.plants.forEach(plant => {
        const isNear = Math.abs(plant.tileIndex - currentPrincessTile) <= 2;
        const shouldWhisper = (isNear || s.gameState === "VICTORY") && !plant.isWithered && plant.oracleVerse !== undefined;

        if (shouldWhisper && plant.oracleVerse) {
          plant.whisperTimer = (plant.whisperTimer || 0) - dt;
          if (plant.whisperTimer <= 0) {
            plant.whisperTimer = s.gameState === "VICTORY" ? (1.5 + Math.random() * 2.0) : (3.0 + Math.random() * 3.0);
            const whisperText = `📜 ${plant.oracleVerse.verse}`;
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

        // Vòng đời của Bồ Công Anh (Lifespan 10s - 20s: sau khi nở hoa, hết thời gian sống thì lụi tàn và đất trở về đất độc)
        if (plant.seedType === "dandelion" && plant.isBloomed && !plant.isWithered && plant.lifespan !== undefined) {
          plant.lifespanTimer = (plant.lifespanTimer || 0) + dt;
          if (plant.lifespanTimer >= plant.lifespan) {
            plant.isWithered = true;
            plant.isBloomed = false;
            plant.stage = -1;

            // Chỗ đất đó trở về đất độc (có sinh có tử)
            const tile = s.tiles[plant.tileIndex];
            if (tile) {
              tile.status = "corrupt";
              tile.purifyFrame = 0;
              tile.purifyTimer = 0;
            }

            const plantX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;
            const tileElevation = s.tiles[plant.tileIndex]?.elevationY ?? 410;
            spawnFloatingText(plantX, tileElevation - 45, "🥀 Bồ Công Anh đã tàn (Đất hóa độc)", "#EF4444");
            spawnSparkles(plantX, tileElevation - 20, 16);
            addLog("WITHER", `[CÓ SINH CÓ TỬ] Cây Bồ Công Anh tại Tile ${plant.tileIndex} kết thúc vòng đời (${plant.lifespan}s). Vùng đất trở về độc hại!`, "danger");
            gameAudio.playDissolve();
          }
        }

        // Tự động lớn từ hạt mầm lên cây nở hoa trong 5 đến 10 giây (random duration)
        if (!plant.isBloomed && !plant.isWithered) {
          plant.growthTimer = (plant.growthTimer || 0) + dt;
          const progress = Math.min(1.0, plant.growthTimer / plant.growthDuration);

          if (progress >= 1.0) {
            // Đã lớn trọn vẹn, nở hoa rực rỡ và ban Linh Xăm Cổ Thụ!
            plant.stage = 4;
            plant.isBloomed = true;
            if (plant.seedType === "dandelion" && plant.lifespan === undefined) {
              plant.lifespan = Math.round((10.0 + Math.random() * 10.0) * 10) / 10;
              plant.lifespanTimer = 0;
            }
            if (!plant.oracleVerse) {
              plant.oracleVerse = EASTERN_ORACLE_VERSES[Math.floor(Math.random() * EASTERN_ORACLE_VERSES.length)];
            }
            triggerPlantBloom(plant);
          } else {
            // Chuyển đổi giai đoạn sinh trưởng trực quan: 0: hạt mầm -> 1: nảy mầm -> 2: cây con -> 3: đơm nụ
            const targetStage = Math.min(3, Math.floor(progress * 4));
            if (targetStage > plant.stage) {
              plant.stage = targetStage;
              const plantX = plant.tileIndex * TILE_SIZE + TILE_SIZE / 2;
              const stageName = plant.stage === 1 ? "Nảy Mầm 🌱" : plant.stage === 2 ? "Cây Con 🌿" : "Đơm Nụ 🌸";
              spawnFloatingText(plantX, GROUND_Y - 45, `✨ ${stageName}! ✨`, "#6EE7B7");
              spawnSparkles(plantX, GROUND_Y - 20, 10);
            }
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

        // Landed on distant tile! Germinate new Dandelion sprout (5 to 10s natural growth)
        if (para.progress >= 1.0) {
          const targetTile = para.targetTile;
          const existing = s.plants.get(targetTile);
          if (!existing || existing.isWithered) {
            const growthDuration = Math.round((5.0 + Math.random() * 5.0) * 10) / 10;
            s.plants.set(targetTile, {
              id: `dandelion_${targetTile}_${Date.now()}`,
              tileIndex: targetTile,
              seedType: "dandelion",
              growthDuration,
              growthTimer: 0,
              stage: 1,
              isBloomed: false,
              isWithered: false,
              whisperTimer: 2.0
            });
            spawnFloatingText(para.targetX, GROUND_Y - 35, `+Mầm Bồ Công Anh! 🌱 (${growthDuration.toFixed(1)}s)`, "#6EE7B7");
            spawnSparkles(para.targetX, GROUND_Y - 10, 16);
            addLog("BLOOM", `Hạt dù nảy mầm tại Tile ${targetTile}! Cây sẽ nở hoa và ban Linh Xăm sau ${growthDuration.toFixed(1)}s!`, "magic");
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

      // ====================================================================
      // DRAW MAJESTIC BACKGROUND LANDMARK: GIANT WORLD TREE (YGGDRASIL)
      // ====================================================================
      const worldTreeX = 1500 * TILE_SIZE + 32;
      const worldTreeY = 410;
      if (worldTreeX >= s.cameraX - 520 && worldTreeX <= s.cameraX + CANVAS_WIDTH + 520) {
        draw32BitWorldTree(ctx, worldTreeX, worldTreeY, now, isDaylight);
      }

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

        // 1. Tile Base Surface
        const appearSafe = t.status === "safe" || s.isInFalseReality;

        // BIOME: 🌊 WATERFALL POOL (Thác Nước Thần Kỳ & Hồ Sen)
        if (t.terrain === "waterfall_pool") {
          draw32BitWaterfall(ctx, tileX, tileY, i, now, Boolean(t.isWaterfallCurtain));
        }
        // BIOME: 🌊 RAGING RIVER RAPIDS (Dòng Sông Cuộn Trào Dữ Tợn)
        else if (t.terrain === "river_rapids") {
          draw32BitRiverRapids(ctx, tileX, tileY, i, now);
        }
        // BIOME: ❄️ SNOWY MOUNTAIN & ICE (Núi Tuyết Hùng Vĩ)
        else if (t.terrain === "ice_snow") {
          draw32BitSnowyMountain(ctx, tileX, tileY, i, now);
        }
        // BIOME: 🪨 SƠN ĐOÒNG CAVE MOSS (Hang Động Sơn Đoòng)
        else if (t.terrain === "cave_moss") {
          draw32BitSonDoongCavernFloor(ctx, tileX, tileY, i, now);
        }
        // SWAMP
        else if (t.terrain === "swamp") {
          draw32BitSwamp(ctx, tileX, tileY, i, now);
        }
        // STANDARD TILE RENDERING
        else if (t.status === "purifying" && purifySheetImg && purifySheetImg.complete && purifySheetImg.naturalWidth > 0) {
          const frame = Math.min(4, t.purifyFrame);
          ctx.drawImage(purifySheetImg, frame * 32, 0, 32, 32, tileX, tileY, TILE_SIZE, TILE_SIZE);
        } else if (appearSafe) {
          if (safeTileImg && safeTileImg.complete && safeTileImg.naturalWidth > 0) {
            ctx.drawImage(safeTileImg, tileX, tileY, TILE_SIZE, TILE_SIZE);
          } else {
            ctx.fillStyle = s.isInFalseReality ? "#166534" : "#15803D";
            ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#4ADE80";
            ctx.fillRect(tileX, tileY, TILE_SIZE, 8);
          }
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

        // Draw Multi-Tier Cliffs / Steps between adjacent tiles of different elevations (Seamless 32-bit blending)
        if (i < NUM_TILES - 1) {
          const nextTile = s.tiles[i + 1];
          if (nextTile && nextTile.elevationY !== tileY) {
            draw32BitCliffs(ctx, tileX, tileY, nextTile.elevationY, t.terrain, now);
          }
        }

        // Draw Dynamic Cavern Roof & Hanging Stalactites for Cavern & Sơn Đoòng Layers (32-bit masterpiece)
        if (t.layer === "cavern" || t.layer === "son_doong") {
          draw32BitSonDoongCavernRoof(ctx, tileX, tileY, i, now, Boolean(t.isDoline));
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

        // 0. WITHERED PLANT (Cây lụi tàn / có sinh có tử)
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
        }
        // 1. SACRED BODHI ANCIENT TREE (3 Tiles or 7-Tile Mega Bodhi)
        else if (plant.seedType === "ancient_oak" && plant.isBloomed) {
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
          // 2. 32-BIT MASTERPIECE ANCIENT ORANGE TREE BLOOM CANOPY
          draw32BitAncientOrangeTree(ctx, plantX, plantY, now, plant.tileIndex);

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
          // Standard Growth Stages (Oak stages or general seed/sprout/bud)
          if (plant.seedType === "ancient_oak") {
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
          const pillOffsetY = plant.isBloomed && plant.isMegaBodhi ? 210 : plant.isBloomed && plant.seedType === "ancient_oak" ? 170 : (plant.isBloomed && plant.seedType === "orange_tree") ? 185 : plant.isBloomed ? 85 : 55;

          const pillWidth = plant.isMegaBodhi ? 146 : (plant.seedType === "dandelion" && plant.isBloomed) ? 164 : 128;
          const pillHeight = 20;

          ctx.save();
          ctx.fillStyle = "rgba(10, 15, 30, 0.85)";
          ctx.beginPath();
          ctx.roundRect(plantX - pillWidth / 2, plantY - pillOffsetY, pillWidth, pillHeight, 10);
          ctx.fill();

          ctx.strokeStyle = plant.isMegaBodhi ? "#FDE047" : (plant.seedType === "dandelion" && plant.isBloomed) ? "#FEF08A" : plant.isBloomed ? "rgba(244, 114, 182, 0.7)" : "rgba(253, 224, 71, 0.6)";
          ctx.lineWidth = (plant.isMegaBodhi || (plant.seedType === "dandelion" && plant.isBloomed)) ? 1.5 : 1;
          ctx.stroke();

          let statusText = `${typeIcon} `;
          if (plant.isBloomed) {
            if (plant.seedType === "dandelion" && plant.lifespan !== undefined) {
              const remainingLife = Math.max(0, plant.lifespan - (plant.lifespanTimer || 0));
              statusText += `Bồ Công Anh (${remainingLife.toFixed(1)}s) ⏳`;
            } else {
              statusText += plant.isMegaBodhi ? "MEGA BODHI 🌸" : "ĐÃ NỞ HOA 🌸";
            }
          } else {
            const timeLeft = Math.max(0, plant.growthDuration - plant.growthTimer);
            const stageName = plant.stage === 0 ? "Hạt mầm" : plant.stage === 1 ? "Nảy mầm" : plant.stage === 2 ? "Cây con" : "Đơm nụ";
            statusText += `${stageName} (${timeLeft.toFixed(1)}s) ⏳`;
          }

          ctx.fillStyle = plant.isMegaBodhi ? "#FDE047" : (plant.seedType === "dandelion" && plant.isBloomed) ? "#FEF08A" : plant.isBloomed ? "#F472B6" : "#FDE047";
          ctx.font = "bold 10px monospace";
          ctx.textAlign = "center";
          ctx.fillText(statusText, plantX, plantY - pillOffsetY + 14);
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

      // Draw Animal Thief Packs (Bầy Khỉ / Bầy Chó / Bầy Cáo)
      if (s.animalThieves.length > 0) {
        s.animalThieves.forEach(thief => {
          if (thief.x < s.cameraX - 60 || thief.x > s.cameraX + CANVAS_WIDTH + 60) return;
          drawAnimalThief(ctx, thief, now);
        });
      }

      // ====================================================================
      // DRAW INTERACTIVE BIOME PROPS (Bridges, Drifting Logs, Braziers)
      // ====================================================================

      // 1. Floral Bridges across River Rapids
      s.floralBridges.forEach((bridge) => {
        const bW = bridge.endX - bridge.startX;
        ctx.save();
        ctx.fillStyle = "#713F12";
        ctx.fillRect(bridge.startX, bridge.y + 4, bW, 6);
        ctx.fillStyle = "#16A34A";
        ctx.fillRect(bridge.startX, bridge.y, bW, 4);

        // Blooming flowers & leaves along the bridge
        const flowerCount = Math.floor(bW / 28);
        for (let f = 0; f < flowerCount; f++) {
          const fX = bridge.startX + f * 28 + 14;
          const fY = bridge.y - 2;
          ctx.fillStyle = f % 2 === 0 ? "#F472B6" : "#FDE047";
          ctx.beginPath();
          ctx.arc(fX, fY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(fX, fY, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 2. Drifting Logs & Lotus Pads on River Rapids
      s.driftingLogs.forEach((log) => {
        if (!log.isSunk || log.sinkTimer > 0) {
          ctx.save();
          const logDrawY = log.y + Math.sin(log.bobPhase) * 3.5 + (log.isSunk ? 12 : 0);
          ctx.globalAlpha = log.isSunk ? 0.35 : 1.0;

          // Tree Log Bark
          ctx.fillStyle = "#78350F";
          ctx.beginPath();
          ctx.roundRect(log.x, logDrawY, log.width, log.height, 6);
          ctx.fill();

          ctx.fillStyle = "#B45309";
          ctx.beginPath();
          ctx.roundRect(log.x + 4, logDrawY + 2, log.width - 8, 4, 2);
          ctx.fill();

          // Sinking Duration Indicator Bar
          if (log.sinkTimer < 2.2 && !log.isSunk) {
            const sinkRatio = Math.max(0, log.sinkTimer / 2.2);
            ctx.fillStyle = sinkRatio < 0.35 ? "#EF4444" : "#F59E0B";
            ctx.fillRect(log.x + 6, logDrawY - 6, (log.width - 12) * sinkRatio, 3);
          }
          ctx.restore();
        }
      });

      // 3. Ancient Hearth Braziers in Snowy Mountain
      s.ancientBraziers.forEach((brazier) => {
        ctx.save();
        const bX = brazier.x;
        const bY = brazier.y;

        // Stone Pillar Base
        ctx.fillStyle = "#334155";
        ctx.fillRect(bX - 10, bY - 14, 20, 16);
        ctx.fillStyle = "#475569";
        ctx.fillRect(bX - 14, bY - 20, 28, 6);

        if (brazier.isLit) {
          // Warm Radiant Glow Aura (170px radius)
          const fireGlow = ctx.createRadialGradient(bX, bY - 26, 4, bX, bY - 26, 110);
          fireGlow.addColorStop(0, "rgba(251, 146, 60, 0.45)");
          fireGlow.addColorStop(0.5, "rgba(245, 158, 11, 0.2)");
          fireGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = fireGlow;
          ctx.beginPath();
          ctx.arc(bX, bY - 26, 110, 0, Math.PI * 2);
          ctx.fill();

          // Crackling Golden Flame
          const flameH = 16 + Math.sin(brazier.flamePulse) * 4;
          const flameGrad = ctx.createLinearGradient(bX, bY - 20, bX, bY - 20 - flameH);
          flameGrad.addColorStop(0, "#EF4444");
          flameGrad.addColorStop(0.5, "#F97316");
          flameGrad.addColorStop(1, "#FEF08A");
          ctx.fillStyle = flameGrad;
          ctx.beginPath();
          ctx.moveTo(bX - 8, bY - 20);
          ctx.quadraticCurveTo(bX, bY - 20 - flameH * 1.2, bX + 8, bY - 20);
          ctx.closePath();
          ctx.fill();

          // Rising Embers
          if (Math.random() < 0.3) {
            s.particles.push({
              x: bX + (Math.random() - 0.5) * 12,
              y: bY - 25,
              vx: (Math.random() - 0.5) * 15,
              vy: -25 - Math.random() * 20,
              alpha: 0.9,
              life: 0,
              maxLife: 0.6,
              size: 2.5,
              color: "#FEF08A",
              type: "sparkle"
            });
          }
        } else {
          // Unlit coals
          ctx.fillStyle = "#1E293B";
          ctx.beginPath();
          ctx.arc(bX, bY - 22, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Draw Prince Davi (Hoàng Tử Davi - Bạn Đồng Hành & Hộ Mệnh)
      if (s.davi.isActive) {
        ctx.save();
        const daviX = s.davi.x;
        const daviY = s.davi.y;

        if (s.davi.isSpirit) {
          // =========================================================
          // CELESTIAL GUARDIAN SPIRIT FORM (Linh Hồn Hộ Mệnh Ánh Sao)
          // =========================================================
          const spiritPulse = Math.sin(now * 0.008) * 4;
          const spiritGrad = ctx.createRadialGradient(daviX, daviY, 2, daviX, daviY, 24 + spiritPulse);
          spiritGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          spiritGrad.addColorStop(0.3, "rgba(253, 224, 71, 0.8)");
          spiritGrad.addColorStop(0.7, "rgba(96, 165, 250, 0.4)");
          spiritGrad.addColorStop(1, "rgba(96, 165, 250, 0)");
          ctx.fillStyle = spiritGrad;
          ctx.beginPath();
          ctx.arc(daviX, daviY, 24 + spiritPulse, 0, Math.PI * 2);
          ctx.fill();

          // Draw Dissolve Sprite Frame 7 (Ascended Guardian Star & Crown)
          const dissolveSprite = spritesRef.current["prince_dissolve"] || spritesRef.current["prince_davi"];
          if (dissolveSprite && dissolveSprite.complete && dissolveSprite.naturalWidth > 0) {
            const frameW = 32;
            const spiritFrame = 7;
            const sDrawW = 44;
            const sDrawH = 44;
            ctx.drawImage(
              dissolveSprite,
              spiritFrame * frameW, 0, frameW, 32,
              daviX - sDrawW / 2, daviY - sDrawH / 2, sDrawW, sDrawH
            );
          } else {
            ctx.fillStyle = "#FDE047";
            ctx.beginPath();
            ctx.arc(daviX, daviY, 7, 0, Math.PI * 2);
            ctx.fill();
          }

          // Spirit Name Tag
          ctx.fillStyle = "#FDE047";
          ctx.font = "bold 9px sans-serif";
          ctx.textAlign = "center";
          ctx.shadowColor = "#ca8a04";
          ctx.shadowBlur = 6;
          ctx.fillText("✨ GUARDIAN SPIRIT DAVI", daviX, daviY - 20);

        } else {
          // =========================================================
          // MORTAL PRINCE FORM (Spritesheet Pixel Art Animations)
          // =========================================================
          const daviW = 56;
          const daviH = 56;
          const daviDrawX = daviX - daviW / 2;
          const daviDrawY = daviY - daviH;

          // Warm Ambient Glow
          const glowGrad = ctx.createRadialGradient(
            daviX, daviY - 26, 4, daviX, daviY - 24, 52
          );
          glowGrad.addColorStop(0, s.davi.anim === "kiss" ? "rgba(251, 113, 133, 0.45)" : "rgba(254, 240, 138, 0.4)");
          glowGrad.addColorStop(0.6, s.davi.anim === "kiss" ? "rgba(244, 63, 94, 0.15)" : "rgba(96, 165, 250, 0.12)");
          glowGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(daviX, daviY - 24, 52, 0, Math.PI * 2);
          ctx.fill();

          // Pick sprite key based on anim
          let spriteKey = "prince_idle";
          let maxFrames = 4;
          if (s.davi.anim === "walk") {
            spriteKey = "prince_walk";
            maxFrames = 6;
          } else if (s.davi.anim === "attack") {
            spriteKey = "prince_attack";
            maxFrames = 4;
          } else if (s.davi.anim === "kiss") {
            spriteKey = "prince_kiss";
            maxFrames = 4;
          } else if (s.davi.anim === "faint") {
            spriteKey = "prince_faint";
            maxFrames = 4;
          }

          const daviSprite = spritesRef.current[spriteKey] || spritesRef.current["prince_davi"];
          const curFrame = s.davi.frameIndex % maxFrames;

          ctx.save();
          if (s.davi.facing === "left") {
            ctx.translate(daviX, 0);
            ctx.scale(-1, 1);
            ctx.translate(-daviX, 0);
          }

          if (daviSprite && daviSprite.complete && daviSprite.naturalWidth > 0) {
            ctx.drawImage(
              daviSprite,
              curFrame * 32, 0, 32, 32,
              daviDrawX, daviDrawY, daviW, daviH
            );
          } else {
            ctx.fillStyle = "#1E40AF";
            ctx.fillRect(daviDrawX + 12, daviDrawY + 14, 32, 42);
          }
          ctx.restore();

          // Name Tag & Devotion Level
          ctx.fillStyle = s.davi.kissCount >= 3 ? "#F59E0B" : "#93C5FD";
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.shadowColor = "#1e3a5f";
          ctx.shadowBlur = 4;
          const kissStatus = s.davi.kissCount > 0 ? ` (${s.davi.kissCount}/3 ❤️)` : "";
          ctx.fillText(`👑 DAVI${kissStatus}`, daviX, daviDrawY - 6);
        }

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

        // 🛡️ SƠN ĐOÒNG CRYSTAL WARD AURA (3 Rotating Diamonds)
        if (s.hasCrystalShield) {
          ctx.save();
          const shieldAngle = now * 0.004;
          for (let d = 0; d < 3; d++) {
            const curAngle = shieldAngle + (d / 3) * Math.PI * 2;
            const diaX = s.playerX + Math.cos(curAngle) * 32;
            const diaY = s.playerY - 26 + Math.sin(curAngle) * 16;
            ctx.fillStyle = "#67E8F9";
            ctx.beginPath();
            ctx.moveTo(diaX, diaY - 6);
            ctx.lineTo(diaX + 4, diaY);
            ctx.lineTo(diaX, diaY + 6);
            ctx.lineTo(diaX - 4, diaY);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // 🌈 RAINBOW SPEED MIST AURA
        if (s.rainbowSpeedTimer > 0) {
          ctx.save();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(s.playerX, s.playerY - 24, 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // ❄️ FROST SHIVER OUTLINE
        if (s.frostChillTimer > 2.0) {
          ctx.save();
          ctx.strokeStyle = "rgba(186, 230, 253, 0.7)";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(pDrawX - 2, pDrawY - 2, pWidth + 4, pHeight + 4);
          ctx.restore();
        }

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

      // ====================================================================
      // 9. SCREEN-SPACE BLIZZARD OVERLAY & FROST VIGNETTE
      // ====================================================================
      const curTileForOverlay = s.tiles[Math.max(0, Math.min(NUM_TILES - 1, Math.floor(s.playerX / TILE_SIZE)))];
      if (curTileForOverlay?.layer === "snowy_mountain") {
        ctx.save();
        // Update & draw dynamic swirling snowflakes
        while (s.snowflakes.length < 90) {
          s.snowflakes.push({
            x: Math.random() * CANVAS_WIDTH,
            y: Math.random() * CANVAS_HEIGHT,
            vx: -110 - Math.random() * 90,
            vy: 45 + Math.random() * 55,
            size: 1.5 + Math.random() * 3.5,
            alpha: 0.4 + Math.random() * 0.55,
            swirl: Math.random() * Math.PI * 2
          });
        }

        ctx.fillStyle = "#FFFFFF";
        s.snowflakes.forEach((sf) => {
          sf.swirl += dt * 3.2;
          sf.x += (sf.vx + Math.sin(sf.swirl) * 30) * dt;
          sf.y += sf.vy * dt;

          if (sf.x < -10) sf.x = CANVAS_WIDTH + 10;
          if (sf.y > CANVAS_HEIGHT + 10) sf.y = -10;

          ctx.globalAlpha = sf.alpha;
          ctx.beginPath();
          ctx.arc(sf.x, sf.y, sf.size, 0, Math.PI * 2);
          ctx.fill();
        });

        // Frost Vignette Border
        const frostGrad = ctx.createRadialGradient(
          CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_HEIGHT * 0.38,
          CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH * 0.65
        );
        frostGrad.addColorStop(0, "rgba(224, 242, 254, 0)");
        frostGrad.addColorStop(0.7, "rgba(186, 230, 253, 0.18)");
        frostGrad.addColorStop(1, "rgba(240, 249, 255, 0.5)");
        ctx.fillStyle = frostGrad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
      }

      ctx.restore(); // Restore shake translation

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [addLog, getPlantInReach, spawnPoisonSmoke, spawnSparkles, spawnSoulTrail, spawnFloatingText]);

  // Zone check for HUD
  const isSafeZone = gameState === "VICTORY" || (activeTileIndex >= 1440 && activeTileIndex <= 1560) || (stateRef.current.tiles[activeTileIndex]?.status === "safe");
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
            const isGlade = idx >= 1440 && idx <= 1560;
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

        {/* 🗺️ World Exploration Radar & Adventure Compass (No Fast-Travel buttons - players explore on foot) */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 text-[10px] sm:text-xs text-slate-400">
          <span className="font-bold text-amber-300 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-amber-400" /> HÀNH TRÌNH KHÁM PHÁ:
          </span>
          <span className="text-slate-300">
            Khởi hành từ <strong className="text-emerald-400">Cây Đại Thụ (Tile 1500)</strong> • Tự do phiêu lưu qua 21 kỳ quan sinh thái hướng về <strong className="text-cyan-300">Cổng 0</strong> &amp; <strong className="text-cyan-300">Cổng 3000</strong>
          </span>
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
        {/* ======================================================== */}
        {/* FLOATING RETRO-PIXEL CONTROLS ON CANVAS                  */}
        {/* ======================================================== */}
        {/* Bottom-Left: Movement & Jump Controls */}
        <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1.5 sm:gap-2 select-none">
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
            className="w-10 h-10 sm:w-11 sm:h-11 bg-slate-900/85 hover:bg-slate-800/95 active:bg-cyan-900/80 backdrop-blur-md text-cyan-300 rounded-xl border-2 border-cyan-500/50 active:border-cyan-400 shadow-xl transition-all flex items-center justify-center active:scale-90 cursor-pointer"
            title="Di chuyển sang trái (A / ◄)"
          >
            <ArrowLeft className="w-5 h-5 drop-shadow" />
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
            className="w-10 h-10 sm:w-11 sm:h-11 bg-slate-900/85 hover:bg-slate-800/95 active:bg-cyan-900/80 backdrop-blur-md text-cyan-300 rounded-xl border-2 border-cyan-500/50 active:border-cyan-400 shadow-xl transition-all flex items-center justify-center active:scale-90 cursor-pointer"
            title="Di chuyển sang phải (D / ►)"
          >
            <ArrowRight className="w-5 h-5 drop-shadow" />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              if (stateRef.current.isGrounded && !stateRef.current.flight.isFlying && (stateRef.current.gameState === "PLAYING" || stateRef.current.gameState === "VICTORY")) {
                const curTileIdx = Math.max(0, Math.min(NUM_TILES - 1, Math.floor(stateRef.current.playerX / TILE_SIZE)));
                const curTile = stateRef.current.tiles[curTileIdx];
                const jumpPower = curTile?.terrain === "ice_snow" ? -540 : -470;
                stateRef.current.playerVy = jumpPower;
                stateRef.current.isGrounded = false;
                stateRef.current.playerAnim = "plant";
                gameAudio.playSparkle();
              }
            }}
            className="w-10 h-10 sm:w-11 sm:h-11 bg-slate-900/85 hover:bg-slate-800/95 active:bg-amber-900/80 backdrop-blur-md text-amber-300 rounded-xl border-2 border-amber-500/50 active:border-amber-400 shadow-xl transition-all flex items-center justify-center active:scale-90 cursor-pointer"
            title="Nhảy cao (W / ▲)"
          >
            <ArrowUp className="w-5 h-5 drop-shadow" />
          </button>
        </div>

        {/* Bottom-Center: Floating Mini Status Pill */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none hidden sm:flex items-center gap-2">
          {(() => {
            const plant = getPlantInReach();
            if (plant && !plant.isWithered) {
              if (plant.stage >= 4) {
                if (plant.seedType === "dandelion" && plant.lifespan !== undefined) {
                  const remainingLife = Math.max(0, plant.lifespan - (plant.lifespanTimer || 0));
                  return (
                    <div className="px-3 py-1.5 rounded-full bg-amber-950/90 border border-yellow-400/70 text-yellow-200 text-xs font-mono font-bold shadow-lg backdrop-blur-md flex items-center gap-1.5 animate-pulse">
                      <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                      <span>🌼 BỒ CÔNG ANH TẠI TILE {plant.tileIndex} &bull; VÒNG ĐỜI CÒN {remainingLife.toFixed(1)}s ⏳</span>
                    </div>
                  );
                }
                return (
                  <div className="px-3 py-1.5 rounded-full bg-amber-950/90 border border-amber-400/70 text-amber-200 text-xs font-mono font-bold shadow-lg backdrop-blur-md flex items-center gap-1.5 animate-pulse">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                    <span>🌸 CÂY ĐÃ NỞ RỰC RỠ TẠI TILE {plant.tileIndex}!</span>
                  </div>
                );
              }
              const timeLeft = Math.max(0, plant.growthDuration - plant.growthTimer);
              const stageName = plant.stage === 0 ? "Hạt mầm 🌱" : plant.stage === 1 ? "Nảy mầm 🌿" : plant.stage === 2 ? "Cây con 🌳" : "Đơm nụ 🌸";
              return (
                <div className="px-3 py-1.5 rounded-full bg-slate-900/90 border border-teal-500/60 text-teal-300 text-xs font-mono font-bold shadow-lg backdrop-blur-md flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                  <span>⏳ {stageName} đang lớn... (${timeLeft.toFixed(1)}s còn lại)</span>
                </div>
              );
            }
            return (
              <div className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-700/60 text-slate-400 text-[11px] font-mono backdrop-blur-sm">
                📍 Tile {activeTileIndex} / {NUM_TILES - 1} &bull; Dùng A/D hoặc ◄/► để di chuyển
              </div>
            );
          })()}
        </div>

        {/* Bottom-Right: Plant / Nurture Seed Button */}
        <div className="absolute bottom-3 right-3 z-20 select-none">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              handlePlantSeed();
            }}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:from-emerald-700 active:to-teal-700 text-white font-mono font-black text-xs sm:text-sm rounded-xl border-2 border-emerald-300 shadow-2xl shadow-emerald-500/30 transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
            title="Gieo hạt mầm (Phím Space / E)"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>GIEO MẦM</span>
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-400/50 text-[11px] text-emerald-200 font-bold">
              {seeds}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
}

export default EchoesOfBloomGame;
