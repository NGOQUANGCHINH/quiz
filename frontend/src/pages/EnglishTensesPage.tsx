import React, { useState, useMemo } from 'react';
import { 
  Clock, 
  Search, 
  Play, 
  Volume2, 
  Sparkles, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  BookOpen, 
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Grid,
  List
} from 'lucide-react';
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
  const [selectedTenseId, setSelectedTenseId] = useState<string>('present-simple');
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');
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
    // 1. Hiện tại đơn
    {
      id: 'present-simple',
      nameVi: 'Hiện tại đơn',
      nameEn: 'Present Simple Tense',
      timeGroup: 'present',
      type: 'simple',
      color: '#6366f1',
      formula: {
        affirmative: 'S + V(s/es)   (I/You/We/They + V_inf | He/She/It + V_s/es)',
        negative: 'S + do / does not + V_inf   (don\'t / doesn\'t)',
        question: 'Do / Does + S + V_inf ?',
        beFormula: 'S + am / is / are + N / Adj   (Phủ định: + not | Nghi vấn: Am/Is/Are + S...?)'
      },
      usages: [
        'Diễn tả thói quen, hành động lặp đi lặp lại hàng ngày (thói quen sinh hoạt).',
        'Diễn tả một chân lý, sự thật hiển nhiên (quy luật tự nhiên, khoa học).',
        'Lịch trình, thời gian biểu cố định đã lên sẵn (tàu xe, máy bay, giờ học, rạp phim).',
        'Suy nghĩ, cảm xúc, cảm giác, trạng thái tại thời điểm nói.'
      ],
      signals: ['always', 'usually', 'often', 'sometimes', 'rarely', 'never', 'every day', 'every week', 'once a week', 'on Mondays'],
      examples: [
        { en: 'She works at a software company in Hanoi.', vi: 'Cô ấy làm việc tại một công ty phần mềm ở Hà Nội.' },
        { en: 'The sun rises in the east and sets in the west.', vi: 'Mặt trời mọc ở hướng đông và lặn ở hướng tây.' },
        { en: 'The train leaves at 7:30 AM tomorrow.', vi: 'Chuyến tàu khởi hành lúc 7 giờ 30 sáng mai.' }
      ],
      note: 'Thêm "es" sau động từ tận cùng bằng: o, s, z, ch, x, sh ("O Sợ Zú Chẳng Xấu Sh").'
    },

    // 2. Hiện tại tiếp diễn
    {
      id: 'present-continuous',
      nameVi: 'Hiện tại tiếp diễn',
      nameEn: 'Present Continuous Tense',
      timeGroup: 'present',
      type: 'continuous',
      color: '#0ea5e9',
      formula: {
        affirmative: 'S + am / is / are + V-ing',
        negative: 'S + am / is / are + not + V-ing',
        question: 'Am / Is / Are + S + V-ing ?'
      },
      usages: [
        'Hành động đang diễn ra ngay tại thời điểm nói.',
        'Hành động mang tính tạm thời, đang diễn ra xung quanh thời điểm nói (dù lúc nói không làm).',
        'Kế hoạch hoặc lịch trình đã được sắp xếp chắc chắn xảy ra trong tương lai gần.',
        'Phàn nàn về một thói quen xấu lặp đi lặp lại gây khó chịu (thường đi với "always").'
      ],
      signals: ['now', 'right now', 'at the moment', 'at present', 'Look!', 'Listen!', 'Be quiet!', 'currently', 'these days'],
      examples: [
        { en: 'Look! The bus is coming.', vi: 'Nhìn kìa! Xe buýt đang đến.' },
        { en: 'I am reading a very interesting book these days.', vi: 'Dạo này tôi đang đọc một cuốn sách rất thú vị.' },
        { en: 'He is always leaving his keys everywhere!', vi: 'Anh ta lúc nào cũng vứt chìa khóa lung tung cả!' }
      ],
      note: 'Không dùng thì tiếp diễn với các động từ chỉ tri giác/trạng thái (Stative verbs): like, love, hate, know, understand, believe, remember, belong, see, hear...'
    },

    // 3. Hiện tại hoàn thành
    {
      id: 'present-perfect',
      nameVi: 'Hiện tại hoàn thành',
      nameEn: 'Present Perfect Tense',
      timeGroup: 'present',
      type: 'perfect',
      color: '#8b5cf6',
      formula: {
        affirmative: 'S + have / has + V3/ed',
        negative: 'S + have / has + not + V3/ed   (haven\'t / hasn\'t)',
        question: 'Have / Has + S + V3/ed ?'
      },
      usages: [
        'Hành động xảy ra trong quá khứ kéo dài đến hiện tại và có thể tiếp tục trong tương lai.',
        'Hành động vừa mới xảy ra (thường đi kèm "just", "recently", "lately").',
        'Trải nghiệm, kinh nghiệm sống tính tới thời điểm hiện tại ("ever", "never").',
        'Hành động đã xảy ra không rõ thời gian nhưng kết quả còn lưu lại ở hiện tại.'
      ],
      signals: ['since + mốc thời gian', 'for + khoảng thời gian', 'already', 'yet', 'just', 'recently', 'ever', 'never', 'so far', 'up to now'],
      examples: [
        { en: 'I have lived in this city for 10 years.', vi: 'Tôi đã sống ở thành phố này được 10 năm rồi.' },
        { en: 'She has just finished her project.', vi: 'Cô ấy vừa mới hoàn thành xong dự án của mình.' },
        { en: 'Have you ever visited Tokyo?', vi: 'Bạn đã từng đến thăm Tokyo bao giờ chưa?' }
      ],
      note: 'Since + Mốc thời gian (since 2015, since yesterday); For + Khoảng thời gian (for 3 days, for 5 hours).'
    },

    // 4. Hiện tại hoàn thành tiếp diễn
    {
      id: 'present-perfect-continuous',
      nameVi: 'Hiện tại hoàn thành tiếp diễn',
      nameEn: 'Present Perfect Continuous Tense',
      timeGroup: 'present',
      type: 'perfect-continuous',
      color: '#ec4899',
      formula: {
        affirmative: 'S + have / has + been + V-ing',
        negative: 'S + have / has + not + been + V-ing',
        question: 'Have / Has + S + been + V-ing ?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC kéo dài của hành động bắt đầu từ quá khứ đến hiện tại.',
        'Hành động vừa mới chấm dứt nhưng để lại hệ quả rõ ràng nhìn thấy được ở hiện tại.'
      ],
      signals: ['all day', 'all morning', 'for + khoảng thời gian', 'since + mốc thời gian', 'how long'],
      examples: [
        { en: 'It has been raining all morning.', vi: 'Trời mưa liên tục suốt cả buổi sáng nay.' },
        { en: 'He is tired because he has been running for two hours.', vi: 'Anh ấy mệt vì anh ấy đã chạy bộ liên tục suốt 2 tiếng.' }
      ]
    },

    // 5. Quá khứ đơn
    {
      id: 'past-simple',
      nameVi: 'Quá khứ đơn',
      nameEn: 'Past Simple Tense',
      timeGroup: 'past',
      type: 'simple',
      color: '#f97316',
      formula: {
        affirmative: 'S + V2/ed   (Động từ có quy tắc thêm -ed | Bất quy tắc xem bảng V2)',
        negative: 'S + did not (didn\'t) + V_inf',
        question: 'Did + S + V_inf ?',
        beFormula: 'S + was / were + N / Adj   (I/He/She/It + was | You/We/They + were)'
      },
      usages: [
        'Hành động đã xảy ra và chấm dứt hoàn toàn trong quá khứ, có thời gian cụ thể rõ ràng.',
        'Chuỗi các hành động liên tiếp xảy ra trong quá khứ (kể lại câu chuyện).',
        'Thói quen hoặc trạng thái trong quá khứ nhưng nay không còn nữa (tương đương used to).'
      ],
      signals: ['yesterday', 'ago (2 days ago)', 'last night', 'last week', 'last year', 'in 1995', 'when I was young'],
      examples: [
        { en: 'I bought a new laptop yesterday.', vi: 'Tôi đã mua một chiếc laptop mới ngày hôm qua.' },
        { en: 'She opened the door, turned on the light, and sat down.', vi: 'Cô ấy mở cửa, bật đèn rồi ngồi xuống.' },
        { en: 'They were in Paris last summer.', vi: 'Mùa hè năm ngoái họ đã ở Paris.' }
      ]
    },

    // 6. Quá khứ tiếp diễn
    {
      id: 'past-continuous',
      nameVi: 'Quá khứ tiếp diễn',
      nameEn: 'Past Continuous Tense',
      timeGroup: 'past',
      type: 'continuous',
      color: '#f59e0b',
      formula: {
        affirmative: 'S + was / were + V-ing',
        negative: 'S + was / were + not + V-ing',
        question: 'Was / Were + S + V-ing ?'
      },
      usages: [
        'Hành động đang diễn ra tại một thời điểm xác định cụ thể trong quá khứ.',
        'Một hành động đang diễn ra trong quá khứ thì một hành động khác xen vào (hành động đang làm chia QKTD, xen vào chia QKĐ).',
        'Hai hay nhiều hành động diễn ra song song cùng lúc trong quá khứ (thường đi với While).'
      ],
      signals: ['at this time yesterday', 'at 8 PM last night', 'while', 'when', 'as'],
      examples: [
        { en: 'At 8 PM last night, I was studying English.', vi: 'Vào lúc 8 giờ tối qua, tôi đang học tiếng Anh.' },
        { en: 'While I was cooking, the phone rang.', vi: 'Trong lúc tôi đang nấu ăn thì chuông điện thoại reo.' },
        { en: 'While John was reading, Mary was listening to music.', vi: 'Trong khi John đang đọc sách thì Mary đang nghe nhạc.' }
      ],
      note: 'Cấu trúc kinh điển: While + QKTD, QKĐ (hành động xen ngang) | When + QKĐ, QKTD.'
    },

    // 7. Quá khứ hoàn thành
    {
      id: 'past-perfect',
      nameVi: 'Quá khứ hoàn thành',
      nameEn: 'Past Perfect Tense',
      timeGroup: 'past',
      type: 'perfect',
      color: '#d97706',
      formula: {
        affirmative: 'S + had + V3/ed',
        negative: 'S + had not (hadn\'t) + V3/ed',
        question: 'Had + S + V3/ed ?'
      },
      usages: [
        'Hành động xảy ra và hoàn tất TRƯỚC một hành động khác trong quá khứ.',
        'Hành động xảy ra và hoàn tất TRƯỚC một mốc thời gian cụ thể trong quá khứ.'
      ],
      signals: ['before', 'after', 'by the time', 'prior to', 'as soon as', 'until then'],
      examples: [
        { en: 'When I arrived at the station, the train had already left.', vi: 'Khi tôi đến nhà ga thì đoàn tàu đã rời đi mất rồi.' },
        { en: 'By 2020, they had built five bridges.', vi: 'Tính đến trước năm 2020, họ đã xây được năm cây cầu.' }
      ],
      note: 'Mẹo nhớ nhanh: "Trước QKĐ là QKHT". Cấu trúc: After + QKHT, QKĐ | Before + QKĐ, QKHT.'
    },

    // 8. Quá khứ hoàn thành tiếp diễn
    {
      id: 'past-perfect-continuous',
      nameVi: 'Quá khứ hoàn thành tiếp diễn',
      nameEn: 'Past Perfect Continuous Tense',
      timeGroup: 'past',
      type: 'perfect-continuous',
      color: '#b45309',
      formula: {
        affirmative: 'S + had + been + V-ing',
        negative: 'S + had not been + V-ing',
        question: 'Had + S + been + V-ing ?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC của một hành động bắt đầu và kéo dài liên tục trước một hành động khác trong quá khứ.'
      ],
      signals: ['until then', 'by the time', 'prior to that', 'for + khoảng thời gian'],
      examples: [
        { en: 'He had been driving for 6 hours before he stopped to rest.', vi: 'Anh ấy đã lái xe liên tục suốt 6 tiếng trước khi dừng lại nghỉ ngơi.' }
      ]
    },

    // 9. Tương lai đơn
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
        question: 'Will + S + V_inf ?'
      },
      usages: [
        'Quyết định được đưa ra tức thời ngay tại thời điểm nói (không có dự định trước).',
        'Lời dự đoán tương lai dựa trên quan điểm, niềm tin cá nhân (không có căn cứ chắc chắn).',
        'Lời hứa (promise), lời đề nghị (offer), lời đe dọa (threat).'
      ],
      signals: ['tomorrow', 'next week', 'next month', 'in the future', 'someday', 'I think', 'I believe', 'probably'],
      examples: [
        { en: 'It is cold outside. I will close the window.', vi: 'Trời ngoài kia lạnh quá. Tôi sẽ đóng cửa sổ lại ngay.' },
        { en: 'I think it will rain tomorrow.', vi: 'Tôi nghĩ ngày mai trời sẽ mưa.' },
        { en: 'I will help you with your homework.', vi: 'Tôi sẽ giúp bạn làm bài tập về nhà.' }
      ],
      note: 'Phân biệt với "Be going to + V_inf": Be going to dùng cho dự định đã tính trước hoặc dự đoán có bằng chứng cụ thể trước mắt.'
    },

    // 10. Tương lai tiếp diễn
    {
      id: 'future-continuous',
      nameVi: 'Tương lai tiếp diễn',
      nameEn: 'Future Continuous Tense',
      timeGroup: 'future',
      type: 'continuous',
      color: '#059669',
      formula: {
        affirmative: 'S + will be + V-ing',
        negative: 'S + will not be + V-ing   (won\'t be + V-ing)',
        question: 'Will + S + be + V-ing ?'
      },
      usages: [
        'Hành động đang diễn ra tại một thời điểm xác định cụ thể trong tương lai.',
        'Hành động đang diễn ra trong tương lai thì một hành động khác xen vào (hành động xen vào chia Hiện tại đơn).'
      ],
      signals: ['at this time tomorrow', 'at 9 AM next Sunday', 'this time next week'],
      examples: [
        { en: 'At 9 AM tomorrow, I will be flying to Da Nang.', vi: 'Vào lúc 9 giờ sáng mai, tôi sẽ đang trên chuyến bay tới Đà Nẵng.' },
        { en: 'When you arrive, they will be having dinner.', vi: 'Khi bạn đến nơi, họ sẽ đang dùng bữa tối.' }
      ]
    },

    // 11. Tương lai hoàn thành
    {
      id: 'future-perfect',
      nameVi: 'Tương lai hoàn thành',
      nameEn: 'Future Perfect Tense',
      timeGroup: 'future',
      type: 'perfect',
      color: '#047857',
      formula: {
        affirmative: 'S + will have + V3/ed',
        negative: 'S + will not have + V3/ed   (won\'t have + V3/ed)',
        question: 'Will + S + have + V3/ed ?'
      },
      usages: [
        'Hành động sẽ hoàn tất TRƯỚC một mốc thời gian cụ thể trong tương lai.',
        'Hành động sẽ hoàn tất TRƯỚC một hành động khác trong tương lai (hành động sau chia Hiện tại đơn).'
      ],
      signals: ['by the time', 'by next month', 'by 2030', 'before + thời gian tương lai'],
      examples: [
        { en: 'By next month, I will have finished my English course.', vi: 'Trước tháng tới, tôi sẽ hoàn thành xong khóa học tiếng Anh của mình.' },
        { en: 'They will have built the house before the rainy season starts.', vi: 'Họ sẽ xây xong ngôi nhà trước khi mùa mưa bắt đầu.' }
      ]
    },

    // 12. Tương lai hoàn thành tiếp diễn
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
        question: 'Will + S + have been + V-ing ?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC của một hành động kéo dài đến một thời điểm xác định trong tương lai.'
      ],
      signals: ['by the time', 'by next year', 'for + khoảng thời gian'],
      examples: [
        { en: 'By next year, she will have been teaching here for 15 years.', vi: 'Tính đến năm tới, cô ấy sẽ dạy học ở đây liên tục được 15 năm.' }
      ]
    }
  ];

  // Dữ liệu ma trận 12 ô chọn tương ứng với 3 mốc thời gian x 4 dạng
  const matrixRows = [
    {
      timeTitle: 'Quá khứ',
      timeSub: 'Past',
      timeColor: '#f97316',
      cells: [
        { id: 'past-simple', name: 'Quá khứ đơn', shortFormula: 'S + V2/ed' },
        { id: 'past-continuous', name: 'QK tiếp diễn', shortFormula: 'was/were + V-ing' },
        { id: 'past-perfect', name: 'QK hoàn thành', shortFormula: 'had + V3/ed' },
        { id: 'past-perfect-continuous', name: 'QK HT tiếp diễn', shortFormula: 'had been + V-ing' }
      ]
    },
    {
      timeTitle: 'Hiện tại',
      timeSub: 'Present',
      timeColor: '#6366f1',
      cells: [
        { id: 'present-simple', name: 'Hiện tại đơn', shortFormula: 'S + V(s/es)' },
        { id: 'present-continuous', name: 'HT tiếp diễn', shortFormula: 'am/is/are + V-ing' },
        { id: 'present-perfect', name: 'HT hoàn thành', shortFormula: 'have/has + V3/ed' },
        { id: 'present-perfect-continuous', name: 'HT HT tiếp diễn', shortFormula: 'have/has been + V-ing' }
      ]
    },
    {
      timeTitle: 'Tương lai',
      timeSub: 'Future',
      timeColor: '#10b981',
      cells: [
        { id: 'future-simple', name: 'Tương lai đơn', shortFormula: 'will + V_inf' },
        { id: 'future-continuous', name: 'TL tiếp diễn', shortFormula: 'will be + V-ing' },
        { id: 'future-perfect', name: 'TL hoàn thành', shortFormula: 'will have + V3/ed' },
        { id: 'future-perfect-continuous', name: 'TL HT tiếp diễn', shortFormula: 'will have been + V-ing' }
      ]
    }
  ];

  // Lấy ra thì đang được chọn
  const currentSelectedTense = useMemo(() => {
    return tensesList.find(t => t.id === selectedTenseId) || tensesList[0];
  }, [tensesList, selectedTenseId]);

  const currentTenseIndex = useMemo(() => {
    return tensesList.findIndex(t => t.id === selectedTenseId);
  }, [tensesList, selectedTenseId]);

  const goToPrev = () => {
    const prevIdx = (currentTenseIndex - 1 + tensesList.length) % tensesList.length;
    setSelectedTenseId(tensesList[prevIdx].id);
  };

  const goToNext = () => {
    const nextIdx = (currentTenseIndex + 1) % tensesList.length;
    setSelectedTenseId(tensesList[nextIdx].id);
  };

  // Lọc danh sách khi ở chế độ xem tất cả
  const filteredTenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tensesList.filter(item => {
      if (activeTimeFilter !== 'all' && item.timeGroup !== activeTimeFilter) return false;
      if (activeTypeFilter !== 'all' && item.type !== activeTypeFilter) return false;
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

  // Render chi tiết một thì với công thức xuống dòng rõ ràng, rộng rãi
  const renderTenseCard = (tense: TenseItem, indexNumber: number, isCardInList = false) => {
    return (
      <div 
        key={tense.id} 
        className="card" 
        style={{ 
          padding: '1.5rem', 
          borderLeft: `5px solid ${tense.color}`,
          marginTop: isCardInList ? 0 : '1.25rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
        }}
      >
        {/* Header Thì */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: '50%', 
              backgroundColor: `${tense.color}20`, 
              color: tense.color, 
              fontWeight: 800, 
              fontSize: '1rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `2px solid ${tense.color}40`,
              flexShrink: 0
            }}>
              {indexNumber}
            </span>

            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {tense.nameVi}
              </h2>
              <div style={{ color: tense.color, fontSize: '0.95rem', fontWeight: 600, marginTop: '0.1rem' }}>
                {tense.nameEn}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ 
              fontSize: '0.78rem', 
              fontWeight: 700, 
              textTransform: 'uppercase',
              backgroundColor: `${tense.color}15`, 
              color: tense.color, 
              padding: '0.3rem 0.65rem', 
              borderRadius: '0.4rem',
              letterSpacing: '0.03em'
            }}>
              {tense.timeGroup === 'present' ? 'Mốc Hiện tại' : tense.timeGroup === 'past' ? 'Mốc Quá khứ' : 'Mốc Tương lai'}
            </span>
          </div>
        </div>

        {/* 📐 CÔNG THỨC CHUẨN - XUỐNG DÒNG RÕ RÀNG TỪNG CÂU (KHÔNG VIẾT LIỀN BÓ HẸP) */}
        <div style={{ 
          backgroundColor: 'var(--neutral-bg)', 
          border: '1px solid var(--border-color)', 
          borderRadius: '0.75rem', 
          padding: '1.25rem',
          marginBottom: '1.25rem'
        }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <BookOpen size={17} color={tense.color} /> CÔNG THỨC CHUẨN (TỪNG DẠNG CÂU)
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {/* (+) Khẳng định */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'baseline', 
              gap: '0.75rem', 
              padding: '0.75rem 1rem', 
              backgroundColor: 'rgba(16, 185, 129, 0.08)', 
              border: '1px solid rgba(16, 185, 129, 0.25)', 
              borderRadius: '0.55rem',
              flexWrap: 'wrap'
            }}>
              <span style={{ color: '#10b981', fontWeight: 800, fontSize: '0.95rem', minWidth: '135px' }}>
                (+) Khẳng định:
              </span>
              <code style={{ color: '#10b981', fontWeight: 700, fontSize: '1.05rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                {tense.formula.affirmative}
              </code>
            </div>

            {/* (-) Phủ định */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'baseline', 
              gap: '0.75rem', 
              padding: '0.75rem 1rem', 
              backgroundColor: 'rgba(239, 68, 68, 0.08)', 
              border: '1px solid rgba(239, 68, 68, 0.25)', 
              borderRadius: '0.55rem',
              flexWrap: 'wrap'
            }}>
              <span style={{ color: '#ef4444', fontWeight: 800, fontSize: '0.95rem', minWidth: '135px' }}>
                (-) Phủ định:
              </span>
              <code style={{ color: '#ef4444', fontWeight: 700, fontSize: '1.05rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                {tense.formula.negative}
              </code>
            </div>

            {/* (?) Nghi vấn */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'baseline', 
              gap: '0.75rem', 
              padding: '0.75rem 1rem', 
              backgroundColor: 'rgba(14, 165, 233, 0.08)', 
              border: '1px solid rgba(14, 165, 233, 0.25)', 
              borderRadius: '0.55rem',
              flexWrap: 'wrap'
            }}>
              <span style={{ color: '#0ea5e9', fontWeight: 800, fontSize: '0.95rem', minWidth: '135px' }}>
                (?) Nghi vấn:
              </span>
              <code style={{ color: '#0ea5e9', fontWeight: 700, fontSize: '1.05rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                {tense.formula.question}
              </code>
            </div>

            {/* (To be) nếu có */}
            {tense.formula.beFormula && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'baseline', 
                gap: '0.75rem', 
                padding: '0.75rem 1rem', 
                backgroundColor: 'rgba(139, 92, 246, 0.08)', 
                border: '1px solid rgba(139, 92, 246, 0.25)', 
                borderRadius: '0.55rem',
                flexWrap: 'wrap'
              }}>
                <span style={{ color: '#8b5cf6', fontWeight: 800, fontSize: '0.95rem', minWidth: '135px' }}>
                  (To be):
                </span>
                <code style={{ color: '#8b5cf6', fontWeight: 700, fontSize: '1.05rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                  {tense.formula.beFormula}
                </code>
              </div>
            )}
          </div>
        </div>

        {/* Nội dung chi tiết: Cách dùng, Dấu hiệu, Ví dụ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Cách dùng chính */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.45rem 0' }}>
              🎯 Cách dùng chính:
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.65 }}>
              {tense.usages.map((u, uIdx) => (
                <li key={uIdx} style={{ marginBottom: '0.25rem' }}>{u}</li>
              ))}
            </ul>
          </div>

          {/* Dấu hiệu nhận biết */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.45rem 0' }}>
              🔑 Dấu hiệu nhận biết (Signal Words):
            </h3>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {tense.signals.map((s, sIdx) => (
                <span 
                  key={sIdx} 
                  style={{ 
                    fontSize: '0.82rem', 
                    fontWeight: 600, 
                    color: tense.color, 
                    backgroundColor: `${tense.color}15`, 
                    padding: '0.25rem 0.6rem', 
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
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>
              🗣️ Ví dụ minh họa (Bấm loa để nghe phát âm):
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {tense.examples.map((ex, exIdx) => {
                const isSpeaking = activeSpeaking === ex.en;
                return (
                  <div 
                    key={exIdx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '0.55rem',
                      backgroundColor: 'var(--neutral-bg)',
                      border: '1px solid var(--border-color)',
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {ex.en}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                        ➔ {ex.vi}
                      </div>
                    </div>

                    <button
                      onClick={() => speak(ex.en)}
                      className="btn btn-neutral"
                      style={{
                        padding: '0.35rem',
                        borderRadius: '50%',
                        width: '34px',
                        height: '34px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        color: isSpeaking ? tense.color : 'var(--text-secondary)'
                      }}
                      title="Nghe phát âm Google Dịch"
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
              fontSize: '0.88rem', 
              color: '#f59e0b', 
              backgroundColor: 'rgba(245, 158, 11, 0.08)', 
              padding: '0.75rem 0.95rem', 
              borderRadius: '0.55rem',
              lineHeight: 1.55,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem'
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <div>
                <strong>Lưu ý:</strong> {tense.note}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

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
              Chọn trực tiếp vào từng ô thì bên dưới để xem ngay công thức chi tiết, cách dùng, dấu hiệu nhận biết và câu ví dụ có phát âm chuẩn.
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

        {/* BẢNG CHỌN 12 THÌ TƯƠNG TÁC (3 MỐC THỜI GIAN × 4 DẠNG) */}
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1.25rem', 
          backgroundColor: 'var(--neutral-bg)', 
          borderRadius: '0.75rem', 
          border: '1px solid var(--border-color)',
          overflowX: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Grid size={16} color="var(--primary-color)" /> BẢNG CHỌN 12 THÌ (BẤM VÀO Ô ĐỂ XEM CHI TIẾT)
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              👉 Nhấp vào ô bất kỳ để xem
            </span>
          </div>

          <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'separate', borderSpacing: '0.5rem', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                <th style={{ padding: '0.35rem 0.5rem', textAlign: 'left', width: '16%' }}>Mốc \ Dạng</th>
                <th style={{ padding: '0.35rem 0.5rem', textAlign: 'center', width: '21%' }}>Đơn (Simple)</th>
                <th style={{ padding: '0.35rem 0.5rem', textAlign: 'center', width: '21%' }}>Tiếp diễn (Continuous)</th>
                <th style={{ padding: '0.35rem 0.5rem', textAlign: 'center', width: '21%' }}>Hoàn thành (Perfect)</th>
                <th style={{ padding: '0.35rem 0.5rem', textAlign: 'center', width: '21%' }}>HT Tiếp diễn</th>
              </tr>
            </thead>
            <tbody>
              {matrixRows.map(row => (
                <tr key={row.timeTitle}>
                  {/* Cột tiêu đề mốc thời gian */}
                  <td style={{ verticalAlign: 'middle', padding: '0.25rem 0.4rem' }}>
                    <div style={{ fontWeight: 800, color: row.timeColor, fontSize: '0.98rem' }}>
                      {row.timeTitle}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {row.timeSub}
                    </div>
                  </td>

                  {/* 4 ô thì tương ứng */}
                  {row.cells.map(cell => {
                    const isSelected = selectedTenseId === cell.id && viewMode === 'single';
                    return (
                      <td key={cell.id} style={{ padding: 0 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTenseId(cell.id);
                            setViewMode('single');
                          }}
                          style={{
                            width: '100%',
                            minHeight: '74px',
                            padding: '0.65rem 0.5rem',
                            borderRadius: '0.6rem',
                            border: isSelected ? `2.5px solid ${row.timeColor}` : '1.5px solid var(--border-color)',
                            backgroundColor: isSelected ? `${row.timeColor}18` : 'var(--card-bg, #fff)',
                            cursor: 'pointer',
                            textAlign: 'center',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.25rem',
                            boxShadow: isSelected ? `0 2px 10px ${row.timeColor}35` : 'none',
                            transition: 'all 0.18s ease'
                          }}
                          title={`Bấm để xem chi tiết: ${cell.name}`}
                        >
                          <div style={{ 
                            fontSize: '0.92rem', 
                            fontWeight: isSelected ? 800 : 700, 
                            color: isSelected ? row.timeColor : 'var(--text-primary)' 
                          }}>
                            {cell.name}
                          </div>
                          <div style={{ 
                            fontSize: '0.8rem', 
                            fontFamily: 'monospace', 
                            color: isSelected ? row.timeColor : 'var(--text-secondary)',
                            fontWeight: isSelected ? 700 : 500
                          }}>
                            {cell.shortFormula}
                          </div>
                          {isSelected && (
                            <span style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              backgroundColor: row.timeColor,
                              color: '#fff',
                              padding: '0.1rem 0.5rem',
                              borderRadius: '9999px',
                              lineHeight: 1.2,
                              marginTop: '0.1rem'
                            }}>
                              ✓ Đang xem
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* THANH ĐIỀU HƯỚNG & CHUYỂN CHẾ ĐỘ XEM */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '1rem', 
        flexWrap: 'wrap', 
        gap: '0.75rem',
        padding: '0 0.25rem'
      }}>
        {/* Điều hướng chuyển thì nhanh */}
        {viewMode === 'single' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              className="btn btn-neutral"
              onClick={goToPrev}
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.88rem' }}
              title="Chuyển sang thì trước đó"
            >
              <ArrowLeft size={16} /> Thì trước
            </button>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 700, padding: '0 0.35rem' }}>
              {currentTenseIndex + 1} / 12
            </span>
            <button
              className="btn btn-neutral"
              onClick={goToNext}
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.88rem' }}
              title="Chuyển sang thì kế tiếp"
            >
              Thì sau <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Hiển thị <strong>{filteredTenses.length}</strong> / 12 thì tiếng Anh
          </div>
        )}

        {/* Nút chuyển đổi giữa: Xem từng thì (theo ô chọn) & Xem danh sách toàn bộ */}
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button
            className={`btn ${viewMode === 'single' ? 'btn-primary' : 'btn-neutral'}`}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => setViewMode('single')}
            title="Chế độ xem tập trung 1 thì được chọn"
          >
            <Grid size={15} /> Xem theo ô chọn
          </button>
          <button
            className={`btn ${viewMode === 'all' ? 'btn-primary' : 'btn-neutral'}`}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => setViewMode('all')}
            title="Chế độ xem danh sách tất cả 12 thì cùng lúc"
          >
            <List size={15} /> Xem toàn bộ 12 thì
          </button>
        </div>
      </div>

      {/* NỘI DUNG HIỂN THỊ */}
      {viewMode === 'single' ? (
        // 1. Chế độ xem tập trung thì được chọn từ ô bấm
        <div>
          {renderTenseCard(currentSelectedTense, currentTenseIndex + 1)}
        </div>
      ) : (
        // 2. Chế độ xem toàn bộ 12 thì (có thanh tìm kiếm & bộ lọc)
        <div>
          {/* Thanh tìm kiếm & bộ lọc */}
          <div className="card" style={{ marginBottom: '1.25rem', padding: '1.25rem' }}>
            <div style={{ position: 'relative', marginBottom: '0.85rem' }}>
              <Search 
                size={18} 
                color="var(--text-secondary)" 
                style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} 
              />
              <input
                type="text"
                className="input"
                placeholder="Tìm kiếm thì (ví dụ: hiện tại đơn, since, yesterday, always, will...)"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '2.75rem', height: '44px', fontSize: '0.95rem', borderRadius: '0.6rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Mốc:</span>
                {(['all', 'present', 'past', 'future'] as const).map(tg => (
                  <button
                    key={tg}
                    className={`btn ${activeTimeFilter === tg ? 'btn-primary' : 'btn-neutral'}`}
                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.8rem' }}
                    onClick={() => setActiveTimeFilter(tg)}
                  >
                    {tg === 'all' ? 'Tất cả' : tg === 'present' ? 'Hiện tại' : tg === 'past' ? 'Quá khứ' : 'Tương lai'}
                  </button>
                ))}
              </div>

              <div style={{ width: '1px', height: '18px', backgroundColor: 'var(--border-color)' }} />

              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Dạng:</span>
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'simple', label: 'Đơn' },
                  { id: 'continuous', label: 'Tiếp diễn' },
                  { id: 'perfect', label: 'Hoàn thành' },
                  { id: 'perfect-continuous', label: 'HT Tiếp diễn' }
                ].map(tp => (
                  <button
                    key={tp.id}
                    className={`btn ${activeTypeFilter === tp.id ? 'btn-primary' : 'btn-neutral'}`}
                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}
                    onClick={() => setActiveTypeFilter(tp.id as any)}
                  >
                    {tp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Danh sách các thì */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {filteredTenses.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1rem' }}>
                  Không tìm thấy thì nào khớp với "<strong>{searchQuery}</strong>".
                </p>
                <button
                  className="btn btn-neutral"
                  onClick={() => { setSearchQuery(''); setActiveTimeFilter('all'); setActiveTypeFilter('all'); }}
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              filteredTenses.map((tense, idx) => renderTenseCard(tense, idx + 1, true))
            )}
          </div>
        </div>
      )}
    </div>
  );
}