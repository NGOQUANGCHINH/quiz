import React, { useState } from 'react';
import { Volume2, BookOpen, AlertTriangle, Sparkles, Flame, ArrowRight } from 'lucide-react';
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

  // 3. NHÓM /d/: Liệt kê các âm và từ còn lại
  const groupD: ExampleWord[] = [
    // Âm B (/b/)
    { base: 'grab', word: 'grabbed', ipa: '/ɡræbd/', meaning: 'đã tóm lấy', mnemonicTag: 'B (/b/)' },
    { base: 'rub', word: 'rubbed', ipa: '/rʌbd/', meaning: 'đã chà xát', mnemonicTag: 'B (/b/)' },
    // Âm G (/ɡ/)
    { base: 'hug', word: 'hugged', ipa: '/hʌɡd/', meaning: 'đã ôm', mnemonicTag: 'G (/ɡ/)' },
    { base: 'beg', word: 'begged', ipa: '/beɡd/', meaning: 'đã cầu xin', mnemonicTag: 'G (/ɡ/)' },
    // Âm V (/v/)
    { base: 'love', word: 'loved', ipa: '/lʌvd/', meaning: 'đã yêu', mnemonicTag: 'V (/v/)' },
    { base: 'live', word: 'lived', ipa: '/lɪvd/', meaning: 'đã sống', mnemonicTag: 'V (/v/)' },
    { base: 'move', word: 'moved', ipa: '/muːvd/', meaning: 'đã di chuyển', mnemonicTag: 'V (/v/)' },
    { base: 'arrive', word: 'arrived', ipa: '/əˈraɪvd/', meaning: 'đã đến nơi', mnemonicTag: 'V (/v/)' },
    // Âm Z / SE (/z/)
    { base: 'close', word: 'closed', ipa: '/kloʊzd/', meaning: 'đã đóng', mnemonicTag: 'Z / SE (/z/)' },
    { base: 'sneeze', word: 'sneezed', ipa: '/sniːzd/', meaning: 'đã hắt hơi', mnemonicTag: 'Z / SE (/z/)' },
    // Âm GE / DŽ (/dʒ/)
    { base: 'change', word: 'changed', ipa: '/tʃeɪndʒd/', meaning: 'đã thay đổi', mnemonicTag: 'GE (/dʒ/)' },
    { base: 'manage', word: 'managed', ipa: '/ˈmænɪdʒd/', meaning: 'đã quản lý', mnemonicTag: 'GE (/dʒ/)' },
    // Âm M (/m/)
    { base: 'climb', word: 'climbed', ipa: '/klaɪmd/', meaning: 'đã leo trèo', mnemonicTag: 'M (/m/)' },
    { base: 'warm', word: 'warmed', ipa: '/wɔːrmd/', meaning: 'đã làm ấm', mnemonicTag: 'M (/m/)' },
    // Âm N (/n/)
    { base: 'clean', word: 'cleaned', ipa: '/kliːnd/', meaning: 'đã dọn dẹp', mnemonicTag: 'N (/n/)' },
    { base: 'open', word: 'opened', ipa: '/ˈoʊpənd/', meaning: 'đã mở', mnemonicTag: 'N (/n/)' },
    { base: 'rain', word: 'rained', ipa: '/reɪnd/', meaning: 'trời đã mưa', mnemonicTag: 'N (/n/)' },
    { base: 'plan', word: 'planned', ipa: '/plænd/', meaning: 'đã lên kế hoạch', mnemonicTag: 'N (/n/)' },
    // Âm L (/l/)
    { base: 'call', word: 'called', ipa: '/kɔːld/', meaning: 'đã gọi điện', mnemonicTag: 'L (/l/)' },
    { base: 'smile', word: 'smiled', ipa: '/smaɪld/', meaning: 'đã mỉm cười', mnemonicTag: 'L (/l/)' },
    { base: 'pull', word: 'pulled', ipa: '/pʊld/', meaning: 'đã kéo', mnemonicTag: 'L (/l/)' },
    // Âm R (/r/)
    { base: 'learn', word: 'learned', ipa: '/lɜːrnd/', meaning: 'đã học', mnemonicTag: 'R (/r/)' },
    { base: 'share', word: 'shared', ipa: '/ʃerd/', meaning: 'đã chia sẻ', mnemonicTag: 'R (/r/)' },
    { base: 'care', word: 'cared', ipa: '/kerd/', meaning: 'đã quan tâm', mnemonicTag: 'R (/r/)' },
    // Âm TH hữu thanh (/ð/)
    { base: 'breathe', word: 'breathed', ipa: '/briːðd/', meaning: 'đã hít thở', mnemonicTag: 'TH (/ð/)' },
    // Âm Y / AY / OY (Nguyên âm)
    { base: 'play', word: 'played', ipa: '/pleɪd/', meaning: 'đã chơi', mnemonicTag: 'Y (Nguyên âm)' },
    { base: 'stay', word: 'stayed', ipa: '/steɪd/', meaning: 'đã ở lại', mnemonicTag: 'Y (Nguyên âm)' },
    { base: 'enjoy', word: 'enjoyed', ipa: '/ɪnˈdʒɔɪd/', meaning: 'đã thưởng thức', mnemonicTag: 'OY (Nguyên âm)' },
    // Âm W / OW (Bán nguyên âm)
    { base: 'follow', word: 'followed', ipa: '/ˈfɒloʊd/', meaning: 'đã theo dõi', mnemonicTag: 'OW (/oʊ/)' },
    { base: 'snow', word: 'snowed', ipa: '/snoʊd/', meaning: 'tuyết đã rơi', mnemonicTag: 'OW (/oʊ/)' },
    // Các nguyên âm khác (IE / EE...)
    { base: 'cry', word: 'cried', ipa: '/kraɪd/', meaning: 'đã khóc', mnemonicTag: 'IED (/aɪ/)' },
    { base: 'try', word: 'tried', ipa: '/traɪd/', meaning: 'đã cố gắng', mnemonicTag: 'IED (/aɪ/)' },
    { base: 'worry', word: 'worried', ipa: '/ˈwʌrid/', meaning: 'đã lo lắng', mnemonicTag: 'IED (/i/)' },
    { base: 'agree', word: 'agreed', ipa: '/əˈɡriːd/', meaning: 'đã đồng ý', mnemonicTag: 'EE (/iː/)' }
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
  const renderWordCard = (ex: ExampleWord, themeColor: string, themeBg: string) => {
    const isSpeaking = activeSpeaking === ex.word;
    return (
      <div 
        key={ex.word}
        className="ed-word-card"
        onClick={() => speak(ex.word)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.75rem 1rem',
          borderRadius: '0.6rem',
          backgroundColor: 'var(--neutral-bg)',
          border: '1px solid var(--border-color)',
          transition: 'all 0.15s ease',
          cursor: 'pointer'
        }}
      >
        <div style={{ flex: 1, minWidth: 0, paddingRight: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.05rem', color: themeColor }}>
              {ex.word}
            </strong>
            {ex.mnemonicTag && (
              <span style={{ 
                fontSize: '0.72rem', 
                fontWeight: 700, 
                backgroundColor: themeBg, 
                color: themeColor, 
                padding: '0.1rem 0.45rem', 
                borderRadius: '0.3rem',
                whiteSpace: 'nowrap'
              }}>
                {ex.mnemonicTag}
              </span>
            )}
          </div>
          <div 
            className="ed-word-meta"
            style={{ 
              fontSize: '0.86rem', 
              color: 'var(--text-secondary)', 
              marginTop: '0.2rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }} 
            title={`${ex.ipa}: ${ex.meaning}`}
          >
            <span style={{ fontFamily: 'monospace', color: themeColor, fontWeight: 700, marginRight: '0.35rem' }}>
              {ex.ipa}
            </span>: <span style={{ color: 'var(--text-primary)' }}>{ex.meaning}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            speak(ex.word);
          }}
          style={{
            background: isSpeaking ? themeBg : 'none',
            border: 'none',
            cursor: 'pointer',
            color: isSpeaking ? themeColor : 'var(--text-secondary)',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
          title={`Nghe phát âm từ: ${ex.word}`}
        >
          <Volume2 size={18} />
        </button>
      </div>
    );
  };

  return (
    <div className="ed-page-wrapper" style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '0 0.5rem 3.5rem 0.5rem' }}>
      {/* Tiêu đề trang */}
      <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--primary-color)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.3rem' }}>
          <BookOpen size={16} /> CẨM NANG NGỮ ÂM TIẾNG ANH
        </div>
        <h1 className="ed-page-title" style={{ fontSize: '1.9rem', fontWeight: 900, margin: '0 0 0.4rem 0', color: 'var(--text-primary)' }}>
          Quy tắc phát âm đuôi -ed
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
          3 quy tắc cốt lõi: <strong>t - d (/ɪd/)</strong>, <strong>khi sang sông phải chờ thu phí (/t/)</strong> và <strong>các từ còn lại (/d/)</strong>
        </p>
      </div>

      {/* ================= KHUNG 1: t - d => /ɪd/ ================= */}
      <div 
        className="card ed-rule-card" 
        style={{ 
          padding: '1.75rem', 
          borderRadius: '1rem',
          border: '2px solid var(--ed-id-border)', 
          borderLeft: '8px solid var(--ed-id)',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 20px rgba(248, 113, 113, 0.08)'
        }}
      >
        {/* Header Khung 1 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.15rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span className="ed-phonetic-lg" style={{ fontSize: '1.9rem', fontWeight: 900, color: 'var(--ed-id)', fontFamily: 'monospace', letterSpacing: '0.04em' }}>
              t - d
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
              <ArrowRight size={22} />
            </span>
            <span className="ed-phonetic-badge" style={{ fontSize: '1.9rem', fontWeight: 900, color: 'var(--ed-id)', backgroundColor: 'var(--ed-id-bg)', padding: '0.2rem 0.95rem', borderRadius: '0.55rem', fontFamily: 'monospace' }}>
              /ɪd/
            </span>
            <span style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              (Mẹo nhớ: "Tiền - Đô" hoặc "Trời - Đất")
            </span>
          </div>

          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ed-id)', backgroundColor: 'var(--ed-id-bg)', padding: '0.3rem 0.75rem', borderRadius: '0.4rem' }}>
            Khung 1: Âm T & D
          </span>
        </div>

        {/* VD Khung 1 */}
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--ed-id)' }}>VD:</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              (Động từ tận cùng bằng âm <strong>/t/</strong> hoặc <strong>/d/</strong> thêm -ed đọc là /ɪd/)
            </span>
          </div>

          <div className="ed-words-grid">
            {groupID.map(ex => renderWordCard(ex, 'var(--ed-id)', 'var(--ed-id-bg)'))}
          </div>
        </div>
      </div>

      {/* ================= KHUNG 2: khi sang sông phải chờ thu phí => /t/ ================= */}
      <div 
        className="card ed-rule-card" 
        style={{ 
          padding: '1.75rem', 
          borderRadius: '1rem',
          border: '2px solid var(--ed-t-border)', 
          borderLeft: '8px solid var(--ed-t)',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 20px rgba(56, 189, 248, 0.08)'
        }}
      >
        {/* Header Khung 2 */}
        <div style={{ marginBottom: '1.15rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <div className="ed-rule-heading" style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--ed-t)', letterSpacing: '0.02em', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Flame size={22} />
              <span>Khi sang sông phải chờ thu phí</span>
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ed-t)', backgroundColor: 'var(--ed-t-bg)', padding: '0.3rem 0.75rem', borderRadius: '0.4rem' }}>
              Khung 2: Âm Vô Thanh
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="ed-phonetic-list" style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '0.04em' }}>
              k - s - sh - p - ch - th - f
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
              <ArrowRight size={22} />
            </span>
            <span className="ed-phonetic-badge" style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--ed-t)', backgroundColor: 'var(--ed-t-bg)', padding: '0.2rem 0.95rem', borderRadius: '0.55rem', fontFamily: 'monospace' }}>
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
                backgroundColor: 'var(--ed-t-bg)',
                border: '1px solid var(--ed-t-border)',
                color: 'var(--text-primary)'
              }}>
                <strong style={{ color: 'var(--ed-t)' }}>{item.letter}</strong>
                <ArrowRight size={12} color="var(--text-secondary)" />
                <span style={{ color: 'var(--text-secondary)' }}>{item.word}</span>
              </span>
            ))}
          </div>
        </div>

        {/* VD Khung 2: looked, ... */}
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--ed-t)' }}>VD:</span>
            <strong style={{ color: 'var(--ed-t)' }}>looked, ...</strong>
            <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              (Các từ kết thúc bằng các âm vô thanh trên thêm -ed đọc là /t/)
            </span>
          </div>

          <div className="ed-words-grid">
            {groupT.map(ex => renderWordCard(ex, 'var(--ed-t)', 'var(--ed-t-bg)'))}
          </div>
        </div>
      </div>

      {/* ================= KHUNG 3: liệt kê các từ còn lại => /d/ ================= */}
      <div 
        className="card ed-rule-card" 
        style={{ 
          padding: '1.75rem', 
          borderRadius: '1rem',
          border: '2px solid var(--ed-d-border)', 
          borderLeft: '8px solid var(--ed-d)',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 20px rgba(52, 211, 153, 0.08)'
        }}
      >
        {/* Header Khung 3 */}
        <div style={{ marginBottom: '1.15rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
            <div className="ed-rule-heading" style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--ed-d)', letterSpacing: '0.02em', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={22} />
              <span>Liệt kê các âm & từ còn lại</span>
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ed-d)', backgroundColor: 'var(--ed-d-bg)', padding: '0.3rem 0.75rem', borderRadius: '0.4rem' }}>
              Khung 3: Âm Hữu Thanh & Nguyên Âm
            </span>
          </div>

          {/* Dòng liệt kê rõ ràng các âm / chữ cái tận cùng */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="ed-phonetic-list" style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '0.03em' }}>
              b - g - v - z - dʒ - m - n - l - r - ð & các nguyên âm
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
              <ArrowRight size={22} />
            </span>
            <span className="ed-phonetic-badge" style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--ed-d)', backgroundColor: 'var(--ed-d-bg)', padding: '0.2rem 0.95rem', borderRadius: '0.55rem', fontFamily: 'monospace' }}>
              /d/
            </span>
          </div>

          {/* Hàng nhãn các âm tận cùng đi với /d/ để tra nhanh */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {[
              { letter: 'B', sound: '/b/' },
              { letter: 'G', sound: '/ɡ/' },
              { letter: 'V', sound: '/v/' },
              { letter: 'Z / SE', sound: '/z/' },
              { letter: 'GE / DŽ', sound: '/dʒ/' },
              { letter: 'M', sound: '/m/' },
              { letter: 'N', sound: '/n/' },
              { letter: 'L', sound: '/l/' },
              { letter: 'R', sound: '/r/' },
              { letter: 'TH (hữu thanh)', sound: '/ð/' },
              { letter: 'Y / W / Nguyên âm', sound: 'u, e, o, a, i, y...' }
            ].map(item => (
              <span key={item.letter} style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.35rem', 
                fontSize: '0.82rem', 
                padding: '0.25rem 0.6rem', 
                borderRadius: '0.4rem', 
                backgroundColor: 'var(--ed-d-bg)',
                border: '1px solid var(--ed-d-border)',
                color: 'var(--text-primary)'
              }}>
                <strong style={{ color: 'var(--ed-d)' }}>{item.letter}</strong>
                <ArrowRight size={12} color="var(--text-secondary)" />
                <span style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{item.sound}</span>
              </span>
            ))}
          </div>
        </div>

        {/* VD Khung 3 */}
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--ed-d)' }}>VD:</span>
            <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              (Đầy đủ các từ ví dụ đại diện cho từng âm: b, g, v, z, ge, m, n, l, r và nguyên âm)
            </span>
          </div>

          <div className="ed-words-grid">
            {groupD.map(ex => renderWordCard(ex, 'var(--ed-d)', 'var(--ed-d-bg)'))}
          </div>
        </div>
      </div>

      {/* ================= KHUNG PHỤ: 8 TÍNH TỪ NGOẠI LỆ ĐẶC BIỆT ================= */}
      <div 
        className="card ed-rule-card" 
        style={{ 
          padding: '1.25rem 1.5rem', 
          borderRadius: '0.85rem',
          border: '1.5px solid var(--ed-exc-border)', 
          borderLeft: '6px solid var(--ed-exc)',
          backgroundColor: 'rgba(245, 158, 11, 0.04)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--ed-exc)', fontWeight: 800, fontSize: '0.95rem' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0 }} /> LƯU Ý KHI LÀM BÀI: 8 TÍNH TỪ NGOẠI LỆ (LUÔN PHÁT ÂM LÀ /ɪd/)
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ed-exc)', backgroundColor: 'var(--ed-exc-bg)', padding: '0.2rem 0.55rem', borderRadius: '0.35rem' }}>
            Bẫy đề thi
          </span>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 0.85rem 0', lineHeight: 1.5 }}>
          Những từ dưới đây khi đóng vai trò là <strong>tính từ (adj)</strong> thì đuôi -ed luôn phát âm là <strong>/ɪd/</strong> dù kết thúc bằng bất kỳ âm nào:
        </p>

        <div className="ed-words-grid">
          {specialExceptions.map(ex => renderWordCard(ex, 'var(--ed-exc)', 'var(--ed-exc-bg)'))}
        </div>
      </div>
    </div>
  );
}