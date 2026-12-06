import express from 'express';
import cors from 'cors';
import quizRoutes from './routes/quizRoutes';
import progressRoutes from './routes/progressRoutes';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

import path from 'path';

app.use('/api/quizzes', quizRoutes);
app.use('/api/progress', progressRoutes);

// Chuẩn hóa ngữ âm học cho Google Translate TTS đối với các từ có phát âm dị biệt
function getSpeechTextForVerb(text: string): string {
  const trimmed = text.trim();
  const parts = trimmed.split(/[-–—,]/).map(p => p.trim()).filter(Boolean);
  if (parts.length === 3) {
    let [v1, v2, v3] = parts;
    // Động từ read: V1 là /riːd/ nhưng V2, V3 là /red/
    if (v1.toLowerCase() === 'read' && v2.toLowerCase() === 'read' && v3.toLowerCase() === 'read') {
      v2 = 'red';
      v3 = 'red';
    }
    // Động từ tear (xé rách): V1 phát âm là /teər/ (tare) thay vì /tɪər/ (nước mắt)
    if (v1.toLowerCase() === 'tear') {
      v1 = 'tare';
    }
    return `${v1}, ${v2}, ${v3}`.replace(/\//g, ' or ');
  }
  return trimmed.replace(/\s*-\s*/g, ', ').replace(/\//g, ' or ');
}

// Cache in-memory cho Google Translate TTS để phát lại tức thì (~1ms)
const TTS_CACHE_MAX = 500;
const ttsCache = new Map<string, Buffer>();
const ttsInFlight = new Map<string, Promise<Buffer>>();

function setTtsCache(key: string, buffer: Buffer) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= TTS_CACHE_MAX) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, buffer);
}

async function fetchGoogleTtsBuffer(cleanText: string): Promise<Buffer> {
  const cached = ttsCache.get(cleanText);
  if (cached) {
    // Refresh LRU order
    ttsCache.delete(cleanText);
    ttsCache.set(cleanText, cached);
    return cached;
  }

  const existing = ttsInFlight.get(cleanText);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(cleanText)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch(googleUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
        },
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`Google TTS HTTP ${response.status}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (buffer.length > 0) {
        setTtsCache(cleanText, buffer);
      }
      return buffer;
    } finally {
      clearTimeout(timer);
      ttsInFlight.delete(cleanText);
    }
  })();

  ttsInFlight.set(cleanText, promise);
  return promise;
}

// Google Translate Text-To-Speech Proxy
app.get('/api/tts', async (req, res) => {
  try {
    const text = req.query.text as string;
    if (!text) {
      res.status(400).send('No text provided');
      return;
    }
    const cleanText = getSpeechTextForVerb(text);
    const buffer = await fetchGoogleTtsBuffer(cleanText);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');

    const range = req.headers.range;
    if (range) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      if (match) {
        const total = buffer.length;
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
        if (start >= 0 && start <= end && start < total) {
          const chunk = buffer.subarray(start, end + 1);
          res.status(206);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
          res.setHeader('Content-Length', String(chunk.length));
          res.send(chunk);
          return;
        }
      }
    }

    res.setHeader('Content-Length', String(buffer.length));
    res.send(buffer);
  } catch (err: any) {
    res.status(502).send(err?.message || 'TTS Error');
  }
});

app.use('/img', express.static(path.join(__dirname, 'public/img')));
app.use('/img-csdl', express.static(path.join(__dirname, 'public/img-csdl')));

const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
app.use((req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Backend is running on http://localhost:${PORT}`);
  // Làm ấm kết nối & cache TTS ngầm khi khởi động
  fetchGoogleTtsBuffer('ok').catch(() => {});
});
