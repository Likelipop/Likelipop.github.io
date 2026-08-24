import { 
  analyzeSentiment, 
  extractSignificantWords, 
  calculateRepetitionFactor, 
  calculateAffirmationPoints,
  getPlantStage
} from '../src/lib/sentimentEngine';

console.log('====================================================');
console.log('🌿 TESTING MINDFUL VITALITY & ANTI-SPAM DECAY ENGINE');
console.log('====================================================\n');

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string) {
  if (condition) {
    console.log(`✅ [PASS] ${msg}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${msg}`);
    failed++;
  }
}

// 1. Dynamic Growth Stages from Points
console.log('--- 1. Testing Plant Vitality Progress & Growth Stages ---');
const targetPoints = 20;

assert(getPlantStage(0, targetPoints).stage === 0 && getPlantStage(0, targetPoints).stageName === 'Seed', '0/20 Pts -> Stage 0 (Seed, progress = 0.00)');
assert(getPlantStage(3, targetPoints).stage === 0, '3/20 Pts -> Stage 0 (Seed, progress = 0.15 < 0.20)');
assert(getPlantStage(4, targetPoints).stage === 1 && getPlantStage(4, targetPoints).stageName === 'Sprout', '4/20 Pts -> Stage 1 (Sprout, progress = 0.20)');
assert(getPlantStage(8, targetPoints).stage === 1, '8/20 Pts -> Stage 1 (Sprout, progress = 0.40 < 0.45)');
assert(getPlantStage(9, targetPoints).stage === 2 && getPlantStage(9, targetPoints).stageName === 'Growing', '9/20 Pts -> Stage 2 (Growing, progress = 0.45)');
assert(getPlantStage(14, targetPoints).stage === 2, '14/20 Pts -> Stage 2 (Growing, progress = 0.70 < 0.75)');
assert(getPlantStage(15, targetPoints).stage === 3 && getPlantStage(15, targetPoints).stageName === 'Bud', '15/20 Pts -> Stage 3 (Bud, progress = 0.75)');
assert(getPlantStage(19, targetPoints).stage === 3, '19/20 Pts -> Stage 3 (Bud, progress = 0.95 < 1.00)');
assert(getPlantStage(20, targetPoints).stage === 4 && getPlantStage(20, targetPoints).stageName === 'Bloom', '20/20 Pts -> Stage 4 (Bloom, progress = 1.00)');
assert(getPlantStage(25, targetPoints).stage === 4, '25/20 Pts -> Stage 4 (Bloom, progress >= 1.00)');

// 2. Affirmation Tiers (+24 Super Positive vs +8 Standard Positive)
console.log('\n--- 2. Testing Affirmation Tiers ---');
const superPos = analyzeSentiment('Dưới lớp đất lạnh lẽo, mầm non vẫn âm thầm thức giấc vươn lên đón ánh dương rực rỡ');
assert(superPos.isPositive && superPos.tier === 'super_positive' && superPos.basePoints === 24, 'Deep botanical metaphor -> Super Positive (+24 Base Points)');

const englishSuperPos = analyzeSentiment('Grow strong and bloom with radiant beauty and courage');
assert(englishSuperPos.isPositive && englishSuperPos.tier === 'super_positive' && englishSuperPos.basePoints === 24, 'Poetic English affirmation -> Super Positive (+24 Base Points)');

const stdPos = analyzeSentiment('Tôi thích bông hoa này');
assert(stdPos.isPositive && stdPos.tier === 'standard_positive' && stdPos.basePoints === 8, 'Simple positive phrase -> Standard Positive (+8 Base Points)');

const negRes = analyzeSentiment('chết chóc và tuyệt vọng');
assert(!negRes.isPositive && negRes.category === 'negative' && negRes.tier === 'negative' && negRes.basePoints === 0, 'Negative phrase -> Negative (0 Base Points)');

// 3. Dynamic Frequency Decay Formula
console.log('\n--- 3. Testing Mathematical Decay Formula & Anti-Spam ---');
// Formula: max(1, round(BasePoints / (1 + 1.2 * k^1.5)))
const freqMap = new Map<string, number>();

// Word: "love"
const words1 = extractSignificantWords('I love this little flower');
assert(words1.includes('love'), 'extractSignificantWords extracted "love"');

// 1st repetition: k = 0 -> +8
const k0 = calculateRepetitionFactor(words1, freqMap);
const pts0 = calculateAffirmationPoints(8, k0);
assert(k0 === 0 && pts0 === 8, `1st time "love": k=${k0} -> EarnedPoints=${pts0} (+8 Base)`);

// Record words in frequency map
for (const w of words1) freqMap.set(w, (freqMap.get(w) || 0) + 1);

// 2nd repetition: k = 1 -> round(8 / (1 + 1.2 * 1)) = 4
const k1 = calculateRepetitionFactor(words1, freqMap);
const pts1 = calculateAffirmationPoints(8, k1);
assert(k1 === 1 && pts1 === 4, `2nd time "love": k=${k1} -> EarnedPoints=${pts1} (+4 Decayed)`);

for (const w of words1) freqMap.set(w, (freqMap.get(w) || 0) + 1);

// 3rd repetition: k = 2 -> round(8 / (1 + 1.2 * 2^1.5)) = round(8 / 4.394) = 2
const k2 = calculateRepetitionFactor(words1, freqMap);
const pts2 = calculateAffirmationPoints(8, k2);
assert(k2 === 2 && pts2 === 2, `3rd time "love": k=${k2} -> EarnedPoints=${pts2} (+2 Decayed)`);

for (const w of words1) freqMap.set(w, (freqMap.get(w) || 0) + 1);

// 4th repetition: k = 3 -> round(8 / (1 + 1.2 * 3^1.5)) = round(8 / 7.235) = 1
const k3 = calculateRepetitionFactor(words1, freqMap);
const pts3 = calculateAffirmationPoints(8, k3);
assert(k3 === 3 && pts3 === 1, `4th time "love": k=${k3} -> EarnedPoints=${pts3} (+1 Decayed)`);

for (const w of words1) freqMap.set(w, (freqMap.get(w) || 0) + 1);

// 5th+ repetition: k = 4 -> min 1 point
const k4 = calculateRepetitionFactor(words1, freqMap);
const pts4 = calculateAffirmationPoints(8, k4);
assert(k4 === 4 && pts4 === 1, `5th time "love": k=${k4} -> EarnedPoints=${pts4} (+1 Floor)`);

// 4. 30-Second Cooldown Reset
console.log('\n--- 4. Testing 30-Second Cooldown Reset ---');
freqMap.clear();
const kReset = calculateRepetitionFactor(words1, freqMap);
const ptsReset = calculateAffirmationPoints(8, kReset);
assert(kReset === 0 && ptsReset === 8, `After 30s Cooldown Reset: k=${kReset} -> Full Vitality Restored (+8 Pts)`);

// Super positive with decay
const superWords = extractSignificantWords('Dưới lớp đất lạnh lẽo, mầm non vẫn âm thầm thức giấc vươn lên đón ánh dương');
const superPts0 = calculateAffirmationPoints(24, 0);
assert(superPts0 === 24, 'Super positive 1st time: k=0 -> +24 Pts');
const superPts1 = calculateAffirmationPoints(24, 1);
assert(superPts1 === 11, 'Super positive 2nd time: k=1 -> +11 Pts');

// Summary
console.log('\n====================================================');
console.log(`📊 SUMMARY: ${passed} passed, ${failed} failed`);
console.log('====================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  console.log('🎉 ALL VITALITY & DECAY TESTS PASSED WITH 100% SUCCESS!');
}
