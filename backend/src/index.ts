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

// Google Translate Text-To-Speech Proxy
app.get('/api/tts', async (req, res) => {
  try {
    const text = req.query.text as string;
    if (!text) {
      res.status(400).send('No text provided');
      return;
    }
    const cleanText = getSpeechTextForVerb(text);
    const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(cleanText)}`;
    const response = await fetch(googleUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
      }
    });
    if (!response.ok) {
      res.status(response.status).send('Failed to fetch from Google');
      return;
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    res.status(500).send(err.message || 'TTS Error');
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
});
