import React, { useState } from 'react';
import { Volume2, BookOpen, AlertTriangle } from 'lucide-react';
import { playGoogleVoice } from '../utils/tts';

interface Props {
  navigate?: (page: string, params?: any) => void;
}

interface ExampleWord {
  base: string;
  word: string;
  ipa: string;
  meaning: string;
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

  // Nhóm /ɪd/: "Tiền Đô" (T, D)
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

  // Nhóm /t/: "Khi Sang Sông Phải Chờ Thu Phí"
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
        { base: 'breath', word: 'breathed', ipa: '/breθt/', meaning: 'thổi hơi' },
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

  // Nhóm /d/: Các âm còn lại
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

  // Ngoại lệ đặc biệt (Tính từ đuôi -ed luôn đọc là /ɪd/)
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

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* Header Banner - Thuần Lý Thuyết Trực Quan */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
        <div style={{ marginBottom: '0.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--primary-color)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            <BookOpen size={16} /> BẢNG LÝ THUYẾT NGỮ ÂM
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0.35rem 0 0.4rem 0', color: 'var(--text-primary)' }}>
            Quy tắc phát âm đuôi -ed (/t/, /d/, /ɪd/)
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0, lineHeight: 1.5 }}>
            Bảng tra cứu lý thuyết trực quan: Nhóm <strong>/ɪd/</strong> (T, D), Nhóm <strong>/t/</strong> ("Khi Sang Sông Phải Chờ Thu Phí") và Nhóm <strong>/d/</strong> (Các âm còn lại).
          </p>
        </div>

        {/* 3 Thẻ Mẹo Thần Chú Nổi Bật Để Nhìn Nhanh */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '1.25rem' }}>
          
          {/* Nhóm /ɪd/ */}
          <div style={{ 
            backgroundColor: 'rgba(99, 102, 241, 0.08)', 
            border: '2px solid rgba(99, 102, 241, 0.4)', 
            borderRadius: '0.75rem', 
            padding: '1.15rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-color)' }}>
                1. Đọc là /ɪd/
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--primary-color)', color: '#fff', padding: '0.2rem 0.55rem', borderRadius: '0.35rem' }}>
                Sau T và D
              </span>
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              💰 Mẹo: "Tiền (T) - Đô (D)"
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Từ có âm cuối là: <strong style={{ color: 'var(--primary-color)', fontSize: '1.05rem' }}>/t/</strong> hoặc <strong style={{ color: 'var(--primary-color)', fontSize: '1.05rem' }}>/d/</strong><br />
              Ví dụ: <em>wanted</em>, <em>needed</em>, <em>decided</em>, <em>started</em>...
            </div>
          </div>

          {/* Nhóm /t/ */}
          <div style={{ 
            backgroundColor: 'rgba(14, 165, 233, 0.08)', 
            border: '2px solid rgba(14, 165, 233, 0.4)', 
            borderRadius: '0.75rem', 
            padding: '1.15rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0ea5e9' }}>
                2. Đọc là /t/
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#0ea5e9', color: '#fff', padding: '0.2rem 0.55rem', borderRadius: '0.35rem' }}>
                Âm vô thanh
              </span>
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              🔥 "Khi Sang Sông Phải Chờ Thu Phí"
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Từ tận cùng là: <strong style={{ color: '#0ea5e9' }}>K - S/X - Sh - P - CH - TH - F/GH</strong><br />
              Ví dụ: <em>looked</em>, <em>kissed</em>, <em>washed</em>, <em>stopped</em>, <em>watched</em>...
            </div>
          </div>

          {/* Nhóm /d/ */}
          <div style={{ 
            backgroundColor: 'rgba(16, 185, 129, 0.08)', 
            border: '2px solid rgba(16, 185, 129, 0.4)', 
            borderRadius: '0.75rem', 
            padding: '1.15rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#10b981' }}>
                3. Đọc là /d/
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#10b981', color: '#fff', padding: '0.2rem 0.55rem', borderRadius: '0.35rem' }}>
                Còn lại
              </span>
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              ✨ Tất cả các từ CÒN LẠI
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Không thuộc nhóm <strong>T, D</strong> và không thuộc nhóm <strong>Khi Sang Sông...</strong><br />
              Ví dụ: <em>played</em>, <em>cleaned</em>, <em>loved</em>, <em>opened</em>, <em>lived</em>...
            </div>
          </div>
        </div>
      </div>

      {/* CHI TIẾT BẢNG LÝ THUYẾT & TỪ VÍ DỤ MINH HỌA */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* 1. KHUNG NHÓM /ɪd/ */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary-color)', margin: '0 0 0.25rem 0' }}>
                1. ĐUÔI -ED PHÁT ÂM LÀ /ɪd/
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Mẹo nhớ: <strong style={{ color: 'var(--text-primary)' }}>"Tiền (T) - Đô (D)"</strong> (hoặc "Trời - Đất")
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-color)', backgroundColor: 'rgba(99, 102, 241, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              2 âm: /t/ và /d/
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.65rem' }}>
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
                    <strong style={{ fontSize: '1rem', color: 'var(--primary-color)' }}>{ex.word}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      <span style={{ fontFamily: 'monospace', color: 'var(--primary-color)', fontWeight: 600 }}>{ex.ipa}</span>: {ex.meaning}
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

        {/* 2. KHUNG NHÓM /t/ */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #0ea5e9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0ea5e9', margin: '0 0 0.25rem 0' }}>
                2. ĐUÔI -ED PHÁT ÂM LÀ /t/ (Âm Vô Thanh)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Mẹo nhớ câu thần chú: <strong style={{ color: '#0ea5e9', fontSize: '1.02rem' }}>"Khi Sang Sông Phải Chờ Thu Phí"</strong>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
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
                    <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0ea5e9', backgroundColor: 'rgba(14, 165, 233, 0.15)', padding: '0.15rem 0.55rem', borderRadius: '0.35rem' }}>
                      {item.letter}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Âm <strong>{item.sound}</strong>
                    </span>
                  </div>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0284c7' }}>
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

        {/* 3. KHUNG NHÓM /d/ */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10b981', margin: '0 0 0.25rem 0' }}>
                3. ĐUÔI -ED PHÁT ÂM LÀ /d/ (Âm Hữu Thanh & Nguyên Âm)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Mẹo nhớ: <strong style={{ color: '#10b981' }}>"Tất cả các từ CÒN LẠI"</strong> (không thuộc nhóm T, D và không thuộc Khi Sang Sông...)
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              Trường hợp còn lại
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.65rem' }}>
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
                    <strong style={{ fontSize: '1rem', color: '#10b981' }}>{ex.word}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                      <span style={{ fontFamily: 'monospace', color: '#059669', fontWeight: 600 }}>{ex.ipa}</span>: {ex.meaning}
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

        {/* 4. NGOẠI LỆ ĐẶC BIỆT */}
        <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.2rem' }}>
                <AlertTriangle size={15} /> LƯU Ý KHI ĐỌC TÀI LIỆU & ĐỀ THI
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                CÁC TỪ NGOẠI LỆ (Đuôi -ed LUÔN đọc là /ɪd/)
              </h2>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                Những từ này khi là <strong>tính từ (adj)</strong> thì đuôi -ed luôn phát âm là <strong>/ɪd/</strong>:
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>
              8 từ hay gặp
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
