let currentAudio: HTMLAudioElement | null = null;

/**
 * Chuẩn hóa ngữ âm học cho Google Translate TTS đối với các từ có phát âm dị biệt giữa các dạng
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
 * Phát âm giọng chuẩn Google Dịch (Google Translate TTS)
 * URL: https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=...
 */
export const playGoogleVoice = (
  text: string, 
  rate: number = 1.0, 
  onStart?: () => void, 
  onEnd?: () => void,
  form?: 'v1' | 'v2' | 'v3'
) => {
  stopAudio();

  const speechText = getSpeechTextForVerb(text, form);

  const handleStart = () => {
    if (onStart) onStart();
  };

  const handleEnd = () => {
    if (onEnd) onEnd();
    if (currentAudio === audio) currentAudio = null;
  };

  // Ưu tiên 1: Gọi qua endpoint proxy /api/tts để lấy trực tiếp luồng audio/mpeg từ Google Translate
  // (tránh lỗi 404 khi trình duyệt tự động đính kèm Referer header)
  const proxyUrl = `/api/tts?text=${encodeURIComponent(speechText)}`;
  const directUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(speechText)}`;

  const audio = new Audio(proxyUrl);
  audio.playbackRate = rate;
  currentAudio = audio;

  audio.onplay = handleStart;
  audio.onended = handleEnd;

  const fallbackToDirectOrWebSpeech = async () => {
    try {
      // Thử gọi trực tiếp Google Translate bằng fetch với referrerPolicy 'no-referrer'
      const res = await fetch(directUrl, { referrerPolicy: 'no-referrer' });
      if (res.ok) {
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const directAudio = new Audio(blobUrl);
        directAudio.playbackRate = rate;
        currentAudio = directAudio;
        directAudio.onplay = handleStart;
        directAudio.onended = () => {
          handleEnd();
          URL.revokeObjectURL(blobUrl);
        };
        await directAudio.play();
        return;
      }
    } catch {
      // ignore
    }

    // Dự phòng cuối: Web Speech API với giọng Google trong trình duyệt
    if (!('speechSynthesis' in window)) {
      handleEnd();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.rate = rate;
    utterance.lang = 'en-US';

    const voices = window.speechSynthesis.getVoices();
    // Ưu tiên chọn giọng Google trong Chrome/Cốc Cốc
    const googleVoice = voices.find(v => (v.name.includes('Google') || v.name.includes('Natural')) && v.lang.startsWith('en')) ||
                        voices.find(v => v.lang.startsWith('en-US')) ||
                        voices.find(v => v.lang.startsWith('en'));
    if (googleVoice) {
      utterance.voice = googleVoice;
    }

    utterance.onstart = handleStart;
    utterance.onend = handleEnd;
    utterance.onerror = handleEnd;
    window.speechSynthesis.speak(utterance);
  };

  audio.onerror = () => {
    fallbackToDirectOrWebSpeech();
  };

  audio.play().catch(() => {
    fallbackToDirectOrWebSpeech();
  });
};

export const stopAudio = () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
