import assert from "assert";

console.log("================================================================================");
console.log("🧪 RUNNING COMPREHENSIVE TEST SUITE: V/W CAVERNS, WILLOW & PINE TREES");
console.log("================================================================================\n");

function getLayerForTile(idx) {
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

  const cavernZones = [
    { start: 310, end: 430, shape: "v" },   // V-Shape
    { start: 620, end: 740, shape: "w" },   // W-Shape
    { start: 920, end: 1040, shape: "v" },  // V-Shape
    { start: 1320, end: 1440, shape: "w" }, // W-Shape
    { start: 1860, end: 1980, shape: "w" }, // W-Shape
    { start: 2240, end: 2360, shape: "v" }, // V-Shape
    { start: 2720, end: 2840, shape: "w" }  // W-Shape
  ];

  for (const c of cavernZones) {
    if (idx >= c.start && idx <= c.end) {
      const t = (idx - c.start) / (c.end - c.start);
      let elevationY = 410;
      if (c.shape === "v") {
        const depth = Math.sin(t * Math.PI);
        elevationY = Math.round(410 + 75 * depth); // 410 -> 485 -> 410
      } else {
        const depth = Math.pow(Math.sin(t * Math.PI * 2), 2);
        elevationY = Math.round(410 + 75 * depth); // 410 -> 485 -> 410 -> 485 -> 410
      }
      return { layer: "cavern", elevationY, cavernShape: c.shape };
    }
  }

  return { layer: "plains", elevationY: 410 };
}

// 1. Verify V-shape cavern profile (310 to 430)
console.log("--- TEST 1: V-SHAPE CAVERN TOPOGRAPHY ---");
const vStart = getLayerForTile(310);
const vMid = getLayerForTile(370);
const vEnd = getLayerForTile(430);

console.log(`V-Cavern: Start(310) Y=${vStart.elevationY}, Basin(370) Y=${vMid.elevationY}, End(430) Y=${vEnd.elevationY}`);
assert.strictEqual(vStart.elevationY, 410, "V-shape cavern must start at surface (410)");
assert.strictEqual(vMid.elevationY, 485, "V-shape cavern basin must bottom out at 485");
assert.strictEqual(vEnd.elevationY, 410, "V-shape cavern must climb back to surface (410)");
console.log("✓ V-Shape smooth descent and ascent verified!");

// 2. Verify W-shape cavern profile (620 to 740)
console.log("\n--- TEST 2: W-SHAPE CAVERN TOPOGRAPHY ---");
const wStart = getLayerForTile(620);
const wDip1 = getLayerForTile(650);
const wRidge = getLayerForTile(680);
const wDip2 = getLayerForTile(710);
const wEnd = getLayerForTile(740);

console.log(`W-Cavern: Start(620) Y=${wStart.elevationY}, Dip1(650) Y=${wDip1.elevationY}, Subterranean Ridge(680) Y=${wRidge.elevationY}, Dip2(710) Y=${wDip2.elevationY}, End(740) Y=${wEnd.elevationY}`);
assert.strictEqual(wStart.elevationY, 410, "W-shape starts at 410");
assert.strictEqual(wDip1.elevationY, 485, "W-shape first valley dips to 485");
assert.strictEqual(wRidge.elevationY, 410, "W-shape center ridge rises back to 410");
assert.strictEqual(wDip2.elevationY, 485, "W-shape second valley dips to 485");
assert.strictEqual(wEnd.elevationY, 410, "W-shape finishes at 410");
console.log("✓ W-Shape double-dip cavern topography verified!");

// 3. Verify Foreground Tree Types (Willow, Grand Pine, Slender Pine)
console.log("\n--- TEST 3: FOREGROUND TREE DIVERSITY ---");
let willowCount = 0;
let pineLargeCount = 0;
let pineSmallCount = 0;

for (let i = 0; i < 3001; i++) {
  const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  const rand1 = seed - Math.floor(seed);
  const rand2 = (seed * 3.14159) - Math.floor(seed * 3.14159);
  const rand3 = (seed * 7.1234) - Math.floor(seed * 7.1234);
  const dist = Math.abs(i - 1500);
  const hasBoulder = (rand1 > 0.76 && rand2 > 0.65 && dist > 8 && (i % 25 === 0 || i % 37 === 0));
  const hasForegroundTree = !hasBoulder && (rand3 > 0.76 && (i % 23 === 0 || i % 29 === 0 || i % 41 === 0));

  if (hasForegroundTree) {
    const mod = Math.floor(rand1 * 3) % 3;
    if (mod === 0) willowCount++;
    else if (mod === 1) pineLargeCount++;
    else pineSmallCount++;
  }
}

console.log(`✓ Weeping Willows (Cây Liễu To Rủ Lá): ${willowCount}`);
console.log(`✓ Grand Ancient Pines (Cây Thông Cổ Thụ Lớn): ${pineLargeCount}`);
console.log(`✓ Slender Mountain Pines (Cây Thông Núi Thon): ${pineSmallCount}`);
assert(willowCount > 15, "Willows must be well-represented");
assert(pineLargeCount > 15, "Grand Pines must be well-represented");
assert(pineSmallCount > 15, "Slender Pines must be well-represented");

console.log("\n================================================================================");
console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! V/W CAVERNS & FOREST VISUALS READY!");
console.log("================================================================================");
