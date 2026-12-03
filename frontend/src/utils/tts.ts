let currentAudio: HTMLAudioElement | null = null;
let sharedAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let playSessionId = 0;

// Xác định môi trường tĩnh (GitHub Pages / Netlify / Vercel...) không có backend /api/tts
const isStaticHost = (): boolean => {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return (
    host.endsWith('github.io') ||
    host.endsWith('netlify.app') ||
    host.endsWith('vercel.app') ||
    host.endsWith('pages.dev')
  );
};

// null = chưa kiểm tra, true = có backend /api/tts, false = không có
let ttsProxyAvailable: boolean | null = isStaticHost() ? false : null;

// Kiểm tra sớm 1 lần khi tải trang (chỉ trên local/LAN) để không gây trễ bất đồng bộ lúc bấm nút
if (typeof window !== 'undefined' && ttsProxyAvailable === null) {
  fetch('/api/tts?text=ok', { method: 'GET' })
    .then(res => {
      const ct = res.headers.get('content-type') || '';
      ttsProxyAvailable = res.ok && ct.includes('audio');
    })
    .catch(() => {
      ttsProxyAvailable = false;
    });
}

// Tải trước danh sách giọng đọc Web Speech API cho tầng dự phòng
const loadVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
};

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

// Khởi tạo sẵn 1 phần tử <audio playsinline> tái sử dụng để giữ quyền phát trên iOS Safari / Chrome Mobile / WebView
const getSharedAudio = (): HTMLAudioElement => {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.setAttribute('playsinline', 'true');
    sharedAudio.setAttribute('webkit-playsinline', 'true');
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
};

const pickEnglishVoice = (): SpeechSynthesisVoice | null => {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  return (
    voices.find(v => (v.name.includes('Google US English') || v.name.includes('Google UK English')) && v.lang.startsWith('en')) ||
    voices.find(v => (v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('Karen')) && v.lang.startsWith('en')) ||
    voices.find(v => (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Enhanced')) && v.lang.startsWith('en')) ||
    voices.find(v => v.lang === 'en-US') ||
    voices.find(v => v.lang.startsWith('en-US')) ||
    voices.find(v => v.lang.startsWith('en')) ||
    null
  );
};

/**
 * Chuẩn hóa ngữ âm học cho TTS đối với các từ có phát âm dị biệt giữa các dạng
 * (Ví dụ: 'read' V2/V3 đọc là 'red' /red/; 'tear' động từ xé đọc là 'tare' /teər/)
 */
export function getSpeechTextForVerb(text: string, form?: 'v1' | 'v2' | 'v3'): string {
  const trimmed = text.trim();

  // 1. Nếu phát âm riêng một dạng V1, V2 hoặc V3
  if (form === 'v2' || form === 'v3') {
    if (trimmed.toLowerCase() === 'read') return 'red';
  }
  if (form === 'v1') {
    if (trimmed.toLowerCase() === 'tear') return 'tare';
  }

  // 2. Nếu phát âm chuỗi "V1 - V2 - V3"
  const parts = trimmed.split(/[-–—,]/).map(p => p.trim()).filter(Boolean);
  if (parts.length === 3) {
    let [v1, v2, v3] = parts;
    // read - read - read -> read (/riːd/), red (/red/), red (/red/)
    if (v1.toLowerCase() === 'read' && v2.toLowerCase() === 'read' && v3.toLowerCase() === 'read') {
      v2 = 'red';
      v3 = 'red';
    }
    // tear - tore - torn -> tear đọc là /teər/ (tare)
    if (v1.toLowerCase() === 'tear') {
      v1 = 'tare';
    }
    return `${v1}, ${v2}, ${v3}`.replace(/\//g, ' or ');
  }

  // 3. Fallback mặc định
  return trimmed
    .replace(/\s*-\s*/g, ', ')
    .replace(/\//g, ' or ');
}

/**
 * Tầng dự phòng: Web Speech API (dùng khi offline, câu quá dài >180 ký tự, hoặc nguồn MP3 bị lỗi)
 */
const speakWithWebSpeech = (
  speechText: string,
  rate: number,
  sessionId: number,
  onStart?: () => void,
  onEnd?: () => void
) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;

  if (synth.speaking || synth.pending) {
    synth.cancel();
  }
  if (synth.paused) {
    synth.resume();
  }

  const utterance = new SpeechSynthesisUtterance(speechText);
  utterance.lang = 'en-US';
  utterance.rate = Math.min(Math.max(rate, 0.5), 2.0);
  utterance.volume = 1.0;

  const voice = pickEnglishVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || 'en-US';
  }

  currentUtterance = utterance;

  let finished = false;
  let safetyTimer: number | null = null;
  const finish = () => {
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (finished || sessionId !== playSessionId) return;
    finished = true;
    if (currentUtterance === utterance) currentUtterance = null;
    onEnd?.();
  };

  utterance.onstart = () => {
    if (sessionId === playSessionId) onStart?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;

  safetyTimer = window.setTimeout(
    finish,
    Math.max(3000, Math.round((speechText.length * 140) / Math.max(rate, 0.5)))
  );

  onStart?.();

  try {
    synth.speak(utterance);
    if (synth.paused) {
      synth.resume();
    }
  } catch {
    finish();
  }
};

/**
 * Phát âm tiếng Anh ổn định trên cả máy tính lẫn điện thoại (iOS Safari, Chrome Mobile, Zalo/Messenger WebView):
 * - Tầng 1 (chính, chạy ĐỒNG BỘ ngay trong cú chạm để giữ user-gesture):
 *   Phát luồng audio/mpeg giọng Google Dịch trực tiếp bằng thẻ <audio playsinline> tái sử dụng.
 *   + Local có backend: dùng `/api/tts?text=...`
 *   + GitHub Pages / Static: dùng thẳng `translate.google.com/translate_tts` (hoạt động nhờ `<meta name="referrer" content="no-referrer">` trong index.html, không bị 404 và không vướng CORS).
 * - Tầng 2 (dự phòng): Web Speech API khi câu quá dài (>180 ký tự) hoặc khi mất mạng / lỗi tải MP3.
 */
export const playGoogleVoice = (
  text: string,
  rate: number = 1.0,
  onStart?: () => void,
  onEnd?: () => void,
  form?: 'v1' | 'v2' | 'v3'
) => {
  stopAudio();

  const sessionId = ++playSessionId;
  const speechText = getSpeechTextForVerb(text, form);
  const clampedRate = Math.min(Math.max(rate, 0.5), 2.0);

  // Google Translate TTS giới hạn ~200 ký tự -> câu quá dài dùng Web Speech đồng bộ ngay
  if (!speechText || speechText.length > 180) {
    speakWithWebSpeech(speechText, clampedRate, sessionId, onStart, onEnd);
    return;
  }

  const audioUrl =
    ttsProxyAvailable === true
      ? `/api/tts?text=${encodeURIComponent(speechText)}`
      : `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(speechText)}`;

  const audio = getSharedAudio();
  currentAudio = audio;

  let fellBack = false;
  const triggerFallback = () => {
    if (fellBack || sessionId !== playSessionId) return;
    fellBack = true;
    if (ttsProxyAvailable === true) {
      ttsProxyAvailable = false;
    }
    if (currentAudio === audio) currentAudio = null;
    speakWithWebSpeech(speechText, clampedRate, sessionId, onStart, onEnd);
  };

  audio.onloadedmetadata = () => {
    if (sessionId === playSessionId) {
      try {
        audio.playbackRate = clampedRate;
      } catch {
        // ignore unsupported playbackRate on older mobile WebKit
      }
    }
  };

  audio.onplay = () => {
    if (sessionId === playSessionId) {
      try {
        audio.playbackRate = clampedRate;
      } catch {
        // ignore
      }
      onStart?.();
    }
  };

  audio.onended = () => {
    if (sessionId === playSessionId) {
      if (currentAudio === audio) currentAudio = null;
      onEnd?.();
    }
  };

  audio.onerror = triggerFallback;

  // Bật trạng thái phản hồi ngay lập tức khi người dùng chạm nút loa trên điện thoại
  onStart?.();

  audio.src = audioUrl;
  audio.defaultPlaybackRate = clampedRate;
  try {
    audio.playbackRate = clampedRate;
  } catch {
    // ignore
  }

  // Gọi play() ĐỒNG BỘ ngay trong click/tap để iOS Safari & Chrome Mobile cấp quyền phát âm thanh
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(triggerFallback);
  }
};

export const stopAudio = () => {
  playSessionId++;
  if (currentAudio) {
    currentAudio.onloadedmetadata = null;
    currentAudio.onplay = null;
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio = null;
  }
  currentUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
};
