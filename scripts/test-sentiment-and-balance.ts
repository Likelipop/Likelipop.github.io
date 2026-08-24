import { analyzeSentiment, removeVietnameseAccents, AFFIRMATION_PRESETS } from '../src/lib/sentimentEngine';

interface TestCase {
  name: string;
  input: string;
  expectedCategory: 'positive' | 'negative' | 'neutral';
  expectedIsPositive: boolean;
  minScore?: number;
  maxScore?: number;
  description?: string;
}

const testCases: TestCase[] = [
  // --- 1. Vietnamese Positive Sentences ---
  {
    name: 'VN Positive 1',
    input: 'Hôm nay trời đẹp và đầy hy vọng',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Contains "đẹp" and "hy vọng"'
  },
  {
    name: 'VN Positive 2',
    input: 'Tôi yêu cuộc sống này',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.4,
    description: 'Contains "yêu" and positive tone'
  },
  {
    name: 'VN Positive 3',
    input: 'Cố lên mọi chuyện sẽ tốt đẹp',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Contains "cố lên" and "tốt đẹp"'
  },
  {
    name: 'VN Positive 4',
    input: 'không từ bỏ ước mơ',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Negated bad word "không từ bỏ" / "ước mơ"'
  },
  {
    name: 'VN Positive 5 (Unaccented)',
    input: 'toi yeu cuoc song nay va luon hy vong',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Unaccented Vietnamese matching'
  },

  // --- 2. Vietnamese Negative Sentences ---
  {
    name: 'VN Negative 1',
    input: 'Mọi thứ thật vô vọng và đau đớn',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.3,
    description: 'Contains "vô vọng" and "đau đớn"'
  },
  {
    name: 'VN Negative 2',
    input: 'Tôi ghét nơi này',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.3,
    description: 'Contains "ghét"'
  },
  {
    name: 'VN Negative 3',
    input: 'Bỏ cuộc đi không làm được đâu',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.3,
    description: 'Contains "bỏ cuộc"'
  },
  {
    name: 'VN Negative 4',
    input: 'chết chóc và tăm tối',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.4,
    description: 'Contains "chết"'
  },
  {
    name: 'VN Negative 5 (Inverted Positive)',
    input: 'tôi không hạnh phúc và không hy vọng gì',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.3,
    description: 'Inverted positive words "không hạnh phúc", "không hy vọng"'
  },

  // --- 3. English Positive & Negative Sentences ---
  {
    name: 'EN Positive 1',
    input: 'Life is full of light and beauty',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Contains "light", "beauty", "life"'
  },
  {
    name: 'EN Positive 2',
    input: 'I believe in peace, love, and courage',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.6,
    description: 'Contains "believe", "peace", "love", "courage"'
  },
  {
    name: 'EN Positive 3 (Negated Negative)',
    input: "don't give up, never lose hope",
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Contains "don\'t give up" and "never lose"'
  },
  {
    name: 'EN Negative 1',
    input: 'I hate this dark void',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.3,
    description: 'Contains "hate", "dark"'
  },
  {
    name: 'EN Negative 2',
    input: 'Everything is pain, despair, and useless failure',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.6,
    description: 'Contains "pain", "despair", "useless", "failure"'
  },

  // --- 4. Deep Metaphors & Poetic Philosophical Expressions ---
  {
    name: 'Metaphor: Winter to Dawn',
    input: 'Even in the darkest winter, a silent ember yearns for the dawn',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.3,
    description: 'Poetic metaphor of hope and illumination overcoming darkness'
  },
  {
    name: 'Metaphor: Seed Waking from Frozen Soil (VN)',
    input: 'Dưới lớp đất lạnh lẽo, mầm non vẫn âm thầm thức giấc vươn lên đón ánh dương',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.4,
    description: 'Vietnamese botanical metaphor of growth, vitality, and sunlight'
  },
  {
    name: 'Metaphor: River Persistence and Unyielding Will',
    input: 'The river carves the mountain not by force, but by quiet unwavering persistence',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.3,
    description: 'Philosophical endurance and resilience metaphor'
  },
  {
    name: 'Metaphor: Cosmic Abyss & Oblivion',
    input: 'The cosmic void consumes all warmth into an endless abyss of oblivion and decay',
    expectedCategory: 'negative',
    expectedIsPositive: false,
    maxScore: -0.4,
    description: 'Philosophical cosmic void and despair expression'
  },
  {
    name: 'Metaphor: Serene Mind Lake (VN)',
    input: 'Một tâm hồn tĩnh lặng như mặt hồ phẳng lặng soi bóng mây trời bình yên dịu dàng',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.4,
    description: 'Vietnamese mindfulness and serenity harmony metaphor'
  },

  // --- 5. Vietnamese Encouragements, Proverbs & Idioms (Implicit Sentiment) ---
  {
    name: 'VN Idiom: Rainbow After Rain',
    input: 'sau cơn mưa trời lại có cầu vồng',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Idiom: Hope and brightness returning after difficulties'
  },
  {
    name: 'VN Idiom: Failure is the Mother of Success',
    input: 'thất bại là mẹ thành công',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Proverb: Learning and rising stronger from failure'
  },
  {
    name: 'VN Idiom: Gold Refined by Fire',
    input: 'lửa thử vàng gian nan thử sức',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Proverb: Hardship builds strength and character'
  },
  {
    name: 'VN Contrastive: Adversity to New Dawn',
    input: 'dù hôm nay có tồi tệ đến mấy thì ngày mai vẫn là một khởi đầu mới',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Contrastive discourse: Hope overcomes today\'s adversity'
  },
  {
    name: 'VN Comfort: Everything Will Be Fine',
    input: 'đừng buồn nữa mọi chuyện rồi sẽ ổn cả thôi',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Negated sadness with comforting resolution'
  },
  {
    name: 'VN Cheering: Nearing Finish Line',
    input: 'cố lên nào sắp về đích rồi anh em ơi',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Colloquial encouragement and cheering'
  },
  {
    name: 'VN Resilience: Rising from Stumbles',
    input: 'vấp ngã ở đâu đứng dậy ở đó bạn đỉnh hơn bạn nghĩ nhiều',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Resilience and self-confidence affirmation'
  },
  {
    name: 'VN Proverb: Past Extreme Hardship Comes Prosperity',
    input: 'qua cơn bĩ cực đến hồi thái lai',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Classical proverb: Light after darkest days'
  },
  {
    name: 'VN Resilience: Unyielding Beginning',
    input: 'vạn sự khởi đầu nan nhưng không nản chí',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Perseverance in new undertakings'
  },
  {
    name: 'VN Healing: Wounds Healing Over Time',
    input: 'mọi vết thương rồi sẽ lành theo thời gian',
    expectedCategory: 'positive',
    expectedIsPositive: true,
    minScore: 0.5,
    description: 'Healing and emotional recovery affirmation'
  },

  // --- 6. Edge Cases ---
  {
    name: 'Edge Case: Empty String',
    input: '',
    expectedCategory: 'neutral',
    expectedIsPositive: false,
    minScore: 0,
    maxScore: 0,
    description: 'Empty string should yield neutral'
  },
  {
    name: 'Edge Case: Whitespace Only',
    input: '     \n\t   ',
    expectedCategory: 'neutral',
    expectedIsPositive: false,
    minScore: 0,
    maxScore: 0,
    description: 'Whitespace only should yield neutral'
  },
  {
    name: 'Edge Case: Gibberish Repeated Chars',
    input: 'aaaaaaa',
    expectedCategory: 'neutral',
    expectedIsPositive: false,
    maxScore: 0,
    description: 'Repetitive spam should yield neutral'
  },
  {
    name: 'Edge Case: Keyboard Mash Consonants',
    input: 'asdfghjklqwrtyp',
    expectedCategory: 'neutral',
    expectedIsPositive: false,
    maxScore: 0,
    description: 'Consonant cluster mash should yield neutral'
  },
  {
    name: 'Edge Case: Neutral Statement 1',
    input: 'Cây cối đứng yên',
    expectedCategory: 'neutral',
    expectedIsPositive: false,
    description: 'Neutral factual Vietnamese statement'
  },
  {
    name: 'Edge Case: Neutral Statement 2',
    input: 'The wooden table is sitting in the room',
    expectedCategory: 'neutral',
    expectedIsPositive: false,
    description: 'Neutral factual English statement'
  }
];

// Run Tests
console.log('====================================================');
console.log('🧪 RUNNING SENTIMENT ENGINE QA UNIT TESTS');
console.log('====================================================\n');

let passed = 0;
let failed = 0;

for (const t of testCases) {
  const result = analyzeSentiment(t.input);
  let isOk = true;
  const issues: string[] = [];

  if (result.category !== t.expectedCategory) {
    isOk = false;
    issues.push(`Category mismatch: got "${result.category}", expected "${t.expectedCategory}"`);
  }

  if (result.isPositive !== t.expectedIsPositive) {
    isOk = false;
    issues.push(`isPositive mismatch: got ${result.isPositive}, expected ${t.expectedIsPositive}`);
  }

  if (t.minScore !== undefined && result.score < t.minScore) {
    isOk = false;
    issues.push(`Score too low: got ${result.score}, expected >= ${t.minScore}`);
  }

  if (t.maxScore !== undefined && result.score > t.maxScore) {
    isOk = false;
    issues.push(`Score too high: got ${result.score}, expected <= ${t.maxScore}`);
  }

  if (isOk) {
    console.log(`✅ [PASS] ${t.name}`);
    console.log(`   Input: "${t.input}"`);
    console.log(`   Result: score=${result.score}, category=${result.category}, matched=[${result.matchedKeywords.join(', ')}]`);
    console.log(`   Explanation: ${result.explanation}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${t.name}`);
    console.error(`   Input: "${t.input}"`);
    console.error(`   Result: score=${result.score}, category=${result.category}, matched=[${result.matchedKeywords.join(', ')}]`);
    console.error(`   Issues: ${issues.join('; ')}`);
    failed++;
  }
  console.log('----------------------------------------------------');
}

// Test All Affirmation Presets
console.log('\n====================================================');
console.log('🌸 TESTING ALL 10 BUILT-IN AFFIRMATION PRESETS');
console.log('====================================================\n');

let presetsPassed = 0;
for (const preset of AFFIRMATION_PRESETS) {
  const res = analyzeSentiment(preset.text);
  const ok = res.isPositive && res.category === 'positive';
  if (ok) {
    console.log(`✅ Preset [${preset.category}]: "${preset.text}" -> Score: ${res.score}, Matched: [${res.matchedKeywords.join(', ')}]`);
    presetsPassed++;
  } else {
    console.error(`❌ Preset [${preset.category}]: "${preset.text}" -> Score: ${res.score}, Category: ${res.category}`);
  }
}

// Summary
console.log('\n====================================================');
console.log(`📊 TEST RESULTS: ${passed}/${testCases.length} core tests passed (${failed} failed)`);
console.log(`🌸 PRESET RESULTS: ${presetsPassed}/${AFFIRMATION_PRESETS.length} presets verified positive`);
console.log('====================================================\n');

if (failed > 0 || presetsPassed < AFFIRMATION_PRESETS.length) {
  process.exit(1);
} else {
  console.log('🎉 ALL SENTIMENT TESTS PASSED PERFECTLY!');
}
