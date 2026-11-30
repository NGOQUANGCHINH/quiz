import React, { useState } from 'react';
import { Volume2, Play, Sparkles, BookOpen, Search, CheckCircle, AlertTriangle } from 'lucide-react';
import { playGoogleVoice } from '../utils/tts';

interface Props {
  navigate: (page: string, params?: any) => void;
}

interface ExampleWord {
  base: string;
  word: string;
  ipa: string;
  meaning: string;
}

export default function PronunciationEdPage({ navigate }: Props) {
  const [activeSpeaking, setActiveSpeaking] = useState<string | null>(null);
  const [testInput, setTestInput] = useState('');

  const speak = (text: string) => {
    setActiveSpeaking(text);
    playGoogleVoice(
      text,
      1.0,
      () => setActiveSpeaking(text),
      () => setActiveSpeaking(null)
    );
  };

  // Dữ liệu Nhóm /t/: "Khi Sang Sông Phải Chờ Thu Phí"
  const groupT: { letter: string; sound: string; mnemonic: string; examples: ExampleWord[] }[] = [
    {
      letter: 'K',
      sound: '/k/',
      mnemonic: 'Khi',
      examples: [
        { base: 'look', word: 'looked', ipa: '/lʊkt/', meaning: 'đã nhìn' },
        { base: 'cook', word: 'cooked', ipa: '/kʊkt/', meaning: 'đã nấu ăn' },
        { base: 'book', word: 'booked', ipa: '/bʊkt/', meaning: 'đã đặt chỗ' },
        { base: 'ask', word: 'asked', ipa: '/æskt/', meaning: 'đã hỏi' },
        { base: 'like', word: 'liked', ipa: '/laɪkt/', meaning: 'đã thích' },
        { base: 'work', word: 'worked', ipa: '/wɜːkt/', meaning: 'đã làm việc' }
      ]
    },
    {
      letter: 'S / X',
      sound: '/s/, /ks/',
      mnemonic: 'Sang',
      examples: [
        { base: 'kiss', word: 'kissed', ipa: '/kɪst/', meaning: 'đã hôn' },
        { base: 'miss', word: 'missed', ipa: '/mɪst/', meaning: 'đã nhớ / lỡ' },
        { base: 'pass', word: 'passed', ipa: '/pæst/', meaning: 'đã vượt qua' },
        { base: 'fix', word: 'fixed', ipa: '/fɪkst/', meaning: 'đã sửa chữa' },
        { base: 'dance', word: 'danced', ipa: '/dænst/', meaning: 'đã khiêu vũ' },
        { base: 'promise', word: 'promised', ipa: '/ˈprɒmɪst/', meaning: 'đã hứa' }
      ]
    },
    {
      letter: 'Sh',
      sound: '/ʃ/',
      mnemonic: 'Sông',
      examples: [
        { base: 'wash', word: 'washed', ipa: '/wɒʃt/', meaning: 'đã giặt, rửa' },
        { base: 'wish', word: 'wished', ipa: '/wɪʃt/', meaning: 'đã ước' },
        { base: 'brush', word: 'brushed', ipa: '/brʌʃt/', meaning: 'đã chải' },
        { base: 'finish', word: 'finished', ipa: '/ˈfɪnɪʃt/', meaning: 'đã hoàn thành' },
        { base: 'push', word: 'pushed', ipa: '/pʊʃt/', meaning: 'đã đẩy' }
      ]
    },
    {
      letter: 'P',
      sound: '/p/',
      mnemonic: 'Phải',
      examples: [
        { base: 'stop', word: 'stopped', ipa: '/stɒpt/', meaning: 'đã dừng lại' },
        { base: 'help', word: 'helped', ipa: '/helpt/', meaning: 'đã giúp đỡ' },
        { base: 'hope', word: 'hoped', ipa: '/hoʊpt/', meaning: 'đã hy vọng' },
        { base: 'drop', word: 'dropped', ipa: '/drɒpt/', meaning: 'đã làm rơi' },
        { base: 'type', word: 'typed', ipa: '/taɪpt/', meaning: 'đã gõ phím' }
      ]
    },
    {
      letter: 'CH',
      sound: '/tʃ/',
      mnemonic: 'Chờ',
      examples: [
        { base: 'watch', word: 'watched', ipa: '/wɒtʃt/', meaning: 'đã xem' },
        { base: 'match', word: 'matched', ipa: '/mætʃt/', meaning: 'đã ghép cặp' },
        { base: 'touch', word: 'touched', ipa: '/tʌtʃt/', meaning: 'đã chạm' },
        { base: 'search', word: 'searched', ipa: '/sɜːtʃt/', meaning: 'đã tìm kiếm' }
      ]
    },
    {
      letter: 'TH',
      sound: '/θ/',
      mnemonic: 'Thu',
      examples: [
        { base: 'breath', word: 'breathed', ipa: '/breθt/', meaning: 'thổi hơi (vô thanh)' },
        { base: 'unearth', word: 'unearthed', ipa: '/ʌnˈɜːθt/', meaning: 'đã khai quật' }
      ]
    },
    {
      letter: 'F (GH, PH)',
      sound: '/f/',
      mnemonic: 'Phí',
      examples: [
        { base: 'laugh', word: 'laughed', ipa: '/lɑːft/', meaning: 'đã cười' },
        { base: 'cough', word: 'coughed', ipa: '/kɒft/', meaning: 'đã ho' },
        { base: 'sniff', word: 'sniffed', ipa: '/snɪft/', meaning: 'đã hít hà' }
      ]
    }
  ];

  // Dữ liệu Nhóm /ɪd/: "Tiền Đô" (T, D)
  const groupID: ExampleWord[] = [
    { base: 'want', word: 'wanted', ipa: '/ˈwɒntɪd/', meaning: 'đã muốn' },
    { base: 'need', word: 'needed', ipa: '/ˈniːdɪd/', meaning: 'đã cần' },
    { base: 'decide', word: 'decided', ipa: '/dɪˈsaɪdɪd/', meaning: 'đã quyết định' },
    { base: 'start', word: 'started', ipa: '/ˈstɑːtɪd/', meaning: 'đã bắt đầu' },
    { base: 'visit', word: 'visited', ipa: '/ˈvɪzɪtɪd/', meaning: 'đã thăm' },
    { base: 'invite', word: 'invited', ipa: '/ɪnˈvaɪtɪd/', meaning: 'đã mời' },
    { base: 'wait', word: 'waited', ipa: '/ˈweɪtɪd/', meaning: 'đã chờ đợi' },
    { base: 'end', word: 'ended', ipa: '/ˈendɪd/', meaning: 'đã kết thúc' },
    { base: 'plant', word: 'planted', ipa: '/ˈplɑːntɪd/', meaning: 'đã trồng' },
    { base: 'shout', word: 'shouted', ipa: '/ˈʃaʊtɪd/', meaning: 'đã hét lên' }
  ];

  // Dữ liệu Nhóm /d/: Các âm còn lại
  const groupD: ExampleWord[] = [
    { base: 'play', word: 'played', ipa: '/pleɪd/', meaning: 'đã chơi' },
    { base: 'clean', word: 'cleaned', ipa: '/kliːnd/', meaning: 'đã dọn dẹp' },
    { base: 'love', word: 'loved', ipa: '/lʌvd/', meaning: 'đã yêu' },
    { base: 'open', word: 'opened', ipa: '/ˈoʊpənd/', meaning: 'đã mở' },
    { base: 'live', word: 'lived', ipa: '/lɪvd/', meaning: 'đã sống' },
    { base: 'call', word: 'called', ipa: '/kɔːld/', meaning: 'đã gọi điện' },
    { base: 'rain', word: 'rained', ipa: '/reɪnd/', meaning: 'trời đã mưa' },
    { base: 'learn', word: 'learned', ipa: '/lɜːrnd/', meaning: 'đã học' },
    { base: 'smile', word: 'smiled', ipa: '/smaɪld/', meaning: 'đã mỉm cười' },
    { base: 'arrive', word: 'arrived', ipa: '/əˈraɪvd/', meaning: 'đã đến' },
    { base: 'enjoy', word: 'enjoyed', ipa: '/ɪnˈdʒɔɪd/', meaning: 'đã thưởng thức' },
    { base: 'follow', word: 'followed', ipa: '/ˈfɒloʊd/', meaning: 'đã theo dõi' }
  ];

  // Các trường hợp ngoại lệ (Tính từ đặc biệt đuôi -ed luôn đọc là /ɪd/)
  const specialExceptions: ExampleWord[] = [
    { base: 'naked', word: 'naked', ipa: '/ˈneɪkɪd/', meaning: 'trần trụi, khỏa thân' },
    { base: 'wicked', word: 'wicked', ipa: '/ˈwɪkɪd/', meaning: 'độc ác, quỷ quyệt' },
    { base: 'beloved', word: 'beloved', ipa: '/bɪˈlʌvɪd/', meaning: 'yêu dấu, người yêu quý' },
    { base: 'learned', word: 'learned (adj)', ipa: '/ˈlɜːnɪd/', meaning: 'thông thái, học thức cao' },
    { base: 'blessed', word: 'blessed', ipa: '/ˈblesɪd/', meaning: 'may mắn, thiêng liêng' },
    { base: 'crooked', word: 'crooked', ipa: '/ˈkrʊkɪd/', meaning: 'cong, quanh co, gian dối' },
    { base: 'ragged', word: 'ragged', ipa: '/ˈræɡɪd/', meaning: 'rách rưới, tả tơi' },
    { base: 'wretched', word: 'wretched', ipa: '/ˈretʃɪd/', meaning: 'khốn khổ, tồi tệ' }
  ];

  // Helper phân tích từ kiểm tra nhanh
  const analyzeWord = (raw: string) => {
    const text = raw.trim().toLowerCase();
    if (!text) return null;

    // Ngoại lệ
    const exc = specialExceptions.find(e => e.word.toLowerCase().startsWith(text) || e.base.toLowerCase() === text);
    if (exc) {
      return {
        rule: 'id',
        sound: '/ɪd/',
        color: '#f59e0b',
        wordWithEd: exc.word,
        reason: 'Ngoại lệ đặc biệt: Từ này là tính từ, đuôi -ed luôn phát âm là /ɪd/ bất kể âm tận cùng!',
        mnemonic: 'Ngoại lệ thi cử'
      };
    }

    // Đã có đuôi -ed hay chưa
    let base = text;
    if (base.endsWith('ed')) {
      base = base.slice(0, -2);
    }

    // Nhóm 1: /t/ hoặc /d/ -> /ɪd/
    if (base.endsWith('t') || base.endsWith('te') || base.endsWith('d') || base.endsWith('de')) {
      const edWord = text.endsWith('ed') ? text : (base.endsWith('e') ? `${base}d` : `${base}ed`);
      return {
        rule: 'id',
        sound: '/ɪd/',
        color: '#6366f1',
        wordWithEd: edWord,
        reason: 'Tận cùng bằng âm /t/ hoặc /d/. Khi thêm -ed phát âm là /ɪd/.',
        mnemonic: 'Mẹo nhớ: "Tiền (T) - Đô (D)"'
      };
    }

    // Nhóm 2: "Khi Sang Sông Phải Chờ Thu Phí" (k, s, x, ce, se, sh, p, ch, gh, ph, f) -> /t/
    const tEndings = ['k', 'ke', 's', 'ss', 'se', 'ce', 'x', 'sh', 'p', 'pe', 'ch', 'gh', 'ph', 'f', 'fe', 'th'];
    const matchT = tEndings.some(e => base.endsWith(e));
    if (matchT) {
      const edWord = text.endsWith('ed') ? text : (base.endsWith('e') ? `${base}d` : `${base}ed`);
      return {
        rule: 't',
        sound: '/t/',
        color: '#0ea5e9',
        wordWithEd: edWord,
        reason: 'Tận cùng là âm vô thanh. Khi thêm -ed phát âm là /t/.',
        mnemonic: 'Mẹo nhớ: "Khi (K) Sang (S/X) Sông (SH) Phải (P) Chờ (CH) Thu (TH) Phí (F)"'
      };
    }

    // Nhóm 3: Còn lại -> /d/
    const edWord = text.endsWith('ed') ? text : (base.endsWith('e') ? `${base}d` : `${base}ed`);
    return {
      rule: 'd',
      sound: '/d/',
      color: '#10b981',
      wordWithEd: edWord,
      reason: 'Tận cùng bằng nguyên âm hoặc phụ âm hữu thanh (trường hợp còn lại). Khi thêm -ed phát âm là /d/.',
      mnemonic: 'Mẹo nhớ: "Tất cả các từ CÒN LẠI"'
    };
  };

  const testResult = analyzeWord(testInput);

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* Header Banner */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              <Sparkles size={17} /> CẨM NANG NGỮ ÂM TIẾNG ANH
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
              Quy tắc phát âm đuôi -ed (/t/, /d/, /ɪd/)
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', margin: 0, lineHeight: 1.6, maxWidth: '800px' }}>
              Bí kíp phát âm chuẩn quốc tế, mẹo nhớ thần chú kinh điển <strong>"Khi Sang Sông Phải Chờ Thu Phí"</strong> và các trường hợp ngoại lệ hay xuất hiện trong đề thi.
            </p>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => navigate('setup', { quizId: 'english-ed-pronunciation' })}
            style={{ padding: '0.65rem 1.25rem', fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', borderRadius: '0.6rem' }}
          >
            <Play size={17} /> Luyện trắc nghiệm đuôi -ed (20 câu)
          </button>
        </div>

        {/* 3 Thẻ Mẹo Thần Chú Tóm Tắt */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
          {/* Nhóm /t/ */}
          <div style={{ 
            backgroundColor: 'rgba(14, 165, 233, 0.08)', 
            border: '1.5px solid rgba(14, 165, 233, 0.35)', 
            borderRadius: '0.75rem', 
            padding: '1.1rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0ea5e9' }}>1. Đọc là /t/</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#0ea5e9', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '0.3rem' }}>Âm vô thanh</span>
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              🔥 "Khi Sang Sông Phải Chờ Thu Phí"
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Tận cùng bằng các chữ / âm: <br />
              <strong>K</strong> (/k/) - <strong>S/X</strong> (/s/) - <strong>Sh</strong> (/ʃ/) - <strong>P</strong> (/p/) - <strong>CH</strong> (/tʃ/) - <strong>TH</strong> (/θ/) - <strong>F/GH/PH</strong> (/f/)
            </div>
          </div>

          {/* Nhóm /ɪd/ */}
          <div style={{ 
            backgroundColor: 'rgba(99, 102, 241, 0.08)', 
            border: '1.5px solid rgba(99, 102, 241, 0.35)', 
            borderRadius: '0.75rem', 
            padding: '1.1rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-color)' }}>2. Đọc là /ɪd/</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--primary-color)', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '0.3rem' }}>Sau T và D</span>
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              💰 "Tiền Đô" (hoặc "Trời Đất")
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Tận cùng bằng 2 âm duy nhất: <br />
              <strong>/t/</strong> (want, visit...) và <strong>/d/</strong> (need, decide...)
            </div>
          </div>

          {/* Nhóm /d/ */}
          <div style={{ 
            backgroundColor: 'rgba(16, 185, 129, 0.08)', 
            border: '1.5px solid rgba(16, 185, 129, 0.35)', 
            borderRadius: '0.75rem', 
            padding: '1.1rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981' }}>3. Đọc là /d/</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#10b981', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '0.3rem' }}>Còn lại</span>
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              ✨ Tất cả trường hợp CÒN LẠI
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Tất cả nguyên âm và phụ âm hữu thanh: <br />
              /b/, /g/, /v/, /z/, /m/, /n/, /l/, /r/, /w/, /y/ (play, love, clean...)
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Quick Checker Box */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--text-primary)', fontWeight: 700 }}>
          <Search size={18} color="var(--primary-color)" />
          <span>Công cụ tra nhanh cách đọc đuôi -ed của một từ bất kỳ:</span>
        </div>

        <div style={{ position: 'relative', marginBottom: testResult ? '1rem' : '0' }}>
          <input
            type="text"
            className="input"
            placeholder="Gõ từ tiếng Anh cần kiểm tra (ví dụ: stop, wash, need, play, fix, laugh, decide...)"
            value={testInput}
            onChange={e => setTestInput(e.target.value)}
            style={{ height: '46px', fontSize: '1rem', paddingLeft: '1rem' }}
          />
        </div>

        {testResult && (
          <div style={{ 
            backgroundColor: 'var(--neutral-bg)', 
            border: `1.5px solid ${testResult.color}`, 
            borderRadius: '0.65rem', 
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: testResult.color }}>
                  {testResult.wordWithEd}
                </span>
                <span style={{ 
                  fontSize: '0.9rem', 
                  fontWeight: 700, 
                  color: '#fff', 
                  backgroundColor: testResult.color, 
                  padding: '0.15rem 0.55rem', 
                  borderRadius: '0.35rem' 
                }}>
                  Đuôi -ed đọc là: {testResult.sound}
                </span>
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {testResult.reason} — <strong>{testResult.mnemonic}</strong>
              </div>
            </div>

            <button
              onClick={() => speak(testResult.wordWithEd)}
              className="btn btn-neutral"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '0.5rem',
                color: activeSpeaking === testResult.wordWithEd ? testResult.color : undefined
              }}
            >
              <Volume2 size={16} /> Nghe phát âm
            </button>
          </div>
        )}
      </div>

      {/* CHI TIẾT TỪNG NHÓM & VÍ DỤ CÓ PHÁT ÂM */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* KHUNG NHÓM /t/ */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #0ea5e9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0ea5e9', margin: '0 0 0.25rem 0' }}>
                NHÓM 1: PHÁT ÂM LÀ /t/ (Âm Vô Thanh)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Khắc cốt ghi tâm câu thần chú: <strong style={{ color: 'var(--text-primary)' }}>"Khi Sang Sông Phải Chờ Thu Phí"</strong>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              7 chữ cái / âm chính
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
            {groupT.map((item, idx) => (
              <div 
                key={idx} 
                style={{ 
                  backgroundColor: 'var(--neutral-bg)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '0.65rem', 
                  padding: '1rem' 
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.15)', padding: '0.15rem 0.5rem', borderRadius: '0.3rem' }}>
                      {item.letter}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Âm <strong>{item.sound}</strong>
                    </span>
                  </div>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0284c7' }}>
                    👉 {item.mnemonic}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {item.examples.map((ex, exIdx) => {
                    const isSpeaking = activeSpeaking === ex.word;
                    return (
                      <div 
                        key={exIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.35rem 0.5rem',
                          borderRadius: '0.4rem',
                          backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)'
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>{ex.word}</strong>
                          <span style={{ fontSize: '0.82rem', color: '#0ea5e9', marginLeft: '0.45rem', fontFamily: 'monospace' }}>{ex.ipa}</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '0.45rem' }}>({ex.meaning})</span>
                        </div>

                        <button
                          onClick={() => speak(ex.word)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: isSpeaking ? '#0ea5e9' : 'var(--text-secondary)',
                            padding: '0.2rem',
                            display: 'inline-flex',
                            alignItems: 'center'
                          }}
                          title={`Nghe phát âm ${ex.word}`}
                        >
                          <Volume2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* KHUNG NHÓM /ɪd/ */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-color)', margin: '0 0 0.25rem 0' }}>
                NHÓM 2: PHÁT ÂM LÀ /ɪd/ (Sau âm /t/ và /d/)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Mẹo nhớ siêu nhanh: <strong style={{ color: 'var(--text-primary)' }}>"Tiền (T) - Đô (D)"</strong> hoặc <strong style={{ color: 'var(--text-primary)' }}>"Trời (T) - Đất (D)"</strong>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-color)', backgroundColor: 'rgba(99, 102, 241, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              Chỉ 2 âm T và D
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.65rem' }}>
            {groupID.map((ex, idx) => {
              const isSpeaking = activeSpeaking === ex.word;
              return (
                <div 
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '0.5rem',
                    backgroundColor: 'var(--neutral-bg)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--primary-color)' }}>{ex.word}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      <span style={{ fontFamily: 'monospace', color: 'var(--primary-color)' }}>{ex.ipa}</span>: {ex.meaning}
                    </div>
                  </div>

                  <button
                    onClick={() => speak(ex.word)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: isSpeaking ? 'var(--primary-color)' : 'var(--text-secondary)',
                      padding: '0.2rem',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}
                    title={`Nghe phát âm ${ex.word}`}
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* KHUNG NHÓM /d/ */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981', margin: '0 0 0.25rem 0' }}>
                NHÓM 3: PHÁT ÂM LÀ /d/ (Âm Hữu Thanh & Nguyên Âm)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Mẹo nhớ: <strong style={{ color: 'var(--text-primary)' }}>"Tất cả các từ KHÔNG thuộc nhóm 1 (/t/) và nhóm 2 (/ɪd/)"</strong>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              Trường hợp còn lại
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.65rem' }}>
            {groupD.map((ex, idx) => {
              const isSpeaking = activeSpeaking === ex.word;
              return (
                <div 
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '0.5rem',
                    backgroundColor: 'var(--neutral-bg)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.95rem', color: '#10b981' }}>{ex.word}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      <span style={{ fontFamily: 'monospace', color: '#059669' }}>{ex.ipa}</span>: {ex.meaning}
                    </div>
                  </div>

                  <button
                    onClick={() => speak(ex.word)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: isSpeaking ? '#10b981' : 'var(--text-secondary)',
                      padding: '0.2rem',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}
                    title={`Nghe phát âm ${ex.word}`}
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* KHUNG NGOẠI LỆ ĐẶC BIỆT (TÍNH TỪ ĐỌC LÀ /ɪd/) */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.2rem' }}>
                <AlertTriangle size={15} /> BẪY ĐỀ THI HAY GẶP
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                CÁC TỪ NGOẠI LỆ ĐẶC BIỆT (Đuôi -ed LUÔN đọc là /ɪd/)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                Những từ này khi đóng vai trò là <strong>tính từ (adj)</strong> thì đuôi -ed luôn phát âm là <strong>/ɪd/</strong> dù tận cùng là âm gì!
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              8 từ kinh điển
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.65rem' }}>
            {specialExceptions.map((ex, idx) => {
              const isSpeaking = activeSpeaking === ex.word;
              return (
                <div 
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '0.5rem',
                    backgroundColor: 'rgba(245, 158, 11, 0.05)',
                    border: '1px solid rgba(245, 158, 11, 0.25)'
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.95rem', color: '#f59e0b' }}>{ex.word}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      <span style={{ fontFamily: 'monospace', color: '#d97706', fontWeight: 600 }}>{ex.ipa}</span>: {ex.meaning}
                    </div>
                  </div>

                  <button
                    onClick={() => speak(ex.word)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: isSpeaking ? '#f59e0b' : 'var(--text-secondary)',
                      padding: '0.2rem',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}
                    title={`Nghe phát âm ${ex.word}`}
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
