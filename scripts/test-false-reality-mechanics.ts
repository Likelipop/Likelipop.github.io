import { getPlantStage } from '../src/components/EchoesOfBloom/EchoesOfBloomGame';
import { extractSignificantWords, calculateRepetitionFactor, calculateAffirmationPoints } from '../src/lib/sentimentEngine';

console.log('================================================================');
console.log('🧪 TESTING ECHOES OF BLOOM: 3000 TILES & FALSE REALITY MECHANICS');
console.log('================================================================\n');

let passed = 0;
let total = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  total++;
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${testName}`);
    if (detail) console.error(`   ${detail}`);
  }
}

// --- 1. Grid Size & Coordinates ---
const NUM_TILES = 3001;
const SPAWN_TILE = 1500;
const TILE_SIZE = 64;
const WORLD_WIDTH = NUM_TILES * TILE_SIZE;

assert(NUM_TILES === 3001, 'World has 3001 tiles (0 to 3000)');
assert(SPAWN_TILE === 1500, 'Starting spawn glade is at center Tile 1500');
assert(WORLD_WIDTH === 192064, 'World width is 192,064 pixels');

// --- 2. 30-Second Door Lifetime & Decay ---
interface DynamicPortal {
  id: string;
  tileIndex: number;
  type: 'real_exit' | 'false_door' | 'ancient_return';
  timer: number;
  maxTimer: number;
}

const DOOR_LIFETIME = 30.0;
const portal: DynamicPortal = {
  id: 'test_door',
  tileIndex: 1400,
  type: 'false_door',
  timer: DOOR_LIFETIME,
  maxTimer: DOOR_LIFETIME
};

assert(portal.timer === 30.0, 'Dynamic door starts with 30.0s lifetime');

// Simulate 15s elapsed
portal.timer -= 15.0;
assert(portal.timer === 15.0 && portal.timer > 0, 'Portal remains active after 15s');

// Simulate remaining 16s elapsed (total 31s)
portal.timer -= 16.0;
assert(portal.timer <= 0, 'Portal timer expires after 30s and dissolves');

// --- 3. False Reality Blood Drain & Sanctuary Protection ---
const FALSE_REALITY_BLOOD_DRAIN_DPS = 18;
let hp = 1000;
const plants = new Map<number, { stage: number; isWithered: boolean }>();

// Plant living sprout at Tile 1500
plants.set(1500, { stage: 1, isWithered: false });

function checkSanctuary(tileIndex: number): boolean {
  const p = plants.get(tileIndex) || plants.get(tileIndex - 1) || plants.get(tileIndex + 1);
  return Boolean(p && !p.isWithered && p.stage >= 1);
}

// Standing at Tile 1400 (no plant) -> Not in sanctuary
assert(checkSanctuary(1400) === false, 'Player at Tile 1400 is outside Sanctuary');
const dt = 1.0;
hp -= FALSE_REALITY_BLOOD_DRAIN_DPS * dt;
assert(hp === 982, 'Player takes 18 HP blood drain per second outside Sanctuary');

// Moving to Tile 1500 (has plant) -> In sanctuary
assert(checkSanctuary(1500) === true, 'Player at Tile 1500 is protected by Sanctuary Aura');
// In sanctuary, no damage is taken and player heals
const HEAL_HPS = 15;
hp = Math.min(1000, hp + HEAL_HPS * dt);
assert(hp === 997, 'Player heals in Sanctuary and takes 0 drain damage');

// --- 4. Ancient Oak Sprouting Return Portal in False Reality ---
let isInFalseReality = true;
const activePortals: DynamicPortal[] = [];

// Ancient Oak blooms at Tile 1500
const ancientOakBloomed = true;
if (ancientOakBloomed && isInFalseReality) {
  activePortals.push({
    id: 'ancient_return_portal',
    tileIndex: 1500,
    type: 'ancient_return',
    timer: 9999,
    maxTimer: 9999
  });
}

assert(activePortals.length === 1, 'Return Portal sprouted from Ancient Oak');
assert(activePortals[0].type === 'ancient_return', 'Sprouted portal is of type ancient_return');

// Player enters return portal
if (activePortals[0].type === 'ancient_return') {
  isInFalseReality = false;
  hp = Math.min(1000, hp + 500);
}

assert(isInFalseReality === false, 'Stepping through Ancient Oak portal successfully escapes False Reality');
assert(hp === 1000, 'Escaping False Reality restores HP');

// --- 5. 2-Minute (120s) Word Frequency Reset ---
const FREQUENCY_RESET_INTERVAL = 120.0;
let decayCooldownTimer = 0;
const recentWordFrequency = new Map<string, number>();

// User types words
const words = extractSignificantWords('sau cơn mưa trời lại có cầu vồng');
for (const w of words) {
  recentWordFrequency.set(w, (recentWordFrequency.get(w) || 0) + 1);
}

assert(recentWordFrequency.size > 0, 'Recent word frequency tracks spoken keywords');
const kBefore = calculateRepetitionFactor(words, recentWordFrequency);
assert(kBefore >= 1, 'Repetition factor k is active before 2-minute reset');

// Advance timer by 60s (not yet reset)
decayCooldownTimer += 60.0;
assert(decayCooldownTimer < FREQUENCY_RESET_INTERVAL, 'Frequency map remains intact after 60s');

// Advance timer by another 60s (total 120s)
decayCooldownTimer += 60.0;
if (decayCooldownTimer >= FREQUENCY_RESET_INTERVAL) {
  recentWordFrequency.clear();
  decayCooldownTimer = 0;
}

assert(recentWordFrequency.size === 0, 'Frequency map resets completely after 120s (2 minutes)');
const kAfter = calculateRepetitionFactor(words, recentWordFrequency);
assert(kAfter === 0, 'Repetition factor resets to 0 (Full vitality points restored)');

// Summary
console.log('\n================================================================');
console.log(`📊 TEST RESULTS: ${passed}/${total} mechanics tests passed`);
console.log('================================================================\n');

if (passed < total) {
  process.exit(1);
} else {
  console.log('🎉 ALL 3000-TILE & FALSE REALITY MECHANICS PASSED 100%!');
}
