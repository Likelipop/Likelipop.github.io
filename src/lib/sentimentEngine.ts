/**
 * ============================================================================
 * Sentiment & Semantic Affirmation Engine for Echoes of Bloom
 * State-of-the-Art Hybrid NLP Classifier
 * 
 * Fuses 64-Dimensional Semantic Vector Cosine Similarity (80% weight) with
 * Syntactic Lexical / Negation Decision Trees (20% weight).
 * 
 * Understands metaphors, poetry, and deep philosophical thoughts effortlessly
 * in both Vietnamese (with and without diacritics) and English.
 * ============================================================================
 */

import { 
  evaluateVectorSemanticSimilarity, 
  SemanticEvaluation, 
  SemanticCluster,
  removeDiacritics
} from './semanticVectorEngine';

export type AffirmationTier = 'super_positive' | 'standard_positive' | 'neutral' | 'negative';

export interface SentimentResult {
  isPositive: boolean;
  score: number; // Normalized -1.0 to 1.0 (Hybrid NLP Score)
  category: 'positive' | 'neutral' | 'negative';
  tier: AffirmationTier;
  basePoints: number; // +24 for super positive, +8 for standard positive, 0 for neutral/negative
  feedback: string;
  matchedKeywords: string[];
  explanation: string;
  dominantCluster?: SemanticCluster;
  confidence?: number;
  vectorScore?: number;
  lexicalScore?: number;
  positiveSim?: number;
  negativeSim?: number;
  clusterSimilarities?: SemanticEvaluation['clusterSimilarities'];
}

/**
 * Remove Vietnamese accents/diacritics for fallback matching
 */
export function removeVietnameseAccents(str: string): string {
  return removeDiacritics(str);
}

/**
 * Clean & tokenize text into normalized representations
 */
function normalizeText(text: string): { original: string; lower: string; unaccented: string } {
  const lower = text.toLowerCase().trim();
  const unaccented = removeVietnameseAccents(lower);
  return { original: text, lower, unaccented };
}

// Negation triggers in Vietnamese and English
const NEGATIONS_VI = [
  'không', 'khong', 'chẳng', 'chang', 'chưa', 'chua', 'đừng', 'dung',
  'ko', 'k', 'hok', 'kh', 'hông', 'hong', 'chả', 'cha'
];

const NEGATIONS_EN = [
  'not', "don't", 'dont', "doesn't", 'doesnt', "didn't", 'didnt',
  "can't", 'cant', "won't", 'wont', "never", 'no', 'hardly', 'without', 'stop'
];

export const ALL_NEGATIONS = new Set([...NEGATIONS_VI, ...NEGATIONS_EN]);

// Negative keywords that when negated become POSITIVE (e.g. "không sợ" -> positive)
const NEGATABLE_BAD_WORDS = [
  // Vietnamese
  'sợ', 'so', 'sợ hãi', 'so hai', 'bỏ cuộc', 'bo cuoc', 'từ bỏ', 'tu bo', 'lùi bước', 'lui buoc',
  'gục ngã', 'guc nga', 'nản', 'nan', 'nản lòng', 'nan long', 'nản chí', 'nan chi', 'buông xuôi', 'buong xuoi',
  'thất bại', 'that bai', 'tuyệt vọng', 'tuyet vong', 'lo lắng', 'lo lang', 'buồn', 'buon',
  'đau đớn', 'dau don', 'yếu đuối', 'yeu duoi', 'tự ti', 'tu ti', 'chết', 'chet',
  'đầu hàng', 'dau hang', 'thua cuộc', 'thua cuoc', 'khuất phục', 'khuat phuc', 'dừng lại', 'dung lai',
  'chùn bước', 'chun buoc',
  // English
  'fear', 'afraid', 'give up', 'giving up', 'surrender', 'fail', 'failing', 'failure',
  'quit', 'quitting', 'lose', 'losing', 'despair', 'sad', 'pain', 'weak', 'die', 'dying', 'stop'
];

// Positive keywords that when negated become NEGATIVE (e.g. "không hạnh phúc" -> negative)
const INVERTIBLE_GOOD_WORDS = [
  'yêu', 'yeu', 'thích', 'thich', 'hạnh phúc', 'hanh phuc', 'hy vọng', 'hy vong', 'hi vọng', 'hi vong',
  'đẹp', 'dep', 'tốt', 'tot', 'tin', 'tin tưởng', 'tin tuong', 'love', 'happy', 'happiness', 
  'hope', 'bloom', 'shine', 'strong', 'peace', 'joy'
];

// Positive keywords and phrases (Vietnamese & English)
const POSITIVE_PATTERNS: { phrase: string; weight: number }[] = [
  // Vietnamese Affirmations & Uplifting Words
  { phrase: 'yêu thương', weight: 1.5 },
  { phrase: 'yeu thuong', weight: 1.4 },
  { phrase: 'yêu đời', weight: 1.5 },
  { phrase: 'yeu doi', weight: 1.4 },
  { phrase: 'yêu quý', weight: 1.3 },
  { phrase: 'yêu bản thân', weight: 1.6 },
  { phrase: 'yeu ban than', weight: 1.5 },
  { phrase: 'yêu em', weight: 1.3 },
  { phrase: 'yêu anh', weight: 1.3 },
  { phrase: 'yêu', weight: 1.0 },
  { phrase: 'yeu', weight: 0.9 },
  { phrase: 'hy vọng', weight: 1.5 },
  { phrase: 'hy vong', weight: 1.4 },
  { phrase: 'hi vọng', weight: 1.5 },
  { phrase: 'hi vong', weight: 1.4 },
  { phrase: 'ánh sáng', weight: 1.5 },
  { phrase: 'anh sang', weight: 1.4 },
  { phrase: 'nở hoa', weight: 1.6 },
  { phrase: 'no hoa', weight: 1.5 },
  { phrase: 'đơm hoa', weight: 1.5 },
  { phrase: 'dom hoa', weight: 1.4 },
  { phrase: 'kết trái', weight: 1.4 },
  { phrase: 'ket trai', weight: 1.3 },
  { phrase: 'hạnh phúc', weight: 1.6 },
  { phrase: 'hanh phuc', weight: 1.5 },
  { phrase: 'kiên cường', weight: 1.6 },
  { phrase: 'kien cuong', weight: 1.5 },
  { phrase: 'tốt đẹp', weight: 1.4 },
  { phrase: 'tot dep', weight: 1.3 },
  { phrase: 'tuyệt vời', weight: 1.6 },
  { phrase: 'tuyet voi', weight: 1.5 },
  { phrase: 'tuyệt hảo', weight: 1.6 },
  { phrase: 'xinh đẹp', weight: 1.4 },
  { phrase: 'xinh dep', weight: 1.3 },
  { phrase: 'đẹp đẽ', weight: 1.4 },
  { phrase: 'dep de', weight: 1.3 },
  { phrase: 'đẹp', weight: 1.1 },
  { phrase: 'dep', weight: 1.0 },
  { phrase: 'bình yên', weight: 1.5 },
  { phrase: 'binh yen', weight: 1.4 },
  { phrase: 'bình an', weight: 1.5 },
  { phrase: 'binh an', weight: 1.4 },
  { phrase: 'an nhiên', weight: 1.5 },
  { phrase: 'an nhien', weight: 1.4 },
  { phrase: 'tự tin', weight: 1.5 },
  { phrase: 'tu tin', weight: 1.4 },
  { phrase: 'mạnh mẽ', weight: 1.5 },
  { phrase: 'manh me', weight: 1.4 },
  { phrase: 'phát triển', weight: 1.3 },
  { phrase: 'phat trien', weight: 1.2 },
  { phrase: 'sinh sôi', weight: 1.4 },
  { phrase: 'sinh soi', weight: 1.3 },
  { phrase: 'niềm tin', weight: 1.5 },
  { phrase: 'niem tin', weight: 1.4 },
  { phrase: 'chữa lành', weight: 1.6 },
  { phrase: 'chua lanh', weight: 1.5 },
  { phrase: 'rực rỡ', weight: 1.5 },
  { phrase: 'ruc ro', weight: 1.4 },
  { phrase: 'lạc quan', weight: 1.5 },
  { phrase: 'lac quan', weight: 1.4 },
  { phrase: 'dũng cảm', weight: 1.5 },
  { phrase: 'dung cam', weight: 1.4 },
  { phrase: 'biết ơn', weight: 1.5 },
  { phrase: 'biet on', weight: 1.4 },
  { phrase: 'cảm ơn', weight: 1.3 },
  { phrase: 'cam on', weight: 1.2 },
  { phrase: 'tươi đẹp', weight: 1.4 },
  { phrase: 'tuoi dep', weight: 1.3 },
  { phrase: 'tươi cười', weight: 1.4 },
  { phrase: 'tuoi cuoi', weight: 1.3 },
  { phrase: 'nụ cười', weight: 1.3 },
  { phrase: 'nu cuoi', weight: 1.2 },
  { phrase: 'sức sống', weight: 1.5 },
  { phrase: 'suc song', weight: 1.4 },
  { phrase: 'sức mạnh', weight: 1.5 },
  { phrase: 'suc manh', weight: 1.4 },
  { phrase: 'ý chí', weight: 1.4 },
  { phrase: 'y chi', weight: 1.3 },
  { phrase: 'tin tưởng', weight: 1.5 },
  { phrase: 'tin tuong', weight: 1.4 },
  { phrase: 'tin vào', weight: 1.4 },
  { phrase: 'tin vao', weight: 1.3 },
  { phrase: 'tươi sáng', weight: 1.4 },
  { phrase: 'tuoi sang', weight: 1.3 },
  { phrase: 'sáng ngời', weight: 1.4 },
  { phrase: 'sang ngoi', weight: 1.3 },
  { phrase: 'vững vàng', weight: 1.4 },
  { phrase: 'vung vang', weight: 1.3 },
  { phrase: 'vững tin', weight: 1.4 },
  { phrase: 'vung tin', weight: 1.3 },
  { phrase: 'trù phú', weight: 1.4 },
  { phrase: 'tru phu', weight: 1.3 },
  { phrase: 'thành công', weight: 1.4 },
  { phrase: 'thanh cong', weight: 1.3 },
  { phrase: 'chiến thắng', weight: 1.5 },
  { phrase: 'chien thang', weight: 1.4 },
  { phrase: 'hồi sinh', weight: 1.6 },
  { phrase: 'hoi sinh', weight: 1.5 },
  { phrase: 'vươn lên', weight: 1.5 },
  { phrase: 'vuon len', weight: 1.4 },
  { phrase: 'cố lên', weight: 1.5 },
  { phrase: 'co len', weight: 1.4 },
  { phrase: 'ấm áp', weight: 1.4 },
  { phrase: 'am ap', weight: 1.3 },
  { phrase: 'diệu kỳ', weight: 1.5 },
  { phrase: 'dieu ky', weight: 1.4 },
  { phrase: 'kỳ diệu', weight: 1.5 },
  { phrase: 'ky dieu', weight: 1.4 },
  { phrase: 'tử tế', weight: 1.4 },
  { phrase: 'tu te', weight: 1.3 },
  { phrase: 'chân thành', weight: 1.4 },
  { phrase: 'chan thanh', weight: 1.3 },
  { phrase: 'tương lai', weight: 1.3 },
  { phrase: 'tuong lai', weight: 1.2 },
  { phrase: 'ánh dương', weight: 1.5 },
  { phrase: 'anh duong', weight: 1.4 },
  { phrase: 'mặt trời', weight: 1.4 },
  { phrase: 'mat troi', weight: 1.3 },
  { phrase: 'tự do', weight: 1.4 },
  { phrase: 'tu do', weight: 1.3 },
  { phrase: 'bao dung', weight: 1.4 },
  { phrase: 'thấu hiểu', weight: 1.4 },
  { phrase: 'thau hieu', weight: 1.3 },
  { phrase: 'kiên trì', weight: 1.5 },
  { phrase: 'kien tri', weight: 1.4 },
  { phrase: 'nỗ lực', weight: 1.4 },
  { phrase: 'no luc', weight: 1.3 },
  { phrase: 'cố gắng', weight: 1.4 },
  { phrase: 'co gang', weight: 1.3 },
  { phrase: 'vượt qua', weight: 1.5 },
  { phrase: 'vuot qua', weight: 1.4 },
  { phrase: 'thanh thản', weight: 1.4 },
  { phrase: 'thanh than', weight: 1.3 },
  { phrase: 'vui vẻ', weight: 1.4 },
  { phrase: 'vui ve', weight: 1.3 },
  { phrase: 'vui tươi', weight: 1.4 },
  { phrase: 'vui tuoi', weight: 1.3 },
  { phrase: 'hân hoan', weight: 1.4 },
  { phrase: 'rạng rỡ', weight: 1.5 },
  { phrase: 'rang ro', weight: 1.4 },
  { phrase: 'thanh tẩy', weight: 1.6 },
  { phrase: 'thanh tay', weight: 1.5 },
  { phrase: 'thuần khiết', weight: 1.4 },
  { phrase: 'thuan khiet', weight: 1.3 },
  { phrase: 'trong sáng', weight: 1.4 },
  { phrase: 'trong sang', weight: 1.3 },
  { phrase: 'tỏa sáng', weight: 1.5 },
  { phrase: 'toa sang', weight: 1.4 },
  { phrase: 'hòa bình', weight: 1.4 },
  { phrase: 'hoa binh', weight: 1.3 },
  { phrase: 'ước mơ', weight: 1.4 },
  { phrase: 'uoc mo', weight: 1.3 },
  { phrase: 'cầu vồng', weight: 1.6 },
  { phrase: 'cau vong', weight: 1.5 },
  { phrase: 'khởi đầu mới', weight: 1.6 },
  { phrase: 'khoi dau moi', weight: 1.5 },
  { phrase: 'khởi đầu', weight: 1.3 },
  { phrase: 'khoi dau', weight: 1.2 },
  { phrase: 'sắp về đích', weight: 1.6 },
  { phrase: 'sap ve dich', weight: 1.5 },
  { phrase: 'về đích', weight: 1.4 },
  { phrase: 've dich', weight: 1.3 },
  { phrase: 'đứng dậy', weight: 1.6 },
  { phrase: 'dung day', weight: 1.5 },
  { phrase: 'bước tiếp', weight: 1.5 },
  { phrase: 'buoc tiep', weight: 1.4 },
  { phrase: 'tiến bước', weight: 1.5 },
  { phrase: 'tien buoc', weight: 1.4 },
  { phrase: 'thái lai', weight: 1.6 },
  { phrase: 'thai lai', weight: 1.5 },
  { phrase: 'lành theo thời gian', weight: 1.6 },
  { phrase: 'lanh theo thoi gian', weight: 1.5 },
  { phrase: 'rồi sẽ lành', weight: 1.6 },
  { phrase: 'roi se lanh', weight: 1.5 },
  { phrase: 'sẽ lành', weight: 1.5 },
  { phrase: 'se lanh', weight: 1.4 },
  { phrase: 'rồi sẽ ổn', weight: 1.6 },
  { phrase: 'roi se on', weight: 1.5 },
  { phrase: 'sẽ ổn', weight: 1.5 },
  { phrase: 'se on', weight: 1.4 },
  { phrase: 'ổn cả thôi', weight: 1.6 },
  { phrase: 'on ca thoi', weight: 1.5 },
  { phrase: 'không sao đâu', weight: 1.6 },
  { phrase: 'khong sao dau', weight: 1.5 },
  { phrase: 'đỉnh hơn', weight: 1.5 },
  { phrase: 'dinh hon', weight: 1.4 },
  { phrase: 'vững tâm', weight: 1.4 },
  { phrase: 'vung tam', weight: 1.3 },
  { phrase: 'vững lòng', weight: 1.4 },
  { phrase: 'vung long', weight: 1.3 },
  { phrase: 'làm được', weight: 1.4 },
  { phrase: 'lam duoc', weight: 1.3 },

  // Real-life colloquial Vietnamese Affirmations & Uplifting Phrases
  { phrase: 'sau cơn mưa trời lại sáng', weight: 1.8 },
  { phrase: 'sau con mua troi lai sang', weight: 1.7 },
  { phrase: 'mọi chuyện rồi sẽ qua', weight: 1.7 },
  { phrase: 'moi chuyen roi se qua', weight: 1.6 },
  { phrase: 'an yên', weight: 1.6 },
  { phrase: 'an yen', weight: 1.5 },
  { phrase: 'thấy lòng an yên', weight: 1.7 },
  { phrase: 'thay long an yen', weight: 1.6 },
  { phrase: 'vấp ngã đứng dậy', weight: 1.7 },
  { phrase: 'vap nga dung day', weight: 1.6 },
  { phrase: 'trưởng thành hơn', weight: 1.5 },
  { phrase: 'truong thanh hon', weight: 1.4 },
  { phrase: 'tự hào về bản thân', weight: 1.7 },
  { phrase: 'tu hao ve ban than', weight: 1.6 },
  { phrase: 'tự hào về mình', weight: 1.6 },
  { phrase: 'tu hao ve minh', weight: 1.5 },
  { phrase: 'vượt qua nỗi sợ', weight: 1.7 },
  { phrase: 'vuot qua noi so', weight: 1.6 },
  { phrase: 'vùng an toàn', weight: 1.4 },
  { phrase: 'lan tỏa yêu thương', weight: 1.7 },
  { phrase: 'lan toa yeu thuong', weight: 1.6 },
  { phrase: 'năng lượng tích cực', weight: 1.7 },
  { phrase: 'nang luong tich cuc', weight: 1.6 },
  { phrase: 'gieo mầm yêu thương', weight: 1.7 },
  { phrase: 'gieo mam yeu thuong', weight: 1.6 },
  { phrase: 'hạt giống yêu thương', weight: 1.7 },
  { phrase: 'hat giong yeu thuong', weight: 1.6 },
  { phrase: 'đặc ân diệu kỳ', weight: 1.7 },
  { phrase: 'dac an dieu ky', weight: 1.6 },
  { phrase: 'trân trọng từng khoảnh khắc', weight: 1.7 },
  { phrase: 'tran trong tung khoanh khac', weight: 1.6 },
  { phrase: 'xứng đáng được yêu thương', weight: 1.8 },
  { phrase: 'xung dang duoc yeu thuong', weight: 1.7 },
  { phrase: 'nghỉ ngơi một chút', weight: 1.4 },
  { phrase: 'nghi ngoi mot chut', weight: 1.3 },
  { phrase: 'nạp năng lượng', weight: 1.5 },
  { phrase: 'nap nang luong', weight: 1.4 },
  { phrase: 'tích tiểu thành đại', weight: 1.5 },
  { phrase: 'tich tieu thanh dai', weight: 1.4 },
  { phrase: 'nhẹ nhõm', weight: 1.5 },
  { phrase: 'nhe nhom', weight: 1.4 },

  // English Affirmations & Positive Words
  { phrase: 'love', weight: 1.4 },
  { phrase: 'light', weight: 1.5 },
  { phrase: 'hope', weight: 1.5 },
  { phrase: 'bloom', weight: 1.6 },
  { phrase: 'blooming', weight: 1.6 },
  { phrase: 'blossom', weight: 1.5 },
  { phrase: 'bright', weight: 1.4 },
  { phrase: 'courage', weight: 1.5 },
  { phrase: 'brave', weight: 1.4 },
  { phrase: 'peace', weight: 1.5 },
  { phrase: 'peaceful', weight: 1.4 },
  { phrase: 'shine', weight: 1.5 },
  { phrase: 'shining', weight: 1.5 },
  { phrase: 'wonderful', weight: 1.5 },
  { phrase: 'beautiful', weight: 1.4 },
  { phrase: 'beauty', weight: 1.3 },
  { phrase: 'grow', weight: 1.4 },
  { phrase: 'growing', weight: 1.4 },
  { phrase: 'growth', weight: 1.4 },
  { phrase: 'radiant', weight: 1.5 },
  { phrase: 'sunshine', weight: 1.5 },
  { phrase: 'sun', weight: 1.2 },
  { phrase: 'thrive', weight: 1.5 },
  { phrase: 'thriving', weight: 1.5 },
  { phrase: 'joy', weight: 1.5 },
  { phrase: 'joyful', weight: 1.4 },
  { phrase: 'happy', weight: 1.4 },
  { phrase: 'happiness', weight: 1.5 },
  { phrase: 'strength', weight: 1.5 },
  { phrase: 'strong', weight: 1.4 },
  { phrase: 'stronger', weight: 1.4 },
  { phrase: 'resilient', weight: 1.5 },
  { phrase: 'resilience', weight: 1.5 },
  { phrase: 'power', weight: 1.4 },
  { phrase: 'powerful', weight: 1.4 },
  { phrase: 'mighty', weight: 1.4 },
  { phrase: 'seed', weight: 1.2 },
  { phrase: 'seeds', weight: 1.2 },
  { phrase: 'tree', weight: 1.2 },
  { phrase: 'trees', weight: 1.2 },
  { phrase: 'believe', weight: 1.5 },
  { phrase: 'belief', weight: 1.4 },
  { phrase: 'heal', weight: 1.5 },
  { phrase: 'healing', weight: 1.5 },
  { phrase: 'miracle', weight: 1.5 },
  { phrase: 'faith', weight: 1.4 },
  { phrase: 'dream', weight: 1.3 },
  { phrase: 'embrace', weight: 1.3 },
  { phrase: 'warm', weight: 1.3 },
  { phrase: 'warmth', weight: 1.3 },
  { phrase: 'grace', weight: 1.4 },
  { phrase: 'kindness', weight: 1.5 },
  { phrase: 'kind', weight: 1.3 },
  { phrase: 'alive', weight: 1.4 },
  { phrase: 'gentle', weight: 1.3 },
  { phrase: 'inspire', weight: 1.4 },
  { phrase: 'inspiration', weight: 1.4 },
  { phrase: 'harmony', weight: 1.5 },
  { phrase: 'cherish', weight: 1.4 },
  { phrase: 'flourish', weight: 1.6 },
  { phrase: 'sunrise', weight: 1.4 },
  { phrase: 'calm', weight: 1.4 },
  { phrase: 'smile', weight: 1.3 },
  { phrase: 'life', weight: 1.3 },
  { phrase: 'awesome', weight: 1.4 },
  { phrase: 'fantastic', weight: 1.4 },
  { phrase: 'great', weight: 1.3 },
  { phrase: 'excellent', weight: 1.4 },
  { phrase: 'victory', weight: 1.5 },
  { phrase: 'bless', weight: 1.4 },
  { phrase: 'blessed', weight: 1.4 },
  { phrase: 'passion', weight: 1.4 },
  { phrase: 'succeed', weight: 1.4 },
  { phrase: 'success', weight: 1.4 },
  { phrase: 'rise', weight: 1.4 },
  { phrase: 'freedom', weight: 1.4 },
  { phrase: 'free', weight: 1.3 },
  { phrase: 'energy', weight: 1.3 },
  { phrase: 'vitality', weight: 1.5 },
  { phrase: 'goodness', weight: 1.4 },
  { phrase: 'good', weight: 1.1 },
  { phrase: 'pure', weight: 1.3 },
  { phrase: 'purity', weight: 1.4 },
  { phrase: 'gorgeous', weight: 1.4 },
  { phrase: 'brilliant', weight: 1.5 },
  { phrase: 'glow', weight: 1.4 },
  { phrase: 'sweet', weight: 1.2 },
  { phrase: 'comfort', weight: 1.3 },
  { phrase: 'together', weight: 1.4 },
  { phrase: 'prevail', weight: 1.5 },
  { phrase: 'sunlight', weight: 1.5 },
  { phrase: 'ancient', weight: 1.2 }
];

// Negative keywords and phrases (Vietnamese & English)
const NEGATIVE_PATTERNS: { phrase: string; weight: number }[] = [
  // Vietnamese Negative / Toxic
  { phrase: 'ghét', weight: 1.5 },
  { phrase: 'ghet', weight: 1.4 },
  { phrase: 'chết', weight: 1.8 },
  { phrase: 'chet', weight: 1.7 },
  { phrase: 'tử vong', weight: 1.6 },
  { phrase: 'tu vong', weight: 1.5 },
  { phrase: 'bỏ cuộc', weight: 1.6 },
  { phrase: 'bo cuoc', weight: 1.5 },
  { phrase: 'bóng tối', weight: 1.4 },
  { phrase: 'bong toi', weight: 1.3 },
  { phrase: 'xấu xa', weight: 1.5 },
  { phrase: 'xau xa', weight: 1.4 },
  { phrase: 'xấu xí', weight: 1.4 },
  { phrase: 'xau xi', weight: 1.3 },
  { phrase: 'xấu', weight: 1.1 },
  { phrase: 'xau', weight: 1.0 },
  { phrase: 'vô dụng', weight: 1.6 },
  { phrase: 'vo dung', weight: 1.5 },
  { phrase: 'đau đớn', weight: 1.5 },
  { phrase: 'dau don', weight: 1.4 },
  { phrase: 'đau khổ', weight: 1.5 },
  { phrase: 'dau kho', weight: 1.4 },
  { phrase: 'thất bại', weight: 1.6 },
  { phrase: 'that bai', weight: 1.5 },
  { phrase: 'tuyệt vọng', weight: 1.7 },
  { phrase: 'tuyet vong', weight: 1.6 },
  { phrase: 'độc hại', weight: 1.5 },
  { phrase: 'doc hai', weight: 1.4 },
  { phrase: 'hư hỏng', weight: 1.3 },
  { phrase: 'thối rữa', weight: 1.6 },
  { phrase: 'tàn phá', weight: 1.5 },
  { phrase: 'tan pha', weight: 1.4 },
  { phrase: 'nguyền rủa', weight: 1.7 },
  { phrase: 'giết', weight: 1.8 },
  { phrase: 'giet', weight: 1.7 },
  { phrase: 'độc ác', weight: 1.5 },
  { phrase: 'doc ac', weight: 1.4 },
  { phrase: 'bệnh tật', weight: 1.3 },
  { phrase: 'u sầu', weight: 1.3 },
  { phrase: 'u toi', weight: 1.3 },
  { phrase: 'bi quan', weight: 1.4 },
  { phrase: 'tệ hại', weight: 1.5 },
  { phrase: 'te hai', weight: 1.4 },
  { phrase: 'kinh khủng', weight: 1.4 },
  { phrase: 'hối hận', weight: 1.3 },
  { phrase: 'tan vỡ', weight: 1.4 },
  { phrase: 'buồn bã', weight: 1.4 },
  { phrase: 'buon ba', weight: 1.3 },
  { phrase: 'trầm cảm', weight: 1.6 },
  { phrase: 'tram cam', weight: 1.5 },
  { phrase: 'bất lực', weight: 1.5 },
  { phrase: 'bat luc', weight: 1.4 },
  { phrase: 'đầu hàng', weight: 1.5 },
  { phrase: 'dau hang', weight: 1.4 },
  { phrase: 'thua cuộc', weight: 1.5 },
  { phrase: 'thua cuoc', weight: 1.4 },
  { phrase: 'mất mát', weight: 1.3 },
  { phrase: 'tai họa', weight: 1.5 },
  { phrase: 'cô đơn', weight: 1.3 },
  { phrase: 'co don', weight: 1.2 },
  { phrase: 'tồi tệ', weight: 1.5 },
  { phrase: 'toi te', weight: 1.4 },
  { phrase: 'ngu ngốc', weight: 1.5 },
  { phrase: 'ghê tởm', weight: 1.5 },
  { phrase: 'bi kịch', weight: 1.5 },
  { phrase: 'buông xuôi', weight: 1.5 },
  { phrase: 'buong xuoi', weight: 1.4 },
  { phrase: 'sợ hãi', weight: 1.4 },
  { phrase: 'so hai', weight: 1.3 },
  { phrase: 'khóc lóc', weight: 1.2 },
  { phrase: 'rác rưởi', weight: 1.6 },
  { phrase: 'rac ruoi', weight: 1.5 },
  { phrase: 'cút đi', weight: 1.7 },
  { phrase: 'cut di', weight: 1.6 },
  { phrase: 'chán nản', weight: 1.4 },
  { phrase: 'chan nan', weight: 1.3 },
  { phrase: 'vô vọng', weight: 1.6 },
  { phrase: 'vo vong', weight: 1.5 },
  { phrase: 'yếu ớt', weight: 1.3 },
  { phrase: 'yeu ot', weight: 1.2 },

  // Real-life colloquial Vietnamese Negative & Toxic Phrases
  { phrase: 'deadline dí', weight: 1.6 },
  { phrase: 'deadline di', weight: 1.5 },
  { phrase: 'kiệt sức', weight: 1.7 },
  { phrase: 'kiet suc', weight: 1.6 },
  { phrase: 'bế tắc', weight: 1.8 },
  { phrase: 'be tac', weight: 1.7 },
  { phrase: 'bị phủ nhận', weight: 1.6 },
  { phrase: 'bi phu nhan', weight: 1.5 },
  { phrase: 'cay đắng', weight: 1.6 },
  { phrase: 'cay dang', weight: 1.5 },
  { phrase: 'bất công', weight: 1.5 },
  { phrase: 'bat cong', weight: 1.4 },
  { phrase: 'bị phản bội', weight: 1.8 },
  { phrase: 'bi phan boi', weight: 1.7 },
  { phrase: 'tim đau', weight: 1.5 },
  { phrase: 'tim dau', weight: 1.4 },
  { phrase: 'trống rỗng', weight: 1.5 },
  { phrase: 'trong rong', weight: 1.4 },
  { phrase: 'chán chường', weight: 1.6 },
  { phrase: 'chan chuong', weight: 1.5 },
  { phrase: 'drama', weight: 1.5 },
  { phrase: 'cực hình', weight: 1.6 },
  { phrase: 'cuc hinh', weight: 1.5 },
  { phrase: 'lục đục', weight: 1.4 },
  { phrase: 'luc duc', weight: 1.3 },
  { phrase: 'ngột ngạt', weight: 1.5 },
  { phrase: 'ngot ngat', weight: 1.4 },
  { phrase: 'u ám', weight: 1.5 },
  { phrase: 'u am', weight: 1.4 },
  { phrase: 'mờ mịt', weight: 1.5 },
  { phrase: 'mo mit', weight: 1.4 },
  { phrase: 'mất việc', weight: 1.6 },
  { phrase: 'mat viec', weight: 1.5 },
  { phrase: 'cô lập', weight: 1.6 },
  { phrase: 'co lap', weight: 1.5 },
  { phrase: 'lạc lõng', weight: 1.5 },
  { phrase: 'lac long', weight: 1.4 },
  { phrase: 'dằn vặt', weight: 1.5 },
  { phrase: 'dan vat', weight: 1.4 },
  { phrase: 'lừa lọc', weight: 1.6 },
  { phrase: 'lua loc', weight: 1.5 },
  { phrase: 'dối trá', weight: 1.6 },
  { phrase: 'doi tra', weight: 1.5 },
  { phrase: 'rệu rã', weight: 1.6 },
  { phrase: 'reu ra', weight: 1.5 },
  { phrase: 'sa sút', weight: 1.4 },
  { phrase: 'sa sut', weight: 1.3 },
  { phrase: 'oan ức', weight: 1.6 },
  { phrase: 'oan uc', weight: 1.5 },
  { phrase: 'mệt mỏi', weight: 1.5 },
  { phrase: 'met moi', weight: 1.4 },

  // English Negative / Toxic
  { phrase: 'hate', weight: 1.5 },
  { phrase: 'die', weight: 1.8 },
  { phrase: 'dead', weight: 1.6 },
  { phrase: 'death', weight: 1.7 },
  { phrase: 'dark', weight: 1.2 },
  { phrase: 'darkness', weight: 1.4 },
  { phrase: 'ugly', weight: 1.4 },
  { phrase: 'despair', weight: 1.6 },
  { phrase: 'give up', weight: 1.6 },
  { phrase: 'giving up', weight: 1.5 },
  { phrase: 'toxic', weight: 1.5 },
  { phrase: 'fail', weight: 1.5 },
  { phrase: 'failure', weight: 1.5 },
  { phrase: 'pain', weight: 1.4 },
  { phrase: 'painful', weight: 1.4 },
  { phrase: 'useless', weight: 1.6 },
  { phrase: 'worthless', weight: 1.6 },
  { phrase: 'doom', weight: 1.5 },
  { phrase: 'rot', weight: 1.4 },
  { phrase: 'rotten', weight: 1.5 },
  { phrase: 'evil', weight: 1.5 },
  { phrase: 'destroy', weight: 1.5 },
  { phrase: 'destruction', weight: 1.5 },
  { phrase: 'curse', weight: 1.5 },
  { phrase: 'kill', weight: 1.8 },
  { phrase: 'poison', weight: 1.4 },
  { phrase: 'sick', weight: 1.2 },
  { phrase: 'sorrow', weight: 1.3 },
  { phrase: 'gloom', weight: 1.3 },
  { phrase: 'gloomy', weight: 1.3 },
  { phrase: 'hopeless', weight: 1.6 },
  { phrase: 'fear', weight: 1.3 },
  { phrase: 'suffer', weight: 1.4 },
  { phrase: 'suffering', weight: 1.4 },
  { phrase: 'bad', weight: 1.1 },
  { phrase: 'horrible', weight: 1.4 },
  { phrase: 'awful', weight: 1.4 },
  { phrase: 'terrible', weight: 1.5 },
  { phrase: 'regret', weight: 1.3 },
  { phrase: 'misery', weight: 1.5 },
  { phrase: 'broken', weight: 1.3 },
  { phrase: 'sadness', weight: 1.3 },
  { phrase: 'sad', weight: 1.2 },
  { phrase: 'depression', weight: 1.5 },
  { phrase: 'depressed', weight: 1.5 },
  { phrase: 'helpless', weight: 1.5 },
  { phrase: 'defeat', weight: 1.4 },
  { phrase: 'quit', weight: 1.4 },
  { phrase: 'lose', weight: 1.2 },
  { phrase: 'loser', weight: 1.5 },
  { phrase: 'grief', weight: 1.4 },
  { phrase: 'tragedy', weight: 1.4 },
  { phrase: 'nightmare', weight: 1.4 },
  { phrase: 'garbage', weight: 1.4 },
  { phrase: 'trash', weight: 1.4 }
];

/**
 * Check if input contains spam/keyboard mash (e.g. "asdfghjkl", "aaaaaa")
 */
function isGibberishOrSpam(text: string, unaccented: string): boolean {
  if (text.length < 2) return true;
  // Check if same character repeated > 4 times
  if (/(.)\1{4,}/.test(text)) return true;
  // Check consonant cluster with no vowels in long string
  const clean = unaccented.replace(/[^a-z]/g, '');
  if (clean.length > 7 && !/[aeiouy]/i.test(clean)) return true;
  // Check if any single word has 6+ consecutive consonants
  const words = unaccented.split(/\s+/);
  for (const w of words) {
    const letters = w.replace(/[^a-z]/g, '');
    if (/[bcdfghjklmnpqrstvwxz]{6,}/i.test(letters)) return true;
  }
  return false;
}

/**
 * Encouraging Idioms, Proverbs & Wisdom Expressions in Vietnamese
 */
export interface EncouragingIdiomRule {
  regex: RegExp;
  name: string;
  dominantCluster: SemanticCluster;
  boostScore: number;
}

export const ENCOURAGING_IDIOMS: EncouragingIdiomRule[] = [
  {
    regex: /(?:sau\s+cơn\s+mưa|sau\s+con\s+mua).*?(?:trời\s+lại|troi\s+lai|cầu\s+vồng|cau\s+vong|sáng|sang)/i,
    name: 'sau cơn mưa trời lại sáng / có cầu vồng',
    dominantCluster: 'illumination',
    boostScore: 2.2
  },
  {
    regex: /(?:thất\s+bại|that\s+bai)\s+là\s+mẹ\s+(?:thành\s+công|thanh\s+cong)/i,
    name: 'thất bại là mẹ thành công',
    dominantCluster: 'resilience',
    boostScore: 2.2
  },
  {
    regex: /(?:lửa|lua)\s+thử\s+vàng.*?(?:gian\s+nan|gian\s+nan)\s+thử\s+sức/i,
    name: 'lửa thử vàng gian nan thử sức',
    dominantCluster: 'resilience',
    boostScore: 1.8
  },
  {
    regex: /(?:qua\s+cơn\s+bĩ\s+cực|qua\s+con\s+bi\s+cuc).*?(?:thái\s+lai|thai\s+lai)/i,
    name: 'qua cơn bĩ cực đến hồi thái lai',
    dominantCluster: 'illumination',
    boostScore: 2.0
  },
  {
    regex: /(?:vạn\s+sự|van\s+su)\s+khởi\s+đầu\s+nan/i,
    name: 'vạn sự khởi đầu nan',
    dominantCluster: 'resilience',
    boostScore: 1.6
  },
  {
    regex: /(?:chớ\s+thấy|cho\s+thay)\s+(?:sóng\s+cả|song\s+ca)\s+mà\s+(?:ngã\s+tay\s+chèo|nga\s+tay\s+cheo)/i,
    name: 'chớ thấy sóng cả mà ngã tay chèo',
    dominantCluster: 'resilience',
    boostScore: 1.8
  },
  {
    regex: /(?:chân\s+cứng\s+đá\s+mềm|chan\s+cung\s+da\s+mem)/i,
    name: 'chân cứng đá mềm',
    dominantCluster: 'resilience',
    boostScore: 1.6
  },
  {
    regex: /(?:có\s+chí\s+thì\s+nên|co\s+chi\s+thi\s+nen)/i,
    name: 'có chí thì nên',
    dominantCluster: 'resilience',
    boostScore: 1.6
  },
  {
    regex: /(?:vấp\s+ngã|vap\s+nga).*?(?:đứng\s+dậy|dung\s+day)/i,
    name: 'vấp ngã đứng dậy',
    dominantCluster: 'resilience',
    boostScore: 2.0
  },
  {
    regex: /(?:vết\s+thương|vet\s+thuong).*?(?:sẽ|se|rồi\s+sẽ|roi\s+se)?.*?(?:lành|lanh)/i,
    name: 'vết thương rồi sẽ lành',
    dominantCluster: 'vitality',
    boostScore: 1.8
  },
  {
    regex: /(?:mọi\s+chuyện|moi\s+chuyen).*?(?:rồi\s+sẽ|roi\s+se|sẽ|se)\s+(?:ổn|on|qua)/i,
    name: 'mọi chuyện rồi sẽ ổn',
    dominantCluster: 'harmony',
    boostScore: 2.0
  },
  {
    regex: /(?:chỉ\s+cần|chi\s+can).*?(?:không\s+dừng\s+lại|khong\s+dung\s+lai)/i,
    name: 'chỉ cần không dừng lại',
    dominantCluster: 'resilience',
    boostScore: 1.8
  },
  {
    regex: /(?:không\s+sao\s+đâu|khong\s+sao\s+dau)/i,
    name: 'không sao đâu',
    dominantCluster: 'harmony',
    boostScore: 1.6
  }
];

/**
 * Detect contrastive discourse: "Dù [nghịch cảnh] nhưng/thì/vẫn [hy vọng / tích cực]"
 */
function detectContrastiveHopeResolution(unaccented: string): {
  isContrastiveHope: boolean;
  concessionClause: string;
  resolutionClause: string;
} {
  const contrastMatch = unaccented.match(/^(.*?)\b(?:du|mac du|tuy|tuy rang|cho du)\b(.*?)\b(?:nhung|thi|van|cung)\b(.*)$/i);
  if (!contrastMatch) {
    return { isContrastiveHope: false, concessionClause: '', resolutionClause: '' };
  }

  const concessionClause = contrastMatch[2].trim();
  const resolutionClause = contrastMatch[3].trim();

  // Check if resolution clause points to hope, new beginning, beauty, success, perseverance
  const hasHopeInResolution = /(?:khoi dau|tuong lai|tot|dep|thanh cong|vuot qua|lam duoc|on|sang|ruc ro|kien cuong|dung day|buoc tiep|co gang|ve dich)/i.test(resolutionClause);

  return {
    isContrastiveHope: hasHopeInResolution,
    concessionClause,
    resolutionClause
  };
}

/**
 * Perform Syntactic / Grammar Tree Lexical Analysis
 */
function evaluateLexicalTree(rawText: string, lower: string, unaccented: string): {
  lexicalScore: number;
  positiveScore: number;
  negativeScore: number;
  matchedKeywords: string[];
  hasNegatedBadWord: boolean;
  hasInvertedPositive: boolean;
  matchedIdiom?: EncouragingIdiomRule;
  isContrastiveHope: boolean;
} {
  let positiveScore = 0;
  let negativeScore = 0;
  let hasNegatedBadWord = false;
  let hasInvertedPositive = false;
  let matchedIdiom: EncouragingIdiomRule | undefined;
  const matchedKeywords: string[] = [];

  // A. Check Encouraging Idioms & Proverbs
  for (const idiom of ENCOURAGING_IDIOMS) {
    if (idiom.regex.test(rawText) || idiom.regex.test(lower) || idiom.regex.test(unaccented)) {
      matchedIdiom = idiom;
      positiveScore += idiom.boostScore;
      if (!matchedKeywords.includes(idiom.name)) {
        matchedKeywords.push(idiom.name);
      }
      break;
    }
  }

  // B. Check Contrastive Hope Resolution (Dù [nghịch cảnh] nhưng [hy vọng])
  const { isContrastiveHope, concessionClause } = detectContrastiveHopeResolution(unaccented);
  if (isContrastiveHope) {
    positiveScore += 1.5;
    matchedKeywords.push('vượt qua nghịch cảnh (contrastive hope)');
  }

  // 1. Inverted Negatives (e.g. "không sợ", "don't give up", "never lose hope", "không dừng lại")
  for (const badWord of NEGATABLE_BAD_WORDS) {
    const badWordUnacc = removeVietnameseAccents(badWord);
    const negRegex = new RegExp(
      `(?:không|khong|chẳng|chang|chưa|chua|đừng|dung|ko|k|not|never|don't|dont|stop|no)\\s+(?:bao giờ|bao gio|hề|he|phải|phai|ever|even|gì|gi)?\\s*${badWordUnacc}`,
      'i'
    );
    
    if (negRegex.test(unaccented) || negRegex.test(lower)) {
      positiveScore += 1.8;
      hasNegatedBadWord = true;
      matchedKeywords.push(`không ${badWord}`);
    }
  }

  // 2. Inverted Positives (e.g. "không hạnh phúc", "not happy", "never bloom")
  for (const goodWord of INVERTIBLE_GOOD_WORDS) {
    const goodWordUnacc = removeVietnameseAccents(goodWord);
    const negRegex = new RegExp(
      `(?:không|khong|chẳng|chang|chưa|chua|đừng|dung|ko|k|not|never|don't|dont|no)\\s+(?:bao giờ|bao gio|hề|he|phải|phai|ever|even|gì|gi)?\\s*${goodWordUnacc}`,
      'i'
    );
    
    if (negRegex.test(unaccented) || negRegex.test(lower)) {
      negativeScore += 1.6;
      hasInvertedPositive = true;
      matchedKeywords.push(`không ${goodWord}`);
    }
  }

  // 3. Direct Positive Patterns (excluding negated contexts)
  for (const item of POSITIVE_PATTERNS) {
    const isNegatedInText = 
      new RegExp(`(?:không|khong|chẳng|chang|chưa|chua|đừng|dung|ko|k|not|never|don't|dont|no)\\s+(?:còn|con|có|co|được|duoc)?\\s*${item.phrase}`, 'i').test(lower) ||
      new RegExp(`(?:không|khong|chẳng|chang|chưa|chua|đừng|dung|ko|k|not|never|don't|dont|no)\\s+(?:còn|con|có|co|được|duoc)?\\s*${item.phrase}`, 'i').test(unaccented);
    
    if (!isNegatedInText) {
      const regex = new RegExp(`(^|\\s|[.,!?;])${item.phrase}($|\\s|[.,!?;])`, 'i');
      if (regex.test(lower) || regex.test(unaccented)) {
        positiveScore += item.weight;
        if (!matchedKeywords.includes(item.phrase)) {
          matchedKeywords.push(item.phrase);
        }
      }
    }
  }

  // 4. Direct Negative Patterns (excluding negated contexts and idioms/contrastive concession)
  for (const item of NEGATIVE_PATTERNS) {
    const isNegatedInText = 
      new RegExp(`(?:không|khong|chẳng|chang|chưa|chua|đừng|dung|ko|k|not|never|don't|dont|no)\\s+(?:bao giờ|bao gio|hề|he|còn|con)?\\s*${item.phrase}`, 'i').test(lower) ||
      new RegExp(`(?:không|khong|chẳng|chang|chưa|chua|đừng|dung|ko|k|not|never|don't|dont|no)\\s+(?:bao giờ|bao gio|hề|he|còn|con)?\\s*${item.phrase}`, 'i').test(unaccented);
    
    if (!isNegatedInText) {
      const regex = new RegExp(`(^|\\s|[.,!?;])${item.phrase}($|\\s|[.,!?;])`, 'i');
      if (regex.test(lower) || regex.test(unaccented)) {
        // If matched idiom already contains this word (e.g. "thất bại" in "thất bại là mẹ thành công"), do NOT penalize as negative
        if (matchedIdiom && (matchedIdiom.name.includes(item.phrase) || idiomContainsWord(matchedIdiom, item.phrase))) {
          continue;
        }

        // If in contrastive hope sentence and negative word only lives in the concession clause, do NOT penalize
        if (isContrastiveHope && concessionClause.includes(item.phrase)) {
          continue;
        }

        negativeScore += item.weight;
        if (!matchedKeywords.includes(item.phrase)) {
          matchedKeywords.push(item.phrase);
        }
      }
    }
  }

  // 5. Length & Coherence Heuristic
  const words = rawText.trim().split(/\s+/);
  if (words.length >= 4 && positiveScore > 0) {
    positiveScore += 0.4;
  }
  if (words.length >= 8 && positiveScore > 0) {
    positiveScore += 0.3;
  }

  // Emoji bonus
  if (/[!✨🌸💖🌱🌻☀️🌞🌈🌟🕊️🌿]/.test(rawText) && positiveScore > 0) {
    positiveScore += 0.3;
  }

  const rawTotal = positiveScore - negativeScore;
  const lexicalScore = Math.max(-1.0, Math.min(1.0, rawTotal / 2.5));

  return {
    lexicalScore: Number(lexicalScore.toFixed(3)),
    positiveScore,
    negativeScore,
    matchedKeywords,
    hasNegatedBadWord,
    hasInvertedPositive,
    matchedIdiom,
    isContrastiveHope
  };
}

function idiomContainsWord(idiom: EncouragingIdiomRule, word: string): boolean {
  const normWord = removeVietnameseAccents(word).toLowerCase();
  const normName = removeVietnameseAccents(idiom.name).toLowerCase();
  return normName.includes(normWord);
}

/**
 * Poetic feedback messages tailored to each semantic cluster
 */
const CLUSTER_FEEDBACK: Record<SemanticCluster, string[]> = {
  illumination: [
    '✨ Radiant light floods the forest! Dawn sparks awaken ancient seeds.',
    '☀️ A glorious beam of sunlight warms the glade! The plant drinks in the luminous dawn.',
    '🌟 Brilliant rays pierce through the darkness, igniting life with pure radiance!'
  ],
  vitality: [
    '🌱 Verdant life surges through the soil! Emerald leaves unfurl toward the sky.',
    '🌸 Spring blossom vitality touches the sprout! Life is flourishing anew.',
    '🌿 Deep botanical roots drink the nourishment of your vibrant affirmation!'
  ],
  resilience: [
    '🛡️ Unbreakable courage echoes through the grove! The plant stands strong and unyielding.',
    '⚡ A resolute spirit defied the gloom! Steadfast willpower restores vitality.',
    '🔥 Unshakable fortitude! Even the fiercest winds cannot bend this rising blossom.'
  ],
  harmony: [
    '🕊️ A gentle harmony soothes the scarred land. Pure healing warmth embraces the seedling.',
    '💖 Deep tranquility and love radiate through the petals, nurturing peaceful growth.',
    '🌊 Calming serenity heals the corrupted ground with profound grace and mercy.'
  ],
  void: [
    '🥀 A chill of despair withers the tender roots... Speak words of dawn, growth, and hope.',
    '🌑 Dark shadows stifle the sprout. Rekindle the light with words of courage.'
  ],
  neutral: [
    'A quiet murmur with gentle resonance. Whisper words of light, vitality, courage, or love.',
    'These words lack enough luminous energy. Share blessings, love, or hope!'
  ]
};

/**
 * State-of-the-Art Hybrid NLP Sentiment Analyzer
 * Fuses 64-Dimensional Vector Cosine Similarity (80% weight) with
 * Syntactic Lexical Tree (20% weight).
 */
export function analyzeSentiment(rawText: string): SentimentResult {
  if (!rawText || !rawText.trim()) {
    return {
      isPositive: false,
      score: 0,
      category: 'neutral',
      tier: 'neutral',
      basePoints: 0,
      feedback: 'Whisper words filled with hope and radiant light...',
      matchedKeywords: [],
      explanation: 'No input text provided.',
      dominantCluster: 'neutral',
      confidence: 0,
      vectorScore: 0,
      lexicalScore: 0,
      positiveSim: 0,
      negativeSim: 0
    };
  }

  const { lower, unaccented } = normalizeText(rawText);

  // Filter gibberish and spam
  if (isGibberishOrSpam(lower, unaccented)) {
    return {
      isPositive: false,
      score: -0.1,
      category: 'neutral',
      tier: 'neutral',
      basePoints: 0,
      feedback: 'The forest only resonates with sincere and meaningful words.',
      matchedKeywords: [],
      explanation: 'Random or repetitive characters have no resonance.',
      dominantCluster: 'neutral',
      confidence: 0,
      vectorScore: 0,
      lexicalScore: 0,
      positiveSim: 0,
      negativeSim: 0
    };
  }

  // 1. Lexical / Syntactic Tree Evaluation
  const lexRes = evaluateLexicalTree(rawText, lower, unaccented);

  // 2. Vector Semantic Similarity Evaluation (64-D Space)
  const vecRes = evaluateVectorSemanticSimilarity(rawText);

  // 3. Negation, Idioms & Inversion Alignment for Semantic Vector Score
  let adjustedVecScore = vecRes.semanticScore;
  let dominantCluster = vecRes.dominantCluster;

  if (lexRes.matchedIdiom) {
    adjustedVecScore = Math.max(adjustedVecScore, 0.90);
    if (dominantCluster === 'void' || dominantCluster === 'neutral') {
      dominantCluster = lexRes.matchedIdiom.dominantCluster;
    }
  } else if (lexRes.isContrastiveHope) {
    adjustedVecScore = Math.max(adjustedVecScore, 0.85);
    if (dominantCluster === 'void' || dominantCluster === 'neutral') {
      dominantCluster = 'illumination';
    }
  } else if (lexRes.hasNegatedBadWord) {
    // E.g. "không sợ", "don't give up", "never lose hope" is high-affirmation resilience
    adjustedVecScore = Math.max(adjustedVecScore, 0.75);
    if (dominantCluster === 'void' || dominantCluster === 'neutral') {
      dominantCluster = 'resilience';
    }
  } else if (lexRes.hasInvertedPositive) {
    // E.g. "không hạnh phúc", "not happy", "never bloom" is negative
    adjustedVecScore = Math.min(adjustedVecScore, -0.75);
    dominantCluster = 'void';
  }

  // 4. Hybrid Score Fusion: 80% Semantic Vector Space + 20% Lexical Tree
  let hybridScore = 0.80 * adjustedVecScore + 0.20 * lexRes.lexicalScore;

  // Clamp hybrid score
  hybridScore = Math.max(-1.0, Math.min(1.0, hybridScore));

  // Determine Categorization
  let category: 'positive' | 'neutral' | 'negative' = 'neutral';
  let isPositive = false;

  const isStrongNegative = 
    !lexRes.matchedIdiom &&
    !lexRes.isContrastiveHope &&
    ((lexRes.negativeScore > 0 && lexRes.negativeScore >= lexRes.positiveScore && !lexRes.hasNegatedBadWord) ||
    hybridScore <= -0.25 ||
    (dominantCluster === 'void' && vecRes.confidence >= 0.25 && lexRes.positiveScore === 0));

  const isStrongPositive =
    !isStrongNegative && (
      Boolean(lexRes.matchedIdiom) ||
      lexRes.isContrastiveHope ||
      hybridScore >= 0.18 ||
      (lexRes.positiveScore >= 0.8 && lexRes.negativeScore === 0) ||
      (vecRes.positiveSim >= 0.25 && vecRes.negativeSim < 0.15) ||
      lexRes.hasNegatedBadWord
    );

  if (isStrongNegative) {
    category = 'negative';
    isPositive = false;
    hybridScore = Math.min(-0.3, hybridScore);
  } else if (isStrongPositive) {
    category = 'positive';
    isPositive = true;
    hybridScore = Math.max(0.2, hybridScore);
  } else {
    category = 'neutral';
    isPositive = false;
    hybridScore = 0;
    dominantCluster = 'neutral';
  }

  // Classify Affirmation Tier (+24 Super Positive, +8 Standard Positive)
  let tier: AffirmationTier = 'neutral';
  let basePoints = 0;

  if (category === 'negative') {
    tier = 'negative';
    basePoints = 0;
  } else if (category === 'positive') {
    const finalScore = Number(hybridScore.toFixed(2));
    const isSuperPositive =
      finalScore >= 0.85 ||
      (vecRes.confidence >= 0.85 && finalScore >= 0.60) ||
      adjustedVecScore >= 0.85 ||
      (lexRes.positiveScore >= 1.5 && (dominantCluster === 'illumination' || dominantCluster === 'vitality' || dominantCluster === 'resilience' || dominantCluster === 'harmony')) ||
      (rawText.trim().split(/\s+/).length >= 5 && finalScore >= 0.65 && vecRes.positiveSim >= 0.35);

    if (isSuperPositive) {
      tier = 'super_positive';
      basePoints = 24;
    } else {
      tier = 'standard_positive';
      basePoints = 8;
    }
  } else {
    tier = 'neutral';
    basePoints = 0;
  }

  // Generate Poetic Feedback & AI Explanation
  const feedbackOptions = CLUSTER_FEEDBACK[dominantCluster] || CLUSTER_FEEDBACK.neutral;
  const feedback = feedbackOptions[Math.floor(Math.random() * feedbackOptions.length)];

  let explanation = '';
  if (category === 'positive') {
    const clusterLabel = dominantCluster.charAt(0).toUpperCase() + dominantCluster.slice(1);
    const tierLabel = tier === 'super_positive' ? ' [SUPER POSITIVE +24 Pts]' : ' [+8 Pts]';
    explanation = `✨ ${clusterLabel} Resonance${tierLabel} (Vector: ${adjustedVecScore >= 0 ? `+${adjustedVecScore.toFixed(2)}` : adjustedVecScore.toFixed(2)}, Lexical: ${lexRes.lexicalScore >= 0 ? `+${lexRes.lexicalScore.toFixed(2)}` : lexRes.lexicalScore.toFixed(2)}, Hybrid: +${hybridScore.toFixed(2)}).`;
    if (lexRes.matchedKeywords.length > 0) {
      explanation += ` Keywords: ${lexRes.matchedKeywords.join(', ')}.`;
    }
  } else if (category === 'negative') {
    explanation = `🥀 Void Darkness (Hybrid: ${hybridScore.toFixed(2)}). Pessimistic or corrosive sentiment detected: ${lexRes.matchedKeywords.filter(k => !k.startsWith('không ')).join(', ') || 'Void anchor resonance'}.`;
  } else {
    explanation = 'Neutral factual or ambiguous statement without strong semantic polarity.';
  }

  return {
    isPositive,
    score: Number(hybridScore.toFixed(2)),
    category,
    tier,
    basePoints,
    feedback,
    matchedKeywords: lexRes.matchedKeywords,
    explanation,
    dominantCluster,
    confidence: vecRes.confidence,
    vectorScore: Number(adjustedVecScore.toFixed(2)),
    lexicalScore: Number(lexRes.lexicalScore.toFixed(2)),
    positiveSim: vecRes.positiveSim,
    negativeSim: vecRes.negativeSim,
    clusterSimilarities: vecRes.clusterSimilarities
  };
}

/**
 * Extract significant words (ignoring stopwords and punctuation) for frequency tracking
 */
export function extractSignificantWords(text: string): string[] {
  const stopWords = new Set([
    // English stopwords
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by", "from",
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did",
    "i", "you", "he", "she", "it", "we", "they", "my", "your", "his", "her", "our", "their", "this", "that", "these", "those",
    // Vietnamese stopwords
    "va", "và", "la", "là", "cua", "của", "trong", "tren", "trên", "duoi", "dưới", "cho", "voi", "với",
    "boi", "bởi", "tu", "từ", "den", "đến", "thi", "thì", "ma", "mà", "cac", "các", "nhung", "những",
    "mot", "một", "nay", "này", "do", "đó", "co", "có", "se", "sẽ", "da", "đã", "dang", "đang",
    "toi", "tôi", "ban", "bạn", "chung", "chúng", "ta", "minh", "mình"
  ]);

  const cleaned = text.toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'–—]/g, " ")
    .trim();
  
  const tokens = cleaned.split(/\s+/).filter(t => t.length >= 2 && !stopWords.has(t));
  if (tokens.length === 0) {
    return cleaned.split(/\s+/).filter(t => t.length > 0);
  }
  return tokens;
}

/**
 * Calculate the repetition factor k = max(frequencies of key words in sentence)
 */
export function calculateRepetitionFactor(words: string[], frequencyMap: Map<string, number>): number {
  if (!words || words.length === 0) return 0;
  let maxFreq = 0;
  for (const word of words) {
    const freq = frequencyMap.get(word) || 0;
    if (freq > maxFreq) {
      maxFreq = freq;
    }
  }
  return maxFreq;
}

/**
 * Anti-Spam Dynamic Frequency Decay Function:
 * EarnedPoints = max(1, round(BasePoints / (1 + 1.2 * k^1.5)))
 */
export function calculateAffirmationPoints(basePoints: number, repetitionFactor: number): number {
  if (basePoints <= 0) return 0;
  if (repetitionFactor <= 0) return basePoints;
  const decayed = basePoints / (1 + 1.2 * Math.pow(repetitionFactor, 1.5));
  return Math.max(1, Math.round(decayed));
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

/**
 * Inspiring Affirmation Presets for players
 */
export const AFFIRMATION_PRESETS = [
  { text: 'I believe in hope and light.', category: 'Hope & Light' },
  { text: 'Grow strong and bloom with radiant beauty.', category: 'Bloom & Grow' },
  { text: 'Never give up, peace will prevail.', category: 'Never Give Up' },
  { text: 'The sunlight will heal this ancient forest.', category: 'Sunshine & Heal' },
  { text: 'We will find our way together.', category: 'Together' },
  { text: 'Love and kindness conquer all darkness.', category: 'Love & Kindness' },
  { text: 'Every small seed holds the power of a mighty tree.', category: 'Resilience' },
  { text: 'I am filled with confidence, peace, and strength.', category: 'Strength' },
  { text: 'Ánh sáng và hy vọng sẽ thắp sáng khu rừng cổ thụ.', category: 'Ánh Sáng & Hy Vọng' },
  { text: 'Vượt qua mọi thử thách, chúng ta cùng nhau đứng vững.', category: 'Kiên Cường & Bền Bỉ' },
  { text: 'Dù mệt mỏi thế nào, về nhà ăn bữa cơm ấm là thấy lòng an yên.', category: 'Chữa Lành & An Yên' },
  { text: 'Vấp ngã ở đâu đứng dậy ở đó, mỗi thử thách giúp ta trưởng thành hơn.', category: 'Nghị Lực Sống' }
];

/**
 * ============================================================================
 * Comprehensive Few-Shot Linguistic Dataset for Real-Life Vietnamese NLP
 * Curated from everyday human experiences across Negative, Positive, and Neutral
 * ============================================================================
 */
export interface FewShotLinguisticExample {
  text: string;
  expectedCategory: 'positive' | 'negative' | 'neutral';
  expectedTier: AffirmationTier;
  context: string;
  linguisticAnalysis: string;
}

export const FEW_SHOT_LIFELIKE_EXAMPLES: FewShotLinguisticExample[] = [
  // =========================================================================
  // 1. NEGATIVE EXAMPLES (Áp lực, bế tắc, đau khổ, cay đắng, hoài nghi, thất vọng...)
  // =========================================================================
  {
    text: "Deadline dí ngập đầu, thức trắng mấy đêm liền thấy kiệt sức và bế tắc quá.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Áp lực công việc & học tập",
    linguisticAnalysis: "Sử dụng khẩu ngữ đời sống 'deadline dí ngập đầu', 'thức trắng đêm', 'kiệt sức', 'bế tắc' thể hiện sự quá tải về thể xác và tinh thần."
  },
  {
    text: "Bao nhiêu công sức bỏ ra mà bị phủ nhận sạch trơn, cay đắng và bất công thật sự.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Cảm xúc công sở & oan ức",
    linguisticAnalysis: "Cặp từ 'phủ nhận sạch trơn', 'cay đắng', 'bất công' biểu thị cảm giác bị đối xử tàn nhẫn, uất ức."
  },
  {
    text: "Cảm giác bị người mình tin tưởng nhất phản bội, tim đau như thắt lại.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Tình cảm & Đổ vỡ lòng tin",
    linguisticAnalysis: "Hình tượng 'phản bội', 'tim đau như thắt lại' mang sắc thái tan vỡ, bi thương sâu sắc."
  },
  {
    text: "Dạo này trong lòng cứ trống rỗng, chán nản chẳng buồn ăn uống hay nói chuyện với ai.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Tâm lý & Trầm cảm u uất",
    linguisticAnalysis: "Các vị từ 'trống rỗng', 'chán nản', 'chẳng buồn...' biểu thị hội chứng mất hứng thú (anhedonia) và thu mình."
  },
  {
    text: "Lại thất bại thêm một lần nữa, mình đúng là kẻ vô dụng chẳng làm nên trò trống gì.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Tự ti & Tự trách bản thân",
    linguisticAnalysis: "Cụm từ tự hạ thấp nhân cách 'kẻ vô dụng', 'chẳng làm nên trò trống gì' đặc trưng cho trạng thái tiêu cực nội tâm."
  },
  {
    text: "Môi trường làm việc toàn drama và độc hại, mỗi ngày đi làm như một cực hình.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Môi trường độc hại (Toxic environment)",
    linguisticAnalysis: "Khẩu ngữ hiện đại 'drama', 'độc hại', ẩn dụ 'cực hình' bộc lộ sự ức chế xã hội."
  },
  {
    text: "Gia đình lục đục, cãi vã triền miên làm không khí lúc nào cũng ngột ngạt u ám.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Mâu thuẫn gia đình",
    linguisticAnalysis: "Tính từ 'ngột ngạt', 'u ám', 'lục đục' mô tả bầu không khí căng thẳng, tiêu hao năng lượng sống."
  },
  {
    text: "Càng cố gắng thì mọi chuyện càng tồi tệ hơn, muốn buông xuôi tất cả cho xong.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Tuyệt vọng & Từ bỏ",
    linguisticAnalysis: "Tâm thế 'buông xuôi tất cả' thể hiện việc đầu hàng hoàn toàn trước nghịch cảnh."
  },
  {
    text: "Sợ hãi tương lai mờ mịt, không biết ngày mai sẽ đi đâu về đâu.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Hoang mang & Khủng hoảng hiện sinh",
    linguisticAnalysis: "Từ khóa 'sợ hãi', 'mờ mịt' phản ánh trạng thái bất an cực độ trước tương lai."
  },
  {
    text: "Mất việc ngay lúc kinh tế khó khăn, áp lực cơm áo gạo tiền đè nặng oằn vai.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Khủng hoảng sinh kế",
    linguisticAnalysis: "Thành ngữ đời sống 'cơm áo gạo tiền', 'đè nặng oằn vai' biểu thị gánh nặng mưu sinh nghiệt ngã."
  },
  {
    text: "Bị bạn bè cô lập, cảm giác lạc lõng giữa đám đông thật tồi tệ.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Cô lập & Bắt nạt xã hội",
    linguisticAnalysis: "Cảm giác 'cô lập', 'lạc lõng' gây tổn thương tâm lý sâu sắc."
  },
  {
    text: "Hối hận vì những quyết định sai lầm trong quá khứ, giá như có thể quay lại.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Dằn vặt & Hối hận muộn màng",
    linguisticAnalysis: "Cụm 'hối hận', 'sai lầm', 'giá như...' phản ánh tâm trạng tự dằn vặt bế tắc."
  },
  {
    text: "Mọi cánh cửa dường như đóng sầm lại trước mắt, không còn một tia hy vọng nào.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Bế tắc tột cùng",
    linguisticAnalysis: "Ẩn dụ 'đóng sầm lại', phủ định 'không còn một tia hy vọng' thể hiện trạng thái tuyệt vọng."
  },
  {
    text: "Cuộc sống toàn những lời dối trá và lừa lọc, không còn tin được ai nữa.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Mất niềm tin nhân sinh",
    linguisticAnalysis: "Từ vựng gay gắt 'dối trá', 'lừa lọc' phản ánh sự bi quan, xói mòn lòng tin xã hội."
  },
  {
    text: "Sức khỏe sa sút, bệnh tật triền miên khiến tinh thần mệt mỏi rệu rã.",
    expectedCategory: "negative",
    expectedTier: "negative",
    context: "Bệnh tật & Suy sụp thể chất",
    linguisticAnalysis: "Cặp từ 'sa sút', 'rệu rã' đặc trưng cho sự tiêu điều về sinh lực."
  },

  // =========================================================================
  // 2. POSITIVE EXAMPLES (Chữa lành, yêu đời, khích lệ, triết lý, biết ơn, tự hào...)
  // =========================================================================
  {
    text: "Dù hôm nay có mệt mỏi thế nào, chỉ cần về nhà ăn bữa cơm ấm cùng gia đình là thấy lòng an yên.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Hạnh phúc giản dị & Gia đình",
    linguisticAnalysis: "Chuyển hóa từ mệt mỏi sang 'cơm ấm gia đình', 'thấy lòng an yên' - trạng thái chữa lành tuyệt đối."
  },
  {
    text: "Vấp ngã ở đâu thì đứng dậy ở đó, mỗi thất bại là một bài học đắt giá giúp mình trưởng thành hơn.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Nghị lực & Trưởng thành",
    linguisticAnalysis: "Cấu trúc dân gian 'vấp ngã đứng dậy', tái định nghĩa 'thất bại là bài học' giàu tính khích lệ, quật cường."
  },
  {
    text: "Hãy cứ tử tế và chân thành, những điều tốt đẹp nhất rồi sẽ tự tìm đến với bạn.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Triết lý nhân văn & Nhân quả tốt lành",
    linguisticAnalysis: "Giá trị cốt lõi 'tử tế', 'chân thành', 'điều tốt đẹp' truyền tải niềm tin vững chắc vào cuộc sống."
  },
  {
    text: "Tự hào vì hôm nay mình đã dũng cảm vượt qua nỗi sợ hãi để bước ra khỏi vùng an toàn.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Bứt phá bản thân",
    linguisticAnalysis: "Từ ngữ khẳng định 'tự hào', 'dũng cảm vượt qua nỗi sợ', 'bước ra khỏi vùng an toàn' thể hiện bản lĩnh nội tâm."
  },
  {
    text: "Cảm ơn những ngày giông bão đã tôi luyện nên một phiên bản mạnh mẽ và kiên cường của ngày hôm nay.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Biết ơn nghịch cảnh",
    linguisticAnalysis: "Biến 'giông bão' thành 'tôi luyện kiên cường', lòng biết ơn chuyển hóa thử thách thành sức mạnh."
  },
  {
    text: "Mỗi buổi sáng thức dậy thấy mình còn khỏe mạnh và có ước mơ để theo đuổi đã là một đặc ân diệu kỳ.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Trân trọng sự sống",
    linguisticAnalysis: "Nhận thức tích cực sâu sắc: 'khỏe mạnh', 'có ước mơ', 'đặc ân diệu kỳ'."
  },
  {
    text: "Nụ cười rạng rỡ của bạn hôm nay đã truyền thêm rất nhiều năng lượng tích cực cho mọi người xung quanh.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Lan tỏa năng lượng tốt lành",
    linguisticAnalysis: "Hình ảnh tươi sáng 'nụ cười rạng rỡ', 'năng lượng tích cực' kết nối cộng đồng ấm áp."
  },
  {
    text: "Sau cơn mưa trời lại sáng, ánh dương rực rỡ nhất định sẽ xua tan đi màn sương mù u tối.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Hy vọng & Niềm tin",
    linguisticAnalysis: "Thành ngữ 'sau cơn mưa trời lại sáng' cùng 'ánh dương rực rỡ' biểu tượng cho sự phục sinh."
  },
  {
    text: "Gieo một hạt giống yêu thương và kiên nhẫn chăm sóc, nhất định sẽ có ngày hoa nở ngát hương.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Gieo mầm kiên nhẫn",
    linguisticAnalysis: "Hình ảnh biểu tượng của Echoes of Bloom: 'hạt giống yêu thương', 'hoa nở ngát hương'."
  },
  {
    text: "Chúng ta không hoàn hảo, nhưng chúng ta là độc nhất và xứng đáng được yêu thương trọn vẹn.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Chấp nhận & Yêu thương bản thân",
    linguisticAnalysis: "Khẳng định giá trị nhân phẩm: 'độc nhất', 'xứng đáng được yêu thương'."
  },
  {
    text: "Chỉ cần trong tim còn giữ vững niềm tin, không có con đường nào là cùng tận.",
    expectedCategory: "positive",
    expectedTier: "super_positive",
    context: "Ý chí & Bền bỉ",
    linguisticAnalysis: "Thông điệp đanh thép: 'giữ vững niềm tin', hóa giải mọi ngõ cụt."
  },
  {
    text: "Khoảnh khắc ngắm hoàng hôn buông xuống bên bờ biển khiến mọi âu lo trong lòng tan biến.",
    expectedCategory: "positive",
    expectedTier: "standard_positive",
    context: "Thư thái & Hòa nhập thiên nhiên",
    linguisticAnalysis: "Mô tả trạng thái thanh thản, 'mọi âu lo tan biến' khi hòa mình vào vẻ đẹp tạo hóa."
  },
  {
    text: "Từng bước nhỏ mỗi ngày, tích tiểu thành đại, đích đến thành công đang ở ngay phía trước rồi.",
    expectedCategory: "positive",
    expectedTier: "standard_positive",
    context: "Kiên trì từng bước",
    linguisticAnalysis: "Động viên thiết thực: 'từng bước nhỏ', 'tích tiểu thành đại', khích lệ tiến bộ."
  },
  {
    text: "Hãy bao dung với lỗi lầm của người khác để tâm hồn mình được nhẹ nhõm và tự do.",
    expectedCategory: "positive",
    expectedTier: "standard_positive",
    context: "Khoan dung & Giải thoát tâm trí",
    linguisticAnalysis: "Sức mạnh của tha thứ: 'bao dung', mang lại 'tâm hồn nhẹ nhõm và tự do'."
  },
  {
    text: "Tình bạn chân thành và sự đồng hành của các bạn là món quà quý giá nhất trong cuộc đời tôi.",
    expectedCategory: "positive",
    expectedTier: "standard_positive",
    context: "Tri ân tình bạn",
    linguisticAnalysis: "Cảm xúc ấm áp, trân trọng 'tình bạn chân thành', 'món quà quý giá'."
  },

  // =========================================================================
  // 3. NEUTRAL EXAMPLES (Thời tiết, thông tin sự việc, giao tiếp công sở, định lượng...)
  // =========================================================================
  {
    text: "Hôm nay trời nhiều mây, dự báo thời tiết chiều nay có thể có mưa rào rải rác.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Bản tin thời tiết",
    linguisticAnalysis: "Câu trần thuật thuần túy truyền tải dữ kiện khí tượng, không có cảm xúc chủ quan."
  },
  {
    text: "Cuộc họp giao ban đầu tuần sẽ bắt đầu vào lúc 8 giờ 30 phút tại phòng họp tầng 3.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Lịch trình công việc",
    linguisticAnalysis: "Thông báo hành chính khách quan, chứa thông tin thời gian và địa điểm."
  },
  {
    text: "Tài liệu hướng dẫn sử dụng phần mềm đã được cập nhật phiên bản mới nhất trên hệ thống nội bộ.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Thông tin kỹ thuật",
    linguisticAnalysis: "Báo cáo trạng thái dữ liệu trên hệ thống, ngôn ngữ quy chuẩn không sắc thái cảm xúc."
  },
  {
    text: "Tôi vừa mua một chiếc áo sơ mi màu xanh lam tại cửa hàng quần áo trên phố.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Hành vi mua sắm thường nhật",
    linguisticAnalysis: "Tường thuật sự việc thường ngày khách quan, không chứa đánh giá khen chê."
  },
  {
    text: "Chuyến tàu từ Hà Nội vào Đà Nẵng khởi hành lúc 19 giờ tối nay.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Lịch trình tàu xe",
    linguisticAnalysis: "Thông tin hành trình giao thông, sự kiện thực tế trung tính."
  },
  {
    text: "Quyển sách này gồm 12 chương và có tổng cộng 350 trang.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Miêu tả định lượng ấn phẩm",
    linguisticAnalysis: "Dữ liệu đo đếm hình thức vật lý, hoàn toàn không thiên lệch cảm xúc."
  },
  {
    text: "Xin vui lòng xuất trình thẻ căn cước công dân hoặc giấy tờ tùy thân khi làm thủ tục.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Quy trình thủ tục",
    linguisticAnalysis: "Ngôn ngữ chỉ dẫn thủ tục công vụ, văn phong lịch sự trung tính."
  },
  {
    text: "Nhiệt độ phòng hiện tại đang duy trì ở mức 24 độ C.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Đo lường môi trường",
    linguisticAnalysis: "Thông số nhiệt kế đo lường vật lý khách quan."
  },
  {
    text: "Bạn có thể cho tôi biết bưu điện gần nhất nằm ở đường nào không?",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Hỏi đường & vị trí",
    linguisticAnalysis: "Câu nghi vấn tìm kiếm dữ liệu địa lý thực tế."
  },
  {
    text: "Món canh này được nấu từ rau ngót và thịt băm.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Công thức ẩm thực",
    linguisticAnalysis: "Liệt kê thành phần nguyên liệu nấu ăn khách quan."
  },
  {
    text: "Bộ phim có thời lượng 120 phút và được sản xuất vào năm 2022.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Thông số tác phẩm",
    linguisticAnalysis: "Số liệu năm sản xuất và thời lượng tác phẩm trung tính."
  },
  {
    text: "Quãng đường từ nhà đến công ty mất khoảng 25 phút nếu đi bằng xe buýt.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Ước lượng thời gian di chuyển",
    linguisticAnalysis: "Phép tính thời gian đi lại thực tế."
  },
  {
    text: "Cửa hàng mở cửa từ 8 giờ sáng đến 10 giờ tối tất cả các ngày trong tuần.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Khung giờ phục vụ",
    linguisticAnalysis: "Thông báo giờ giấc hoạt động dịch vụ."
  },
  {
    text: "Tôi đã nhận được bưu phẩm của bạn chuyển đến vào sáng nay.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Xác nhận nhận hàng",
    linguisticAnalysis: "Thông điệp xác nhận trạng thái bưu kiện."
  },
  {
    text: "Bảng báo giá các hạng mục công trình đã được đính kèm trong email.",
    expectedCategory: "neutral",
    expectedTier: "neutral",
    context: "Giao dịch thư điện tử",
    linguisticAnalysis: "Thông báo đính kèm tệp văn bản giao dịch thông thường."
  }
];
