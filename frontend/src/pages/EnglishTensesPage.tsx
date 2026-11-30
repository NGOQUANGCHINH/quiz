import React, { useState, useMemo } from 'react';
import { Clock, Search, Play, Volume2, Sparkles, Filter, ChevronDown, ChevronUp, BookOpen, AlertCircle } from 'lucide-react';
import { playGoogleVoice } from '../utils/tts';

interface Props {
  navigate: (page: string, params?: any) => void;
}

interface Example {
  en: string;
  vi: string;
}

interface TenseItem {
  id: string;
  nameVi: string;
  nameEn: string;
  timeGroup: 'present' | 'past' | 'future';
  type: 'simple' | 'continuous' | 'perfect' | 'perfect-continuous';
  color: string;
  formula: {
    affirmative: string;
    negative: string;
    question: string;
    beFormula?: string;
  };
  usages: string[];
  signals: string[];
  examples: Example[];
  note?: string;
}

export default function EnglishTensesPage({ navigate }: Props) {
  const [activeTimeFilter, setActiveTimeFilter] = useState<'all' | 'present' | 'past' | 'future'>('all');
  const [activeTypeFilter, setActiveTypeFilter] = useState<'all' | 'simple' | 'continuous' | 'perfect' | 'perfect-continuous'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSpeaking, setActiveSpeaking] = useState<string | null>(null);
  const [expandedTenseId, setExpandedTenseId] = useState<string | null>(null);

  const speak = (text: string) => {
    setActiveSpeaking(text);
    playGoogleVoice(
      text,
      1.0,
      () => setActiveSpeaking(text),
      () => setActiveSpeaking(null)
    );
  };

  const tensesList: TenseItem[] = [
    // 1. HIỆN TẠI ĐƠN
    {
      id: 'present-simple',
      nameVi: 'Hiện tại đơn',
      nameEn: 'Present Simple Tense',
      timeGroup: 'present',
      type: 'simple',
      color: '#6366f1',
      formula: {
        affirmative: 'S + V(s/es) + O',
        negative: 'S + do/does not + V_inf',
        question: 'Do/Does + S + V_inf?',
        beFormula: 'S + am/is/are + (adj/noun)'
      },
      usages: [
        'Diễn tả thói quen, hành động lặp đi lặp lại thường xuyên ở hiện tại.',
        'Diễn tả một chân lý, sự thật hiển nhiên, quy luật tự nhiên.',
        'Diễn tả lịch trình, thời khóa biểu cố định (tàu xe, máy bay, lịch học).'
      ],
      signals: ['always', 'usually', 'often', 'sometimes', 'rarely', 'never', 'every day/week/month', 'once/twice a week'],
      examples: [
        { en: 'I usually get up at 6 AM every morning.', vi: 'Tôi thường thức dậy lúc 6 giờ sáng mỗi ngày.' },
        { en: 'The sun rises in the East and sets in the West.', vi: 'Mặt trời mọc ở đằng Đông và lặn ở đằng Tây.' },
        { en: 'The train departs at 7:30 PM tonight.', vi: 'Tàu hỏa khởi hành lúc 7:30 tối nay.' }
      ],
      note: 'Chủ ngữ ngôi thứ 3 số ít (He, She, It, Danh từ số ít) động từ thêm -s hoặc -es (các từ tận cùng là o, s, ch, x, sh, z thêm -es).'
    },

    // 2. HIỆN TẠI TIẾP DIỄN
    {
      id: 'present-continuous',
      nameVi: 'Hiện tại tiếp diễn',
      nameEn: 'Present Continuous Tense',
      timeGroup: 'present',
      type: 'continuous',
      color: '#0ea5e9',
      formula: {
        affirmative: 'S + am/is/are + V-ing',
        negative: 'S + am/is/are not + V-ing',
        question: 'Am/Is/Are + S + V-ing?'
      },
      usages: [
        'Diễn tả hành động đang diễn ra ngay tại thời điểm nói.',
        'Diễn tả hành động đang diễn ra xung quanh thời điểm nói (không nhất thiết ngay lúc nói).',
        'Diễn tả kế hoạch, lịch hẹn đã được sắp xếp trước trong tương lai gần.',
        'Phàn nàn về một thói quen xấu gây khó chịu (đi với "always").'
      ],
      signals: ['now', 'right now', 'at the moment', 'at present', 'Look!', 'Listen!', 'Be quiet!', 'Keep silent!'],
      examples: [
        { en: 'Listen! The teacher is explaining a new lesson.', vi: 'Lắng nghe kìa! Cô giáo đang giảng một bài học mới.' },
        { en: 'I am reading an interesting book these days.', vi: 'Dạo này tôi đang đọc một cuốn sách rất thú vị.' },
        { en: 'He is always forgetting his keys at home.', vi: 'Anh ta lúc nào cũng quên chìa khóa ở nhà (phàn nàn).' }
      ],
      note: 'Không dùng thì tiếp diễn với các động từ chỉ cảm giác, nhận thức, sở hữu (Stative verbs) như: know, believe, like, love, hate, want, understand, remember.'
    },

    // 3. HIỆN TẠI HOÀN THÀNH
    {
      id: 'present-perfect',
      nameVi: 'Hiện tại hoàn thành',
      nameEn: 'Present Perfect Tense',
      timeGroup: 'present',
      type: 'perfect',
      color: '#8b5cf6',
      formula: {
        affirmative: 'S + have/has + V3/ed',
        negative: 'S + have/has not + V3/ed',
        question: 'Have/Has + S + V3/ed?'
      },
      usages: [
        'Diễn tả hành động đã xảy ra trong quá khứ và vẫn còn kéo dài đến hiện tại.',
        'Diễn tả trải nghiệm, kinh nghiệm sống (đã từng hoặc chưa từng làm gì tính đến nay).',
        'Diễn tả hành động vừa mới xảy ra xong tức thì (đi với "just", "already").',
        'Diễn tả hành động xảy ra trong quá khứ nhưng không rõ thời gian cụ thể và kết quả để lại ở hiện tại.'
      ],
      signals: ['since + mốc thời gian', 'for + khoảng thời gian', 'already', 'yet', 'just', 'recently', 'ever', 'never', 'so far', 'up to now'],
      examples: [
        { en: 'We have lived in Hanoi for ten years.', vi: 'Chúng tôi đã sống ở Hà Nội được mười năm (và hiện tại vẫn đang sống).' },
        { en: 'Have you ever visited Da Nang before?', vi: 'Bạn đã từng đến thăm Đà Nẵng bao giờ chưa?' },
        { en: 'She has just finished her project.', vi: 'Cô ấy vừa mới hoàn thành dự án của mình xong.' }
      ],
      note: 'Dùng "has" cho He/She/It/Danh từ số ít; dùng "have" cho I/We/You/They/Danh từ số nhiều.'
    },

    // 4. HIỆN TẠI HOÀN THÀNH TIẾP DIỄN
    {
      id: 'present-perfect-continuous',
      nameVi: 'Hiện tại hoàn thành tiếp diễn',
      nameEn: 'Present Perfect Continuous Tense',
      timeGroup: 'present',
      type: 'perfect-continuous',
      color: '#ec4899',
      formula: {
        affirmative: 'S + have/has been + V-ing',
        negative: 'S + have/has not been + V-ing',
        question: 'Have/Has + S + been + V-ing?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC kéo dài của một hành động bắt đầu ở quá khứ và vẫn đang tiếp diễn ở hiện tại.',
        'Hành động vừa mới chấm dứt nhưng để lại hậu quả rõ rệt ở hiện tại.'
      ],
      signals: ['all day/morning', 'since', 'for', 'How long...', 'lately'],
      examples: [
        { en: 'It has been raining all morning and the road is wet.', vi: 'Trời mưa liên tục cả buổi sáng và đường đang ướt sũng.' },
        { en: 'They have been waiting for the bus for two hours.', vi: 'Họ đã đứng chờ xe buýt suốt hai tiếng đồng hồ rồi.' }
      ],
      note: 'Khác với Hiện tại hoàn thành (nhấn mạnh kết quả/số lượng), thì này nhấn mạnh quá trình và thời gian diễn ra liên tục không ngừng nghỉ.'
    },

    // 5. QUÁ KHỨ ĐƠN
    {
      id: 'past-simple',
      nameVi: 'Quá khứ đơn',
      nameEn: 'Past Simple Tense',
      timeGroup: 'past',
      type: 'simple',
      color: '#f97316',
      formula: {
        affirmative: 'S + V2/ed + O',
        negative: 'S + did not + V_inf',
        question: 'Did + S + V_inf?',
        beFormula: 'S + was/were + (adj/noun)'
      },
      usages: [
        'Diễn tả hành động đã xảy ra và KẾT THÚC HOÀN TOÀN trong quá khứ, có thời gian xác định rõ ràng.',
        'Diễn tả chuỗi các hành động xảy ra nối tiếp nhau trong quá khứ.',
        'Diễn tả một thói quen hoặc tình trạng đã từng có trong quá khứ nhưng nay không còn nữa.'
      ],
      signals: ['yesterday', 'last night/week/month/year', 'ago (two days ago)', 'in 2010', 'in the past', 'when I was young'],
      examples: [
        { en: 'I bought a new computer yesterday.', vi: 'Hôm qua tôi đã mua một chiếc máy tính mới.' },
        { en: 'He opened the door, turned on the light, and sat down.', vi: 'Anh ấy mở cửa, bật đèn và ngồi xuống (chuỗi hành động).' },
        { en: 'She did not come to the party last night.', vi: 'Tối qua cô ấy đã không đến dự bữa tiệc.' }
      ],
      note: 'Với động từ bất quy tắc, tra cứu ở cột V2 (ví dụ: go -> went, see -> saw, buy -> bought).'
    },

    // 6. QUÁ KHỨ TIẾP DIỄN
    {
      id: 'past-continuous',
      nameVi: 'Quá khứ tiếp diễn',
      nameEn: 'Past Continuous Tense',
      timeGroup: 'past',
      type: 'continuous',
      color: '#f59e0b',
      formula: {
        affirmative: 'S + was/were + V-ing',
        negative: 'S + was/were not + V-ing',
        question: 'Was/Were + S + V-ing?'
      },
      usages: [
        'Diễn tả hành động ĐANG XẢY RA tại một thời điểm cụ thể, chính xác trong quá khứ.',
        'Diễn tả một hành động đang xảy ra trong quá khứ thì có một hành động khác xen ngang vào (hành động đang xảy ra chia QKTD, hành động xen ngang chia QKĐ).',
        'Diễn tả hai hành động diễn ra song song cùng một lúc trong quá khứ (đi với "While").'
      ],
      signals: ['at 8 PM last night', 'at this time yesterday', 'while', 'when', 'all yesterday afternoon'],
      examples: [
        { en: 'At 9 PM yesterday, I was watching a movie.', vi: 'Lúc 9 giờ tối hôm qua, tôi đang xem một bộ phim.' },
        { en: 'While I was cooking, the phone rang.', vi: 'Trong lúc tôi đang nấu ăn thì chuông điện thoại reo (hành động xen ngang).' },
        { en: 'My mother was cooking while my father was reading.', vi: 'Mẹ tôi đang nấu ăn trong khi bố tôi đang đọc báo (song song).' }
      ],
      note: 'Dùng "was" cho I/He/She/It; dùng "were" cho You/We/They.'
    },

    // 7. QUÁ KHỨ HOÀN THÀNH
    {
      id: 'past-perfect',
      nameVi: 'Quá khứ hoàn thành',
      nameEn: 'Past Perfect Tense',
      timeGroup: 'past',
      type: 'perfect',
      color: '#d97706',
      formula: {
        affirmative: 'S + had + V3/ed',
        negative: 'S + had not + V3/ed',
        question: 'Had + S + V3/ed?'
      },
      usages: [
        'Diễn tả hành động xảy ra và hoàn thành TRƯỚC một hành động khác trong quá khứ.',
        'Diễn tả hành động xảy ra và hoàn thành TRƯỚC một mốc thời gian cụ thể trong quá khứ.'
      ],
      signals: ['before', 'after', 'by the time', 'as soon as', 'until then', 'prior to'],
      examples: [
        { en: 'When I arrived at the station, the train had already left.', vi: 'Khi tôi đến ga thì tàu đã rời đi rồi (tàu đi trước, tôi đến sau).' },
        { en: 'Before she went to sleep, she had finished all her work.', vi: 'Trước khi đi ngủ, cô ấy đã làm xong toàn bộ công việc.' }
      ],
      note: 'Mẹo câu thần chú: "Trước QKĐ là QKHT" (Hành động nào xảy ra trước thì chia Had + V3/ed, xảy ra sau chia V2/ed).'
    },

    // 8. QUÁ KHỨ HOÀN THÀNH TIẾP DIỄN
    {
      id: 'past-perfect-continuous',
      nameVi: 'Quá khứ hoàn thành tiếp diễn',
      nameEn: 'Past Perfect Continuous Tense',
      timeGroup: 'past',
      type: 'perfect-continuous',
      color: '#b45309',
      formula: {
        affirmative: 'S + had been + V-ing',
        negative: 'S + had not been + V-ing',
        question: 'Had + S + been + V-ing?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC của một hành động đã diễn ra trước một hành động khác hoặc trước một mốc thời gian trong quá khứ.'
      ],
      signals: ['until then', 'by the time', 'for hours before', 'since'],
      examples: [
        { en: 'He had been driving for four hours before he stopped to rest.', vi: 'Anh ấy đã lái xe liên tục suốt bốn tiếng trước khi dừng lại nghỉ ngơi.' },
        { en: 'She was exhausted because she had been working all night.', vi: 'Cô ấy kiệt sức vì cô ấy đã làm việc suốt cả đêm.' }
      ]
    },

    // 9. TƯƠNG LAI ĐƠN
    {
      id: 'future-simple',
      nameVi: 'Tương lai đơn',
      nameEn: 'Future Simple Tense',
      timeGroup: 'future',
      type: 'simple',
      color: '#10b981',
      formula: {
        affirmative: 'S + will + V_inf',
        negative: 'S + will not (won\'t) + V_inf',
        question: 'Will + S + V_inf?'
      },
      usages: [
        'Diễn tả quyết định tức thời nảy ra ngay tại thời điểm nói (không có dự định từ trước).',
        'Diễn tả dự đoán tương lai dựa trên ý nghĩ, phán đoán chủ quan (I think, I believe, probably).',
        'Diễn tả lời hứa, lời đề nghị giúp đỡ, lời cảnh báo (I promise, I will help you).'
      ],
      signals: ['tomorrow', 'next week/month/year', 'in the future', 'soon', 'I think', 'I promise', 'perhaps', 'probably'],
      examples: [
        { en: 'It is cold outside. I will close the window.', vi: 'Bên ngoài lạnh quá. Tôi sẽ đóng cửa sổ lại (quyết định tức thời).' },
        { en: 'I think our team will win the championship.', vi: 'Tôi nghĩ đội của chúng ta sẽ giành chức vô địch (dự đoán chủ quan).' },
        { en: 'Don\'t worry, I won\'t tell anyone your secret.', vi: 'Đừng lo, tôi sẽ không kể cho ai nghe bí mật của bạn đâu (lời hứa).' }
      ],
      note: 'Phân biệt với Tương lai gần (Be going to): Be going to dùng cho dự định có sẵn từ trước hoặc dự đoán có bằng chứng cụ thể trước mắt.'
    },

    // 10. TƯƠNG LAI TIẾP DIỄN
    {
      id: 'future-continuous',
      nameVi: 'Tương lai tiếp diễn',
      nameEn: 'Future Continuous Tense',
      timeGroup: 'future',
      type: 'continuous',
      color: '#059669',
      formula: {
        affirmative: 'S + will be + V-ing',
        negative: 'S + will not be + V-ing',
        question: 'Will + S + be + V-ing?'
      },
      usages: [
        'Diễn tả hành động ĐANG DIỄN RA tại một thời điểm cụ thể, xác định trong tương lai.',
        'Diễn tả hành động sẽ diễn ra trong tương lai theo lịch trình hoặc như một thói quen thường lệ.'
      ],
      signals: ['at 8 PM tomorrow', 'this time next week', 'at this time tomorrow', 'in five years\' time'],
      examples: [
        { en: 'This time tomorrow, I will be flying to Tokyo.', vi: 'Giờ này ngày mai, tôi sẽ đang trên chuyến bay đến Tokyo.' },
        { en: 'At 10 AM on Sunday, we will be playing football.', vi: 'Vào lúc 10 giờ sáng Chủ nhật, chúng tôi sẽ đang chơi bóng đá.' }
      ]
    },

    // 11. TƯƠNG LAI HOÀN THÀNH
    {
      id: 'future-perfect',
      nameVi: 'Tương lai hoàn thành',
      nameEn: 'Future Perfect Tense',
      timeGroup: 'future',
      type: 'perfect',
      color: '#047857',
      formula: {
        affirmative: 'S + will have + V3/ed',
        negative: 'S + will not have + V3/ed',
        question: 'Will + S + have + V3/ed?'
      },
      usages: [
        'Diễn tả hành động sẽ HOÀN THÀNH TRƯỚC một thời điểm cụ thể trong tương lai.',
        'Diễn tả hành động sẽ hoàn thành trước một hành động khác trong tương lai (hành động xảy ra sau chia Hiện tại đơn).'
      ],
      signals: ['by the time + mốc tương lai', 'by tomorrow', 'by next month', 'by the end of this year', 'before + mốc tương lai'],
      examples: [
        { en: 'By the end of this year, I will have graduated from university.', vi: 'Trước cuối năm nay, tôi sẽ tốt nghiệp đại học.' },
        { en: 'By the time you return, we will have finished the report.', vi: 'Trước khi bạn quay lại, chúng tôi sẽ hoàn thành xong bản báo cáo.' }
      ],
      note: 'Mẹo nhớ: Cứ thấy "By + thời gian tương lai" thì 99% chọn thì Tương lai hoàn thành!'
    },

    // 12. TƯƠNG LAI HOÀN THÀNH TIẾP DIỄN
    {
      id: 'future-perfect-continuous',
      nameVi: 'Tương lai hoàn thành tiếp diễn',
      nameEn: 'Future Perfect Continuous Tense',
      timeGroup: 'future',
      type: 'perfect-continuous',
      color: '#065f46',
      formula: {
        affirmative: 'S + will have been + V-ing',
        negative: 'S + will not have been + V-ing',
        question: 'Will + S + have been + V-ing?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC của một hành động tính tới một mốc thời gian cụ thể trong tương lai.'
      ],
      signals: ['by the time + for...', 'by next year + for...'],
      examples: [
        { en: 'By next November, I will have been teaching for 15 years.', vi: 'Tính đến tháng 11 tới, tôi sẽ dạy học liên tục được 15 năm.' },
        { en: 'By 2026, they will have been living here for a decade.', vi: 'Đến năm 2026, họ sẽ sống ở đây liên tục được một thập kỷ.' }
      ]
    }
  ];

  // Lọc danh sách thì theo thời gian và tìm kiếm
  const filteredTenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tensesList.filter(item => {
      // Time filter
      if (activeTimeFilter !== 'all' && item.timeGroup !== activeTimeFilter) return false;
      // Type filter
      if (activeTypeFilter !== 'all' && item.type !== activeTypeFilter) return false;

      // Text search
      if (!q) return true;
      return (
        item.nameVi.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.signals.some(s => s.toLowerCase().includes(q)) ||
        item.formula.affirmative.toLowerCase().includes(q) ||
        item.usages.some(u => u.toLowerCase().includes(q))
      );
    });
  }, [tensesList, activeTimeFilter, activeTypeFilter, searchQuery]);

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* Header Banner */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              <Clock size={17} /> CẨM NANG NGỮ PHÁP TIẾNG ANH
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
              12 Thì trong Tiếng Anh (English Tenses)
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', margin: 0, lineHeight: 1.6, maxWidth: '820px' }}>
              Hệ thống hóa toàn bộ 12 thì từ <strong>Hiện tại</strong>, <strong>Quá khứ</strong> đến <strong>Tương lai</strong>. Đầy đủ Công thức (+, -, ?), Cách dùng thực chiến, Dấu hiệu nhận biết và Ví dụ có phát âm chuẩn.
            </p>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => navigate('setup', { quizId: 'english-12-tenses' })}
            style={{ padding: '0.65rem 1.25rem', fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', borderRadius: '0.6rem' }}
          >
            <Play size={17} /> Luyện trắc nghiệm 12 thì (20 câu)
          </button>
        </div>

        {/* Ma trận tổng quan 3x4 (Mini Timeline Map) */}
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          backgroundColor: 'var(--neutral-bg)', 
          borderRadius: '0.75rem', 
          border: '1px solid var(--border-color)',
          overflowX: 'auto'
        }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            🗺️ BẢN ĐỒ TỔNG QUAN 12 THÌ (3 MỐC THỜI GIAN × 4 DẠNG)
          </div>
          <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'center' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.4rem', textAlign: 'left', width: '20%' }}>Mốc \ Dạng</th>
                <th style={{ padding: '0.4rem', width: '20%' }}>Đơn (Simple)</th>
                <th style={{ padding: '0.4rem', width: '20%' }}>Tiếp diễn (Continuous)</th>
                <th style={{ padding: '0.4rem', width: '20%' }}>Hoàn thành (Perfect)</th>
                <th style={{ padding: '0.4rem', width: '20%' }}>HT Tiếp diễn</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem 0.4rem', textAlign: 'left', fontWeight: 700, color: '#f97316' }}>Quá khứ</td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#f97316', fontWeight: 600 }}>S + V2/ed</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#f59e0b', fontWeight: 600 }}>was/were + Ving</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#d97706', fontWeight: 600 }}>had + V3</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#b45309', fontWeight: 600 }}>had been + Ving</span></td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem 0.4rem', textAlign: 'left', fontWeight: 700, color: '#6366f1' }}>Hiện tại</td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#6366f1', fontWeight: 600 }}>S + V(s/es)</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#0ea5e9', fontWeight: 600 }}>am/is/are + Ving</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#8b5cf6', fontWeight: 600 }}>have/has + V3</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#ec4899', fontWeight: 600 }}>have/has been + Ving</span></td>
              </tr>
              <tr>
                <td style={{ padding: '0.5rem 0.4rem', textAlign: 'left', fontWeight: 700, color: '#10b981' }}>Tương lai</td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#10b981', fontWeight: 600 }}>will + V_inf</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#059669', fontWeight: 600 }}>will be + Ving</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#047857', fontWeight: 600 }}>will have + V3</span></td>
                <td style={{ padding: '0.5rem' }}><span style={{ color: '#065f46', fontWeight: 600 }}>will have been + Ving</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        {/* Search Input */}
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <Search 
            size={18} 
            color="var(--text-secondary)" 
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} 
          />
          <input
            type="text"
            className="input"
            placeholder="Tìm kiếm thì (ví dụ: hiện tại đơn, since, yesterday, always, will, by the time...)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.75rem', height: '46px', fontSize: '1rem', borderRadius: '0.6rem' }}
          />
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Mốc thời gian */}
          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Mốc thời gian:
            </span>
            <button
              className={`btn ${activeTimeFilter === 'all' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTimeFilter('all')}
            >
              Tất cả (12)
            </button>
            <button
              className={`btn ${activeTimeFilter === 'present' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTimeFilter('present')}
            >
              Hiện tại (4)
            </button>
            <button
              className={`btn ${activeTimeFilter === 'past' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTimeFilter('past')}
            >
              Quá khứ (4)
            </button>
            <button
              className={`btn ${activeTimeFilter === 'future' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTimeFilter('future')}
            >
              Tương lai (4)
            </button>
          </div>

          <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border-color)' }} />

          {/* Dạng thì */}
          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Dạng:
            </span>
            <button
              className={`btn ${activeTypeFilter === 'all' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTypeFilter('all')}
            >
              Tất cả
            </button>
            <button
              className={`btn ${activeTypeFilter === 'simple' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTypeFilter('simple')}
            >
              Đơn
            </button>
            <button
              className={`btn ${activeTypeFilter === 'continuous' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTypeFilter('continuous')}
            >
              Tiếp diễn
            </button>
            <button
              className={`btn ${activeTypeFilter === 'perfect' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTypeFilter('perfect')}
            >
              Hoàn thành
            </button>
            <button
              className={`btn ${activeTypeFilter === 'perfect-continuous' ? 'btn-primary' : 'btn-neutral'}`}
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTypeFilter('perfect-continuous')}
            >
              HT Tiếp diễn
            </button>
          </div>
        </div>
      </div>

      {/* DANH SÁCH 12 THÌ CHI TIẾT */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {filteredTenses.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1rem' }}>
              Không tìm thấy thì nào khớp với từ khóa "<strong>{searchQuery}</strong>".
            </p>
            <button
              className="btn btn-neutral"
              onClick={() => { setSearchQuery(''); setActiveTimeFilter('all'); setActiveTypeFilter('all'); }}
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          filteredTenses.map((tense, index) => {
            const isExpanded = expandedTenseId === tense.id || expandedTenseId === 'all';

            return (
              <div 
                key={tense.id} 
                className="card" 
                style={{ 
                  padding: '1.35rem 1.5rem', 
                  borderLeft: `4px solid ${tense.color}`,
                  transition: 'all 0.2s ease'
                }}
              >
                {/* Header Thì */}
                <div 
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', flexWrap: 'wrap', gap: '0.5rem' }}
                  onClick={() => setExpandedTenseId(expandedTenseId === tense.id ? null : tense.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ 
                      width: '28px', 
                      height: '28px', 
                      borderRadius: '50%', 
                      backgroundColor: `${tense.color}20`, 
                      color: tense.color, 
                      fontWeight: 800, 
                      fontSize: '0.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {index + 1}
                    </span>

                    <div>
                      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        {tense.nameVi} <span style={{ color: tense.color, fontSize: '1rem', fontWeight: 600 }}>({tense.nameEn})</span>
                      </h2>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      textTransform: 'uppercase',
                      backgroundColor: `${tense.color}15`, 
                      color: tense.color, 
                      padding: '0.2rem 0.55rem', 
                      borderRadius: '0.35rem' 
                    }}>
                      {tense.timeGroup === 'present' ? 'Hiện tại' : tense.timeGroup === 'past' ? 'Quá khứ' : 'Tương lai'}
                    </span>

                    <button 
                      style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem' }}
                      aria-label="Thu gọn hoặc mở rộng"
                    >
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                  </div>
                </div>

                {/* Khung Công Thức Tóm Tắt (Luôn hiển thị) */}
                <div style={{ 
                  marginTop: '1rem', 
                  backgroundColor: 'var(--neutral-bg)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '0.65rem', 
                  padding: '0.85rem 1rem' 
                }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    📐 CÔNG THỨC CHUẨN
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.65rem', fontSize: '0.92rem' }}>
                    <div>
                      <span style={{ color: '#10b981', fontWeight: 700, marginRight: '0.35rem' }}>(+) Khẳng định:</span>
                      <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{tense.formula.affirmative}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#ef4444', fontWeight: 700, marginRight: '0.35rem' }}>(-) Phủ định:</span>
                      <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{tense.formula.negative}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#0ea5e9', fontWeight: 700, marginRight: '0.35rem' }}>(?) Nghi vấn:</span>
                      <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{tense.formula.question}</strong>
                    </div>
                    {tense.formula.beFormula && (
                      <div>
                        <span style={{ color: '#8b5cf6', fontWeight: 700, marginRight: '0.35rem' }}>(To be):</span>
                        <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{tense.formula.beFormula}</strong>
                      </div>
                    )}
                  </div>
                </div>

                {/* Nội dung chi tiết: Cách dùng, Dấu hiệu, Ví dụ (Toggleable hoặc mở rộng) */}
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* Cách dùng */}
                  <div>
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.4rem 0' }}>
                      🎯 Cách dùng chính:
                    </h3>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                      {tense.usages.map((u, uIdx) => (
                        <li key={uIdx} style={{ marginBottom: '0.2rem' }}>{u}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Dấu hiệu nhận biết */}
                  <div>
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.45rem 0' }}>
                      🔑 Dấu hiệu nhận biết (Signal Words):
                    </h3>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {tense.signals.map((s, sIdx) => (
                        <span 
                          key={sIdx} 
                          style={{ 
                            fontSize: '0.8rem', 
                            fontWeight: 600, 
                            color: tense.color, 
                            backgroundColor: `${tense.color}15`, 
                            padding: '0.2rem 0.5rem', 
                            borderRadius: '0.35rem' 
                          }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Ví dụ minh họa có loa phát âm */}
                  <div>
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.45rem 0' }}>
                      🗣️ Ví dụ minh họa (Bấm loa để nghe phát âm):
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {tense.examples.map((ex, exIdx) => {
                        const isSpeaking = activeSpeaking === ex.en;
                        return (
                          <div 
                            key={exIdx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '0.5rem 0.75rem',
                              borderRadius: '0.5rem',
                              backgroundColor: 'var(--neutral-bg)',
                              border: '1px solid var(--border-color)',
                              gap: '0.75rem'
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                {ex.en}
                              </div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                                ➔ {ex.vi}
                              </div>
                            </div>

                            <button
                              onClick={() => speak(ex.en)}
                              className="btn btn-neutral"
                              style={{
                                padding: '0.35rem',
                                borderRadius: '50%',
                                width: '32px',
                                height: '32px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                color: isSpeaking ? tense.color : 'var(--text-secondary)'
                              }}
                              title="Nghe phát âm câu ví dụ"
                            >
                              <Volume2 size={16} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ghi chú đặc biệt nếu có */}
                  {tense.note && (
                    <div style={{ 
                      fontSize: '0.85rem', 
                      color: '#f59e0b', 
                      backgroundColor: 'rgba(245, 158, 11, 0.08)', 
                      padding: '0.65rem 0.85rem', 
                      borderRadius: '0.5rem',
                      lineHeight: 1.5,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.45rem'
                    }}>
                      <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                      <div>
                        <strong>Lưu ý:</strong> {tense.note}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
