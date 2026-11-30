let currentAudio: HTMLAudioElement | null = null;

/**
 * Phát âm giọng chuẩn Google Dịch (Google Translate TTS)
 * URL: https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=...
 */
export const playGoogleVoice = (
  text: string, 
  rate: number = 1.0, 
  onStart?: () => void, 
  onEnd?: () => void
) => {
  stopAudio();

  // Chuẩn hóa văn bản: thay thế dấu gạch ngang hoặc dấu gạch chéo bằng dấu phẩy để Google Dịch ngắt nhịp tự nhiên
  // Ví dụ: "be - was/were - been" -> "be, was or were, been"
  const speechText = text
    .replace(/\s*-\s*/g, ', ')
    .replace(/\//g, ' or ')
    .trim();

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
