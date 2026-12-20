// api/grade-audio.ts (VipeSpeak-academy - Balanced Precision Calibration v3 + Quota Toggle + Telemetry)
export const config = {
  runtime: 'edge',
};

// =========================================================================
// 🎯 MODULE TỪ ĐIỂN BẪY NGỮ ÂM (SELF-CONTAINED FOR VERCEL EDGE RUNTIME)
// =========================================================================
export interface PhoneticTrapRule {
  id: string;
  pair: [string, string];
  trapKeywords: string[];
  scoreCap: number;
  feedbackVi: string;
}

export const PHONETIC_TRAPS: PhoneticTrapRule[] = [
  {
    id: 'leave_live_laiv',
    pair: ['leave', 'live'],
    trapKeywords: ['alive', 'life', 'line', 'live stream', 'live music'],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Từ "live" trong bài tập này là động từ, phát âm âm ngắn là /lɪv/ (như "lip"), không phát âm là /laɪv/ (như trong "livestream"). Hãy thử lại!',
  },
  {
    id: 'vine_fine_short_vowel',
    pair: ['vine', 'fine'],
    trapKeywords: ['vin', 'fin', 'thin', 'pin', 'been', 'win'],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Cặp từ "vine - fine" có nguyên âm đôi /aɪ/ (đọc là /vaɪn/ và /faɪn/). Bạn vừa phát âm thành âm ngắn /vɪn/ - /fɪn/ ("vin fin"). Hãy mở rộng khẩu hình và kéo dài âm /aɪ/ nhé!',
  },
  {
    id: 'vine_fine_french_suffix',
    pair: ['vine', 'fine'],
    trapKeywords: [
      'vina', 'fina', 'vinay', 'finay', 'vienna',
      'venice', 'finer', 'vener', 'vi ne', 'phi ne'
    ],
    scoreCap: 60,
    feedbackVi: '⚠️ Chú ý: Đuôi "-e" trong "vine" và "fine" là âm câm! Từ này chỉ có 1 âm tiết, phát âm là /vaɪn/ và /faɪn/ (không đọc tách thành 2 âm tiết "vi-nê / phi-nê"). Hãy ngắt dứt khoát ở âm cuối /n/ nhé!',
  },
  {
    id: 'sheep_ship_confusion',
    pair: ['sheep', 'ship'],
    trapKeywords: ['shit', 'cheap', 'chip'],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Phân biệt rõ âm /iː/ kéo dài môi dẹt trong "sheep" và âm /ɪ/ ngắn dứt khoát trong "ship".',
  },
  {
    id: 'bed_bad_confusion',
    pair: ['bed', 'bad'],
    trapKeywords: ['bat', 'bet', 'back'],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: "bed" có nguyên âm /e/ mở vừa phải, còn "bad" có nguyên âm bẹt /æ/ hạ cằm sâu.',
  },
  {
    id: 'think_sink_dental',
    pair: ['think', 'sink'],
    trapKeywords: ['thing', 'sing', 'tin', 'sin'],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Âm /θ/ trong "think" cần đặt đầu lưỡi giữa hai hàm răng và thổi hơi, tránh phát âm thành /s/ ("sink") hoặc /t/ ("tin").',
  },
  {
    id: 'lead_read_confusion',
    pair: ['lead', 'read'],
    trapKeywords: [
      'led', 'rid', 'red', 'lid', 'lit',
      'led rid', 'red rid', 'let read', 'let rid'
    ],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Cả "lead" và "read" ở thì hiện tại đều có nguyên âm dài /iː/ (đọc là /liːd/ và /riːd/). Bạn vừa phát âm thành âm ngắn /led/ (như "led/chì") hoặc /rɪd/ ("rid"). Hãy căng môi cười và kéo dài âm /iː/ nhé!',
  },
  {
    id: 'men_man_confusion',
    pair: ['men', 'man'],
    trapKeywords: [
      'man man', 'men men', 'two man', 'a men'
    ],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Phân biệt rõ âm /e/ (trong "men" - mở hé miệng, kéo khóe môi) và âm /æ/ (trong "man" - hạ quai hàm sâu). AI hiện đang nghe cả hai từ thành cùng một âm!',
  },
  {
    id: 'cat_cut_confusion',
    pair: ['cat', 'cut'],
    trapKeywords: [
      'cat cat', 'cut cut', 'cot', 'caught'
    ],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Phân biệt rõ âm /æ/ (trong "cat" - bẹt khóe môi sang hai bên) và âm /ʌ/ (trong "cut" - miệng mở tự nhiên, thả lỏng hạ hàm dưới theo chiều dọc). AI hiện đang nghe cả hai từ thành cùng một âm!',
  },
  {
    id: 'zoo_sue_voicing',
    pair: ['zoo', 'sue'],
    trapKeywords: [
      'sue sue', 'zoo zoo', 'so sue', 'sue zoo', 'zou', 'su'
    ],
    scoreCap: 65,
    feedbackVi: '⚠️ Chú ý: Phân biệt rõ âm /z/ trong "zoo" (dây thanh quản RUNG mạnh ở cổ họng) và âm /s/ trong "sue" (âm gió không rung). Cả hai từ đều dùng nguyên âm dài /uː/ (đọc tròn môi kéo dài /zuː/ - /suː/, không đọc biến âm thành "zou" hay "sui").',
  }
];

export function detectPhoneticTrap(
  wordA: string,
  wordB: string,
  spokenWords: string[],
  rawTranscript: string
): PhoneticTrapRule | null {
  const wA = wordA.toLowerCase().trim();
  const wB = wordB.toLowerCase().trim();
  const lowerTranscript = rawTranscript.toLowerCase();

  for (const trap of PHONETIC_TRAPS) {
    const isTargetMatch =
      (trap.pair[0] === wA && trap.pair[1] === wB) ||
      (trap.pair[0] === wB && trap.pair[1] === wA);

    if (isTargetMatch) {
      const isTrapped = trap.trapKeywords.some((keyword) => {
        if (keyword.includes(' ')) {
          return lowerTranscript.includes(keyword);
        }
        return spokenWords.includes(keyword);
      });

      if (isTrapped) {
        return trap;
      }
    }
  }

  return null;
}

// =========================================================================
// 🎓 ĐỒNG BỘ ĐIỂM TỔNG THEO ĐÚNG 6 TIÊU CHÍ RUBRICS (KHÔNG CẮT NGANG TRẦN)
// =========================================================================
function finalizeCalibratedScore(rawScore: number): number {
  return Math.max(15, Math.min(100, Math.round(rawScore)));
}

// =========================================================================
// 📊 MODULE GHI LOG TELEMETRY & CÔNG TẮC TẠM TẮT THU PHÍ KHI TEST
// =========================================================================
export interface GradingTelemetryPayload {
  appSource?: 'ACADEMY' | 'ARENA';
  studentCode?: string;
  stationType?: string;
  cefrLevel?: string;
  providerUsed?: string;
  audioSizeBytes?: number;
  durationSec?: number;
  wordCount?: number;
  wpm?: number | null;
  avgLogprob?: number;
  score?: number;
  isOffTopic?: boolean;
  isParroting?: boolean;
  errorCount?: number;
  transcript?: string;
  errorWords?: any[];
  feedback?: string;
  status?: 'OK' | 'EMPTY_STT' | 'STT_ERROR' | 'TOO_SHORT';
  errorMessage?: string;
}

export function isBillingEnabled(): boolean {
  return process.env.BILLING_ENABLED === 'true';
}

export async function logGradingTelemetry(payload: GradingTelemetryPayload): Promise<void> {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) return;

  try {
    await fetch(`${supabaseUrl}/rest/v1/grading_telemetry_logs`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        app_source: payload.appSource || 'ACADEMY',
        student_code: payload.studentCode || null,
        station_type: payload.stationType || null,
        cefr_level: payload.cefrLevel || null,
        provider_used: payload.providerUsed || null,
        audio_size_bytes: payload.audioSizeBytes ?? null,
        duration_sec: payload.durationSec ?? null,
        word_count: payload.wordCount ?? null,
        wpm: payload.wpm ?? null,
        avg_logprob: payload.avgLogprob ?? null,
        score: payload.score ?? null,
        is_off_topic: Boolean(payload.isOffTopic),
        is_parroting: Boolean(payload.isParroting),
        error_count: payload.errorCount ?? 0,
        transcript: payload.transcript || null,
        error_words: payload.errorWords || [],
        feedback: payload.feedback || null,
        status: payload.status || 'OK',
        error_message: payload.errorMessage || null,
      }),
    });
  } catch {
    // Tuyệt đối không làm gián đoạn kết quả chấm điểm của học viên nếu ghi log lỗi
  }
}

// =========================================================================
// 💳 BỘ KIỂM TRA HẠN MỨC FREE (3 LƯỢT/NGÀY) & MỞ KHÓA PRO/CLASS (SUPABASE)
// =========================================================================
const FREE_DAILY_LIMIT = 3;

interface QuotaCheckResult {
  allowed: boolean;
  planType: string;
  used: number;
  limit: number | null;
  remaining: number | null;
  expiresAt?: string | null;
  message?: string;
}

async function checkAndConsumeStudentQuota(studentCodeRaw: string): Promise<QuotaCheckResult> {
  // Khi đang test (chưa bật BILLING_ENABLED=true trên Vercel) => sinh viên dùng thoải mái
  if (!isBillingEnabled()) {
    return {
      allowed: true,
      planType: 'FREE_BETA',
      used: 0,
      limit: null,
      remaining: null,
    };
  }

  const studentCode = String(studentCodeRaw || '').trim().toUpperCase();
  const supabaseUrl = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!studentCode || !supabaseUrl || !supabaseKey) {
    return {
      allowed: true,
      planType: 'FREE',
      used: 0,
      limit: null,
      remaining: null,
    };
  }

  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    };

    const res = await fetch(
      `${supabaseUrl}/rest/v1/student_plans?student_code=eq.${encodeURIComponent(studentCode)}&select=*`,
      { headers }
    );
    if (!res.ok) {
      return { allowed: true, planType: 'FREE', used: 0, limit: null, remaining: null };
    }

    const rows = await res.json();
    const record = Array.isArray(rows) ? rows[0] : null;

    if (record && record.plan_type && record.plan_type !== 'FREE') {
      const expiresMs = record.expires_at ? new Date(record.expires_at).getTime() : 0;
      if (expiresMs > Date.now()) {
        return {
          allowed: true,
          planType: record.plan_type,
          used: record.daily_quota_used || 0,
          limit: null,
          remaining: null,
          expiresAt: record.expires_at,
        };
      }
    }

    let currentUsed = 0;
    if (record && record.last_reset_date === todayStr) {
      currentUsed = Number(record.daily_quota_used || 0);
    }

    if (currentUsed >= FREE_DAILY_LIMIT) {
      return {
        allowed: false,
        planType: 'FREE',
        used: currentUsed,
        limit: FREE_DAILY_LIMIT,
        remaining: 0,
        message: `Bạn đã dùng hết ${FREE_DAILY_LIMIT}/${FREE_DAILY_LIMIT} lượt chấm AI miễn phí hôm nay. Hãy nâng cấp gói Pro (49.000đ/tháng) để luyện tập không giới hạn!`,
      };
    }

    const newUsed = currentUsed + 1;
    await fetch(`${supabaseUrl}/rest/v1/student_plans`, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        student_code: studentCode,
        plan_type: 'FREE',
        daily_quota_used: newUsed,
        last_reset_date: todayStr,
        updated_at: new Date().toISOString(),
      }),
    });

    return {
      allowed: true,
      planType: 'FREE',
      used: newUsed,
      limit: FREE_DAILY_LIMIT,
      remaining: Math.max(0, FREE_DAILY_LIMIT - newUsed),
    };
  } catch {
    return { allowed: true, planType: 'FREE', used: 0, limit: null, remaining: null };
  }
}

// =========================================================================
// 🛡️ BỘ ĐỆM RATE-LIMIT PHÒNG THI TẬP TRUNG (150 YÊU CẦU / 60 GIÂY / IP NAT)
// =========================================================================
interface RateLimitBucket {
  count: number;
  resetTime: number;
}
const rateLimitMap = new Map<string, RateLimitBucket>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 150;

function checkRateLimit(clientIp: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const bucket = rateLimitMap.get(clientIp);

  if (!bucket || now > bucket.resetTime) {
    rateLimitMap.set(clientIp, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  if (bucket.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - bucket.count };
}

// =========================================================================
// ⏱️ FETCH CÓ TIMEOUT CHỐNG TREO KHI NỘP BÀI DÀI / MẠNG CHẬM
// =========================================================================
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// =========================================================================
// 🔄 BỘ QUẢN LÝ XOAY VÒNG MULTI-KEY GROQ + FALLBACK GEMINI API
// =========================================================================
function getGroqKeyPool(): string[] {
  const multiKeys = (process.env.GROQ_API_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  const singleKeys = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_NEW]
    .map((k) => (k || '').trim())
    .filter(Boolean);

  const uniqueKeys = Array.from(new Set([...multiKeys, ...singleKeys]));
  for (let i = uniqueKeys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueKeys[i], uniqueKeys[j]] = [uniqueKeys[j], uniqueKeys[i]];
  }
  return uniqueKeys;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface TranscriptionMetadata {
  transcript: string;
  avgLogprob: number;
  durationSec: number;
  maxPauseSec: number;
  noSpeechProb: number;
  compressionRatio: number;
  providerUsed: string;
}

// =========================================================================
// 🔬 TẦNG ÂM VỊ HỌC & PHÁP Y ĐỌC VĂN BẢN (GEMINI MULTIMODAL AUDIO AUDIT)
// =========================================================================
export interface PhonemeErrorItem {
  word: string;
  expectedIpa: string;
  actualSound: string;
  issueType: 'FINAL_CONSONANT' | 'VOWEL_QUALITY' | 'CONSONANT_CLUSTER' | 'WORD_STRESS';
  reasonVi: string;
}

export interface ScriptedReadingAudit {
  isScriptedReadingSuspected: boolean;
  scriptedConfidence: number;
  detectedCues: string[];
  scriptedReadingReason: string;
}

export interface PhonemeAssessmentResult {
  phonemeAccuracyScore: number;
  ipaFeedbackSummary: string;
  phonemeErrors: PhonemeErrorItem[];
  scriptedReadingAudit?: ScriptedReadingAudit;
}

async function analyzePhonemeLevelFromAudio(
  audioBase64: string,
  mimeType: string,
  transcript: string,
  targetPrompt: string,
  cefrLevel: string,
  geminiApiKey: string,
  checkScriptedReading: boolean = false
): Promise<PhonemeAssessmentResult | null> {
  if (!geminiApiKey || !audioBase64 || !transcript) return null;

  try {
    const cleanTarget = targetPrompt
      .replace(/Mode\s*:\s*FREE_SPEECH/gi, '')
      .replace(/Level\s*:\s*[A-C][1-2]/gi, '')
      .trim();

    const scriptedAuditInstruction = checkScriptedReading
      ? `
ANTI-CHEAT SCRIPTED-READING FORENSICS (FREE SPEECH MODE):
This task requires SPONTANEOUS, UNSCRIPTED speech. Listen carefully to prosody and lexical style to detect if the student is reading a pre-written ChatGPT/AI script off a screen or paper:
1. Acoustic Prosody: Flat F0 pitch contour ("newsreader/teleprompter cadence"), uniform pacing with zero natural cognitive hesitation pauses at clause boundaries, or mechanical pitch drops strictly at punctuation.
2. LLM Lexical Fingerprint: Unnatural stacks of written-essay transitions typical of AI scripts (e.g., "Furthermore, it is undeniable that", "Moreover, in today's rapidly evolving landscape", "In conclusion, striking a balance") delivered with zero self-corrections.
3. Environmental Cues: Audible mouse scrolling or paper rustling while speaking.
- Set "scripted_confidence" (0–100; >= 75 means high confidence of reading a pre-written script). Set "is_scripted_reading_suspected": true if scripted_confidence >= 75.`
      : `
NOTE: This is a guided practice / Read-Aloud task. Do NOT flag for reading text; set "is_scripted_reading_suspected": false and "scripted_confidence": 0.`;

    const promptText = `You are a strict, calibrated Cambridge English Phonetics Examiner & Acoustic Forensics Auditor assessing a speaker (baseline CEFR ${cefrLevel}).
Listen carefully to the actual audio recording and evaluate the acoustic pronunciation, connected speech, stress, and intonation for the spoken words: "${transcript}"${cleanTarget ? ` (Target reference: "${cleanTarget}")` : ''}.

STRICT CALIBRATION RUBRIC (PREVENT SCORE INFLATION):
- 92–98: Reserved ONLY for genuinely native or near-native C1–C2 delivery (effortless connected speech, crisp final consonants, accurate word/sentence stress, natural pitch movement, zero Vietnamese-accented vowel substitutions).
- 82–90: Clear, intelligible B2 pronunciation with good stress and mostly accurate vowels/consonants, but noticeable non-native accent or minor final-consonant softening.
- 70–81: Average B1 learner pronunciation—understandable, but frequent dropped endings (-ed, -s, /t/, /d/, /k/), flat syllable-timed rhythm, or short/long vowel confusion.
- 45–69: Heavy pronunciation errors, choppy word-by-word reading, or mispronounced key words.
- Do NOT invent nitpicky errors for natural native reductions (like weak forms of "to", "and", "of", or flap-t in American English), but DO catch real learner pronunciation slips:
  1. FINAL_CONSONANT: Dropped final consonants (/t/, /d/, /k/, /s/, /z/, /v/, /-ed/, /-s/).
  2. VOWEL_QUALITY: Short/long vowel confusion (/ɪ/ vs /iː/, /æ/ vs /e/, /ʊ/ vs /uː/).
  3. CONSONANT_CLUSTER: Broken consonant clusters (/tr/, /st/, /θ/, /ð/, /ʃ/, /tʃ/).
  4. WORD_STRESS: Misplaced primary stress on multi-syllable words.
${scriptedAuditInstruction}

Return ONLY valid JSON:
{
  "phoneme_accuracy_score": number_40_to_99,
  "ipa_feedback_summary_vi": "Nhận xét ngắn gọn 1 câu bằng tiếng Việt về độ chuẩn âm vị, nối âm và trọng âm từ",
  "phoneme_errors": [
    {
      "word": "exact_word_from_transcript",
      "expected_ipa": "/ipa/",
      "actual_sound": "how_student_pronounced_it",
      "issue_type": "FINAL_CONSONANT | VOWEL_QUALITY | CONSONANT_CLUSTER | WORD_STRESS",
      "reason_vi": "Giải thích lỗi âm vị bằng tiếng Việt kèm phiên âm IPA chuẩn"
    }
  ],
  "is_scripted_reading_suspected": boolean,
  "scripted_confidence": number_0_to_100,
  "detected_cues": ["short_cue_tag"],
  "scripted_reading_reason_vi": "Giải thích ngắn gọn bằng tiếng Việt nếu nghi ngờ đọc văn bản soạn sẵn, ngược lại để chuỗi rỗng"
}`;

    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                { inline_data: { mime_type: mimeType, data: audioBase64 } }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.15,
            maxOutputTokens: 550,
            responseMimeType: 'application/json'
          }
        })
      },
      15000
    );

    if (!res.ok) return null;
    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(raw);

    const mappedErrors: PhonemeErrorItem[] = Array.isArray(parsed.phoneme_errors)
      ? parsed.phoneme_errors.slice(0, 5).map((item: any) => ({
          word: String(item.word || '').trim(),
          expectedIpa: String(item.expected_ipa || '').trim(),
          actualSound: String(item.actual_sound || '').trim(),
          issueType: item.issue_type || 'VOWEL_QUALITY',
          reasonVi: String(item.reason_vi || '').trim(),
        })).filter((e: PhonemeErrorItem) => e.word.length > 0)
      : [];

    const rawScriptConf = typeof parsed.scripted_confidence === 'number'
      ? Math.max(0, Math.min(100, Math.round(parsed.scripted_confidence)))
      : 0;
    const suspected = checkScriptedReading && (Boolean(parsed.is_scripted_reading_suspected) || rawScriptConf >= 75);

    let rawPhonemeScore = typeof parsed.phoneme_accuracy_score === 'number'
      ? Math.max(30, Math.min(99, Math.round(parsed.phoneme_accuracy_score)))
      : 75;

    if (mappedErrors.length > 0) {
      rawPhonemeScore = Math.min(rawPhonemeScore, Math.max(48, 89 - mappedErrors.length * 4));
    }

    return {
      phonemeAccuracyScore: rawPhonemeScore,
      ipaFeedbackSummary: String(parsed.ipa_feedback_summary_vi || '').trim(),
      phonemeErrors: mappedErrors,
      scriptedReadingAudit: {
        isScriptedReadingSuspected: suspected,
        scriptedConfidence: checkScriptedReading ? rawScriptConf : 0,
        detectedCues: Array.isArray(parsed.detected_cues) ? parsed.detected_cues.map(String) : [],
        scriptedReadingReason: suspected ? String(parsed.scripted_reading_reason_vi || '').trim() : '',
      },
    };
  } catch {
    return null;
  }
}

// 🎙️ TẦNG 1: GỠ BĂNG ÂM THANH ĐA NHÀ CUNG CẤP + TRÍCH XUẤT CHỈ SỐ ÂM HỌC & THỜI GIAN
async function transcribeAudioWithFallback(
  audioFile: any,
  audioBase64: string,
  mimeType: string,
  groqKeys: string[],
  geminiApiKey: string
): Promise<TranscriptionMetadata> {
  const verbatimPrompt =
    'Transcribe strictly verbatim as spoken including filler words (uh, um, er, ah) and stutters. Do NOT auto-correct grammar, sentence fragments, wrong tenses, uncountable plurals, missing third-person singular -s/-es, missing past tense -ed, wrong past participles, missing prepositions/articles, or mispronounced words.';

  let lastGroqError = '';

  for (let idx = 0; idx < groqKeys.length; idx++) {
    const apiKey = groqKeys[idx];
    try {
      const whisperFormData: any = new FormData();
      whisperFormData.append('file', audioFile);
      whisperFormData.append('model', 'whisper-large-v3');
      whisperFormData.append('language', 'en');
      whisperFormData.append('response_format', 'verbose_json');
      whisperFormData.append('prompt', verbatimPrompt);

      const whisperResponse = await fetchWithTimeout(
        'https://api.groq.com/openai/v1/audio/transcriptions',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}` },
          body: whisperFormData,
        },
        22000
      );

      if (whisperResponse.ok) {
        const whisperData = await whisperResponse.json();
        const transcript = (whisperData.text || '').trim();
        const segments = Array.isArray(whisperData.segments) ? whisperData.segments : [];

        let avgLogprob = -0.35;
        let maxNoSpeechProb = 0;
        let maxCompressionRatio = 1.2;
        let maxPauseSec = 0;

        if (segments.length > 0) {
          const sumLogprob = segments.reduce((acc: number, s: any) => acc + (s.avg_logprob || 0), 0);
          avgLogprob = sumLogprob / segments.length;

          for (let i = 0; i < segments.length; i++) {
            const seg = segments[i];
            if (typeof seg.no_speech_prob === 'number' && seg.no_speech_prob > maxNoSpeechProb) {
              maxNoSpeechProb = seg.no_speech_prob;
            }
            if (typeof seg.compression_ratio === 'number' && seg.compression_ratio > maxCompressionRatio) {
              maxCompressionRatio = seg.compression_ratio;
            }
            if (i > 0 && typeof seg.start === 'number' && typeof segments[i - 1].end === 'number') {
              const gap = seg.start - segments[i - 1].end;
              if (gap > maxPauseSec) maxPauseSec = gap;
            }
          }
        }

        const lastSegEnd = segments.length > 0 && typeof segments[segments.length - 1].end === 'number'
          ? segments[segments.length - 1].end
          : 0;
        const durationSec = typeof whisperData.duration === 'number' && whisperData.duration > 0
          ? whisperData.duration
          : lastSegEnd;

        return {
          transcript,
          avgLogprob,
          durationSec,
          maxPauseSec,
          noSpeechProb: maxNoSpeechProb,
          compressionRatio: maxCompressionRatio,
          providerUsed: `groq-whisper-key-${idx + 1}`,
        };
      }

      const status = whisperResponse.status;
      lastGroqError = await whisperResponse.text();
      if (status === 429 || status >= 500) {
        console.warn(`Groq Whisper key #${idx + 1} hit HTTP ${status}, rotating to next key...`);
        continue;
      }
    } catch (err: any) {
      lastGroqError = err?.message || 'Network/Timeout error on Groq Whisper';
      console.warn(`Groq Whisper key #${idx + 1} exception/timeout, rotating...`, err);
    }
  }

  if (geminiApiKey && audioBase64) {
    try {
      const geminiModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
      for (const gModel of geminiModels) {
        const geminiRes = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${gModel}:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Listen to this English speech recording and transcribe it STRICTLY VERBATIM word-for-word (including filler words like uh, um, er, and stutters). Do NOT fix grammar errors or mispronounced words. Estimate total spoken duration in seconds and longest mid-speech pause in seconds. Return JSON ONLY: {"transcript": "exact verbatim text", "clarity_confidence": 0.0_to_1.0, "duration_sec": number, "max_pause_sec": number}`
                    },
                    {
                      inline_data: {
                        mime_type: mimeType,
                        data: audioBase64
                      }
                    }
                  ]
                }
              ],
              generationConfig: {
                temperature: 0.0,
                responseMimeType: 'application/json'
              }
            })
          },
          22000
        );

        if (geminiRes.ok) {
          const gData = await geminiRes.json();
          const rawText = gData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          const parsedG = JSON.parse(rawText);
          const transcript = String(parsedG.transcript || '').trim();
          const conf = typeof parsedG.clarity_confidence === 'number' ? parsedG.clarity_confidence : 0.85;
          const mappedLogprob = -1.0 + Math.max(0, Math.min(1, conf)) * 0.9;
          return {
            transcript,
            avgLogprob: mappedLogprob,
            durationSec: typeof parsedG.duration_sec === 'number' ? parsedG.duration_sec : 0,
            maxPauseSec: typeof parsedG.max_pause_sec === 'number' ? parsedG.max_pause_sec : 0,
            noSpeechProb: conf < 0.35 ? 0.7 : 0.05,
            compressionRatio: 1.2,
            providerUsed: `gemini-fallback-${gModel}`,
          };
        }
      }
    } catch (geminiErr: any) {
      console.error('Gemini Audio Fallback failed:', geminiErr);
    }
  }

  throw new Error(`Tất cả máy chủ nhận diện giọng nói đang quá tải (${lastGroqError || '429/503'}). Vui lòng thử lại sau vài giây.`);
}

// =========================================================================
// 📊 BỘ PHÂN TÍCH 5 CHỈ SỐ NÂNG CAO + HEURISTIC PHÁT HIỆN ĐỌC VĂN BẢN AI
// =========================================================================
interface CefrWpmBenchmark {
  minAcceptable: number;
  idealLow: number;
  idealHigh: number;
  targetMinWords: number;
}

function getCefrWpmBenchmark(cefrLevel: string): CefrWpmBenchmark {
  if (cefrLevel === 'A1' || cefrLevel === 'A2') {
    return { minAcceptable: 55, idealLow: 75, idealHigh: 130, targetMinWords: 28 };
  }
  if (cefrLevel === 'C1' || cefrLevel === 'C2') {
    return { minAcceptable: 90, idealLow: 120, idealHigh: 185, targetMinWords: 52 };
  }
  if (cefrLevel === 'B2') {
    return { minAcceptable: 80, idealLow: 105, idealHigh: 170, targetMinWords: 45 };
  }
  return { minAcceptable: 72, idealLow: 95, idealHigh: 155, targetMinWords: 36 };
}

interface AdvancedSpeechDiagnostics {
  effectiveWords: string[];
  effectiveWordCount: number;
  netOriginalWordCount: number;
  fillerCount: number;
  stutterCount: number;
  disfluencyRatio: number;
  wpm: number | null;
  wpmBenchmark: CefrWpmBenchmark;
  isTooSlow: boolean;
  hasLongPause: boolean;
  isParroting: boolean;
  parrotingRatio: number;
  ttrScore: number;
  academicConnectorCount: number;
  isMumbledOrNoisy: boolean;
  lexicalScriptHeuristicScore: number;
  diagnosticNotes: string[];
}

function analyzeSpeechDiagnostics(
  spokenWords: string[],
  targetPrompt: string,
  meta: TranscriptionMetadata,
  cefrLevel: string
): AdvancedSpeechDiagnostics {
  const fillerSet = new Set(['uh', 'um', 'er', 'ah', 'erm', 'hmm', 'uhm']);
  let fillerCount = 0;
  let stutterCount = 0;
  const effectiveWords: string[] = [];

  for (let i = 0; i < spokenWords.length; i++) {
    const w = spokenWords[i];
    if (fillerSet.has(w)) {
      fillerCount++;
      continue;
    }
    if (i > 0 && w === spokenWords[i - 1] && w.length >= 2) {
      stutterCount++;
      continue;
    }
    effectiveWords.push(w);
  }

  const effectiveWordCount = effectiveWords.length;
  const totalRaw = Math.max(1, spokenWords.length);
  const disfluencyRatio = (fillerCount + stutterCount) / totalRaw;

  const wpmBenchmark = getCefrWpmBenchmark(cefrLevel);
  let wpm: number | null = null;
  if (meta.durationSec >= 2.0 && effectiveWordCount > 0) {
    wpm = Math.round((effectiveWordCount / meta.durationSec) * 60);
  }
  const isTooSlow = wpm !== null && wpm < wpmBenchmark.minAcceptable && effectiveWordCount >= 6;
  const hasLongPause = meta.maxPauseSec > 2.8;

  const cleanScenarioPrompt = targetPrompt
    .replace(/Reference\s+English\s+Sample\s*:[\s\S]*/gi, ' ')
    .replace(/Context\s*\(VI\)\s*:[^|]*/gi, ' ')
    .replace(/Mode\s*:\s*FREE_SPEECH/gi, ' ')
    .replace(/Level\s*:\s*[A-C][1-2]/gi, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const strippedAnswerText = meta.transcript
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();

  const netOriginalTokens = strippedAnswerText
    .split(/\s+/)
    .filter((w) => w && !fillerSet.has(w));
  const netOriginalWordCount = netOriginalTokens.length;

  let parrotingRatio = 0;
  if (cleanScenarioPrompt.length >= 4 && effectiveWords.length >= 5) {
    const promptTrigrams = new Set<string>();
    for (let i = 0; i <= cleanScenarioPrompt.length - 3; i++) {
      promptTrigrams.add(`${cleanScenarioPrompt[i]} ${cleanScenarioPrompt[i + 1]} ${cleanScenarioPrompt[i + 2]}`);
    }
    let matchedTrigrams = 0;
    const totalStudentTrigrams = Math.max(1, effectiveWords.length - 2);
    for (let i = 0; i <= effectiveWords.length - 3; i++) {
      const tri = `${effectiveWords[i]} ${effectiveWords[i + 1]} ${effectiveWords[i + 2]}`;
      if (promptTrigrams.has(tri)) {
        matchedTrigrams++;
      }
    }
    parrotingRatio = matchedTrigrams / totalStudentTrigrams;
  }
  const isParroting = parrotingRatio >= 0.65 || (effectiveWordCount >= 8 && netOriginalWordCount < 5);

  const stopWords = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'of', 'in', 'on', 'at', 'for', 'and', 'it', 'i', 'we', 'my', 'our']);
  const contentTokens = effectiveWords.filter((w) => !stopWords.has(w) && w.length >= 3);
  const uniqueContentTokens = new Set(contentTokens);
  const ttrRatio = contentTokens.length > 0 ? uniqueContentTokens.size / contentTokens.length : 1;
  const ttrScore = Math.min(98, Math.max(45, Math.round(ttrRatio * 96)));

  const discourseMarkers = new Set([
    'furthermore', 'moreover', 'consequently', 'therefore', 'however', 'nevertheless',
    'although', 'whereas', 'despite', 'additionally', 'specifically', 'significantly',
    'contrast', 'overall', 'conclusion', 'because', 'while', 'even',
    'actually', 'honestly', 'basically', 'personally', 'especially', 'particularly',
    'definitely', 'obviously', 'eventually', 'meanwhile', 'otherwise', 'instead',
    'efficient', 'efficiency', 'accurate', 'accuracy', 'convenient', 'implement',
    'streamline', 'mitigate', 'enhance', 'substantial', 'recommend', 'solution'
  ]);
  let academicConnectorCount = 0;
  uniqueContentTokens.forEach((tok) => {
    if (discourseMarkers.has(tok)) academicConnectorCount++;
  });

  const lowerFull = meta.transcript.toLowerCase();
  const llmEssayPhrases = [
    'furthermore', 'moreover', 'it is undeniable', 'in conclusion', 'on the other hand',
    'in today\'s fast-paced', 'in todays fast paced', 'rapidly evolving', 'striking a balance',
    'plays a pivotal role', 'double-edged sword', 'double edged sword', 'nevertheless'
  ];
  const llmPhraseHits = llmEssayPhrases.filter((ph) => lowerFull.includes(ph)).length;
  let lexicalScriptHeuristicScore = 0;
  if (effectiveWordCount >= 32 && fillerCount === 0 && stutterCount === 0 && meta.maxPauseSec < 1.1) {
    lexicalScriptHeuristicScore += 35;
  }
  lexicalScriptHeuristicScore += Math.min(50, llmPhraseHits * 25);

  const isMumbledOrNoisy =
    (meta.noSpeechProb > 0.78 && effectiveWordCount < 6) ||
    meta.compressionRatio > 2.65 ||
    (meta.avgLogprob < -1.15 && effectiveWordCount < 8);

  const diagnosticNotes: string[] = [];
  if (isParroting) {
    diagnosticNotes.push('⚠️ Bạn mới chỉ lặp lại câu hỏi đề bài hoặc chưa triển khai nội dung trả lời thực chất; hãy nêu rõ ý tưởng của riêng mình.');
  }
  if (disfluencyRatio > 0.12 && (fillerCount + stutterCount) >= 2) {
    diagnosticNotes.push(`Có ${fillerCount + stutterCount} lần dùng từ đệm ("uh/um") hoặc lặp từ vấp, làm giảm độ trôi chảy.`);
  }
  if (isTooSlow && wpm !== null) {
    diagnosticNotes.push(`Tốc độ nói còn chậm (${wpm} từ/phút, chuẩn ${cefrLevel} là ${wpmBenchmark.idealLow}–${wpmBenchmark.idealHigh} từ/phút).`);
  }
  if (hasLongPause) {
    diagnosticNotes.push(`Có khoảng ngập ngừng dài (${meta.maxPauseSec.toFixed(1)}s) giữa câu.`);
  }
  if (isMumbledOrNoisy) {
    diagnosticNotes.push('Âm thanh thu được hơi nhỏ/lầm bầm hoặc có tạp âm, cần phát âm tròn vành rõ chữ hơn.');
  }

  return {
    effectiveWords,
    effectiveWordCount,
    netOriginalWordCount,
    fillerCount,
    stutterCount,
    disfluencyRatio,
    wpm,
    wpmBenchmark,
    isTooSlow,
    hasLongPause,
    isParroting,
    parrotingRatio,
    ttrScore,
    academicConnectorCount,
    isMumbledOrNoisy,
    lexicalScriptHeuristicScore,
    diagnosticNotes,
  };
}

function resolveCombinedAntiCheatAudit(
  phonemeAudit: PhonemeAssessmentResult | null,
  diagnostics: AdvancedSpeechDiagnostics
): ScriptedReadingAudit {
  const geminiAudit = phonemeAudit?.scriptedReadingAudit;
  const geminiConf = geminiAudit?.scriptedConfidence ?? 0;
  const combinedConf = Math.min(
    100,
    Math.max(geminiConf, Math.round(geminiConf * 0.7 + diagnostics.lexicalScriptHeuristicScore * 0.45))
  );
  const isSuspected = Boolean(geminiAudit?.isScriptedReadingSuspected) || combinedConf >= 75;

  const defaultReason =
    'Ngữ điệu phẳng như đọc văn bản trên màn hình, thiếu khoảng ngắt tự nhiên khi tìm ý và dùng cấu trúc văn viết máy móc.';

  return {
    isScriptedReadingSuspected: isSuspected,
    scriptedConfidence: combinedConf,
    detectedCues: geminiAudit?.detectedCues || [],
    scriptedReadingReason: isSuspected ? (geminiAudit?.scriptedReadingReason || defaultReason) : '',
  };
}

// =========================================================================
// 📈 THUẬT TOÁN ĐO NGỮ ĐIỆU ĐỘNG (DTW + FALLBACK ÂM HỌC & NHỊP ĐIỆU THỰC TẾ)
// =========================================================================
export function computeDTWDistance(seq1: number[], seq2: number[]): number {
  const n = seq1.length;
  const m = seq2.length;
  if (n === 0 || m === 0) return 100;

  const dtw: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(Infinity));
  dtw[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = Math.abs(seq1[i - 1] - seq2[j - 1]);
      dtw[i][j] = cost + Math.min(dtw[i - 1][j], dtw[i][j - 1], dtw[i - 1][j - 1]);
    }
  }

  return dtw[n][m] / (n + m);
}

export function evaluateProsodyScore(
  studentPitch: number[],
  referencePitch: number[],
  diagnostics?: AdvancedSpeechDiagnostics,
  phonemeScore?: number | null,
  acousticBonus: number = 10
): { score: number; feedback: string } {
  if (studentPitch.length >= 5 && referencePitch.length >= 5) {
    const distance = computeDTWDistance(studentPitch, referencePitch);
    const prosodyScore = Math.max(35, Math.min(98, Math.round(98 - distance * 14)));
    let feedback = '';
    if (prosodyScore >= 85) {
      feedback = '🌟 Ngữ điệu và trọng âm rất tự nhiên, bám sát ngữ điệu người bản xứ!';
    } else if (prosodyScore >= 70) {
      feedback = '👍 Ngữ điệu khá tốt. Cần chú ý nhấn giọng ở các từ khóa (Content Words) và lên/xuống giọng ở cuối câu.';
    } else {
      feedback = '⚠️ Giọng nói còn hơi đều đều (monotone). Hãy quan sát đường cong màu vàng và bắt chước độ lên xuống giọng của câu mẫu nhé!';
    }
    return { score: prosodyScore, feedback };
  }

  let dynamicProsody = 68 + Math.round(acousticBonus * 1.1);
  if (typeof phonemeScore === 'number') {
    dynamicProsody = Math.round(dynamicProsody * 0.35 + phonemeScore * 0.65);
  }
  if (diagnostics) {
    if (diagnostics.wpm !== null) {
      if (diagnostics.wpm >= diagnostics.wpmBenchmark.idealLow && diagnostics.wpm <= diagnostics.wpmBenchmark.idealHigh) {
        dynamicProsody += 5;
      } else if (diagnostics.isTooSlow) {
        dynamicProsody -= 12;
      }
    }
    if (diagnostics.hasLongPause) dynamicProsody -= 10;
    if (diagnostics.fillerCount + diagnostics.stutterCount >= 2) {
      dynamicProsody -= Math.min(15, (diagnostics.fillerCount + diagnostics.stutterCount) * 3);
    }
    if (diagnostics.academicConnectorCount >= 1) dynamicProsody += 2;
  }

  const clampedScore = Math.max(42, Math.min(97, dynamicProsody));
  return {
    score: clampedScore,
    feedback: clampedScore >= 85
      ? 'Nhịp điệu và ngắt nghỉ câu tự nhiên, truyền cảm.'
      : 'Ngữ điệu ở mức khá, cần nhấn trọng âm rõ hơn ở các từ khóa chính.',
  };
}

// =========================================================================
// 🎯 BỘ KIỂM ĐỊNH ĐỘ KHỚP CHỦ ĐỀ CHẶT CHẼ (CHỐNG NÓI TẦM BẬY / LẠC ĐỀ)
// =========================================================================
export interface TopicRelevanceResult {
  isOffTopic: boolean;
  relevanceScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  feedbackNote: string;
}

function evaluateTopicRelevance(transcript: string, targetPrompt: string): TopicRelevanceResult {
  const metadataStopWords = new Set([
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one', 'our',
    'out', 'what', 'about', 'with', 'that', 'this', 'from', 'they', 'have', 'which', 'their',
    'talk', 'talking', 'speak', 'speaking', 'discuss', 'describe', 'explain', 'your', 'opinion',
    'solo', 'mode', 'free', 'speech', 'roleplay', 'relay', 'actions', 'action', 'events', 'event',
    'level', 'scenario', 'context', 'reference', 'english', 'sample', 'express', 'prompt', 'question',
    'challenge', 'reflex', 'custom', 'deliver', 'whether', 'merely', 'particularly', 'regarding',
    'please', 'answer', 'following', 'topic', 'based', 'classroom', 'point', 'view', 'give', 'tell',
    'how', 'why', 'when', 'where', 'who', 'does', 'did', 'will', 'would', 'should', 'could',
    'present', 'presentation', 'recommend', 'recommendations', 'suggest', 'suggestions',
    'solution', 'solutions', 'another', 'group', 'groups', 'partner', 'classmates', 'team',
    'share', 'propose', 'ideas', 'ways', 'improve', 'improvement', 'problem', 'problems',
    'habits', 'habit', 'experiences', 'experience', 'cefr', 'assessment', 'part', 'cohort'
  ]);

  const englishPromptOnly = targetPrompt
    .replace(/Reference\s+English\s+Sample\s*:[\s\S]*/gi, ' ')
    .replace(/Context\s*\(VI\)\s*:[^|]*/gi, ' ')
    .replace(/Mode\s*:\s*FREE_SPEECH/gi, ' ')
    .replace(/Cohort\s*:\s*[A-Z_]+/gi, ' ')
    .replace(/Level\s*:\s*[A-C][1-2]/gi, ' ');

  const extractContentKeywords = (text: string): string[] => {
    const tokens = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !metadataStopWords.has(w));
    return Array.from(new Set(tokens));
  };

  const promptKeywords = extractContentKeywords(englishPromptOnly);
  const studentKeywords = extractContentKeywords(transcript);

  if (promptKeywords.length === 0) {
    return {
      isOffTopic: false,
      relevanceScore: 84,
      matchedKeywords: [],
      missingKeywords: [],
      feedbackNote: '',
    };
  }

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  promptKeywords.forEach((pKw) => {
    const pStem = pKw.slice(0, Math.min(4, pKw.length));
    const isMatched = studentKeywords.some((sKw) => {
      const sStem = sKw.slice(0, Math.min(4, sKw.length));
      return sKw === pKw || sKw.startsWith(pStem) || pKw.startsWith(sStem);
    });
    if (isMatched) {
      matchedKeywords.push(pKw);
    } else {
      missingKeywords.push(pKw);
    }
  });

  const matchRatio = matchedKeywords.length / promptKeywords.length;
  const lowerPromptOnly = englishPromptOnly.toLowerCase();
  const lowerTranscript = transcript.toLowerCase();

  const isSemanticDomainMatch =
    (lowerPromptOnly.includes('tool') || lowerPromptOnly.includes('website') || lowerPromptOnly.includes('digital') || lowerPromptOnly.includes('technology') || lowerPromptOnly.includes('ai')) &&
    /\b(youtube|google|chatgpt|dictionary|app|website|platform|software|online|video|learn|study|tool|ai|machine|human|skill)\b/.test(lowerTranscript);

  const isOffTopic =
    studentKeywords.length >= 8 && matchRatio < 0.15 && !isSemanticDomainMatch;

  if (isOffTopic) {
    const expectedList = promptKeywords.slice(0, 4).join(', ');
    return {
      isOffTopic: true,
      relevanceScore: 20,
      matchedKeywords,
      missingKeywords,
      feedbackNote: `⚠️ SAI LỆCH CHỦ ĐỀ: Nội dung bài nói chưa bám sát yêu cầu đề bài (thiếu trọng tâm: ${expectedList}).`,
    };
  }

  const effectiveRatio = isSemanticDomainMatch ? Math.max(matchRatio, 0.72) : Math.max(matchRatio, 0.50);
  const computedScore = Math.min(95, Math.max(68, Math.round(64 + effectiveRatio * 30)));
  return {
    isOffTopic: false,
    relevanceScore: computedScore,
    matchedKeywords,
    missingKeywords,
    feedbackNote: '',
  };
}

// =========================================================================
// 🔍 HÀM BỔ TRỢ: KIỂM TRA ĐỘNG TỪ CHÍNH, SENTENCE FRAGMENT & TÔ MÀU TỪNG TỪ
// =========================================================================
export interface DetectedGrammarError {
  word: string;
  correction: string;
  reason: string;
  wordIndex?: number;
}

function hasSentenceMainVerb(spokenWords: string[]): boolean {
  const finiteAuxiliaryOrCoreVerbs = new Set([
    'is', 'am', 'are', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did',
    'can', 'could', 'will', 'would', 'should', 'may', 'might', 'must',
    'went', 'came', 'saw', 'took', 'made', 'got', 'gave', 'found', 'told', 'met',
    'bought', 'spent', 'ate', 'drank', 'wrote', 'spoke', 'chose', 'left', 'lost', 'forgot',
    // ✅ Bổ sung đầy đủ động từ quá khứ bất quy tắc & có quy tắc hay gặp (fix "I ran in the park")
    'ran', 'sat', 'stood', 'slept', 'swam', 'won', 'began', 'drove', 'flew', 'rode',
    'felt', 'kept', 'heard', 'paid', 'said', 'sold', 'sent', 'knew', 'wore', 'understood',
    'played', 'worked', 'stayed', 'watched', 'visited', 'helped', 'learned', 'cleaned'
  ]);

  const commonVerbs = new Set([
    ...finiteAuxiliaryOrCoreVerbs,
    'make', 'makes', 'help', 'helps', 'helped', 'save', 'saves', 'saved',
    'allow', 'allows', 'allowed', 'cost', 'costs', 'need', 'needs', 'needed', 'want', 'wants', 'wanted',
    'think', 'thinks', 'thought', 'believe', 'believes', 'use', 'uses', 'used', 'work', 'works', 'worked',
    'improve', 'improves', 'improved', 'reduce', 'reduces', 'reduced', 'provide', 'provides',
    'manage', 'manages', 'find', 'finds', 'give', 'gives', 'take', 'takes', 'get', 'gets',
    'go', 'goes', 'come', 'comes', 'say', 'says', 'said', 'know', 'knows', 'knew', 'see', 'sees',
    'like', 'likes', 'liked', 'love', 'loves', 'loved', 'buy', 'buys', 'spend', 'spends',
    'order', 'orders', 'ordered', 'pay', 'pays', 'paid', 'pick', 'picks', 'picked',
    'compare', 'compares', 'compared', 'select', 'selects', 'selected', 'enter', 'enters',
    'download', 'downloads', 'book', 'books', 'booked', 'choose', 'chooses', 'visit', 'visits', 'visited',
    'learn', 'learns', 'learned', 'meet', 'meets', 'clean', 'cleans', 'cleaned',
    'travel', 'travels', 'traveled', 'cook', 'cooks', 'cooked', 'watch', 'watches', 'watched',
    'play', 'plays', 'played', 'read', 'ride', 'rode', 'enjoy', 'enjoys', 'enjoyed', 'prefer', 'prefers',
    'connects', 'creates', 'reshaping', 'remain', 'remains', 'change', 'changes', 'changing',
    'forget', 'bring', 'start', 'starts'
  ]);

  for (let idx = 0; idx < spokenWords.length; idx++) {
    const w = spokenWords[idx];
    if (finiteAuxiliaryOrCoreVerbs.has(w)) return true;
    if (commonVerbs.has(w)) return true;
    if ((w.endsWith('ed') || w.endsWith('s')) && w.length > 4) return true;
  }

  return false;
}

function isValidConversationalEllipsis(sentLower: string, sTokens: string[]): boolean {
  const cleanTokens = sTokens.filter(
    (t) => !['um', 'uh', 'er', 'ah', 'oh', 'well', 'yeah', 'yes', 'no', 'okay', 'ok', 'sure', 'hey', 'hi'].includes(t)
  );
  if (cleanTokens.length <= 2) return true;

  const firstOne = cleanTokens[0] || '';
  const firstTwo = `${cleanTokens[0] || ''} ${cleanTokens[1] || ''}`.trim();
  const firstThree = `${cleanTokens[0] || ''} ${cleanTokens[1] || ''} ${cleanTokens[2] || ''}`.trim();

  if (
    firstOne === "don't" ||
    firstOne === 'dont' ||
    firstOne === 'please' ||
    firstOne === 'let' ||
    firstOne === "let's" ||
    firstTwo === 'how about' ||
    firstTwo === 'what about' ||
    firstTwo === 'why not' ||
    firstTwo === 'not really' ||
    firstTwo === 'doing nothing' ||
    firstTwo === 'nothing much' ||
    firstTwo === 'thank you' ||
    firstTwo === 'thanks for' ||
    firstTwo === 'see you' ||
    firstTwo === 'maybe on' ||
    firstTwo === 'maybe this' ||
    firstTwo === 'maybe next' ||
    firstTwo === 'sounds good' ||
    firstTwo === 'sounds great' ||
    firstTwo === 'sounds lovely' ||
    firstTwo === 'sounds awesome' ||
    firstThree === 'that sounds great' ||
    firstThree === 'that sounds good'
  ) {
    return true;
  }

  const conversationalPhrases = [
    'nice to meet you',
    'glad to meet you',
    'good to see you',
    'no problem',
    'not at all',
    'of course not',
    'same to you',
    'see you later',
    'see you tomorrow',
    'see you soon',
    'see you on',
    'have a nice day',
    'have a great weekend',
    'thank you',
    'thanks a lot',
    'good idea',
    'great idea',
    'fair enough',
    'count me in',
    'meeting at',
  ];

  return conversationalPhrases.some((ph) => sentLower.includes(ph));
}

function detectSentenceFragments(
  rawTranscript: string,
  spokenWords: string[],
  isEn: boolean = false
): DetectedGrammarError[] {
  const fragmentErrors: DetectedGrammarError[] = [];
  const sentences = rawTranscript
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  let tokenOffset = 0;
  for (const sent of sentences) {
    const sentLower = sent.toLowerCase().trim();
    const sTokens = sentLower
      .replace(/[^a-z0-9\s']/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    if (sTokens.length === 0) continue;

    const firstWord = sTokens[0];
    const lastTokenIdx = Math.min(spokenWords.length - 1, tokenOffset + sTokens.length - 1);
    const firstTokenIdx = Math.min(spokenWords.length - 1, tokenOffset);
    const hasMainVerb = hasSentenceMainVerb(sTokens);
    const isEllipsisValid = isValidConversationalEllipsis(sentLower, sTokens);

    if (!hasMainVerb && !isEllipsisValid && sTokens.length >= 4) {
      const targetIdx = firstWord.endsWith('ing') ? firstTokenIdx : lastTokenIdx;
      const targetWord = spokenWords[targetIdx] || sTokens[0];
      fragmentErrors.push({
        wordIndex: targetIdx,
        word: targetWord,
        correction: isEn
          ? `${sent} [add Subject + Main Verb]`
          : `${sent} [thêm Chủ ngữ + Động từ chính]`,
        reason: isEn
          ? `Sentence Fragment: "${sent}" lacks a main subject or finite verb to form a complete clause.`
          : `Lỗi câu thiếu thành phần (Sentence Fragment): Cụm "${sent}" thiếu Chủ ngữ hoặc Động từ chính chia thì.`
      });
    }

    tokenOffset += sTokens.length;
  }

  return fragmentErrors;
}

function getThirdPersonForm(verb: string): string {
  if (verb === 'have') return 'has';
  if (verb === 'do') return 'does';
  if (verb === 'go') return 'goes';
  if (/(s|sh|ch|x|z|o)$/.test(verb)) return `${verb}es`;
  if (/[^aeiou]y$/.test(verb)) return `${verb.slice(0, -1)}ies`;
  return `${verb}s`;
}

function buildWordAnalysisArray(
  rawTranscript: string,
  errorWordsList: DetectedGrammarError[]
) {
  const tokens = rawTranscript
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const indexErrMap = new Map<number, DetectedGrammarError>();
  const tokenErrMap = new Map<string, DetectedGrammarError>();

  errorWordsList.forEach((err) => {
    if (typeof err.wordIndex === 'number' && err.wordIndex >= 0 && err.wordIndex < tokens.length) {
      indexErrMap.set(err.wordIndex, err);
    } else if (err?.word) {
      const errTokens = err.word.toLowerCase().replace(/[^a-z0-9'\s]/g, '').split(/\s+/).filter(Boolean);
      errTokens.forEach((tok) => {
        if (!tokenErrMap.has(tok)) {
          tokenErrMap.set(tok, err);
        }
      });
    }
  });

  return tokens.map((token, idx) => {
    const clean = token.toLowerCase().replace(/[^a-z0-9']/g, '');
    const matchedErr = indexErrMap.get(idx) || tokenErrMap.get(clean);
    if (matchedErr) {
      return {
        word: token,
        isConfident: false,
        hasGrammarError: true,
        hasPronunciationError: true,
        correction: matchedErr.correction || '',
        reason: matchedErr.reason || ''
      };
    }
    return {
      word: token,
      isConfident: true,
      hasGrammarError: false,
      hasPronunciationError: false
    };
  });
}

function scanComprehensiveGrammarErrors(
  spokenWords: string[],
  lowerTranscript: string,
  lowerPrompt: string,
  isFreeSpeechMode: boolean,
  targetCleanWords: string[]
): DetectedGrammarError[] {
  const errors: DetectedGrammarError[] = [];

  const addError = (wordIndex: number, word: string, correction: string, reason: string) => {
    if (!errors.some((e) => e.wordIndex === wordIndex)) {
      errors.push({ wordIndex, word, correction, reason });
    }
  };

  const singularThirdPersons = ['he', 'she', 'it', 'everyone', 'everybody', 'someone', 'somebody', 'nobody', 'mother', 'father', 'friend', 'teacher', 'student', 'boss', 'manager', 'customer'];
  const adverbs = ['usually', 'always', 'often', 'never', 'sometimes', 'rarely', 'seldom', 'really', 'just', 'still', 'very', 'so', 'quite', 'extremely'];
  const questionAuxiliaries = new Set([
    'does', 'did', 'do', 'will', 'would', 'can', 'could', 'should', 'may', 'might', 'must'
  ]);
  const commonBaseVerbs = [
    'get', 'go', 'do', 'have', 'play', 'like', 'want', 'come', 'eat', 'sleep', 'make', 'take',
    'drink', 'listen', 'see', 'watch', 'work', 'live', 'need', 'know', 'think', 'feel', 'try',
    'use', 'find', 'give', 'tell', 'call', 'ask', 'seem', 'leave', 'put', 'mean', 'keep', 'let',
    'begin', 'help', 'talk', 'turn', 'start', 'show', 'hear', 'run', 'move', 'believe', 'bring',
    'happen', 'write', 'provide', 'sit', 'stand', 'lose', 'pay', 'meet', 'include', 'continue',
    'set', 'learn', 'change', 'lead', 'understand', 'speak', 'read', 'spend', 'grow', 'open', 'walk', 'win', 'offer', 'remember', 'love', 'consider', 'appear', 'buy', 'wait', 'serve', 'die', 'send', 'expect', 'build', 'stay', 'fall', 'cut', 'reach', 'kill', 'remain', 'suggest', 'raise', 'pass', 'sell', 'require', 'report', 'decide', 'pull'
  ];

  const vowels = ['a', 'e', 'i', 'o', 'u'];
  const uncountablePluralsMap: Record<string, { fix: string; note: string }> = {
    'informations': { fix: 'information', note: '"Information" là danh từ không đếm được, không thêm -s.' },
    'equipments': { fix: 'equipment', note: '"Equipment" là danh từ không đếm được, không thêm -s.' },
    'advices': { fix: 'advice', note: '"Advice" là danh từ không đếm được, không thêm -s.' },
    'homeworks': { fix: 'homework', note: '"Homework" là danh từ không đếm được, không thêm -s.' },
    'softwares': { fix: 'software', note: '"Software" là danh từ không đếm được, không thêm -s.' },
    'furnitures': { fix: 'furniture', note: '"Furniture" là danh từ không đếm được, không thêm -s.' },
    'knowledges': { fix: 'knowledge', note: '"Knowledge" là danh từ không đếm được, không thêm -s.' },
    'datas': { fix: 'data', note: '"Data" đã ở dạng số nhiều / không đếm được, không thêm -s.' },
  };

  for (let i = 0; i < spokenWords.length; i++) {
    const curr = spokenWords[i];
    const prev = i > 0 ? spokenWords[i - 1] : '';
    const prevTwo = i > 1 ? spokenWords[i - 2] : '';
    const prevThree = i > 2 ? spokenWords[i - 3] : '';
    const next = i < spokenWords.length - 1 ? spokenWords[i + 1] : '';

    if (uncountablePluralsMap[curr]) {
      addError(i, curr, uncountablePluralsMap[curr].fix, `Lỗi danh từ không đếm được: ${uncountablePluralsMap[curr].note}`);
    }

    if ((curr === "don't" || curr === 'dont') && singularThirdPersons.includes(prev)) {
      addError(i, curr, "doesn't", `Ngôi thứ 3 số ít ("${prev}") phải dùng trợ động từ "doesn't".`);
    }

    const hasPrecedingAuxiliary =
      questionAuxiliaries.has(prevTwo) || questionAuxiliaries.has(prevThree);

    if (commonBaseVerbs.includes(curr) && !hasPrecedingAuxiliary) {
      if (singularThirdPersons.includes(prev)) {
        const correctForm = getThirdPersonForm(curr);
        addError(i, curr, correctForm, `Lỗi chia động từ ngôi thứ 3 số ít: Sau "${prev}", động từ "${curr}" phải thêm -s/-es thành "${correctForm}".`);
      } else if (singularThirdPersons.includes(prevTwo) && adverbs.includes(prev)) {
        const correctForm = getThirdPersonForm(curr);
        addError(i, curr, correctForm, `Lỗi chia động từ ngôi thứ 3 số ít: Sau "${prevTwo} ${prev}", động từ "${curr}" phải chia thành "${correctForm}".`);
      }
    }

    if (curr === 'a' && next && vowels.includes(next[0]) && !['university', 'uniform', 'useful', 'user', 'european', 'one', 'once'].includes(next)) {
      addError(i, curr, 'an', `Trước từ bắt đầu bằng nguyên âm "${next}" phải dùng mạo từ "an".`);
    }
    if (curr === 'an' && next && !vowels.includes(next[0]) && !['hour', 'honest', 'honor', 'heir', 'mba', 'mp3'].includes(next)) {
      addError(i, curr, 'a', `Trước từ bắt đầu bằng phụ âm "${next}" phải dùng mạo từ "a".`);
    }

    if (!isFreeSpeechMode && targetCleanWords.length > 0 && !['i', 'you', 'we', 'they'].includes(prev)) {
      const expected3rd = getThirdPersonForm(curr);
      const expectedPast = curr.endsWith('e') ? `${curr}d` : `${curr}ed`;
      if (targetCleanWords.includes(expected3rd) && !targetCleanWords.includes(curr)) {
        addError(i, curr, expected3rd, `Phát âm thiếu âm cuối -s/-es: Câu mẫu là "${expected3rd}".`);
      } else if (targetCleanWords.includes(expectedPast) && !targetCleanWords.includes(curr)) {
        addError(i, curr, expectedPast, `Phát âm thiếu đuôi quá khứ -ed: Câu mẫu là "${expectedPast}".`);
      }
    }
  }

  // ✅ Bắt lỗi sai thì Quá khứ đơn khi câu/đoạn đang kể chuyện quá khứ (fix "I get up" -> "got")
  const hasPastContext =
    /\b(yesterday|last\s+(weekend|week|month|year|night|saturday|sunday)|ago|on\s+(saturday|sunday|monday|tuesday|wednesday|thursday|friday))\b/i.test(lowerTranscript)
    || spokenWords.some((w) => ['went', 'stayed', 'worked', 'played', 'watched', 'ran', 'ate', 'saw', 'did', 'got'].includes(w));

  const presentToPastMap: Record<string, string> = {
    get: 'got',
    go: 'went',
    watch: 'watched',
    play: 'played',
    stay: 'stayed',
    eat: 'ate',
    drink: 'drank',
    see: 'saw',
    buy: 'bought',
    make: 'made',
    take: 'took',
    come: 'came',
    meet: 'met',
    wake: 'woke',
    have: 'had',
    do: 'did',
  };

  if (hasPastContext) {
    for (let i = 0; i < spokenWords.length; i++) {
      const curr = spokenWords[i];
      const prev = i > 0 ? spokenWords[i - 1] : '';
      const isSubject = ['i', 'we', 'they', 'he', 'she', 'you'].includes(prev);
      const isInfinitiveContext = prev === 'to' || prev === 'can' || prev === 'will' || prev === 'could' || prev === 'should' || prev === 'would';
      if (isSubject && !isInfinitiveContext && presentToPastMap[curr]) {
        const pastForm = presentToPastMap[curr];
        addError(
          i,
          curr,
          pastForm,
          `Lỗi chia thì Quá khứ đơn: Đoạn nói đang kể sự việc đã qua, động từ "${curr}" phải chia thành "${pastForm}".`
        );
      }
    }
  }

  return errors;
}

// =========================================================================
// 🎓 MA TRẬN TIÊU CHÍ NGỮ PHÁP THEO CẤP ĐỘ CEFR (A1 -> C2)
// =========================================================================
function getCefrGrammarRubricInstruction(cefrLevel: string): string {
  switch (cefrLevel) {
    case 'A1':
    case 'A2':
      return `CEFR ${cefrLevel} Baseline:
- Score honestly across the FULL 40–98 spectrum (do NOT inflate mediocre answers to 95+).
- 90–98: Reserved ONLY for completely natural, error-free, idiomatic delivery with rich vocabulary.
- 78–89: Good, clear A2/B1 communication with minor repetitions or simple sentence patterns.
- 55–77: Noticeable grammar/word-choice slips or choppy delivery.`;
    case 'B1':
    case 'B2':
      return `CEFR ${cefrLevel} Baseline:
- Score honestly across the FULL 40–98 spectrum (do NOT inflate average answers to 95+).
- 90–98: Effortless C1/C2 fluency, varied complex clauses, natural connectors, zero grammar errors.
- 78–89: Solid B1/B2 performance with clear ideas and minor tense/preposition slips.
- 55–77: Basic repetitive structures, hesitation, or frequent grammatical errors.`;
    case 'C1':
    case 'C2':
    default:
      return `CEFR ${cefrLevel} Baseline:
- Evaluate syntactic flexibility, natural idiomatic phrasing, cohesion, and complex structures across the 40–98 spectrum.
- Reward both academic structures (Conditionals, Inversion, Passive, Relative Clauses) AND authentic native idiomatic fluency with 90–98.`;
  }
}

// =========================================================================
// 🤖 TẦNG 2: GỌI LLM ĐÁNH GIÁ ĐA NHÀ CUNG CẤP (XOAY VÒNG GROQ -> GEMINI FALLBACK)
// =========================================================================
async function callMultiProviderEvaluator(
  groqKeys: string[],
  geminiApiKey: string,
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number = 650
): Promise<any | null> {
  const groqModels = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
  for (const apiKey of groqKeys) {
    for (const modelName of groqModels) {
      try {
        const res = await fetchWithTimeout(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: modelName,
              temperature: 0.15,
              max_tokens: maxTokens,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
              ]
            })
          },
          12000
        );

        if (res.ok) {
          const data = await res.json();
          const rawContent = data.choices?.[0]?.message?.content || '{}';
          const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
        }

        if (res.status === 429 || res.status >= 500) {
          break;
        }
      } catch {
        break;
      }
    }
  }

  if (geminiApiKey) {
    const geminiModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    for (const gModel of geminiModels) {
      try {
        const gRes = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${gModel}:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }]
              },
              contents: [
                {
                  parts: [{ text: userPrompt }]
                }
              ],
              generationConfig: {
                temperature: 0.15,
                maxOutputTokens: maxTokens,
                responseMimeType: 'application/json'
              }
            })
          },
          14000
        );

        if (gRes.ok) {
          const gData = await gRes.json();
          const rawContent = gData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
        }
      } catch (gErr) {
        console.warn(`Gemini LLM (${gModel}) fallback error:`, gErr);
      }
    }
  }

  return null;
}

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
                   req.headers.get('x-real-ip') ||
                   'anonymous-client';

  const { allowed, remaining } = checkRateLimit(clientIp);
  if (!allowed) {
    return new Response(
      JSON.stringify({
        error: 'Too many requests',
        message: '⚠️ Hệ thống đang nhận quá nhiều bài nộp từ cùng một mạng. Vui lòng chờ vài giây rồi thử lại!'
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': '15',
          'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
          'X-RateLimit-Remaining': '0',
        }
      }
    );
  }

  try {
    const groqKeys = getGroqKeyPool();
    const geminiApiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (groqKeys.length === 0 && !geminiApiKey) {
      return new Response(
        JSON.stringify({ error: 'Chưa cấu hình GROQ_API_KEY / GROQ_API_KEYS hoặc GEMINI_API_KEY trên Vercel' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const formData: any = await req.formData();
    const audioFile = formData.get('audio') || formData.get('file');
    const targetPrompt = formData.get('prompt') || formData.get('targetSentence') || '';
    const stationType = (formData.get('stationType') || 'STATION_1').toUpperCase();
    const cefrLevel = (formData.get('level') || 'B2').toUpperCase();
    const studentCode = String(formData.get('studentCode') || formData.get('student_code') || '').trim();

    const quota = await checkAndConsumeStudentQuota(studentCode);
    if (!quota.allowed) {
      return new Response(
        JSON.stringify({
          error: 'QUOTA_EXCEEDED',
          upgradeRequired: true,
          message: quota.message,
          quota,
        }),
        { status: 402, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let studentPitchData: number[] = [];
    let referencePitchData: number[] = [];
    try {
      const spRaw = formData.get('studentPitch');
      const rpRaw = formData.get('referencePitch');
      if (spRaw && typeof spRaw === 'string') studentPitchData = JSON.parse(spRaw);
      if (rpRaw && typeof rpRaw === 'string') referencePitchData = JSON.parse(rpRaw);
    } catch {
      // bypass
    }

    if (!audioFile) {
      return new Response(
        JSON.stringify({ error: 'Không tìm thấy file âm thanh được gửi lên' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const fileSize = typeof audioFile.size === 'number' ? audioFile.size : 0;
    if (fileSize > 0 && fileSize < 500) {
      await logGradingTelemetryV2({
        studentCode,
        stationType,
        cefrLevel,
        audioSizeBytes: fileSize,
        score: 0,
        status: 'TOO_SHORT',
        errorMessage: 'Audio file < 500 bytes',
      });
      return new Response(
        JSON.stringify({
          score: 0,
          transcript: '(Tệp âm thanh quá ngắn)',
          feedback: '⚠️ Tệp âm thanh thu được quá ngắn hoặc rỗng. Vui lòng giữ micro và nói ít nhất 2–3 giây!',
          isWin: false,
          errorWords: [],
          wordAnalysis: [],
          phonemeAnalysis: null,
          antiCheatAudit: null,
          criteria: null,
          quota,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (fileSize > 8 * 1024 * 1024) {
      return new Response(
        JSON.stringify({ error: 'Dung lượng tệp âm thanh vượt quá giới hạn 8MB.' }),
        { status: 413, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const mimeType = audioFile.type && audioFile.type.startsWith('audio/') ? audioFile.type : 'audio/webm';
    let audioBase64 = '';
    if (geminiApiKey && typeof audioFile.arrayBuffer === 'function') {
      try {
        const buf = await audioFile.arrayBuffer();
        audioBase64 = arrayBufferToBase64(buf);
      } catch {
        audioBase64 = '';
      }
    }

    const sttMeta = await transcribeAudioWithFallback(audioFile, audioBase64, mimeType, groqKeys, geminiApiKey);
    const { transcript, avgLogprob, providerUsed } = sttMeta;

    if (!transcript) {
      void logGradingTelemetry({
        studentCode,
        stationType,
        cefrLevel,
        providerUsed,
        audioSizeBytes: fileSize,
        score: 0,
        status: 'EMPTY_STT',
        errorMessage: 'Không phát hiện giọng nói',
      });
      return new Response(
        JSON.stringify({
          score: 0,
          transcript: "(Không phát hiện giọng nói)",
          feedback: "❌ Không nhận diện được âm thanh phát âm! Vui lòng bấm làm lại và nói to, rõ ràng hơn.",
          isWin: false,
          errorWords: [],
          wordAnalysis: [],
          phonemeAnalysis: null,
          antiCheatAudit: null,
          criteria: null,
          provider: providerUsed,
          quota,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const normalizedLogprob = Math.max(-1.0, Math.min(0, avgLogprob));
    const acousticQualityBonus = Math.max(4, Math.min(18, Math.round((normalizedLogprob + 1.0) * 18)));

    let calculatedScore = 75;
    let feedback = '';

    const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9\s/']/g, '').trim();
    const cleanPrompt = normalize(
      targetPrompt.replace(/Please\s+read\s+aloud\s+clearly\s*:/gi, '')
    );
    let rawTranscript = normalize(transcript);

    const compoundFixes: Record<string, string> = {
      'samsung': 'sum sung',
      'some sung': 'sum sung',
      'sunsung': 'sun sung',
      'barefoot': 'bare foot',
      'bedroom': 'bed room',
      'sunflower': 'sun flower',
      'seashore': 'sea shore',
      'seashells': 'sea shells',
      'railway': 'rail way',
      "i've": 'i have',
      "it's": 'it is',
      "what'd": 'what did',
      "can't": 'can not',
      "you're": 'you are'
    };

    Object.keys(compoundFixes).forEach((key) => {
      if (rawTranscript.includes(key)) {
        rawTranscript = rawTranscript.replace(new RegExp(`\\b${key}\\b`, 'g'), compoundFixes[key]);
      }
    });

    const spokenWords = rawTranscript.split(/\s+/).filter(Boolean);

    const homophonesMap: Record<string, string[]> = {
      'bare': ['bear'], 'bear': ['bare'],
      'sum': ['some'], 'some': ['sum'],
      'sea': ['see'], 'see': ['sea'],
      'meat': ['meet'], 'meet': ['meat'],
      'sun': ['son'], 'son': ['sun'],
      'wear': ['where'], 'where': ['wear'],
      'pair': ['pear'], 'pear': ['pair'],
      'right': ['write'], 'write': ['right'],
      'air': ['heir'], 'heir': ['air'],
      'buy': ['by', 'bye'], 'bye': ['buy', 'by'], 'by': ['buy', 'bye'],
      'for': ['four'], 'four': ['for'],
      'to': ['too', 'two'], 'too': ['to', 'two'], 'two': ['to', 'too'],
      'one': ['won'], 'won': ['one'],
      'flour': ['flower'], 'flower': ['flour'],
      'peace': ['piece'], 'piece': ['peace'],
      'wait': ['weight'], 'weight': ['wait'],
      'break': ['brake'], 'brake': ['break']
    };

    const isWordSpoken = (target: string, spokenList: string[]) => {
      if (spokenList.includes(target)) return true;
      const equivalents = homophonesMap[target] || [];
      return equivalents.some(eq => spokenList.includes(eq));
    };

    const mergePhonemeErrorsIntoList = (
      baseList: DetectedGrammarError[],
      phonemeAudit: PhonemeAssessmentResult | null
    ): DetectedGrammarError[] => {
      const merged = [...baseList];
      if (phonemeAudit && phonemeAudit.phonemeErrors.length > 0) {
        phonemeAudit.phonemeErrors.forEach((pErr) => {
          const cleanTok = pErr.word.toLowerCase().replace(/[^a-z0-9']/g, '');
          const foundIdx = spokenWords.findIndex(
            (w, idx) => w === cleanTok && !merged.some((e) => e.wordIndex === idx)
          );
          if (foundIdx !== -1) {
            merged.push({
              wordIndex: foundIdx,
              word: spokenWords[foundIdx],
              correction: `${pErr.word} ${pErr.expectedIpa}`,
              reason: `Lỗi âm vị (${pErr.issueType}): ${pErr.reasonVi}`
            });
          }
        });
      }
      return merged;
    };

    // =========================================================================
    // 🎯 NHÁNH 1: TRẠM 1 - PRONUNCIATION LAB & PART 1 ĐỌC THÀNH TIẾNG
    // =========================================================================
    if (stationType === 'STATION_1' && targetPrompt) {
      const phonemeAudit = await analyzePhonemeLevelFromAudio(
        audioBase64,
        mimeType,
        transcript,
        targetPrompt,
        cefrLevel,
        geminiApiKey,
        false
      );
      const isMinimalPairDrill = cleanPrompt.includes('/');

      if (isMinimalPairDrill) {
        const pairWords = cleanPrompt.split('/').map((w: string) => w.trim()).filter(Boolean);
        const [wordA, wordB] = pairWords;

        const detectedTrap = detectPhoneticTrap(wordA, wordB, spokenWords, rawTranscript);

        const countWordA = spokenWords.filter(w => w === wordA).length;
        const countWordB = spokenWords.filter(w => w === wordB).length;
        const isDuplicateWordTrap = (countWordA >= 2 && countWordB === 0) || (countWordB >= 2 && countWordA === 0);

        if (detectedTrap) {
          calculatedScore = Math.min(detectedTrap.scoreCap, Math.max(45, 50 + acousticQualityBonus));
          feedback = detectedTrap.feedbackVi;
        } else if (isDuplicateWordTrap) {
          calculatedScore = 55;
          const repeatedWord = countWordA >= 2 ? wordA : wordB;
          const missingWord = countWordA >= 2 ? wordB : wordA;
          feedback = `⚠️ Bạn vừa phát âm từ "${repeatedWord}" 2 lần! Hãy chú ý khẩu hình: từ "${missingWord}" cần sự phân biệt rõ ràng về khẩu hình khuôn miệng. Hãy nghe lại âm mẫu và thử lại!`;
        } else {
          const spokeWordA = isWordSpoken(wordA, spokenWords);
          const spokeWordB = isWordSpoken(wordB, spokenWords);

          if (spokeWordA && spokeWordB) {
            calculatedScore = Math.min(98, 86 + Math.round(acousticQualityBonus * 0.65));
            feedback = `🌟 Xuất sắc! Bạn đã phát âm phân biệt rất rõ cả cặp từ "${wordA}" và "${wordB}".`;
          } else if (spokeWordA || spokeWordB) {
            const matchedWord = spokeWordA ? wordA : wordB;
            calculatedScore = Math.min(86, Math.max(70, 72 + Math.round(acousticQualityBonus * 0.7)));
            feedback = `👍 Bạn đã phát âm tốt từ "${matchedWord}". (Mẹo: Thử đọc cả cặp "${wordA} - ${wordB}" để đạt điểm tối đa nhé!)`;
          } else {
            calculatedScore = Math.max(20, Math.round(acousticQualityBonus * 2));
            feedback = `❌ Chưa nhận diện đúng cặp từ mục tiêu. AI nghe thành: "${transcript}".`;
          }
        }
      } else {
        const targetWords = cleanPrompt.replace(/\//g, ' ').split(/\s+/).filter(Boolean);
        let matchedCount = 0;
        targetWords.forEach((w: string) => {
          if (isWordSpoken(w, spokenWords)) matchedCount++;
        });

        const ratio = targetWords.length > 0 ? (matchedCount / targetWords.length) : 0;
        if (ratio === 0) {
          calculatedScore = Math.max(20, acousticQualityBonus * 2);
          feedback = `❌ Phát âm chưa đúng câu mẫu. AI nghe được: "${transcript}".`;
        } else {
          const lexicalPron = Math.min(98, Math.round(ratio * 84 + acousticQualityBonus * 0.8));
          calculatedScore = phonemeAudit
            ? Math.round(lexicalPron * 0.45 + phonemeAudit.phonemeAccuracyScore * 0.55)
            : lexicalPron;
          if (ratio >= 0.95 && (!phonemeAudit || phonemeAudit.phonemeErrors.length === 0) && (phonemeAudit?.phonemeAccuracyScore ?? 0) >= 90) {
            calculatedScore = Math.max(calculatedScore, 92);
          }
          feedback = `Phát âm chuẩn xác ${matchedCount}/${targetWords.length} từ mục tiêu.` +
            (phonemeAudit?.ipaFeedbackSummary ? ` ${phonemeAudit.ipaFeedbackSummary}` : '');
        }
      }

      const s1Errors = mergePhonemeErrorsIntoList([], phonemeAudit);
      void logGradingTelemetry({
        studentCode,
        stationType,
        cefrLevel,
        providerUsed,
        audioSizeBytes: fileSize,
        durationSec: sttMeta.durationSec,
        wordCount: spokenWords.length,
        avgLogprob: sttMeta.avgLogprob,
        score: calculatedScore,
        errorCount: s1Errors.length,
        transcript,
        errorWords: s1Errors,
        feedback,
        status: 'OK',
      });

      return new Response(
        JSON.stringify({
          score: calculatedScore,
          transcript: transcript,
          feedback: feedback,
          isWin: calculatedScore >= 70,
          errorWords: s1Errors,
          wordAnalysis: buildWordAnalysisArray(transcript, s1Errors),
          phonemeAnalysis: phonemeAudit,
          antiCheatAudit: {
            isScriptedReadingSuspected: false,
            scriptedConfidence: 0,
            detectedCues: [],
            scriptedReadingReason: '',
          },
          provider: providerUsed,
          quota,
          criteria: {
            pronunciation: calculatedScore,
            intonation: Math.min(97, Math.max(65, calculatedScore - 2)),
            vocabulary: Math.max(82, calculatedScore),
            grammar: Math.max(85, calculatedScore),
            fluency: Math.min(97, Math.max(65, calculatedScore - 2)),
            content: Math.max(80, calculatedScore)
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
            'X-RateLimit-Remaining': String(remaining),
          },
        }
      );

    // =========================================================================
    // 👻 NHÁNH 2: TRẠM 3 - GHOST STATION (SHADOWING ECHO)
    // =========================================================================
    } else if (stationType === 'STATION_3') {
      const phonemeAudit = await analyzePhonemeLevelFromAudio(
        audioBase64,
        mimeType,
        transcript,
        targetPrompt,
        cefrLevel,
        geminiApiKey,
        false
      );
      const targetWords = cleanPrompt.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      let matchedCount = 0;
      targetWords.forEach((w: string) => {
        if (isWordSpoken(w, spokenWords)) matchedCount++;
      });

      const accuracyRatio = targetWords.length > 0 ? (matchedCount / targetWords.length) : 0;
      const prosodyResult = evaluateProsodyScore(
        studentPitchData,
        referencePitchData,
        undefined,
        phonemeAudit?.phonemeAccuracyScore ?? null,
        acousticQualityBonus
      );

      if (accuracyRatio === 0) {
        calculatedScore = Math.max(15, acousticQualityBonus);
        feedback = `❌ Chưa đuổi kịp ngữ điệu của Bóng Ma. AI nghe được: "${transcript}".`;
      } else if (accuracyRatio >= 0.85) {
        calculatedScore = Math.min(98, Math.round(accuracyRatio * 84 + acousticQualityBonus * 0.7));
        feedback = `🌟 Xuất sắc! Bạn đã bắt kịp nhịp điệu (${matchedCount}/${targetWords.length} từ). ${prosodyResult.feedback}`;
      } else if (accuracyRatio >= 0.6) {
        calculatedScore = Math.min(85, Math.round(accuracyRatio * 74 + acousticQualityBonus * 0.8));
        feedback = `👍 Khá tốt! Đã theo kịp đa số từ (${matchedCount}/${targetWords.length}). ${prosodyResult.feedback}`;
      } else {
        calculatedScore = Math.max(30, Math.round(accuracyRatio * 58 + acousticQualityBonus));
        feedback = `⚠️ Rớt nhịp khá nhiều (${matchedCount}/${targetWords.length} từ). Hãy dùng tính năng Cứu hộ Oasis để tập nối âm chậm nhé!`;
      }

      const prosodyBoost = prosodyResult.score;
      const s3LexicalPron = Math.min(98, Math.round(accuracyRatio * 86 + acousticQualityBonus * 0.7));
      const s3FinalPron = phonemeAudit
        ? Math.round(s3LexicalPron * 0.5 + phonemeAudit.phonemeAccuracyScore * 0.5)
        : s3LexicalPron;
      const s3Errors = mergePhonemeErrorsIntoList([], phonemeAudit);

      void logGradingTelemetry({
        studentCode,
        stationType,
        cefrLevel,
        providerUsed,
        audioSizeBytes: fileSize,
        durationSec: sttMeta.durationSec,
        wordCount: spokenWords.length,
        avgLogprob: sttMeta.avgLogprob,
        score: calculatedScore,
        errorCount: s3Errors.length,
        transcript,
        errorWords: s3Errors,
        feedback,
        status: 'OK',
      });

      return new Response(
        JSON.stringify({
          score: calculatedScore,
          transcript: transcript,
          feedback: feedback + (phonemeAudit?.ipaFeedbackSummary ? ` ${phonemeAudit.ipaFeedbackSummary}` : ''),
          isWin: calculatedScore >= 70,
          errorWords: s3Errors,
          wordAnalysis: buildWordAnalysisArray(transcript, s3Errors),
          phonemeAnalysis: phonemeAudit,
          antiCheatAudit: {
            isScriptedReadingSuspected: false,
            scriptedConfidence: 0,
            detectedCues: [],
            scriptedReadingReason: '',
          },
          provider: providerUsed,
          quota,
          criteria: {
            pronunciation: s3FinalPron,
            intonation: prosodyBoost,
            vocabulary: Math.max(78, Math.round(accuracyRatio * 92)),
            grammar: Math.max(80, Math.round(accuracyRatio * 94)),
            fluency: Math.min(98, Math.round((accuracyRatio * 0.6 + (prosodyBoost / 100) * 0.4) * 96)),
            content: Math.max(80, Math.round(accuracyRatio * 95))
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
            'X-RateLimit-Remaining': String(remaining),
          },
        }
      );

    // =========================================================================
    // ⚡ NHÁNH 3: TRẠM 4 - SPEAKING EXPRESS & LẬP LUẬN TÌNH HUỐNG
    // =========================================================================
    } else if (stationType === 'STATION_4') {
      const diagnostics = analyzeSpeechDiagnostics(spokenWords, targetPrompt, sttMeta, cefrLevel);
      const wordCount = diagnostics.netOriginalWordCount;

      if (wordCount < 3) {
        calculatedScore = Math.max(20, wordCount * 8);
        feedback = `⚠️ Phản hồi quá ngắn (${wordCount} từ tự diễn đạt thực nghĩa). Hãy đưa ra câu trả lời trực diện cho tình huống!`;
        return new Response(
          JSON.stringify({
            score: calculatedScore,
            transcript: transcript,
            feedback: feedback,
            isWin: false,
            errorWords: [],
            wordAnalysis: [],
            phonemeAnalysis: null,
            antiCheatAudit: null,
            provider: providerUsed,
            quota,
            criteria: { pronunciation: 30, intonation: 30, vocabulary: 30, grammar: 30, fluency: 30, content: 20 }
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const topicCheck = evaluateTopicRelevance(transcript, targetPrompt);
      const hasMainVerbS4 = hasSentenceMainVerb(diagnostics.effectiveWords);

      let errorWordsList: DetectedGrammarError[] = scanComprehensiveGrammarErrors(
        spokenWords,
        transcript.toLowerCase(),
        targetPrompt.toLowerCase(),
        true,
        []
      );
      const fragmentErrsS4 = detectSentenceFragments(transcript, spokenWords);
      fragmentErrsS4.forEach((fErr) => {
        if (!errorWordsList.some((e) => e.wordIndex === fErr.wordIndex)) {
          errorWordsList.push(fErr);
        }
      });

      let grammarScore = !hasMainVerbS4 ? 52 : 78;
      let vocabScore = Math.min(92, Math.round(diagnostics.ttrScore * 0.82 + diagnostics.academicConnectorCount * 3));
      let contentScore = topicCheck.relevanceScore;

      const [phonemeAudit, parsed] = await Promise.all([
        analyzePhonemeLevelFromAudio(audioBase64, mimeType, transcript, targetPrompt, cefrLevel, geminiApiKey, false),
        callMultiProviderEvaluator(
          groqKeys,
          geminiApiKey,
          `You are a strict, calibrated Cambridge/IELTS speaking examiner evaluating a speaker on a prompt.
${getCefrGrammarRubricInstruction(cefrLevel)}
CRITICAL CHECKS:
1. Evaluate semantic relevance against the prompt topic ("${targetPrompt}").
2. Avoid score inflation: reserve 90–98 strictly for rich, natural, error-free C1/C2 delivery; score solid B1/B2 answers in the 76–88 range.
3. Set "word" in "detected_errors" to the EXACT single offending word from the transcript (leave empty if none).
Return JSON ONLY:
{
  "vocab_score": number,
  "grammar_score": number,
  "content_score": number,
  "is_off_topic": boolean,
  "advanced_structures_used": ["string"],
  "detected_errors": [
    { "word": "exact_single_wrong_word", "correction": "better_word", "reason": "Lý do bằng tiếng Việt" }
  ],
  "feedback_vi": "Nhận xét sư phạm tiếng Việt sắc bén 1-2 câu"
}`,
          `Prompt: "${targetPrompt}"\nSpeaker (${wordCount} words, WPM: ${diagnostics.wpm ?? 'N/A'}): "${transcript}"`,
          480
        ),
      ]);

      const prosodyEval = evaluateProsodyScore(
        studentPitchData,
        referencePitchData,
        diagnostics,
        phonemeAudit?.phonemeAccuracyScore ?? null,
        acousticQualityBonus
      );
      const intonationScore = prosodyEval.score;

      let baseFluency = Math.min(94, Math.max(45, 62 + Math.min(26, Math.round(wordCount * 0.65))));
      if (diagnostics.wpm !== null) {
        if (diagnostics.wpm >= diagnostics.wpmBenchmark.idealLow && diagnostics.wpm <= diagnostics.wpmBenchmark.idealHigh) {
          baseFluency = Math.min(96, baseFluency + 5);
        } else if (diagnostics.isTooSlow) {
          baseFluency = Math.max(38, baseFluency - 14);
        }
      }
      if (diagnostics.hasLongPause) baseFluency = Math.max(38, baseFluency - 10);
      if (diagnostics.fillerCount + diagnostics.stutterCount >= 2) {
        baseFluency = Math.max(38, baseFluency - Math.min(16, (diagnostics.fillerCount + diagnostics.stutterCount) * 4));
      }

      let basePronunciation = Math.min(96, Math.max(62, 68 + Math.round(acousticQualityBonus * 1.1)));
      if (phonemeAudit) {
        basePronunciation = Math.round(basePronunciation * 0.35 + phonemeAudit.phonemeAccuracyScore * 0.65);
      }

      let dynamicFeedback = '';
      let isOffTopicFinal = topicCheck.isOffTopic;

      if (parsed) {
        if (typeof parsed.is_off_topic === 'boolean') isOffTopicFinal = parsed.is_off_topic;
        if (typeof parsed.vocab_score === 'number') {
          vocabScore = isOffTopicFinal ? Math.min(25, parsed.vocab_score) : Math.round(parsed.vocab_score * 0.72 + vocabScore * 0.28);
        }
        if (typeof parsed.grammar_score === 'number') grammarScore = parsed.grammar_score;
        if (typeof parsed.content_score === 'number') {
          contentScore = isOffTopicFinal ? Math.min(20, parsed.content_score) : parsed.content_score;
        }
        if (Array.isArray(parsed.detected_errors) && parsed.detected_errors.length > 0) {
          parsed.detected_errors.forEach((err: any) => {
            if (err.word && !errorWordsList.some(e => e.word.toLowerCase() === err.word.toLowerCase())) {
              errorWordsList.push(err);
            }
          });
        }
        if (parsed.feedback_vi && parsed.feedback_vi.length > 10) {
          dynamicFeedback = parsed.feedback_vi;
        }
      }

      const effectiveErrorPenalty = Math.min(30, Math.round((errorWordsList.length / Math.max(15, wordCount)) * 130));
      const finalGrammar = Math.max(38, grammarScore - effectiveErrorPenalty);
      const mergedDisplayErrors = mergePhonemeErrorsIntoList(errorWordsList, phonemeAudit);
      const finalPronunciation = mergedDisplayErrors.length > 0
        ? Math.max(48, basePronunciation - Math.min(18, Math.round((mergedDisplayErrors.length / Math.max(15, wordCount)) * 80)))
        : basePronunciation;

      calculatedScore = finalizeCalibratedScore(
        finalPronunciation * 0.24 +
        intonationScore * 0.18 +
        baseFluency * 0.16 +
        vocabScore * 0.14 +
        finalGrammar * 0.14 +
        contentScore * 0.14
      );

      if (isOffTopicFinal) {
        calculatedScore = Math.min(42, calculatedScore);
      } else if (diagnostics.isParroting) {
        calculatedScore = Math.min(40, calculatedScore);
      } else if (wordCount < 10 || !hasMainVerbS4) {
        calculatedScore = Math.min(45, calculatedScore);
      } else if (wordCount < 18) {
        calculatedScore = Math.min(58, calculatedScore);
      }

      if (!dynamicFeedback) {
        dynamicFeedback = calculatedScore >= 88
          ? `🌟 Diễn đạt trôi chảy, tự nhiên và lập luận chặt chẽ (${wordCount} từ).`
          : `👍 Phản hồi đạt yêu cầu [${cefrLevel}], hãy mở rộng thêm chi tiết và từ nối để nâng điểm số.`;
      }

      if (phonemeAudit?.ipaFeedbackSummary && !isOffTopicFinal) {
        dynamicFeedback = `${dynamicFeedback} 🔬 Âm vị IPA: ${phonemeAudit.ipaFeedbackSummary}`;
      }

      void logGradingTelemetry({
        studentCode,
        stationType,
        cefrLevel,
        providerUsed,
        audioSizeBytes: fileSize,
        durationSec: sttMeta.durationSec,
        wordCount,
        wpm: diagnostics.wpm,
        avgLogprob: sttMeta.avgLogprob,
        score: calculatedScore,
        isOffTopic: isOffTopicFinal,
        isParroting: diagnostics.isParroting,
        errorCount: mergedDisplayErrors.length,
        transcript,
        errorWords: mergedDisplayErrors,
        feedback: dynamicFeedback,
        status: 'OK',
      });

      return new Response(
        JSON.stringify({
          score: calculatedScore,
          transcript: transcript,
          feedback: dynamicFeedback,
          isWin: calculatedScore >= 70 && !isOffTopicFinal && !diagnostics.isParroting,
          isOffTopic: isOffTopicFinal,
          isParroting: diagnostics.isParroting,
          antiCheatAudit: {
            isScriptedReadingSuspected: false,
            scriptedConfidence: 0,
            detectedCues: [],
            scriptedReadingReason: '',
          },
          speechMetrics: {
            wpm: diagnostics.wpm,
            effectiveWordCount: wordCount,
            fillerCount: diagnostics.fillerCount,
            ttrScore: diagnostics.ttrScore,
          },
          errorWords: mergedDisplayErrors,
          wordAnalysis: buildWordAnalysisArray(transcript, mergedDisplayErrors),
          phonemeAnalysis: phonemeAudit,
          provider: providerUsed,
          quota,
          criteria: {
            pronunciation: finalPronunciation,
            intonation: intonationScore,
            vocabulary: vocabScore,
            grammar: finalGrammar,
            fluency: baseFluency,
            content: contentScore
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
            'X-RateLimit-Remaining': String(remaining),
          },
        }
      );

    // =========================================================================
    // 🎭 NHÁNH 4: TRẠM 2 (HỘI THOẠI ĐỌC MẪU HOẶC NÓI TỰ DO FREE_SPEECH)
    // =========================================================================
    } else {
      const diagnostics = analyzeSpeechDiagnostics(spokenWords, targetPrompt, sttMeta, cefrLevel);
      const wordCount = diagnostics.netOriginalWordCount;

      if (wordCount < 4) {
        calculatedScore = Math.max(15, wordCount * 6);
        feedback = `⚠️ Phần câu trả lời tự diễn đạt quá ngắn (${wordCount} từ thực nghĩa). Hãy triển khai đầy đủ câu trả lời!`;
        return new Response(
          JSON.stringify({
            score: calculatedScore,
            transcript: transcript,
            feedback: feedback,
            isWin: false,
            errorWords: [],
            wordAnalysis: [],
            phonemeAnalysis: null,
            antiCheatAudit: null,
            provider: providerUsed,
            quota,
            criteria: { pronunciation: 30, intonation: 30, vocabulary: 30, grammar: 30, fluency: 30, content: 20 }
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const lowerTranscript = transcript.toLowerCase();
      const lowerPrompt = targetPrompt.toLowerCase();
      const isFreeSpeechMode = lowerPrompt.includes('mode: free_speech');

      if (!isFreeSpeechMode) {
        diagnostics.isParroting = false;
      }

      const targetCleanWords = !isFreeSpeechMode
        ? lowerPrompt
            .replace(/context\s*\(vi\)\s*:[^|]*/gi, ' ')
            .replace(/level\s*:\s*[a-c][1-2]/gi, ' ')
            .replace(/[^a-z0-9\s']/g, ' ')
            .split(/\s+/)
            .filter(Boolean)
        : [];

      let readAloudMatchRatio = 1;
      if (!isFreeSpeechMode && targetCleanWords.length >= 6) {
        let matchedTargetCount = 0;
        targetCleanWords.forEach((tw) => {
          if (isWordSpoken(tw, spokenWords)) matchedTargetCount++;
        });
        readAloudMatchRatio = matchedTargetCount / targetCleanWords.length;
      }

      const topicCheck = evaluateTopicRelevance(transcript, targetPrompt);

      let errorWordsList: DetectedGrammarError[] = scanComprehensiveGrammarErrors(
        spokenWords,
        lowerTranscript,
        lowerPrompt,
        isFreeSpeechMode,
        targetCleanWords
      );

      const fragmentErrsSolo = detectSentenceFragments(transcript, spokenWords);
      fragmentErrsSolo.forEach((fErr) => {
        if (!errorWordsList.some((e) => e.wordIndex === fErr.wordIndex)) {
          errorWordsList.push(fErr);
        }
      });

      let dynamicFeedback = '';
      let advancedStructuresUsed: string[] = [];
      let isCompletelyOffTopic = isFreeSpeechMode ? topicCheck.isOffTopic : false;

      const hasMainVerb = hasSentenceMainVerb(diagnostics.effectiveWords);
      const hasNoErrors = errorWordsList.length === 0;
      const proportionalGrammarDeduction = Math.min(35, Math.round((errorWordsList.length / Math.max(12, wordCount)) * 145));
      const targetFullWords = diagnostics.wpmBenchmark.targetMinWords;
      const targetMinWords = Math.max(18, Math.round(targetFullWords * 0.55));
      const cefrCompleteness = Math.min(1.15, wordCount / targetFullWords);

      let baseGrammar: number;
      let baseVocab: number;
      let baseContent: number;
      let baseFluency: number;

      if (isCompletelyOffTopic || diagnostics.isParroting) {
        baseContent = 20;
        baseVocab = 25;
        baseGrammar = hasNoErrors ? 82 : Math.max(45, 76 - proportionalGrammarDeduction);
        baseFluency = Math.min(86, Math.max(45, 55 + Math.min(25, Math.floor(wordCount / 2))));
      } else if (!isFreeSpeechMode) {
        const fidelityScore = Math.max(35, Math.min(97, Math.round(readAloudMatchRatio * 96)));
        baseContent = fidelityScore;
        baseVocab = Math.max(50, Math.min(96, fidelityScore));
        baseGrammar = hasNoErrors
          ? Math.max(55, Math.min(97, fidelityScore))
          : Math.max(42, fidelityScore - proportionalGrammarDeduction);
        baseFluency = Math.max(50, Math.min(95, Math.round(68 + cefrCompleteness * 20)));
      } else if (wordCount < 10 || !hasMainVerb) {
        baseContent = Math.min(35, wordCount * 3);
        baseVocab = Math.min(40, wordCount * 4);
        baseFluency = Math.min(38, wordCount * 3);
        baseGrammar = !hasMainVerb ? 48 : (hasNoErrors ? 64 : Math.max(30, 55 - proportionalGrammarDeduction));
      } else if (wordCount < targetMinWords) {
        const shortRatio = wordCount / targetMinWords;
        baseContent = Math.round(50 + shortRatio * 18);
        baseVocab = Math.min(72, Math.round(diagnostics.ttrScore * 0.58 + shortRatio * 16));
        baseFluency = Math.round(52 + shortRatio * 18);
        baseGrammar = hasNoErrors ? Math.round(65 + shortRatio * 12) : Math.max(42, 62 - proportionalGrammarDeduction);
      } else {
        const depthBonus = Math.min(13, Math.round(cefrCompleteness * 11));
        const connectorBonus = Math.min(5, diagnostics.academicConnectorCount * 2);

        baseContent = hasNoErrors
          ? Math.min(95, Math.max(topicCheck.relevanceScore, 76 + depthBonus + connectorBonus))
          : Math.max(58, Math.min(84, topicCheck.relevanceScore + Math.round(depthBonus * 0.4) - errorWordsList.length * 4));

        baseGrammar = hasNoErrors
          ? Math.min(95, 78 + depthBonus + Math.min(4, diagnostics.academicConnectorCount * 2))
          : Math.max(45, 78 - proportionalGrammarDeduction);

        baseVocab = Math.min(94, Math.max(68, Math.round(diagnostics.ttrScore * 0.82 + connectorBonus + Math.min(8, depthBonus * 0.5))));
        baseFluency = Math.min(95, Math.max(70, 72 + depthBonus + connectorBonus));
      }

      if (diagnostics.wpm !== null) {
        if (diagnostics.wpm >= diagnostics.wpmBenchmark.idealLow && diagnostics.wpm <= diagnostics.wpmBenchmark.idealHigh && wordCount >= 18) {
          baseFluency = Math.min(97, baseFluency + 4);
        } else if (diagnostics.isTooSlow) {
          baseFluency = Math.max(36, baseFluency - 14);
        }
      }
      if (diagnostics.hasLongPause) baseFluency = Math.max(38, baseFluency - 10);
      if (diagnostics.fillerCount + diagnostics.stutterCount >= 2) {
        baseFluency = Math.max(38, baseFluency - Math.min(15, (diagnostics.fillerCount + diagnostics.stutterCount) * 3));
      }

      const [phonemeAudit, parsed] = await Promise.all([
        analyzePhonemeLevelFromAudio(audioBase64, mimeType, transcript, targetPrompt, cefrLevel, geminiApiKey, isFreeSpeechMode),
        callMultiProviderEvaluator(
          groqKeys,
          geminiApiKey,
          `You are a strict, calibrated Cambridge & IELTS Speaking Examiner evaluating a speaker.
Target Prompt/Context: "${targetPrompt}".

${getCefrGrammarRubricInstruction(cefrLevel)}

CRITICAL EVALUATION RULES (ANTI-INFLATION):
1. Evaluate semantic relevance, naturalness, and clarity against the prompt.
2. FULL DYNAMIC SCORING SPECTRUM (40–98) — DO NOT INFLATE AVERAGE OR SHORT ANSWERS:
   - Native / C1–C2 fluent response (effortless phrasing, zero grammar errors, rich vocabulary, natural rhythm): 90–98.
   - Strong B2 response (clear structure, good vocabulary, minor slips): 80–89.
   - Solid B1 / A2 response (complete ideas, simple structures, limited connectors): 68–79.
   - Very brief / single-sentence / fragmented / error-heavy response: 40–62.
3. Set "word" in "detected_errors" to the EXACT SINGLE offending word from the transcript (leave empty if none).

Return JSON ONLY:
{
  "vocab_score": number,
  "grammar_score": number,
  "content_score": number,
  "is_off_topic": boolean,
  "advanced_structures_used": ["string"],
  "detected_errors": [
    { "word": "exact_single_wrong_word_from_transcript", "correction": "correct_form", "reason": "Giải thích bằng tiếng Việt" }
  ],
  "feedback_vi": "Nhận xét tiếng Việt cá nhân hóa 1-2 câu"
}`,
          `Baseline Level: ${cefrLevel}\nMode: ${isFreeSpeechMode ? 'FREE_SPEECH' : 'READ_ALOUD_DIALOGUE'}\nScenario: "${targetPrompt || 'General speaking context'}"\nSpeaker verbatim transcript (${wordCount} words, WPM: ${diagnostics.wpm ?? 'N/A'}, TTR: ${diagnostics.ttrScore}%): "${transcript}"`,
          650
        ),
      ]);

      const antiCheatAudit = isFreeSpeechMode
        ? resolveCombinedAntiCheatAudit(phonemeAudit, diagnostics)
        : {
            isScriptedReadingSuspected: false,
            scriptedConfidence: 0,
            detectedCues: [],
            scriptedReadingReason: '',
          };

      const prosodyEval = evaluateProsodyScore(
        studentPitchData,
        referencePitchData,
        diagnostics,
        phonemeAudit?.phonemeAccuracyScore ?? null,
        acousticQualityBonus
      );
      const intonationScore = prosodyEval.score;

      let pronunciationScore = hasNoErrors
        ? Math.min(95, Math.max(66, 68 + Math.round(acousticQualityBonus * 1.15)))
        : Math.max(50, 68 + acousticQualityBonus - Math.min(18, Math.round((errorWordsList.length / Math.max(12, wordCount)) * 80)));

      if (!isFreeSpeechMode && targetCleanWords.length >= 6) {
        const readPron = Math.round(readAloudMatchRatio * 94);
        pronunciationScore = Math.round(pronunciationScore * 0.4 + readPron * 0.6);
      }
      if (phonemeAudit) {
        pronunciationScore = Math.round(pronunciationScore * 0.35 + phonemeAudit.phonemeAccuracyScore * 0.65);
      }

      let grammarScore = baseGrammar;
      let vocabScore = baseVocab;
      let contentScore = baseContent;
      let fluencyScore = baseFluency;

      if (parsed && isFreeSpeechMode) {
        if (typeof parsed.is_off_topic === 'boolean') isCompletelyOffTopic = parsed.is_off_topic;
        if (typeof parsed.content_score === 'number') {
          contentScore = (isCompletelyOffTopic || diagnostics.isParroting)
            ? Math.min(20, parsed.content_score)
            : Math.round(parsed.content_score * 0.65 + baseContent * 0.35);
        }
        if (typeof parsed.grammar_score === 'number') {
          grammarScore = (errorWordsList.length === 0 && hasMainVerb && wordCount >= 15)
            ? Math.round(parsed.grammar_score * 0.65 + baseGrammar * 0.35)
            : Math.min(parsed.grammar_score, baseGrammar);
        }
        if (typeof parsed.vocab_score === 'number') {
          vocabScore = (isCompletelyOffTopic || diagnostics.isParroting)
            ? Math.min(25, parsed.vocab_score)
            : Math.round(parsed.vocab_score * 0.65 + baseVocab * 0.35);
        }
        if (Array.isArray(parsed.advanced_structures_used)) {
          advancedStructuresUsed = parsed.advanced_structures_used.filter((s: any) => typeof s === 'string' && s.trim().length > 0);
        }

        if (Array.isArray(parsed.detected_errors) && parsed.detected_errors.length > 0) {
          parsed.detected_errors.forEach((err: any) => {
            if (err.word) {
              const singleTok = String(err.word).trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9']/g, '');
              const foundIdx = spokenWords.findIndex(
                (w, idx) => w === singleTok && !errorWordsList.some((e) => e.wordIndex === idx)
              );
              if (foundIdx !== -1) {
                errorWordsList.push({
                  wordIndex: foundIdx,
                  word: spokenWords[foundIdx],
                  correction: err.correction || '',
                  reason: err.reason || 'Lỗi ngữ pháp / phát âm từ khóa.'
                });
              }
            }
          });
        }

        if (parsed.feedback_vi && parsed.feedback_vi.length > 15) {
          dynamicFeedback = parsed.feedback_vi;
        }
      }

      if (antiCheatAudit.isScriptedReadingSuspected) {
        fluencyScore = Math.max(40, fluencyScore - 18);
        contentScore = Math.max(40, contentScore - 16);
      }

      const cappedGrammar = errorWordsList.length > 0
        ? Math.min(grammarScore, Math.max(42, 84 - proportionalGrammarDeduction))
        : grammarScore;

      const mergedDisplayErrors = mergePhonemeErrorsIntoList(errorWordsList, phonemeAudit);
      const cappedPronunciation = mergedDisplayErrors.length > 0
        ? Math.min(pronunciationScore, Math.max(48, 86 - Math.min(18, Math.round((mergedDisplayErrors.length / Math.max(12, wordCount)) * 80))))
        : pronunciationScore;

      calculatedScore = finalizeCalibratedScore(
        cappedPronunciation * 0.24 +
        intonationScore * 0.18 +
        fluencyScore * 0.16 +
        vocabScore * 0.14 +
        cappedGrammar * 0.14 +
        contentScore * 0.14
      );

      if (isCompletelyOffTopic) {
        calculatedScore = Math.min(42, calculatedScore);
      } else if (diagnostics.isParroting) {
        calculatedScore = Math.min(40, calculatedScore);
      } else if (isFreeSpeechMode && (wordCount < 10 || !hasMainVerb)) {
        calculatedScore = Math.min(45, calculatedScore);
      } else if (isFreeSpeechMode && wordCount < 18) {
        calculatedScore = Math.min(58, calculatedScore);
      } else if (isFreeSpeechMode && wordCount < 28) {
        calculatedScore = Math.min(68, calculatedScore);
      }

      if (!dynamicFeedback) {
        if (!isFreeSpeechMode) {
          const pct = Math.round(readAloudMatchRatio * 100);
          dynamicFeedback = calculatedScore >= 88
            ? `🌟 Đọc mẫu chuẩn xác (${pct}% từ khớp văn bản), phát âm rõ ràng và ngữ điệu tự nhiên.`
            : `👍 Hoàn thành bài đọc mẫu (${pct}% từ khớp văn bản). Chú ý phát âm rõ âm cuối và ngắt nghỉ đúng nhịp để đạt điểm cao hơn!`;
        } else if (calculatedScore >= 90) {
          dynamicFeedback = `🏆 Xuất sắc! Phát âm, ngữ điệu và diễn đạt đạt chuẩn C1–C2 / Native (${wordCount} từ).`;
        } else if (calculatedScore >= 80) {
          dynamicFeedback = `🌟 Khá giỏi! Diễn đạt tự nhiên (${wordCount} từ), bám sát chủ đề và phát âm rõ ràng.`;
        } else if (calculatedScore < 70 && wordCount < 28) {
          dynamicFeedback = `⚠️ Bài nói còn hơi ngắn (${wordCount} từ). Hãy mở rộng thêm 2–3 câu đầy đủ ý và từ nối để đạt chuẩn qua trạm nhé!`;
        } else {
          dynamicFeedback = `👍 Đạt chuẩn cơ bản [${cefrLevel}] (${wordCount} từ). Hãy mở rộng thêm ý và từ nối để nâng hạng nhé!`;
        }
      }

      if (phonemeAudit?.ipaFeedbackSummary && !isCompletelyOffTopic) {
        dynamicFeedback = `${dynamicFeedback} 🔬 Âm vị IPA: ${phonemeAudit.ipaFeedbackSummary}`;
      }

      if (antiCheatAudit.isScriptedReadingSuspected) {
        dynamicFeedback = `🚨 CẢNH BÁO ĐỌC VĂN BẢN SOẠN SẴN (${antiCheatAudit.scriptedConfidence}%): ${antiCheatAudit.scriptedReadingReason} | ${dynamicFeedback}`;
      }

      const wordAnalysis = buildWordAnalysisArray(transcript, mergedDisplayErrors);

      void logGradingTelemetry({
        studentCode,
        stationType,
        cefrLevel,
        providerUsed,
        audioSizeBytes: fileSize,
        durationSec: sttMeta.durationSec,
        wordCount,
        wpm: diagnostics.wpm,
        avgLogprob: sttMeta.avgLogprob,
        score: calculatedScore,
        isOffTopic: isCompletelyOffTopic,
        isParroting: diagnostics.isParroting,
        errorCount: mergedDisplayErrors.length,
        transcript,
        errorWords: mergedDisplayErrors,
        feedback: dynamicFeedback,
        status: 'OK',
      });

      return new Response(
        JSON.stringify({
          score: calculatedScore,
          transcript: transcript,
          feedback: dynamicFeedback,
          isWin: calculatedScore >= 70 && !isCompletelyOffTopic && !diagnostics.isParroting && !antiCheatAudit.isScriptedReadingSuspected,
          isOffTopic: isCompletelyOffTopic,
          isParroting: diagnostics.isParroting,
          antiCheatAudit,
          speechMetrics: {
            wpm: diagnostics.wpm,
            effectiveWordCount: wordCount,
            fillerCount: diagnostics.fillerCount,
            ttrScore: diagnostics.ttrScore,
          },
          errorWords: mergedDisplayErrors,
          wordAnalysis: wordAnalysis,
          phonemeAnalysis: phonemeAudit,
          advancedStructures: advancedStructuresUsed,
          provider: providerUsed,
          quota,
          criteria: {
            pronunciation: cappedPronunciation,
            intonation: intonationScore,
            vocabulary: vocabScore,
            grammar: cappedGrammar,
            fluency: fluencyScore,
            content: contentScore
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
            'X-RateLimit-Remaining': String(remaining),
          },
        }
      );
    }
  } catch (err: any) {
    void logGradingTelemetry({
      status: 'STT_ERROR',
      errorMessage: err?.message || 'Unknown error',
    });
    return new Response(
      JSON.stringify({ error: err.message || 'Lỗi xử lý chấm điểm Serverless' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}// =========================================================================
// 📊 MÃ PHỤ GHI LOG TELEMETRY V2 (CHẠY ĐÚNG TRÊN VERCEL EDGE RUNTIME)
// Hướng dẫn:
//   1. Dán toàn bộ đoạn này vào cuối file api/grade-audio.ts
//   2. Nhấn Ctrl + H:
//      - Find:    void logGradingTelemetry(
//      - Replace: await logGradingTelemetryV2(
// =========================================================================
export async function logGradingTelemetryV2(payload: GradingTelemetryPayload): Promise<void> {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
  const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!supabaseUrl || !supabaseKey) {
    console.error('[TelemetryV2] Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY');
    return;
  }

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/grading_telemetry_logs`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        app_source: payload.appSource || 'ACADEMY',
        student_code: payload.studentCode || null,
        station_type: payload.stationType || null,
        cefr_level: payload.cefrLevel || null,
        provider_used: payload.providerUsed || null,
        audio_size_bytes: payload.audioSizeBytes ?? null,
        duration_sec: payload.durationSec ?? null,
        word_count: payload.wordCount ?? null,
        wpm: payload.wpm ?? null,
        avg_logprob: payload.avgLogprob ?? null,
        score: payload.score ?? null,
        is_off_topic: Boolean(payload.isOffTopic),
        is_parroting: Boolean(payload.isParroting),
        error_count: payload.errorCount ?? 0,
        transcript: payload.transcript || null,
        error_words: payload.errorWords || [],
        feedback: payload.feedback || null,
        status: payload.status || 'OK',
        error_message: payload.errorMessage || null,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`[TelemetryV2] Supabase HTTP ${res.status}:`, errText);
    }
  } catch (err: any) {
    console.error('[TelemetryV2] Fetch error:', err?.message || err);
  }
}// =========================================================================
// 🎯 MÃ PHỤ: ĐỒNG BỘ TRỪ ĐIỂM TRỰC TIẾP VÀO 6 TIÊU CHÍ (KHÔNG CẮT TRẦN TỔNG)
// Cách dùng: Dán đoạn này vào cuối file api/grade-audio.ts
// =========================================================================
export interface SyncedCriteriaInput {
  pronunciation: number;
  intonation: number;
  fluency: number;
  vocab: number;
  grammar: number;
  content: number;
  wordCount: number;
  targetMinWords: number;
  hasMainVerb: boolean;
  isFreeSpeechMode: boolean;
  isOffTopic: boolean;
  isParroting: boolean;
}

export interface SyncedCriteriaOutput {
  score: number;
  criteria: {
    pronunciation: number;
    intonation: number;
    vocabulary: number;
    grammar: number;
    fluency: number;
    content: number;
  };
  penaltyNoteVi: string;
}

export function applySyncedCriteriaAndScore(input: SyncedCriteriaInput): SyncedCriteriaOutput {
  let finalContent = input.content;
  let finalFluency = input.fluency;
  let finalVocab = input.vocab;
  let penaltyNoteVi = '';

  if (input.isOffTopic) {
    finalContent = Math.min(25, finalContent);
    finalVocab = Math.min(35, finalVocab);
    penaltyNoteVi = '⚠️ Bài nói lệch chủ đề nên điểm Nội dung & Từ vựng đã được trừ tương ứng.';
  } else if (input.isParroting) {
    finalContent = Math.min(30, finalContent);
    finalVocab = Math.min(35, finalVocab);
    penaltyNoteVi = '⚠️ Bạn mới chỉ lặp lại đề bài nên điểm Nội dung & Từ vựng đã bị trừ.';
  } else if (input.isFreeSpeechMode) {
    if (input.wordCount < 8 || !input.hasMainVerb) {
      finalContent = Math.min(40, finalContent);
      finalFluency = Math.min(42, finalFluency);
      penaltyNoteVi = `⚠️ Câu quá ngắn (${input.wordCount} từ) hoặc thiếu động từ chính nên Nội dung & Trôi chảy bị trừ.`;
    } else if (input.wordCount < 15) {
      finalContent = Math.min(55, finalContent);
      finalFluency = Math.min(58, finalFluency);
      penaltyNoteVi = `⚠️ Bài nói còn rất ngắn (${input.wordCount} từ). Hãy mở rộng thêm 2–3 câu để nâng điểm Nội dung & Trôi chảy.`;
    } else if (input.wordCount < 20) {
      finalContent = Math.min(68, finalContent);
      finalFluency = Math.min(70, finalFluency);
      penaltyNoteVi = `⚠️ Bài nói hơi ngắn (${input.wordCount} từ). Cần thêm chi tiết và từ nối để đạt điểm tối đa.`;
    } else if (input.wordCount < input.targetMinWords) {
      // Ví dụ A2 nói 22 từ (gần đạt mốc) -> trừ nhẹ trực tiếp vào Content & Fluency cho hợp lý
      const shortPenalty = Math.round(((input.targetMinWords - input.wordCount) / input.targetMinWords) * 20);
      finalContent = Math.max(55, finalContent - shortPenalty);
      finalFluency = Math.max(60, finalFluency - Math.round(shortPenalty * 0.6));
      penaltyNoteVi = `Bài nói hơi ngắn (${input.wordCount}/${input.targetMinWords} từ khuyến nghị) nên đã trừ nhẹ điểm Nội dung & Trôi chảy.`;
    }
  }

  // Điểm tổng LUÔN tính thuần túy từ 6 tiêu chí hiển thị (khớp 100%)
  const score = finalizeCalibratedScore(
    input.pronunciation * 0.24 +
    input.intonation * 0.18 +
    finalFluency * 0.16 +
    finalVocab * 0.14 +
    input.grammar * 0.14 +
    finalContent * 0.14
  );

  return {
    score,
    criteria: {
      pronunciation: input.pronunciation,
      intonation: input.intonation,
      vocabulary: finalVocab,
      grammar: input.grammar,
      fluency: finalFluency,
      content: finalContent,
    },
    penaltyNoteVi,
  };
}