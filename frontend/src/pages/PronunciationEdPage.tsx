import React, { useState } from 'react';
import { Volume2, BookOpen, AlertTriangle, Sparkles } from 'lucide-react';
import { playGoogleVoice } from '../utils/tts';

interface Props {
  navigate?: (page: string, params?: any) => void;
}

interface ExampleWord {
  base: string;
  word: string;
  ipa: string;
  meaning: string;
  mnemonicTag?: string;
}

export default function PronunciationEdPage({ navigate }: Props) {
  const [activeSpeaking, setActiveSpeaking] = useState<string | null>(null);

  const speak = (text: string) => {
    setActiveSpeaking(text);
    playGoogleVoice(
      text,
      1.0,
      () => setActiveSpeaking(text),
      () => setActiveSpeaking(null)
    );
  };

  // 1. NHÓM /ɪd/: T - D (Mẹo: "Tiền - Đô")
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

  // 2. NHÓM /t/: "Khi Sang Sông Phải Chờ Thu Phí" (k - s - sh - p - ch - th - f)
  const groupT: ExampleWord[] = [
    { base: 'look', word: 'looked', ipa: '/lʊkt/', meaning: 'đã nhìn', mnemonicTag: 'K (Khi)' },
    { base: 'cook', word: 'cooked', ipa: '/kʊkt/', meaning: 'đã nấu ăn', mnemonicTag: 'K (Khi)' },
    { base: 'like', word: 'liked', ipa: '/laɪkt/', meaning: 'đã thích', mnemonicTag: 'K (Khi)' },
    { base: 'work', word: 'worked', ipa: '/wɜːkt/', meaning: 'đã làm việc', mnemonicTag: 'K (Khi)' },
    { base: 'kiss', word: 'kissed', ipa: '/kɪst/', meaning: 'đã hôn', mnemonicTag: 'S (Sang)' },
    { base: 'miss', word: 'missed', ipa: '/mɪst/', meaning: 'đã nhớ / lỡ', mnemonicTag: 'S (Sang)' },
    { base: 'fix', word: 'fixed', ipa: '/fɪkst/', meaning: 'đã sửa chữa', mnemonicTag: 'X (Sang)' },
    { base: 'dance', word: 'danced', ipa: '/dænst/', meaning: 'đã khiêu vũ', mnemonicTag: 'CE (Sang)' },
    { base: 'wash', word: 'washed', ipa: '/wɒʃt/', meaning: 'đã giặt, rửa', mnemonicTag: 'Sh (Sông)' },
    { base: 'wish', word: 'wished', ipa: '/wɪʃt/', meaning: 'đã ước', mnemonicTag: 'Sh (Sông)' },
    { base: 'brush', word: 'brushed', ipa: '/brʌʃt/', meaning: 'đã chải', mnemonicTag: 'Sh (Sông)' },
    { base: 'stop', word: 'stopped', ipa: '/stɒpt/', meaning: 'đã dừng lại', mnemonicTag: 'P (Phải)' },
    { base: 'help', word: 'helped', ipa: '/helpt/', meaning: 'đã giúp đỡ', mnemonicTag: 'P (Phải)' },
    { base: 'hope', word: 'hoped', ipa: '/hoʊpt/', meaning: 'đã hy vọng', mnemonicTag: 'P (Phải)' },
    { base: 'watch', word: 'watched', ipa: '/wɒtʃt/', meaning: 'đã xem', mnemonicTag: 'CH (Chờ)' },
    { base: 'touch', word: 'touched', ipa: '/tʌtʃt/', meaning: 'đã chạm', mnemonicTag: 'CH (Chờ)' },
    { base: 'match', word: 'matched', ipa: '/mætʃt/', meaning: 'đã ghép cặp', mnemonicTag: 'CH (Chờ)' },
    { base: 'breath', word: 'breathed', ipa: '/breθt/', meaning: 'thổi hơi vô thanh', mnemonicTag: 'TH (Thu)' },
    { base: 'laugh', word: 'laughed', ipa: '/lɑːft/', meaning: 'đã cười', mnemonicTag: 'GH (Phí)' },
    { base: 'cough', word: 'coughed', ipa: '/kɒft/', meaning: 'đã ho', mnemonicTag: 'GH (Phí)' }
  ];

  // 3. NHÓM /d/: Liệt kê các từ còn lại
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

  // Các trường hợp ngoại lệ (tính từ đặc biệt đuôi -ed luôn phát âm là /ɪd/)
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

  // Helper render từng từ ví dụ
  const renderWordCard = (ex: ExampleWord, themeColor: string) => {
    const isSpeaking = activeSpeaking === ex.word;
    return (
      <div 
        key={ex.word}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.65rem 0.85rem',
          borderRadius: '0.55rem',
          backgroundColor: 'var(--neutral-bg)',
          border: '1px solid var(--border-color)',
          transition: 'all 0.15s ease'
        }}
      >
        <div style={{ minWidth: 0, paddingRight: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.02rem', color: themeColor }}>
              {ex.word}
            </strong>
            {ex.mnemonicTag && (
              <span style={{ 
                fontSize: '0.72rem', 
                fontWeight: 700, 
                backgroundColor: `${themeColor}18`, 
                color: themeColor, 
                padding: '0.1rem 0.4rem', 
                borderRadius: '0.3rem' 
              }}>
                {ex.mnemonicTag}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            <span style={{ fontFamily: 'monospace', color: themeColor, fontWeight: 600 }}>{ex.ipa}</span>: {ex.meaning}
          </div>
        </div>

        <button
          onClick={() => speak(ex.word)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: isSpeaking ? themeColor : 'var(--text-secondary)',
            padding: '0.25rem',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
          title={`Nghe phát âm từ: ${ex.word}`}
        >
          <Volume2 size={17} />
        </button>
      </div>
    );
  };

  return (
    <div style={{ width: '100%', maxWidth: '1100px', margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* Tiêu đề trang */}
      <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--primary-color)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.3rem' }}>
          <BookOpen size={16} /> CẨM NANG NGỮ ÂM TIẾNG ANH
        </div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 900, margin: '0 0 0.4rem 0', color: 'var(--text-primary)' }}>
          Quy tắc phát âm đuôi -ed
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
          3 quy tắc cốt lõi: <strong>t - d (➔ /ɪd/)</strong>, <strong>khi sang sông phải chờ thu phí (➔ /t/)</strong> và <strong>các từ còn lại (➔ /d/)</strong>
        </p>
      </div>

      {/* ================= KHUNG 1: t - d => /ɪd/ ================= */}
      <div 
        className="card" 
        style={{ 
          padding: '1.75rem', 
          borderRadius: '1rem',
          border: '2px solid rgba(99, 102, 241, 0.4)', 
          borderLeft: '8px solid #6366f1',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 20px rgba(99, 102, 241, 0.08)'
        }}
      >
        {/* Header Khung 1 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.15rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.9rem', fontWeight: 900, color: '#6366f1', fontFamily: 'monospace', letterSpacing: '0.04em' }}>
              t - d
            </span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
              ➔
            </span>
            <span style={{ fontSize: '1.9rem', fontWeight: 900, color: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.12)', padding: '0.2rem 0.95rem', borderRadius: '0.55rem', fontFamily: 'monospace' }}>
              /ɪd/
            </span>
            <span style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: 600, marginLeft: '0.35rem' }}>
              (Mẹo nhớ: "Tiền - Đô" hoặc "Trời - Đất")
            </span>
          </div>

          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.12)', padding: '0.3rem 0.75rem', borderRadius: '0.4rem' }}>
            Khung 1: Âm T & D
          </span>
        </div>

        {/* VD Khung 1 */}
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#6366f1' }}>VD:</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              (Động từ tận cùng bằng âm <strong>/t/</strong> hoặc <strong>/d/</strong> thêm -ed đọc là /ɪd/)
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.65rem' }}>
            {groupID.map(ex => renderWordCard(ex, '#6366f1'))}
          </div>
        </div>
      </div>

      {/* ================= KHUNG 2: khi sang sông phải chờ thu phí => /t/ ================= */}
      <div 
        className="card" 
        style={{ 
          padding: '1.75rem', 
          borderRadius: '1rem',
          border: '2px solid rgba(14, 165, 233, 0.4)', 
          borderLeft: '8px solid #0ea5e9',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 20px rgba(14, 165, 233, 0.08)'
        }}
      >
        {/* Header Khung 2 */}
        <div style={{ marginBottom: '1.15rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0ea5e9', letterSpacing: '0.02em' }}>
              🔥 Khi sang sông phải chờ thu phí
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.12)', padding: '0.3rem 0.75rem', borderRadius: '0.4rem' }}>
              Khung 2: Âm Vô Thanh
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '0.04em' }}>
              k - s - sh - p - ch - th - f
            </span>
            <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
              ➔
            </span>
            <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.15)', padding: '0.2rem 0.95rem', borderRadius: '0.55rem', fontFamily: 'monospace' }}>
              /t/
            </span>
          </div>

          {/* Hàng nhãn mẹo ghép câu */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {[
              { letter: 'K', word: 'Khi' },
              { letter: 'S / X', word: 'Sang' },
              { letter: 'Sh', word: 'Sông' },
              { letter: 'P', word: 'Phải' },
              { letter: 'CH', word: 'Chờ' },
              { letter: 'TH', word: 'Thu' },
              { letter: 'F / GH / PH', word: 'Phí' }
            ].map(item => (
              <span key={item.word} style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.35rem', 
                fontSize: '0.82rem', 
                padding: '0.25rem 0.6rem', 
                borderRadius: '0.4rem', 
                backgroundColor: 'rgba(14, 165, 233, 0.08)',
                border: '1px solid rgba(14, 165, 233, 0.25)',
                color: 'var(--text-primary)'
              }}>
                <strong style={{ color: '#0ea5e9' }}>{item.letter}</strong>
                <span style={{ color: 'var(--text-secondary)' }}>➔ {item.word}</span>
              </span>
            ))}
          </div>
        </div>

        {/* VD Khung 2: looked, ... */}
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: '#0ea5e9' }}>VD:</span>
            <strong style={{ color: '#0ea5e9' }}>looked, ...</strong>
            <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              (Các từ kết thúc bằng các âm vô thanh trên thêm -ed đọc là /t/)
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.65rem' }}>
            {groupT.map(ex => renderWordCard(ex, '#0ea5e9'))}
          </div>
        </div>
      </div>

      {/* ================= KHUNG 3: liệt kê các từ còn lại => /d/ ================= */}
      <div 
        className="card" 
        style={{ 
          padding: '1.75rem', 
          borderRadius: '1rem',
          border: '2px solid rgba(16, 185, 129, 0.4)', 
          borderLeft: '8px solid #10b981',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 20px rgba(16, 185, 129, 0.08)'
        }}
      >
        {/* Header Khung 3 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.15rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10b981' }}>
              Liệt kê các từ còn lại
            </span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
              ➔
            </span>
            <span style={{ fontSize: '1.9rem', fontWeight: 900, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.12)', padding: '0.2rem 0.95rem', borderRadius: '0.55rem', fontFamily: 'monospace' }}>
              /d/
            </span>
            <span style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontWeight: 600, marginLeft: '0.35rem' }}>
              (Tất cả các nguyên âm và phụ âm hữu thanh còn lại)
            </span>
          </div>

          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.12)', padding: '0.3rem 0.75rem', borderRadius: '0.4rem' }}>
            Khung 3: Trường Hợp Còn Lại
          </span>
        </div>

        {/* VD Khung 3 */}
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#10b981' }}>VD:</span>
            <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              (played, cleaned, loved, opened, lived, called, learned, smiled...)
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.65rem' }}>
            {groupD.map(ex => renderWordCard(ex, '#10b981'))}
          </div>
        </div>
      </div>

      {/* ================= KHUNG PHỤ: 8 TÍNH TỪ NGOẠI LỆ ĐẶC BIỆT ================= */}
      <div 
        className="card" 
        style={{ 
          padding: '1.25rem 1.5rem', 
          borderRadius: '0.85rem',
          border: '1.5px solid rgba(245, 158, 11, 0.35)', 
          borderLeft: '6px solid #f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.04)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#f59e0b', fontWeight: 800, fontSize: '0.95rem' }}>
            <AlertTriangle size={18} /> LƯU Ý KHI LÀM BÀI: 8 TÍNH TỪ NGOẠI LỆ (LUÔN PHÁT ÂM LÀ /ɪd/)
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: '0.2rem 0.55rem', borderRadius: '0.35rem' }}>
            Bẫy đề thi
          </span>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 0.85rem 0', lineHeight: 1.5 }}>
          Những từ dưới đây khi đóng vai trò là <strong>tính từ (adj)</strong> thì đuôi -ed luôn phát âm là <strong>/ɪd/</strong> dù kết thúc bằng bất kỳ âm nào:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.65rem' }}>
          {specialExceptions.map(ex => renderWordCard(ex, '#f59e0b'))}
        </div>
      </div>
    </div>
  );
}