/**
 * ============================================================================
 * Echoes of Bloom - Ultra-Lightweight True Semantic Vector AI Engine
 * 64-Dimensional High-Density Semantic Vector Space (< 200KB bundle footprint)
 * Zero external dependencies. High-performance Float32Array vector math.
 * 
 * Supports Vietnamese (with and without diacritics) and English.
 * Features SIF (Smooth Inverse Frequency) weighting, n-gram greedy tokenization,
 * subword FastText-style character hashing fallback, and 5 semantic concept clusters:
 *   1. Illumination & Dawn (light, sunshine, dawn, tia nắng, ánh sáng, bình minh...)
 *   2. Vitality & Growth (bloom, blossom, grow, sprout, nở hoa, nảy mầm, sinh sôi...)
 *   3. Resilience & Courage (courage, endure, strong, kiên cường, dũng cảm, bền bỉ...)
 *   4. Harmony & Peace (peace, heal, gentle, calm, bình yên, an nhiên, chữa lành...)
 *   5. Void & Despair - Negative Anchor (void, decay, poison, tăm tối, héo tàn, tuyệt vọng...)
 * ============================================================================
 */

export const VECTOR_DIM = 64;

export type SemanticCluster = 
  | 'illumination' 
  | 'vitality' 
  | 'resilience' 
  | 'harmony' 
  | 'void' 
  | 'neutral';

export interface SemanticEvaluation {
  semanticScore: number;       // Normalized -1.0 to 1.0
  dominantCluster: SemanticCluster;
  confidence: number;          // 0.0 to 1.0
  positiveSim: number;         // 0.0 to 1.0 (composite positive similarity)
  negativeSim: number;         // 0.0 to 1.0 (similarity with Void anchor)
  clusterSimilarities: {
    illumination: number;
    vitality: number;
    resilience: number;
    harmony: number;
    void: number;
  };
}

/**
 * Remove Vietnamese accents/diacritics for fallback matching
 */
export function removeDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Normalize a Float32Array vector to unit Euclidean norm (L2)
 */
export function normalizeVector(v: Float32Array): Float32Array {
  let sumSq = 0;
  for (let i = 0; i < VECTOR_DIM; i++) {
    sumSq += v[i] * v[i];
  }
  const norm = Math.sqrt(sumSq);
  const out = new Float32Array(VECTOR_DIM);
  if (norm > 1e-8) {
    const inv = 1.0 / norm;
    for (let i = 0; i < VECTOR_DIM; i++) {
      out[i] = v[i] * inv;
    }
  }
  return out;
}

/**
 * Compute Cosine Similarity between two 64-dimensional vectors
 */
export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < VECTOR_DIM; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom < 1e-8) return 0;
  return Math.max(-1.0, Math.min(1.0, dot / denom));
}

/**
 * Deterministic 32-bit FNV-1a Hash for Subword Embedding Generation
 */
function fnv1aHash(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Subspace dimension partitions in 64-D space:
 * - Dims 0..11:   Illumination & Dawn
 * - Dims 12..23:  Vitality & Growth
 * - Dims 24..35:  Resilience & Courage
 * - Dims 36..47:  Harmony & Peace
 * - Dims 48..59:  Void & Despair
 * - Dims 60..63:  Global Valence / Polarity / Energy
 */
function createCentroid(
  subspaceStart: number,
  subspaceEnd: number,
  valence: number,
  energy: number,
  life: number,
  steadfast: number
): Float32Array {
  const v = new Float32Array(VECTOR_DIM);
  for (let i = subspaceStart; i <= subspaceEnd; i++) {
    v[i] = 1.0;
  }
  // Global semantic coordinates
  v[60] = valence;
  v[61] = energy;
  v[62] = life;
  v[63] = steadfast;
  return normalizeVector(v);
}

// 5 Core Semantic Cluster Centroids
export const CENTROID_ILLUMINATION = createCentroid(0, 11, 1.0, 1.0, 0.7, 0.6);
export const CENTROID_VITALITY     = createCentroid(12, 23, 1.0, 0.8, 1.0, 0.7);
export const CENTROID_RESILIENCE   = createCentroid(24, 35, 1.0, 0.7, 0.6, 1.0);
export const CENTROID_HARMONY      = createCentroid(36, 47, 1.0, 0.6, 0.8, 0.8);
export const CENTROID_VOID         = createCentroid(48, 59, -1.0, -1.0, -1.0, -0.9);

/**
 * Base isotropic background component to remove during SIF sentence vector encoding
 */
const ISOTROPIC_BACKGROUND = (() => {
  const v = new Float32Array(VECTOR_DIM);
  for (let i = 0; i < VECTOR_DIM; i++) {
    v[i] = 1.0 / Math.sqrt(VECTOR_DIM);
  }
  return normalizeVector(v);
})();

/**
 * Concept Vector Builder Helper
 */
function buildConceptVector(
  illum: number,
  vit: number,
  res: number,
  harm: number,
  voidWeight: number,
  valence: number
): Float32Array {
  const v = new Float32Array(VECTOR_DIM);
  for (let i = 0; i < 12; i++) v[i] = illum * (0.8 + 0.03 * (i % 5));
  for (let i = 12; i < 24; i++) v[i] = vit * (0.8 + 0.03 * (i % 5));
  for (let i = 24; i < 36; i++) v[i] = res * (0.8 + 0.03 * (i % 5));
  for (let i = 36; i < 48; i++) v[i] = harm * (0.8 + 0.03 * (i % 5));
  for (let i = 48; i < 60; i++) v[i] = voidWeight * (0.8 + 0.03 * (i % 5));
  v[60] = valence;
  v[61] = (illum + res - voidWeight) * 0.5;
  v[62] = (vit + harm - voidWeight) * 0.5;
  v[63] = (res + harm - voidWeight) * 0.5;
  return normalizeVector(v);
}

// Frequency estimation table for Smooth Inverse Frequency (SIF)
// Weight formula: w(w) = a / (a + p(w)), where a = 0.001
const SIF_PARAM_A = 0.001;

// High-frequency stopwords get low SIF weight (~0.01 - 0.03)
const STOPWORDS = new Set([
  // Vietnamese Stopwords
  'và', 'va', 'là', 'la', 'của', 'cua', 'thì', 'thi', 'ở', 'o', 'trong', 'với', 'voi', 
  'cho', 'những', 'nhung', 'các', 'cac', 'một', 'mot', 'này', 'nay', 'đó', 'do', 
  'được', 'duoc', 'bị', 'bi', 'ra', 'vào', 'vao', 'đã', 'da', 'đang', 'dang', 'sẽ', 'se',
  'rất', 'rat', 'lắm', 'lam', 'quá', 'qua', 'thế', 'the', 'vậy', 'vay', 'gì', 'gi',
  'sao', 'đâu', 'dau', 'ai', 'nào', 'nao', 'tôi', 'toi', 'ta', 'mình', 'minh', 'em', 'anh',
  // English Stopwords
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for', 'of', 
  'with', 'and', 'or', 'so', 'it', 'this', 'that', 'be', 'have', 'has', 'had', 'do', 
  'does', 'did', 'by', 'as', 'from', 'my', 'you', 'me', 'we', 'our', 'they', 'them',
  'he', 'she', 'his', 'her', 'its'
]);

/**
 * Concept Dictionary Definitions
 * Maps semantic phrases/words to structured (illum, vit, res, harm, void, valence) coordinates
 */
interface ConceptDef {
  terms: string[];
  illum: number;
  vit: number;
  res: number;
  harm: number;
  void: number;
  valence: number;
  sifWeight?: number; // Custom high SIF boost
}

const RAW_CONCEPT_DEFS: ConceptDef[] = [
  // ==========================================================================
  // 1. ILLUMINATION & DAWN
  // ==========================================================================
  {
    terms: [
      'light', 'sunshine', 'dawn', 'ray', 'radiant', 'spark', 'flare', 'glow', 
      'horizon', 'candle', 'star', 'stars', 'illuminate', 'illuminating', 'beam', 
      'sun', 'sunny', 'morning', 'daybreak', 'daylight', 'brightness', 'bright', 
      'gleam', 'gleaming', 'luminous', 'brilliance', 'brilliant', 'shine', 'shining', 
      'lit', 'beacon', 'glimmer', 'luster', 'sunrise', 'aurora', 'flame', 'firefly', 
      'twinkle', 'lucid', 'clarity', 'flash', 'radiance', 'sunlight', 'luminate',
      'tia nắng', 'tia nang', 'ánh sáng', 'anh sang', 'bình minh', 'binh minh', 
      'rạng ngời', 'rang ngoi', 'ánh dương', 'anh duong', 'thắp sáng', 'thap sang', 
      'ngọn nến', 'ngon nen', 'mặt trời', 'mat troi', 'nắng ấm', 'nang am', 
      'hừng đông', 'hung dong', 'vầng dương', 'vang duong', 'hào quang', 'hao quang', 
      'rực rỡ', 'ruc ro', 'lấp lánh', 'lap lanh', 'tỏ rạng', 'to rang', 
      'bừng sáng', 'bung sang', 'sáng ngời', 'sang ngoi', 'tỏa sáng', 'toa sang', 
      'chiếu sáng', 'chieu sang', 'ánh mai', 'anh mai', 'nắng mai', 'nang mai', 
      'chói lọi', 'choi loi', 'lung linh', 'ngời sáng', 'ngoi sang', 'ngọn đèn', 
      'ngon den', 'vì sao', 'vi sao', 'ngôi sao', 'ngoi sao', 'rạng đông', 'rang dong',
      'tươi sáng', 'tuoi sang', 'diệu kỳ', 'dieu ky', 'kỳ diệu', 'ky dieu',
      'cầu vồng', 'cau vong', 'rainbow', 'khởi đầu mới', 'khoi dau moi', 'ngày mai tươi sáng', 
      'ngay mai tuoi sang', 'trời lại sáng', 'troi lai sang', 'hồi thái lai', 'hoi thai lai', 
      'thái lai', 'thai lai', 'ánh sáng cuối đường hầm', 'anh sang cuoi duong ham'
    ],
    illum: 1.0, vit: 0.3, res: 0.3, harm: 0.4, void: 0.0, valence: 1.0, sifWeight: 0.95
  },

  // ==========================================================================
  // 2. VITALITY & GROWTH
  // ==========================================================================
  {
    terms: [
      'bloom', 'blooming', 'blossom', 'blossoming', 'flourish', 'flourishing', 
      'sprout', 'sprouting', 'grow', 'growing', 'growth', 'garden', 'gardening', 
      'spring', 'springtime', 'flower', 'flowers', 'seed', 'seeds', 'leaf', 'leaves', 
      'thrive', 'thriving', 'root', 'roots', 'botanical', 'green', 'greenery', 
      'harvest', 'rebirth', 'budding', 'bud', 'lush', 'nurture', 'nurturing', 
      'fertile', 'flora', 'forest', 'branch', 'sapling', 'evergreen', 'tree', 
      'trees', 'petal', 'petals', 'sproutling', 'chlorophyll', 'woodland', 
      'glade', 'meadow', 'foliage', 'revive', 'revival', 'vitality', 'alive',
      'nở hoa', 'no hoa', 'đơm hoa', 'dom hoa', 'nảy mầm', 'nay mam', 
      'kết trái', 'ket trai', 'mùa xuân', 'mua xuan', 'vươn lên', 'vuon len', 
      'sinh sôi', 'sinh soi', 'tươi tốt', 'tuoi tot', 'cây xanh', 'cay xanh', 
      'khu vườn', 'khu vuon', 'đọt non', 'dot non', 'chồi non', 'choi non', 
      'đâm chồi', 'dam choi', 'lá biếc', 'la biec', 'hồi sinh', 'hoi sinh', 
      'xanh tươi', 'xanh tuoi', 'hoa cỏ', 'hoa co', 'nhựa sống', 'nhua song', 
      'màu mỡ', 'mau mo', 'đâm chồi nảy lộc', 'dam choi nay loc', 'nở rộ', 'no ro', 
      'chồi biếc', 'choi biec', 'mầm sống', 'mam song', 'tươi non', 'tuoi non', 
      'xanh ngát', 'xanh ngat', 'đơm bông', 'dom bong', 'kết nụ', 'ket nu', 
      'tươi mới', 'tuoi moi', 'sức sống', 'suc song', 'đơm hoa kết trái', 
      'dom hoa ket trai', 'cội nguồn', 'coi nguon', 'rễ cây', 're cay', 
      'tán lá', 'tan la', 'trù phú', 'tru phu', 'phát triển', 'phat trien',
      'lành lặn', 'lanh lan', 'lành lại', 'lanh lai', 'vết thương rồi sẽ lành', 
      'vet thuong roi se lanh', 'chữa lành vết thương', 'chua lanh vet thuong', 'khởi sắc', 'khoi sac'
    ],
    illum: 0.3, vit: 1.0, res: 0.4, harm: 0.4, void: 0.0, valence: 1.0, sifWeight: 0.95
  },

  // ==========================================================================
  // 3. RESILIENCE & COURAGE
  // ==========================================================================
  {
    terms: [
      'courage', 'courageous', 'persist', 'persistence', 'defy', 'defying', 
      'withstand', 'conquer', 'conquering', 'overcome', 'endure', 'endurance', 
      'strong', 'stronger', 'strength', 'brave', 'bravery', 'unyielding', 'rise', 
      'rising', 'resolute', 'fearless', 'warrior', 'fortitude', 'prevail', 
      'unbreakable', 'fight', 'fighter', 'perseverance', 'tenacious', 'tenacity', 
      'will', 'willpower', 'power', 'powerful', 'stamina', 'undefeated', 
      'indomitable', 'stand firm', 'champion', 'unshakable', 'grit', 'triumph', 
      'bold', 'invincible', 'heroic', 'hero', 'mighty', 'victory', 'succeed', 'success',
      'kiên cường', 'kien cuong', 'dũng cảm', 'dung cam', 'bền bỉ', 'ben bi', 
      'vượt qua', 'vuot qua', 'đứng dậy', 'dung day', 'ý chí', 'y chi', 
      'kiên trì', 'kien tri', 'không lùi bước', 'khong lui buoc', 'quả cảm', 'qua cam', 
      'bất khuất', 'bat khuat', 'nghị lực', 'nghi luc', 'can trường', 'can truong', 
      'vững vàng', 'vung vang', 'không sợ', 'khong so', 'không bỏ cuộc', 'khong bo cuoc', 
      'quyết tâm', 'quyet tam', 'quật cường', 'quat cuong', 'kiên tâm', 'kien tam', 
      'đứng vững', 'dung vung', 'vững tin', 'vung tin', 'vượt khó', 'vuot kho', 
      'chiến thắng', 'chien thang', 'sức mạnh', 'suc manh', 'bền gan', 'ben gan', 
      'vươn tới', 'vuon toi', 'mạnh mẽ', 'manh me', 'can đảm', 'can dam', 
      'bất diệt', 'bat diet', 'cố lên', 'co len', 'bền lòng', 'ben long', 
      'tự tin', 'tu tin', 'khắc phục', 'khac phuc', 'không chùn bước', 'khong chun buoc',
      'nỗ lực', 'no luc', 'cố gắng', 'co gang',
      'thất bại là mẹ thành công', 'that bai la me thanh cong', 'không nản chí', 'khong nan chi', 
      'không dừng lại', 'khong dung lai', 'về đích', 've dich', 
      'sắp về đích', 'sap ve dich', 'lửa thử vàng gian nan thử sức', 'lua thu vang gian nan thu suc', 
      'vạn sự khởi đầu nan', 'van su khoi dau nan', 'bước tiếp', 'buoc tiep', 'tiến bước', 'tien buoc', 
      'vượt ngưỡng', 'vuot nguong', 'vững tâm', 'vung tam', 'chớ thấy sóng cả mà ngã tay chèo', 
      'chân cứng đá mềm', 'chan cung da mem', 'có chí thì nên', 'co chi thi nen'
    ],
    illum: 0.3, vit: 0.3, res: 1.0, harm: 0.2, void: 0.0, valence: 1.0, sifWeight: 0.95
  },

  // ==========================================================================
  // 4. HARMONY & PEACE
  // ==========================================================================
  {
    terms: [
      'peace', 'peaceful', 'gentle', 'serene', 'serenity', 'soothe', 'soothing', 
      'heal', 'healing', 'healer', 'calm', 'calmness', 'warmth', 'warm', 
      'embrace', 'whisper', 'grace', 'graceful', 'kindness', 'kind', 'love', 
      'loving', 'harmony', 'harmonious', 'tender', 'tenderness', 'compassion', 
      'compassionate', 'tranquil', 'tranquility', 'bliss', 'blissful', 'soft', 
      'care', 'caring', 'melody', 'quiet', 'solace', 'unity', 'affection', 
      'cherish', 'cherishing', 'sympathy', 'blessing', 'blessed', 'pure', 
      'purity', 'forgive', 'forgiveness', 'comfort', 'comforting', 'sweet', 
      'sweetness', 'joy', 'joyful', 'happy', 'happiness', 'beautiful', 'beauty', 
      'hope', 'believe', 'faith', 'dream', 'together', 'freedom', 'goodness',
      'bình yên', 'binh yen', 'an nhiên', 'an nhien', 'chữa lành', 'chua lanh', 
      'ấm áp', 'am ap', 'thanh thản', 'thanh than', 'dịu dàng', 'diu dang', 
      'bao dung', 'thấu hiểu', 'thau hieu', 'yêu thương', 'yeu thuong', 
      'tình yêu', 'tinh yeu', 'yêu đời', 'yeu doi', 'yêu', 'yeu', 'che chở', 
      'che cho', 'ôm ấp', 'om ap', 'tĩnh lặng', 'tinh lang', 'vỗ về', 'vo ve', 
      'khoan dung', 'thuần khiết', 'thuan khiet', 'thanh cao', 'hòa nhã', 'hoa nha', 
      'an bình', 'an binh', 'nhân hậu', 'nhan hau', 'bình an', 'binh an', 
      'hạnh phúc', 'hanh phuc', 'tử tế', 'tu te', 'chân thành', 'chan thanh', 
      'biết ơn', 'biet on', 'thanh tịnh', 'thanh tinh', 'êm đềm', 'em dem', 
      'yên bình', 'yen binh', 'nhẹ nhàng', 'nhe ngang', 'lành lặn', 'lanh lan', 
      'hiền hòa', 'hien hoa', 'an lành', 'an lanh', 'hy vọng', 'hy vong', 
      'hi vọng', 'hi vong', 'niềm tin', 'niem tin', 'tin tưởng', 'tin tuong', 
      'tốt đẹp', 'tot dep', 'tuyệt vời', 'tuyet voi', 'xinh đẹp', 'xinh dep', 
      'vui vẻ', 'vui ve', 'vui tươi', 'vui tuoi', 'hân hoan', 'han hoan', 
      'ước mơ', 'uoc mo', 'cảm ơn', 'cam on',
      'ổn cả thôi', 'on ca thoi', 'mọi chuyện rồi sẽ ổn', 'moi chuyen roi se on', 
      'không sao đâu', 'khong sao dau', 'yên tâm', 'yen tam', 'lành theo thời gian', 'lanh theo thoi gian',
      'an yên', 'an yen', 'cơm ấm gia đình', 'com am gia dinh', 'lan tỏa yêu thương', 'lan toa yeu thuong',
      'hạt giống yêu thương', 'hat giong yeu thuong', 'đặc ân diệu kỳ', 'dac an dieu ky',
      'trân trọng từng khoảnh khắc', 'tran trong tung khoanh khac', 'xứng đáng được yêu thương', 'xung dang duoc yeu thuong',
      'nhẹ nhõm', 'nhe nhom'
    ],
    illum: 0.3, vit: 0.4, res: 0.2, harm: 1.0, void: 0.0, valence: 1.0, sifWeight: 0.95
  },

  // ==========================================================================
  // 5. VOID & DESPAIR (NEGATIVE ANCHORS)
  // ==========================================================================
  {
    terms: [
      'void', 'abyss', 'perish', 'perishing', 'decay', 'decaying', 'poison', 
      'poisonous', 'despair', 'rot', 'rotting', 'rotten', 'wither', 'withering', 
      'withered', 'hopeless', 'darkness', 'dark', 'consume', 'consuming', 
      'shadow', 'shadows', 'hate', 'hating', 'hatred', 'evil', 'misery', 
      'suffering', 'suffer', 'agony', 'destroy', 'destruction', 'destroying', 
      'doomed', 'doom', 'grief', 'sorrow', 'death', 'dead', 'kill', 'killing', 
      'toxic', 'toxicity', 'corrupt', 'corruption', 'corrupted', 'bleak', 
      'curse', 'cursed', 'pain', 'painful', 'helpless', 'useless', 'worthless', 
      'nightmare', 'tragedy', 'defeat', 'defeated', 'ruin', 'ruins', 'ugly', 
      'horrible', 'awful', 'terrible', 'give up', 'giving up', 'fail', 'failure', 
      'failing', 'quit', 'quitting', 'lose', 'losing', 'loser', 'die', 'dying', 
      'depression', 'depressed', 'sad', 'sadness', 'regret', 'garbage', 'trash', 
      'sick', 'gloom', 'gloomy', 'fear', 'afraid',
      'tăm tối', 'tam toi', 'héo tàn', 'heo tan', 'mục nát', 'muc nat', 
      'độc hại', 'doc hai', 'tuyệt vọng', 'tuyet vong', 'vực thẳm', 'vuc tham', 
      'nuốt chửng', 'nuot chung', 'bóng tối', 'bong toi', 'cái chết', 'cai chet', 
      'chết', 'chet', 'chết chóc', 'chet choc', 'đau khổ', 'dau kho', 
      'hủy diệt', 'huy diet', 'tan rã', 'tan ra', 'oán hận', 'oan han', 
      'nguyền rủa', 'nguyen rua', 'bi kịch', 'bi kich', 'thối rữa', 'thoi rua', 
      'sụp đổ', 'sup do', 'chôn vùi', 'chon vui', 'u ám', 'u am', 'căm thù', 
      'cam thu', 'đau đớn', 'dau don', 'tàn phá', 'tan pha', 'ghê tởm', 'ghe tom', 
      'bỏ cuộc', 'bo cuoc', 'đầu hàng', 'dau hang', 'vô vọng', 'vo vong', 
      'bất lực', 'bat luc', 'u sầu', 'u sau', 'buồn bã', 'buon ba', 'buồn', 
      'buon', 'cô đơn', 'co don', 'tồi tệ', 'toi te', 'chán nản', 'chan nan', 
      'ghét', 'ghet', 'xấu xa', 'xau xa', 'xấu xí', 'xau xi', 'xấu', 'xau', 
      'vô dụng', 'vo dung', 'thất bại', 'that bai', 'hư hỏng', 'hu hong', 
      'giết', 'giet', 'độc ác', 'doc ac', 'bệnh tật', 'benh tat', 'u tối', 
      'u toi', 'bi quan', 'bi quan', 'tệ hại', 'te hai', 'kinh khủng', 
      'kinh khung', 'hối hận', 'hoi han', 'tan vỡ', 'tan vo', 'trầm cảm', 
      'tram cam', 'mất mát', 'mat mat', 'tai họa', 'tai hoa', 'ngu ngốc', 
      'ngu ngoc', 'buông xuôi', 'buong xuoi', 'sợ hãi', 'so hai', 'sợ', 'so', 
      'khóc lóc', 'khoc loc', 'rác rưởi', 'rac ruoi', 'cút đi', 'cut di', 
      'yếu ớt', 'yeu ot', 'yếu đuối', 'yeu duoi', 'tự ti', 'tu ti', 'tử vong', 'tu vong',
      'deadline dí', 'deadline di', 'kiệt sức', 'kiet suc', 'bế tắc', 'be tac',
      'bị phủ nhận', 'bi phu nhan', 'cay đắng', 'cay dang', 'bất công', 'bat cong',
      'bị phản bội', 'bi phan boi', 'tim đau', 'tim dau', 'trống rỗng', 'trong rong',
      'chán chường', 'chan chuong', 'drama', 'cực hình', 'cuc hinh', 'lục đục', 'luc duc',
      'ngột ngạt', 'ngot ngat', 'mờ mịt', 'mo mit', 'mất việc', 'mat viec',
      'cô lập', 'co lap', 'lạc lõng', 'lac long', 'dằn vặt', 'dan vat',
      'lừa lọc', 'lua loc', 'dối trá', 'doi tra', 'rệu rã', 'reu ra', 'sa sút', 'sa sut',
      'oan ức', 'oan uc', 'mệt mỏi', 'met moi'
    ],
    illum: 0.0, vit: 0.0, res: 0.0, harm: 0.0, void: 1.0, valence: -1.0, sifWeight: 0.95
  }
];

// Pre-compiled fast vocabulary lookup map: phrase -> Float32Array
const VOCAB_MAP = new Map<string, { vector: Float32Array; sifWeight: number; wordLength: number }>();
// Sorted list of multi-word expressions for greedy longest matching
const MULTI_WORD_KEYS: string[] = [];

// Initialize Vocabulary Index
(() => {
  for (const def of RAW_CONCEPT_DEFS) {
    const vec = buildConceptVector(def.illum, def.vit, def.res, def.harm, def.void, def.valence);
    const weight = def.sifWeight ?? 0.9;
    for (const term of def.terms) {
      const lower = term.toLowerCase().trim();
      const words = lower.split(/\s+/);
      VOCAB_MAP.set(lower, { vector: vec, sifWeight: weight, wordLength: words.length });
      if (words.length > 1) {
        MULTI_WORD_KEYS.push(lower);
      }
    }
  }
  // Sort multi-word keys by descending length (number of words, then character length)
  MULTI_WORD_KEYS.sort((a, b) => {
    const aLen = a.split(/\s+/).length;
    const bLen = b.split(/\s+/).length;
    if (bLen !== aLen) return bLen - aLen;
    return b.length - a.length;
  });
})();

/**
 * FastText-style Character N-Gram Subword Fallback Embedding
 * Allows any unseen word, morphological inflection, or compound word to be smoothly mapped.
 */
function encodeSubwordVector(word: string): Float32Array {
  const v = new Float32Array(VECTOR_DIM);
  const formatted = `<${word}>`;
  let ngramCount = 0;

  // Generate 2-gram, 3-gram, and 4-grams
  for (let n = 2; n <= 4; n++) {
    for (let i = 0; i <= formatted.length - n; i++) {
      const ngram = formatted.substring(i, i + n);
      const h = fnv1aHash(ngram);
      const d1 = h % 48; // Distribute across positive concept dimensions
      const d2 = ((h >> 8) >>> 0) % 48;
      const sign = (h & 1) ? 1.0 : -1.0;
      
      v[d1] += sign * 0.5;
      v[d2] += sign * 0.3;
      ngramCount++;
    }
  }

  // Morphological stem heuristic bias
  const positiveStems = [
    'light', 'lum', 'luc', 'sun', 'bloom', 'grow', 'flor', 'herb', 'courage', 
    'fort', 'brave', 'heal', 'peace', 'seren', 'kind', 'love', 'hope', 'life',
    'sang', 'quang', 'nhat', 'hoa', 'mam', 'sinh', 'kien', 'dung', 'luc', 
    'lanh', 'an', 'yen', 'yeu', 'thuong', 'tot', 'dep'
  ];
  const negativeStems = [
    'void', 'dark', 'abys', 'pois', 'tox', 'rot', 'decay', 'with', 'die', 
    'dead', 'kill', 'hate', 'bad', 'evil', 'fail', 'pain', 'hopeless',
    'toi', 'heo', 'muc', 'doc', 'vong', 'chet', 'huy', 'diet', 'oan', 
    'tan', 'ghet', 'xau', 'te'
  ];

  for (const stem of positiveStems) {
    if (word.includes(stem)) {
      v[60] += 0.8; // Positive valence
      v[61] += 0.5; // Energy
      v[62] += 0.5; // Life
    }
  }

  for (const stem of negativeStems) {
    if (word.includes(stem)) {
      v[48 + (fnv1aHash(word) % 12)] += 1.5; // Void subspace
      v[60] -= 1.0; // Negative valence
      v[61] -= 0.8;
      v[62] -= 0.8;
    }
  }

  if (ngramCount > 0) {
    return normalizeVector(v);
  }
  return v;
}

/**
 * Get SIF (Smooth Inverse Frequency) weight for a word token
 */
function getSifWeight(word: string, customWeight?: number): number {
  if (customWeight !== undefined) return customWeight;
  if (STOPWORDS.has(word)) {
    const p = 0.08; // High frequency
    return SIF_PARAM_A / (SIF_PARAM_A + p); // ~0.012
  }
  const p = 0.005; // General word frequency
  return SIF_PARAM_A / (SIF_PARAM_A + p); // ~0.166
}

/**
 * Encode an input sentence into a normalized 64-dimensional semantic vector
 * Combines SIF weighting, greedy multi-word n-gram matching, and subword fallback.
 */
export function encodeSentenceVector(rawText: string): Float32Array {
  if (!rawText || !rawText.trim()) {
    return new Float32Array(VECTOR_DIM);
  }

  const clean = rawText.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?"'<>@+[\]\\|]/g, ' ').trim();
  const tokens = clean.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return new Float32Array(VECTOR_DIM);
  }

  const sentenceVec = new Float32Array(VECTOR_DIM);
  let totalWeight = 0;
  let i = 0;

  while (i < tokens.length) {
    let matchedMultiWord = false;

    // Check multi-word phrase match starting at position i (up to 4 tokens)
    for (let len = Math.min(4, tokens.length - i); len >= 2; len--) {
      const phrase = tokens.slice(i, i + len).join(' ');
      const unaccPhrase = removeDiacritics(phrase);
      
      const entry = VOCAB_MAP.get(phrase) || VOCAB_MAP.get(unaccPhrase);
      if (entry) {
        const weight = entry.sifWeight * len * 1.2; // Boost multi-word coherent phrases
        for (let d = 0; d < VECTOR_DIM; d++) {
          sentenceVec[d] += entry.vector[d] * weight;
        }
        totalWeight += weight;
        i += len;
        matchedMultiWord = true;
        break;
      }
    }

    if (matchedMultiWord) continue;

    // Single token processing
    const token = tokens[i];
    const unaccToken = removeDiacritics(token);
    const entry = VOCAB_MAP.get(token) || VOCAB_MAP.get(unaccToken);

    if (entry) {
      const weight = entry.sifWeight;
      for (let d = 0; d < VECTOR_DIM; d++) {
        sentenceVec[d] += entry.vector[d] * weight;
      }
      totalWeight += weight;
    } else {
      // Subword fallback for out-of-vocabulary words
      const sifW = getSifWeight(token);
      const subVec = encodeSubwordVector(token);
      for (let d = 0; d < VECTOR_DIM; d++) {
        sentenceVec[d] += subVec[d] * sifW;
      }
      totalWeight += sifW;
    }

    i++;
  }

  if (totalWeight < 1e-6) {
    return new Float32Array(VECTOR_DIM);
  }

  // Remove first principal isotropic background component (SIF post-processing)
  let projBg = 0;
  for (let d = 0; d < VECTOR_DIM; d++) {
    projBg += sentenceVec[d] * ISOTROPIC_BACKGROUND[d];
  }
  for (let d = 0; d < VECTOR_DIM; d++) {
    sentenceVec[d] -= 0.3 * projBg * ISOTROPIC_BACKGROUND[d];
  }

  return normalizeVector(sentenceVec);
}

/**
 * Evaluate Vector Semantic Similarity against the 5 Core Clusters
 * Returns semantic score (-1.0 to 1.0), dominant cluster, confidence, and positive/negative similarities.
 */
export function evaluateVectorSemanticSimilarity(text: string): SemanticEvaluation {
  if (!text || !text.trim()) {
    return {
      semanticScore: 0,
      dominantCluster: 'neutral',
      confidence: 0,
      positiveSim: 0,
      negativeSim: 0,
      clusterSimilarities: {
        illumination: 0,
        vitality: 0,
        resilience: 0,
        harmony: 0,
        void: 0
      }
    };
  }

  const v = encodeSentenceVector(text);

  // Compute Cosine Similarities against all 5 centroids
  const simIllum = Math.max(0, cosineSimilarity(v, CENTROID_ILLUMINATION));
  const simVit   = Math.max(0, cosineSimilarity(v, CENTROID_VITALITY));
  const simRes   = Math.max(0, cosineSimilarity(v, CENTROID_RESILIENCE));
  const simHarm  = Math.max(0, cosineSimilarity(v, CENTROID_HARMONY));
  const simVoid  = Math.max(0, cosineSimilarity(v, CENTROID_VOID));

  const positiveClusters = [
    { cluster: 'illumination' as SemanticCluster, sim: simIllum },
    { cluster: 'vitality' as SemanticCluster, sim: simVit },
    { cluster: 'resilience' as SemanticCluster, sim: simRes },
    { cluster: 'harmony' as SemanticCluster, sim: simHarm }
  ];

  positiveClusters.sort((a, b) => b.sim - a.sim);
  const maxPos = positiveClusters[0].sim;
  const meanPos = (simIllum + simVit + simRes + simHarm) / 4.0;
  const compositePos = maxPos * 0.75 + meanPos * 0.25;

  // Determine Dominant Cluster
  let dominantCluster: SemanticCluster = 'neutral';
  let highestSim = maxPos;

  if (simVoid > maxPos && simVoid > 0.15) {
    dominantCluster = 'void';
    highestSim = simVoid;
  } else if (maxPos > 0.12) {
    dominantCluster = positiveClusters[0].cluster;
  }

  // Calculate Net Semantic Score (-1.0 to 1.0)
  const rawDiff = compositePos - simVoid;
  let semanticScore = 0;
  
  if (rawDiff > 0) {
    semanticScore = Math.min(1.0, rawDiff * 1.5);
  } else {
    semanticScore = Math.max(-1.0, rawDiff * 1.5);
  }

  // Confidence is proportional to activation density and distance from noise floor
  const confidence = Math.min(1.0, Math.max(0, highestSim * 1.35));

  return {
    semanticScore: Number(semanticScore.toFixed(3)),
    dominantCluster,
    confidence: Number(confidence.toFixed(3)),
    positiveSim: Number(compositePos.toFixed(3)),
    negativeSim: Number(simVoid.toFixed(3)),
    clusterSimilarities: {
      illumination: Number(simIllum.toFixed(3)),
      vitality: Number(simVit.toFixed(3)),
      resilience: Number(simRes.toFixed(3)),
      harmony: Number(simHarm.toFixed(3)),
      void: Number(simVoid.toFixed(3))
    }
  };
}
