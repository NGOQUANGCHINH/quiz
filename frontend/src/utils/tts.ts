let currentAudio: HTMLAudioElement | null = null;
let sharedAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let playSessionId = 0;
let activeLoadTimer: number | null = null;

// Cache client-side cho audio đã tải:
// - Chế độ có backend /api/tts: lưu blob: URL trong RAM (phát lại ~5-15ms, tương thích iOS Safari)
// - Chế độ static host (GitHub Pages/Netlify/Vercel): lưu sẵn HTMLAudioElement đã preload
const BLOB_CACHE_MAX = 200;
const PRELOADED_AUDIO_MAX = 25;
const LOAD_TIMEOUT_MS = 1200;

const blobUrlCache = new Map<string, string>();
const inFlightBlobFetches = new Map<string, Promise<string | null>>();
const preloadedAudioCache = new Map<string, HTMLAudioElement>();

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
let proxyProbePromise: Promise<boolean> | null = null;

const probeTtsProxy = (): Promise<boolean> => {
  if (ttsProxyAvailable !== null) return Promise.resolve(ttsProxyAvailable);
  if (proxyProbePromise) return proxyProbePromise;
  if (typeof window === 'undefined') {
    ttsProxyAvailable = false;
    return Promise.resolve(false);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2000);

  proxyProbePromise = fetch('/api/tts?text=ok', {
    method: 'GET',
    signal: controller.signal
  })
    .then(res => {
      const ct = res.headers.get('content-type') || '';
      ttsProxyAvailable = res.ok && ct.includes('audio');
      return ttsProxyAvailable;
    })
    .catch(() => {
      ttsProxyAvailable = false;
      return false;
    })
    .finally(() => {
      window.clearTimeout(timer);
    });

  return proxyProbePromise;
};

// Kiểm tra sớm 1 lần khi tải trang (chỉ trên local/LAN) để không gây trễ bất đồng bộ lúc bấm nút
if (typeof window !== 'undefined' && ttsProxyAvailable === null) {
  probeTtsProxy();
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

  // Ưu tiên tuyệt đối giọng cục bộ (localService = true) để phát TỨC THÌ (~20ms),
  // tránh giọng cloud như "Google US English" trên Chrome hay bị trễ 2-4 giây hoặc treo.
  const localEn = voices.filter(
    v => v.localService && v.lang.toLowerCase().startsWith('en')
  );
  if (localEn.length > 0) {
    return (
      localEn.find(v =>
        /Samantha|Ava|Allison|Nicky|Alex|Daniel|Karen|Moira|Tessa|Aaron|Zira|David|Aria|Jenny|Guy/i.test(
          v.name
        )
      ) ||
      localEn.find(v => v.lang === 'en-US') ||
      localEn.find(v => v.lang.toLowerCase().startsWith('en-us')) ||
      localEn[0]
    );
  }

  return (
    voices.find(
      v =>
        (v.name.includes('Samantha') ||
          v.name.includes('Daniel') ||
          v.name.includes('Karen')) &&
        v.lang.toLowerCase().startsWith('en')
    ) ||
    voices.find(v => v.lang === 'en-US') ||
    voices.find(v => v.lang.toLowerCase().startsWith('en-us')) ||
    voices.find(v => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
};

const getDirectGoogleUrl = (speechText: string) =>
  `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(speechText)}`;

const getProxyUrl = (speechText: string) =>
  `/api/tts?text=${encodeURIComponent(speechText)}`;

const setBlobCache = (key: string, url: string) => {
  if (blobUrlCache.has(key)) {
    blobUrlCache.delete(key);
  } else if (blobUrlCache.size >= BLOB_CACHE_MAX) {
    const oldestKey = blobUrlCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldestUrl = blobUrlCache.get(oldestKey);
      blobUrlCache.delete(oldestKey);
      if (oldestUrl) {
        try {
          URL.revokeObjectURL(oldestUrl);
        } catch {
          // ignore
        }
      }
    }
  }
  blobUrlCache.set(key, url);
};

const setPreloadedAudioCache = (key: string, audio: HTMLAudioElement) => {
  if (preloadedAudioCache.has(key)) {
    preloadedAudioCache.delete(key);
  } else if (preloadedAudioCache.size >= PRELOADED_AUDIO_MAX) {
    const oldestKey = preloadedAudioCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldest = preloadedAudioCache.get(oldestKey);
      preloadedAudioCache.delete(oldestKey);
      if (oldest && oldest !== currentAudio) {
        oldest.pause();
        oldest.removeAttribute('src');
        oldest.load();
      }
    }
  }
  preloadedAudioCache.set(key, audio);
};

const fetchProxyBlobUrl = (speechText: string): Promise<string | null> => {
  const cached = blobUrlCache.get(speechText);
  if (cached) {
    // Refresh LRU
    blobUrlCache.delete(speechText);
    blobUrlCache.set(speechText, cached);
    return Promise.resolve(cached);
  }

  const existing = inFlightBlobFetches.get(speechText);
  if (existing) return existing;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3500);

  const promise = fetch(getProxyUrl(speechText), {
    method: 'GET',
    signal: controller.signal
  })
    .then(async res => {
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('audio')) return null;
      const blob = await res.blob();
      if (blob.size === 0) return null;
      const blobUrl = URL.createObjectURL(blob);
      setBlobCache(speechText, blobUrl);
      return blobUrl;
    })
    .catch(() => null)
    .finally(() => {
      window.clearTimeout(timer);
      inFlightBlobFetches.delete(speechText);
    });

  inFlightBlobFetches.set(speechText, promise);
  return promise;
};

const preloadDirectAudioElement = (speechText: string): HTMLAudioElement => {
  const existing = preloadedAudioCache.get(speechText);
  if (existing && !existing.error) {
    preloadedAudioCache.delete(speechText);
    preloadedAudioCache.set(speechText, existing);
    return existing;
  }

  const audio = new Audio();
  audio.setAttribute('playsinline', 'true');
  audio.setAttribute('webkit-playsinline', 'true');
  audio.preload = 'auto';
  audio.src = getDirectGoogleUrl(speechText);
  try {
    audio.load();
  } catch {
    // ignore
  }
  setPreloadedAudioCache(speechText, audio);
  return audio;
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
 * Tải trước âm thanh của một từ/câu vào RAM trước khi người dùng bấm nút loa
 * (khi mở câu hỏi mới hoặc rê chuột / chạm vào nút loa) -> bấm là phát TỨC THÌ (~10ms).
 */
export const preloadGoogleVoice = (text: string, form?: 'v1' | 'v2' | 'v3') => {
  if (typeof window === 'undefined' || !text) return;
  const speechText = getSpeechTextForVerb(text, form);
  if (!speechText || speechText.length > 180) return;

  if (ttsProxyAvailable === true) {
    if (!blobUrlCache.has(speechText) && !inFlightBlobFetches.has(speechText)) {
      void fetchProxyBlobUrl(speechText);
    }
    return;
  }

  if (ttsProxyAvailable === false) {
    if (!preloadedAudioCache.has(speechText)) {
      preloadDirectAudioElement(speechText);
    }
    return;
  }

  // Đang kiểm tra backend proxy lúc khởi chạy -> chờ kiểm tra xong rồi preload đúng chế độ
  probeTtsProxy().then(hasProxy => {
    if (hasProxy) {
      if (!blobUrlCache.has(speechText) && !inFlightBlobFetches.has(speechText)) {
        void fetchProxyBlobUrl(speechText);
      }
    } else if (!preloadedAudioCache.has(speechText)) {
      preloadDirectAudioElement(speechText);
    }
  });
};

/**
 * Tải trước danh sách nhiều từ theo thứ tự ưu tiên (tránh gửi dồn quá nhiều request cùng lúc)
 */
export const preloadGoogleVoices = (
  items: Array<{ text: string; form?: 'v1' | 'v2' | 'v3' }>
) => {
  if (typeof window === 'undefined' || items.length === 0) return;
  items.slice(0, 6).forEach((item, index) => {
    if (index === 0) {
      preloadGoogleVoice(item.text, item.form);
    } else {
      window.setTimeout(() => preloadGoogleVoice(item.text, item.form), index * 120);
    }
  });
};

/**
 * Tầng dự phòng: Web Speech API với giọng cục bộ (localService) phản hồi tức thì (~20ms)
 * Dùng khi offline, câu quá dài >180 ký tự, nguồn MP3 bị lỗi, hoặc mạng chậm vượt ngưỡng timeout.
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

const clearActiveLoadTimer = () => {
  if (activeLoadTimer !== null) {
    window.clearTimeout(activeLoadTimer);
    activeLoadTimer = null;
  }
};

const detachAudioHandlers = (audio: HTMLAudioElement) => {
  audio.onloadedmetadata = null;
  audio.onplay = null;
  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
};

/**
 * Phát âm tiếng Anh nhanh & ổn định trên cả máy tính lẫn điện thoại (iOS Safari, Chrome Mobile, Zalo/Messenger WebView):
 * - Tầng 0 (Tức thì ~10ms): Phát trực tiếp từ RAM cache (blob URL hoặc <audio> đã preload sẵn).
 * - Tầng 1 (Chính, chạy ĐỒNG BỘ ngay trong cú chạm để giữ user-gesture):
 *   Phát luồng audio/mpeg giọng Google Dịch qua `/api/tts` (local có cache backend) hoặc trực tiếp `translate.google.com`.
 * - Tầng 2 (Dự phòng nhanh): Nếu nguồn MP3 lỗi hoặc không kịp phát sau 1.2s, lập tức chuyển sang Web Speech API giọng cục bộ (~20ms) để người dùng không bao giờ phải chờ lâu.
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

  const cachedBlobUrl = blobUrlCache.get(speechText);
  const preloadedEl =
    !cachedBlobUrl && ttsProxyAvailable === false
      ? preloadedAudioCache.get(speechText)
      : undefined;

  const usePreloadedEl = !!(preloadedEl && !preloadedEl.error);
  const audio = usePreloadedEl ? preloadedEl : getSharedAudio();
  currentAudio = audio;

  const usingProxy = !cachedBlobUrl && !usePreloadedEl && ttsProxyAvailable !== false;
  const audioUrl = cachedBlobUrl
    ? cachedBlobUrl
    : usingProxy
      ? getProxyUrl(speechText)
      : getDirectGoogleUrl(speechText);

  let hasStartedPlaying = false;
  let fellBack = false;

  const triggerFallback = (markProxyUnavailable: boolean, allowSharedRetry: boolean = false) => {
    if (fellBack || hasStartedPlaying || sessionId !== playSessionId) return;
    fellBack = true;
    clearActiveLoadTimer();
    if (markProxyUnavailable && usingProxy) {
      ttsProxyAvailable = false;
    } else if (!markProxyUnavailable && usingProxy && !blobUrlCache.has(speechText)) {
      // Mạng vừa bị chậm vượt ngưỡng timeout -> vẫn tải ngầm vào cache để lần bấm sau tức thì
      void fetchProxyBlobUrl(speechText);
    }
    detachAudioHandlers(audio);
    try {
      audio.pause();
    } catch {
      // ignore
    }
    if (currentAudio === audio) currentAudio = null;

    // Chỉ thử lại bằng sharedAudio khi trình duyệt di động chặn autoplay trên preloaded element (NotAllowedError)
    if (allowSharedRetry && usePreloadedEl) {
      preloadedAudioCache.delete(speechText);
      const fallbackShared = getSharedAudio();
      currentAudio = fallbackShared;
      let sharedStarted = false;
      const startSharedFallback = () => {
        if (sessionId !== playSessionId || sharedStarted) return;
        clearActiveLoadTimer();
        detachAudioHandlers(fallbackShared);
        if (currentAudio === fallbackShared) currentAudio = null;
        speakWithWebSpeech(speechText, clampedRate, sessionId, onStart, onEnd);
      };
      fallbackShared.onplaying = () => {
        if (sessionId === playSessionId) {
          sharedStarted = true;
          clearActiveLoadTimer();
        }
      };
      fallbackShared.onended = () => {
        if (sessionId === playSessionId) {
          clearActiveLoadTimer();
          if (currentAudio === fallbackShared) currentAudio = null;
          onEnd?.();
        }
      };
      fallbackShared.onerror = startSharedFallback;
      fallbackShared.src = getDirectGoogleUrl(speechText);
      fallbackShared.defaultPlaybackRate = clampedRate;
      try {
        fallbackShared.playbackRate = clampedRate;
      } catch {
        // ignore
      }
      activeLoadTimer = window.setTimeout(startSharedFallback, LOAD_TIMEOUT_MS);
      const retryPromise = fallbackShared.play();
      if (retryPromise && typeof retryPromise.catch === 'function') {
        retryPromise.catch(startSharedFallback);
      }
      return;
    }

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

  audio.onplaying = () => {
    if (sessionId === playSessionId) {
      hasStartedPlaying = true;
      clearActiveLoadTimer();
      if (usingProxy) {
        ttsProxyAvailable = true;
      }
      try {
        audio.playbackRate = clampedRate;
      } catch {
        // ignore
      }
      // Sau khi phát qua proxy lần đầu thành công, lưu ngầm blob vào RAM để các lần sau tức thì (~10ms)
      if (usingProxy && !blobUrlCache.has(speechText)) {
        void fetchProxyBlobUrl(speechText);
      }
    }
  };

  audio.onended = () => {
    if (sessionId === playSessionId) {
      clearActiveLoadTimer();
      if (currentAudio === audio) currentAudio = null;
      onEnd?.();
    }
  };

  audio.onerror = () => triggerFallback(true, false);

  // Bật trạng thái phản hồi ngay lập tức khi người dùng chạm nút loa
  onStart?.();

  if (usePreloadedEl) {
    try {
      audio.currentTime = 0;
    } catch {
      // ignore if not seekable yet
    }
  } else {
    audio.src = audioUrl;
  }

  audio.defaultPlaybackRate = clampedRate;
  try {
    audio.playbackRate = clampedRate;
  } catch {
    // ignore
  }

  // Watchdog chống đơ mạng: nếu sau 1.2s vẫn chưa thực sự phát âm thanh -> chuyển ngay sang giọng cục bộ tức thì
  if (!cachedBlobUrl) {
    const startWatchdog = (ms: number) => {
      clearActiveLoadTimer();
      activeLoadTimer = window.setTimeout(() => {
        if (sessionId !== playSessionId || hasStartedPlaying) return;
        // Nếu dữ liệu đã tải về và đang giải mã frame đầu, chờ thêm tối đa 800ms tránh cắt ngang
        if (audio.readyState >= 2 && ms < 2000) {
          startWatchdog(2000);
          return;
        }
        triggerFallback(false, false);
      }, ms);
    };
    startWatchdog(LOAD_TIMEOUT_MS);
  }

  // Gọi play() ĐỒNG BỘ ngay trong click/tap để iOS Safari & Chrome Mobile cấp quyền phát âm thanh
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(err => {
      if (err && err.name === 'AbortError') return;
      triggerFallback(false, !!(err && err.name === 'NotAllowedError'));
    });
  }
};

export const stopAudio = () => {
  playSessionId++;
  clearActiveLoadTimer();
  if (currentAudio) {
    detachAudioHandlers(currentAudio);
    try {
      currentAudio.pause();
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  currentUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
};
