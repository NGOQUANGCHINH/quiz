let currentAudio: HTMLAudioElement | null = null;

/**
 * Phát âm giọng Google Dịch với tùy chỉnh tốc độ đọc (0.75x, 1.0x, 1.25x...)
 */
export const playGoogleVoice = (
  text: string, 
  rate: number = 1.0, 
  onStart?: () => void, 
  onEnd?: () => void
) => {
  // Dừng phát âm thanh trước đó nếu đang chạy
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

  // 1. Dùng trực tiếp Google Translate TTS
  const googleTtsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(speechText)}&tl=en&client=tw-ob`;

  const audio = new Audio(googleTtsUrl);
  audio.playbackRate = rate;
  currentAudio = audio;

  audio.onplay = handleStart;
  audio.onended = handleEnd;

  const fallbackToWebSpeech = () => {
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

  const tryBackendProxyOrWebSpeech = () => {
    const proxyUrl = `http://localhost:3001/api/tts?text=${encodeURIComponent(speechText)}`;
    const proxyAudio = new Audio(proxyUrl);
    proxyAudio.playbackRate = rate;
    currentAudio = proxyAudio;
    proxyAudio.onplay = handleStart;
    proxyAudio.onended = handleEnd;
    proxyAudio.onerror = () => fallbackToWebSpeech();
    proxyAudio.play().catch(() => fallbackToWebSpeech());
  };

  audio.onerror = () => {
    tryBackendProxyOrWebSpeech();
  };

  audio.play().catch(() => {
    tryBackendProxyOrWebSpeech();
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
