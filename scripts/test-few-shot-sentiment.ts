import { analyzeSentiment, FEW_SHOT_LIFELIKE_EXAMPLES } from '../src/lib/sentimentEngine';

console.log("================================================================================");
console.log("🧪 TESTING FEW-SHOT LIFELIKE VIETNAMESE SENTIMENT EXAMPLES (45+ SAMPLES)");
console.log("================================================================================\n");

let passed = 0;
let failed = 0;

for (let i = 0; i < FEW_SHOT_LIFELIKE_EXAMPLES.length; i++) {
  const example = FEW_SHOT_LIFELIKE_EXAMPLES[i];
  const res = analyzeSentiment(example.text);
  const isMatch = res.category === example.expectedCategory;

  if (isMatch) {
    passed++;
    console.log(`✓ [${example.expectedCategory.toUpperCase().padEnd(8)}] "${example.text.substring(0, 50)}..." -> Score: ${res.score >= 0 ? '+' : ''}${res.score.toFixed(2)} (${res.tier})`);
  } else {
    failed++;
    console.error(`❌ MISMATCH [Expected: ${example.expectedCategory}, Got: ${res.category} (Score: ${res.score})]: "${example.text}"`);
    console.error(`   Explanation: ${res.explanation}`);
  }
}

console.log("\n================================================================================");
console.log(`RESULTS: ${passed}/${FEW_SHOT_LIFELIKE_EXAMPLES.length} PASSED (${failed} failed)`);
console.log("================================================================================");

if (failed > 0) {
  process.exit(1);
} else {
  console.log("🎉 ALL FEW-SHOT EXAMPLES CLASSIFIED WITH 100% ACCURACY!");
}
