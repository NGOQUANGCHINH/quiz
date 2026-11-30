import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Play, 
  Volume2, 
  BookOpen, 
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  X,
  Sparkles,
  CheckCircle2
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
  timeGroup: 'past' | 'present' | 'future';
  type: 'simple' | 'continuous' | 'perfect' | 'perfect-continuous';
  color: string;
  shortFormula: string;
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
  // Đọc mã thì từ hash URL (nếu có, ví dụ: #tense=past-simple)
  const getInitialTenseId = () => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#tense=')) {
      return window.location.hash.replace('#tense=', '');
    }
    return null;
  };

  const [selectedTenseId, setSelectedTenseId] = useState<string | null>(getInitialTenseId);
  const [searchQuery, setSearchQuery] = useState('');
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

  const tensesList: TenseItem[] = [
    // --- 1. NHÓM QUÁ KHỨ (PAST) ---
    {
      id: 'past-simple',
      nameVi: 'Quá khứ đơn',
      nameEn: 'Past Simple Tense',
      timeGroup: 'past',
      type: 'simple',
      color: '#f97316',
      shortFormula: 'S + V2/ed',
      formula: {
        affirmative: 'S + V2/ed   (Động từ có quy tắc thêm -ed | Bất quy tắc tra cột V2)',
        negative: 'S + did not (didn\'t) + V_inf',
        question: 'Did + S + V_inf ?',
        beFormula: 'S + was / were + N / Adj   (I/He/She/It + was | You/We/They + were)'
      },
      usages: [
        'Hành động đã xảy ra và kết thúc hoàn toàn trong quá khứ, có thời gian xác định rõ ràng.',
        'Kể lại một chuỗi các hành động liên tiếp xảy ra trong quá khứ.',
        'Thói quen hoặc trạng thái trong quá khứ nay không còn nữa (tương đương used to).'
      ],
      signals: ['yesterday', 'ago (2 days ago)', 'last night', 'last week', 'last year', 'in 1995', 'when I was young'],
      examples: [
        { en: 'I bought a new laptop yesterday.', vi: 'Tôi đã mua một chiếc laptop mới ngày hôm qua.' },
        { en: 'She opened the door, turned on the light, and sat down.', vi: 'Cô ấy mở cửa, bật đèn rồi ngồi xuống.' },
        { en: 'They were in Paris last summer.', vi: 'Mùa hè năm ngoái họ đã ở Paris.' }
      ]
    },
    {
      id: 'past-continuous',
      nameVi: 'Quá khứ tiếp diễn',
      nameEn: 'Past Continuous Tense',
      timeGroup: 'past',
      type: 'continuous',
      color: '#f97316',
      shortFormula: 'was/were + V-ing',
      formula: {
        affirmative: 'S + was / were + V-ing',
        negative: 'S + was / were + not + V-ing',
        question: 'Was / Were + S + V-ing ?'
      },
      usages: [
        'Hành động đang diễn ra tại một thời điểm xác định cụ thể trong quá khứ.',
        'Một hành động đang diễn ra trong quá khứ thì một hành động khác xen vào (đang làm chia QKTD, xen vào chia QKĐ).',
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
    {
      id: 'past-perfect',
      nameVi: 'Quá khứ hoàn thành',
      nameEn: 'Past Perfect Tense',
      timeGroup: 'past',
      type: 'perfect',
      color: '#f97316',
      shortFormula: 'had + V3/ed',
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
      note: 'Mẹo nhớ: "Trước QKĐ là QKHT". Cấu trúc: After + QKHT, QKĐ | Before + QKĐ, QKHT.'
    },
    {
      id: 'past-perfect-continuous',
      nameVi: 'Quá khứ hoàn thành tiếp diễn',
      nameEn: 'Past Perfect Continuous Tense',
      timeGroup: 'past',
      type: 'perfect-continuous',
      color: '#f97316',
      shortFormula: 'had been + V-ing',
      formula: {
        affirmative: 'S + had + been + V-ing',
        negative: 'S + had not been + V-ing',
        question: 'Had + S + been + V-ing ?'
      },
      usages: [
        'Nhấn mạnh tính LIÊN TỤC kéo dài của một hành động bắt đầu và diễn ra liên tục trước một hành động khác trong quá khứ.'
      ],
      signals: ['until then', 'by the time', 'prior to that', 'for + khoảng thời gian'],
      examples: [
        { en: 'He had been driving for 6 hours before he stopped to rest.', vi: 'Anh ấy đã lái xe liên tục suốt 6 tiếng trước khi dừng lại nghỉ ngơi.' }
      ]
    },

    // --- 2. NHÓM HIỆN TẠI (PRESENT) ---
    {
      id: 'present-simple',
      nameVi: 'Hiện tại đơn',
      nameEn: 'Present Simple Tense',
      timeGroup: 'present',
      type: 'simple',
      color: '#6366f1',
      shortFormula: 'S + V(s/es)',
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
    {
      id: 'present-continuous',
      nameVi: 'Hiện tại tiếp diễn',
      nameEn: 'Present Continuous Tense',
      timeGroup: 'present',
      type: 'continuous',
      color: '#6366f1',
      shortFormula: 'am/is/are + V-ing',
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
    {
      id: 'present-perfect',
      nameVi: 'Hiện tại hoàn thành',
      nameEn: 'Present Perfect Tense',
      timeGroup: 'present',
      type: 'perfect',
      color: '#6366f1',
      shortFormula: 'have/has + V3/ed',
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
    {
      id: 'present-perfect-continuous',
      nameVi: 'Hiện tại hoàn thành tiếp diễn',
      nameEn: 'Present Perfect Continuous Tense',
      timeGroup: 'present',
      type: 'perfect-continuous',
      color: '#6366f1',
      shortFormula: 'have/has been + V-ing',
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

    // --- 3. NHÓM TƯƠNG LAI (FUTURE) ---
    {
      id: 'future-simple',
      nameVi: 'Tương lai đơn',
      nameEn: 'Future Simple Tense',
      timeGroup: 'future',
      type: 'simple',
      color: '#10b981',
      shortFormula: 'will + V_inf',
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
    {
      id: 'future-continuous',
      nameVi: 'Tương lai tiếp diễn',
      nameEn: 'Future Continuous Tense',
      timeGroup: 'future',
      type: 'continuous',
      color: '#10b981',
      shortFormula: 'will be + V-ing',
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
    {
      id: 'future-perfect',
      nameVi: 'Tương lai hoàn thành',
      nameEn: 'Future Perfect Tense',
      timeGroup: 'future',
      type: 'perfect',
      color: '#10b981',
      shortFormula: 'will have + V3/ed',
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
    {
      id: 'future-perfect-continuous',
      nameVi: 'Tương lai hoàn thành tiếp diễn',
      nameEn: 'Future Perfect Continuous Tense',
      timeGroup: 'future',
      type: 'perfect-continuous',
      color: '#10b981',
      shortFormula: 'will have been + V-ing',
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

  // 3 Bảng được sắp xếp theo Quá khứ, Hiện tại, Tương lai
  const tenseTables = [
    {
      id: 'past',
      title: 'BẢNG CÁC THÌ QUÁ KHỨ',
      subtitle: 'Past Tenses',
      color: '#f97316',
      badge: '4 thì quá khứ',
      tenses: tensesList.filter(t => t.timeGroup === 'past')
    },
    {
      id: 'present',
      title: 'BẢNG CÁC THÌ HIỆN TẠI',
      subtitle: 'Present Tenses',
      color: '#6366f1',
      badge: '4 thì hiện tại',
      tenses: tensesList.filter(t => t.timeGroup === 'present')
    },
    {
      id: 'future',
      title: 'BẢNG CÁC THÌ TƯƠNG LAI',
      subtitle: 'Future Tenses',
      color: '#10b981',
      badge: '4 thì tương lai',
      tenses: tensesList.filter(t => t.timeGroup === 'future')
    }
  ];

  // Tìm thì đang chọn (nếu có)
  const currentTense = useMemo(() => {
    if (!selectedTenseId) return null;
    return tensesList.find(t => t.id === selectedTenseId) || null;
  }, [selectedTenseId, tensesList]);

  const currentIndex = useMemo(() => {
    if (!selectedTenseId) return -1;
    return tensesList.findIndex(t => t.id === selectedTenseId);
  }, [selectedTenseId, tensesList]);

  const handleOpenTense = (id: string) => {
    setSelectedTenseId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    setSelectedTenseId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPrevTense = () => {
    if (currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + tensesList.length) % tensesList.length;
    handleOpenTense(tensesList[prevIdx].id);
  };

  const goToNextTense = () => {
    if (currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % tensesList.length;
    handleOpenTense(tensesList[nextIdx].id);
  };

  // Phím tắt bàn phím: Esc để quay lại danh sách, mũi tên trái / phải để chuyển thì kế tiếp
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedTenseId) return;
      if (e.key === 'Escape') {
        handleBackToList();
      } else if (e.key === 'ArrowLeft') {
        goToPrevTense();
      } else if (e.key === 'ArrowRight') {
        goToNextTense();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTenseId, currentIndex]);

  // Hàm chuẩn hóa chuỗi để tìm kiếm không dấu, loại bỏ ký tự khoảng cách/phân cách
  const cleanStr = (str: string) => {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s\+\/\-_()]+/g, ' ')
      .trim();
  };

  // Tra cứu thông minh: xác định xem thì khớp từ khóa ở Dấu hiệu nhận biết, Công thức hay Tên thì
  const getSearchMatchInfo = (item: TenseItem, query: string) => {
    if (!query.trim()) return null;
    const rawQ = query.trim().toLowerCase();
    const cleanQ = cleanStr(query);

    // 1. Khớp Dấu hiệu nhận biết (Signal Words) - Ưu tiên hàng đầu
    const matchedSignal = item.signals.find(s => {
      const sRaw = s.toLowerCase();
      const sClean = cleanStr(s);
      return sRaw.includes(rawQ) || sClean.includes(cleanQ) || rawQ.includes(sClean);
    });
    if (matchedSignal) {
      return { type: 'signal' as const, text: matchedSignal };
    }

    // 2. Khớp Công thức cốt lõi hoặc công thức thành phần (Formulas)
    const formulas = [
      item.shortFormula,
      item.formula.affirmative,
      item.formula.negative,
      item.formula.question,
      item.formula.beFormula || ''
    ];
    const matchedFormula = formulas.find(f => {
      if (!f) return false;
      const fRaw = f.toLowerCase();
      const fClean = cleanStr(f);
      return fRaw.includes(rawQ) || fClean.includes(cleanQ);
    });
    if (matchedFormula) {
      return { type: 'formula' as const, text: item.shortFormula };
    }

    // 3. Khớp Tên thì (Việt hoặc Anh)
    const nameViClean = cleanStr(item.nameVi);
    const nameEnClean = cleanStr(item.nameEn);
    if (
      item.nameVi.toLowerCase().includes(rawQ) ||
      nameViClean.includes(cleanQ) ||
      item.nameEn.toLowerCase().includes(rawQ) ||
      nameEnClean.includes(cleanQ)
    ) {
      return { type: 'name' as const, text: item.nameVi };
    }

    // 4. Khớp Cách dùng (Usages)
    const matchedUsage = item.usages.find(u => {
      return u.toLowerCase().includes(rawQ) || cleanStr(u).includes(cleanQ);
    });
    if (matchedUsage) {
      return { type: 'usage' as const, text: matchedUsage };
    }

    return null;
  };

  const matchesSearch = (item: TenseItem) => {
    if (!searchQuery.trim()) return true;
    return getSearchMatchInfo(item, searchQuery) !== null;
  };

  // ================= VIEW 1: TRANG CHI TIẾT TỪNG THÌ (FULL GIAO DIỆN CÓ NÚT QUAY LẠI NHƯ ÔN THI) =================
  if (currentTense) {
    return (
      <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', paddingBottom: '3.5rem' }}>
        {/* THANH ĐIỀU HƯỚNG TRÊN CÙNG: Nút quay lại chuẩn như phần ôn thi + Breadcrumbs + Nút chuyển thì */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '1rem',
          marginBottom: '1.25rem' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <button
              onClick={handleBackToList}
              className="btn btn-neutral"
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.5rem', 
                fontWeight: 700, 
                padding: '0.6rem 1.15rem', 
                borderRadius: '0.6rem',
                border: '1.5px solid var(--border-color)',
                fontSize: '0.92rem'
              }}
            >
              <ArrowLeft size={18} /> Quay lại danh sách 12 thì
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              <span style={{ cursor: 'pointer', color: 'var(--primary-color)', fontWeight: 600 }} onClick={handleBackToList}>
                12 Thì Tiếng Anh
              </span>
              <span>/</span>
              <span style={{ fontWeight: 700, color: currentTense.color }}>
                {currentTense.timeGroup === 'past' ? 'Quá khứ' : currentTense.timeGroup === 'present' ? 'Hiện tại' : 'Tương lai'}
              </span>
              <span>/</span>
              <strong style={{ color: 'var(--text-primary)' }}>{currentTense.nameVi}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-neutral"
              onClick={goToPrevTense}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 0.85rem', fontSize: '0.88rem' }}
              title="Thì trước (Phím mũi tên trái)"
            >
              <ArrowLeft size={16} /> Thì trước
            </button>
            
            <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-secondary)', padding: '0 0.35rem' }}>
              {currentIndex + 1} / 12
            </span>

            <button
              className="btn btn-neutral"
              onClick={goToNextTense}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 0.85rem', fontSize: '0.88rem' }}
              title="Thì sau (Phím mũi tên phải)"
            >
              Thì sau <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* THANH CHUYỂN NHANH 12 THÌ (Quick Switcher Pill Bar) */}
        <div 
          className="card"
          style={{ 
            padding: '0.75rem 1rem', 
            marginBottom: '1.5rem', 
            display: 'flex', 
            gap: '0.5rem', 
            overflowX: 'auto',
            scrollbarWidth: 'thin'
          }}
        >
          {tensesList.map((t, idx) => {
            const isActive = t.id === currentTense.id;
            return (
              <button
                key={t.id}
                onClick={() => handleOpenTense(t.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '0.55rem',
                  fontSize: '0.88rem',
                  fontWeight: isActive ? 800 : 600,
                  whiteSpace: 'nowrap',
                  border: isActive ? `2px solid ${t.color}` : '1px solid var(--border-color)',
                  backgroundColor: isActive ? `${t.color}20` : 'var(--neutral-bg)',
                  color: isActive ? t.color : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{ 
                  width: '20px', 
                  height: '20px', 
                  borderRadius: '50%', 
                  backgroundColor: isActive ? t.color : 'var(--border-color)', 
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  fontSize: '0.72rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700
                }}>
                  {idx + 1}
                </span>
                <span>{t.nameVi}</span>
              </button>
            );
          })}
        </div>

        {/* NỘI DUNG CHÍNH CỦA TRANG CHI TIẾT THÌ */}
        <div 
          className="card" 
          style={{ 
            padding: '2rem', 
            borderRadius: '1rem', 
            border: `2px solid ${currentTense.color}35`, 
            borderLeft: `8px solid ${currentTense.color}`,
            boxShadow: `0 8px 30px ${currentTense.color}10`,
            backgroundColor: 'var(--card-bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
          }}
        >
          {/* Header Thông tin cơ bản */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '50%', 
                backgroundColor: `${currentTense.color}20`, 
                color: currentTense.color, 
                fontWeight: 900, 
                fontSize: '1.4rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `2px solid ${currentTense.color}50`
              }}>
                {currentIndex + 1}
              </span>

              <div>
                <h1 style={{ fontSize: '2rem', fontWeight: 900, margin: '0 0 0.35rem 0', color: 'var(--text-primary)' }}>
                  {currentTense.nameVi}
                </h1>
                <div style={{ color: currentTense.color, fontSize: '1.15rem', fontWeight: 700 }}>
                  {currentTense.nameEn}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ 
                fontSize: '0.88rem', 
                fontWeight: 800, 
                textTransform: 'uppercase',
                backgroundColor: `${currentTense.color}15`, 
                color: currentTense.color, 
                padding: '0.4rem 0.95rem', 
                borderRadius: '0.45rem',
                border: `1.5px solid ${currentTense.color}30`
              }}>
                {currentTense.timeGroup === 'past' ? 'Quá khứ' : currentTense.timeGroup === 'present' ? 'Hiện tại' : 'Tương lai'}
              </span>

              <span style={{ 
                fontSize: '0.88rem', 
                fontWeight: 800, 
                textTransform: 'uppercase',
                backgroundColor: 'var(--neutral-bg)', 
                color: 'var(--text-secondary)', 
                padding: '0.4rem 0.95rem', 
                borderRadius: '0.45rem',
                border: '1px solid var(--border-color)'
              }}>
                {currentTense.type === 'simple' ? 'Dạng Đơn' : currentTense.type === 'continuous' ? 'Tiếp diễn' : currentTense.type === 'perfect' ? 'Hoàn thành' : 'HT Tiếp diễn'}
              </span>
            </div>
          </div>

          {/* 1. CÔNG THỨC CHUẨN */}
          <div style={{ 
            backgroundColor: 'var(--neutral-bg)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '0.85rem', 
            padding: '1.5rem' 
          }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.15rem', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={20} color={currentTense.color} /> CÔNG THỨC CHUẨN (TỪNG DẠNG CÂU XUỐNG DÒNG)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {/* (+) Khẳng định */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'baseline', 
                gap: '1rem', 
                padding: '1rem 1.25rem', 
                backgroundColor: 'rgba(16, 185, 129, 0.08)', 
                border: '1.5px solid rgba(16, 185, 129, 0.28)', 
                borderRadius: '0.65rem',
                flexWrap: 'wrap'
              }}>
                <span style={{ color: '#10b981', fontWeight: 800, fontSize: '1.02rem', minWidth: '150px' }}>
                  (+) Khẳng định:
                </span>
                <code style={{ color: '#10b981', fontWeight: 700, fontSize: '1.12rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                  {currentTense.formula.affirmative}
                </code>
              </div>

              {/* (-) Phủ định */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'baseline', 
                gap: '1rem', 
                padding: '1rem 1.25rem', 
                backgroundColor: 'rgba(239, 68, 68, 0.08)', 
                border: '1.5px solid rgba(239, 68, 68, 0.28)', 
                borderRadius: '0.65rem',
                flexWrap: 'wrap'
              }}>
                <span style={{ color: '#ef4444', fontWeight: 800, fontSize: '1.02rem', minWidth: '150px' }}>
                  (-) Phủ định:
                </span>
                <code style={{ color: '#ef4444', fontWeight: 700, fontSize: '1.12rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                  {currentTense.formula.negative}
                </code>
              </div>

              {/* (?) Nghi vấn */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'baseline', 
                gap: '1rem', 
                padding: '1rem 1.25rem', 
                backgroundColor: 'rgba(14, 165, 233, 0.08)', 
                border: '1.5px solid rgba(14, 165, 233, 0.28)', 
                borderRadius: '0.65rem',
                flexWrap: 'wrap'
              }}>
                <span style={{ color: '#0ea5e9', fontWeight: 800, fontSize: '1.02rem', minWidth: '150px' }}>
                  (?) Nghi vấn:
                </span>
                <code style={{ color: '#0ea5e9', fontWeight: 700, fontSize: '1.12rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                  {currentTense.formula.question}
                </code>
              </div>

              {/* (To be) */}
              {currentTense.formula.beFormula && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'baseline', 
                  gap: '1rem', 
                  padding: '1rem 1.25rem', 
                  backgroundColor: 'rgba(139, 92, 246, 0.08)', 
                  border: '1.5px solid rgba(139, 92, 246, 0.28)', 
                  borderRadius: '0.65rem',
                  flexWrap: 'wrap'
                }}>
                  <span style={{ color: '#8b5cf6', fontWeight: 800, fontSize: '1.02rem', minWidth: '150px' }}>
                    (To be):
                  </span>
                  <code style={{ color: '#8b5cf6', fontWeight: 700, fontSize: '1.12rem', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                    {currentTense.formula.beFormula}
                  </code>
                </div>
              )}
            </div>
          </div>

          {/* 2. CÁCH DÙNG CHÍNH */}
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.85rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🎯 Cách dùng chính:
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {currentTense.usages.map((u, uIdx) => (
                <div 
                  key={uIdx} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'flex-start', 
                    gap: '0.65rem',
                    padding: '0.85rem 1.15rem',
                    backgroundColor: 'var(--neutral-bg)',
                    borderRadius: '0.6rem',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    fontSize: '0.98rem',
                    lineHeight: 1.65
                  }}
                >
                  <CheckCircle2 size={20} color={currentTense.color} style={{ flexShrink: 0, marginTop: '0.12rem' }} />
                  <span>{u}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. TỪ KHÓA DẤU HIỆU NHẬN BIẾT */}
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.85rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🔑 Từ khóa dấu hiệu nhận biết (Signal Words):
            </h2>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {currentTense.signals.map((s, sIdx) => (
                <span 
                  key={sIdx} 
                  style={{ 
                    fontSize: '0.92rem', 
                    fontWeight: 700, 
                    color: currentTense.color, 
                    backgroundColor: `${currentTense.color}15`, 
                    border: `1.5px solid ${currentTense.color}35`,
                    padding: '0.4rem 0.85rem', 
                    borderRadius: '0.5rem' 
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* 4. VÍ DỤ MINH HỌA CÓ LOA PHÁT ÂM */}
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.85rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🗣️ Câu ví dụ thực tế (Bấm loa để nghe phát âm):
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '0.85rem' }}>
              {currentTense.examples.map((ex, exIdx) => {
                const isSpeaking = activeSpeaking === ex.en;
                return (
                  <div 
                    key={exIdx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1.15rem',
                      borderRadius: '0.65rem',
                      backgroundColor: 'var(--neutral-bg)',
                      border: '1px solid var(--border-color)',
                      gap: '0.85rem'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {ex.en}
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        ➔ {ex.vi}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => speak(ex.en)}
                      className="btn btn-neutral"
                      style={{
                        padding: '0.45rem',
                        borderRadius: '50%',
                        width: '38px',
                        height: '38px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        backgroundColor: isSpeaking ? currentTense.color : undefined,
                        color: isSpeaking ? '#fff' : currentTense.color,
                        border: `1.5px solid ${currentTense.color}50`
                      }}
                      title="Nghe phát âm chuẩn"
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. LƯU Ý ĐẶC BIỆT */}
          {currentTense.note && (
            <div style={{ 
              fontSize: '0.95rem', 
              color: '#f59e0b', 
              backgroundColor: 'rgba(245, 158, 11, 0.08)', 
              border: '1.5px solid rgba(245, 158, 11, 0.35)',
              padding: '1rem 1.25rem', 
              borderRadius: '0.65rem',
              lineHeight: 1.6,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem'
            }}>
              <AlertCircle size={22} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <div>
                <strong>Lưu ý quan trọng:</strong> {currentTense.note}
              </div>
            </div>
          )}

          {/* Navigation chân trang */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            borderTop: '1px solid var(--border-color)', 
            paddingTop: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <button
              type="button"
              onClick={goToPrevTense}
              className="btn btn-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.25rem', fontWeight: 600 }}
            >
              <ArrowLeft size={17} /> {tensesList[(currentIndex - 1 + tensesList.length) % tensesList.length].nameVi}
            </button>

            <button
              type="button"
              onClick={handleBackToList}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.5rem', fontWeight: 700 }}
            >
              <ArrowLeft size={17} /> Quay lại danh sách 12 thì
            </button>

            <button
              type="button"
              onClick={goToNextTense}
              className="btn btn-neutral"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.25rem', fontWeight: 600 }}
            >
              {tensesList[(currentIndex + 1) % tensesList.length].nameVi} <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= VIEW 2: TRANG TỔNG QUAN 12 THÌ (CÁC BẢNG QUÁ KHỨ, HIỆN TẠI, TƯƠNG LAI) =================
  const totalMatches = useMemo(() => {
    if (!searchQuery.trim()) return 12;
    return tensesList.filter(matchesSearch).length;
  }, [searchQuery, tensesList]);

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* Khung tìm kiếm & tra cứu nhanh các thì */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        {/* Thanh tìm kiếm tra cứu nhanh */}
        <div style={{ position: 'relative' }}>
          <Search 
            size={18} 
            color="var(--text-secondary)" 
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} 
          />
          <input
            type="text"
            className="input"
            placeholder="Tra nhanh Dấu hiệu (yesterday, since, ago, by the time...) hoặc Công thức (had+V3, was/were, will have...)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                const first = tensesList.find(matchesSearch);
                if (first) handleOpenTense(first.id);
              } else if (e.key === 'Escape') {
                setSearchQuery('');
              }
            }}
            style={{ paddingLeft: '2.75rem', paddingRight: searchQuery ? '2.75rem' : '1rem', height: '48px', fontSize: '0.96rem', borderRadius: '0.6rem' }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '0.85rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '0.25rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Xóa tìm kiếm (Esc)"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Gợi ý tra cứu nhanh Dấu hiệu & Công thức phổ biến */}
        <div style={{ marginTop: '0.85rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span>⚡ Bấm để tra nhanh dấu hiệu hoặc công thức:</span>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {[
              { label: 'yesterday / ago', query: 'yesterday', type: 'signal' },
              { label: 'since / for', query: 'since', type: 'signal' },
              { label: 'now / at the moment', query: 'now', type: 'signal' },
              { label: 'by the time', query: 'by the time', type: 'signal' },
              { label: 'already / yet / just', query: 'already', type: 'signal' },
              { label: 'tomorrow / next', query: 'tomorrow', type: 'signal' },
              { label: 'when / while', query: 'while', type: 'signal' },
              { label: 'had + V3', query: 'had + V3', type: 'formula' },
              { label: 'have/has + V3', query: 'have + V3', type: 'formula' },
              { label: 'was/were + V-ing', query: 'was/were', type: 'formula' },
              { label: 'am/is/are + V-ing', query: 'am/is/are', type: 'formula' },
              { label: 'will have + V3', query: 'will have', type: 'formula' }
            ].map(item => {
              const isSelected = searchQuery.toLowerCase() === item.query.toLowerCase();
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSearchQuery(isSelected ? '' : item.query)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.3rem 0.7rem',
                    borderRadius: '2rem',
                    fontSize: '0.82rem',
                    fontWeight: isSelected ? 800 : 600,
                    cursor: 'pointer',
                    border: isSelected 
                      ? '1.5px solid var(--primary-color)' 
                      : '1px solid var(--border-color)',
                    backgroundColor: isSelected 
                      ? 'var(--primary-color)' 
                      : 'var(--neutral-bg)',
                    color: isSelected 
                      ? '#fff' 
                      : item.type === 'formula' ? 'var(--primary-color)' : 'var(--text-primary)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {item.type === 'formula' ? '📐' : '🔑'} {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Thông báo kết quả tìm kiếm */}
      {searchQuery.trim() && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', padding: '0.75rem 1.25rem', backgroundColor: 'var(--neutral-bg)', borderRadius: '0.65rem', border: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>
            Tìm thấy <strong>{totalMatches}</strong> / 12 thì phù hợp với: "<strong>{searchQuery}</strong>"
          </div>
          <button 
            type="button" 
            className="btn btn-neutral"
            onClick={() => setSearchQuery('')}
            style={{ padding: '0.3rem 0.75rem', fontSize: '0.84rem' }}
          >
            Xóa tìm kiếm (Xem tất cả 12 thì)
          </button>
        </div>
      )}

      {/* Trường hợp không tìm thấy thì nào */}
      {searchQuery.trim() && totalMatches === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔍</div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>
            Không tìm thấy thì nào khớp với "{searchQuery}"
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0 0 1.25rem 0' }}>
            Bạn có thể thử tra các từ khóa như: <code>yesterday</code>, <code>since</code>, <code>had + v3</code>, <code>was/were</code>, <code>by the time</code>...
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => setSearchQuery('')}
            style={{ padding: '0.55rem 1.25rem', fontSize: '0.9rem' }}
          >
            Xem lại tất cả 12 thì
          </button>
        </div>
      )}

      {/* DANH SÁCH CÁC BẢNG (QUÁ KHỨ, HIỆN TẠI, TƯƠNG LAI) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        {tenseTables.map(table => {
          const visibleTenses = table.tenses.filter(matchesSearch);
          if (searchQuery.trim() && visibleTenses.length === 0) return null;

          return (
            <div key={table.id} className="tense-table-section">
              {/* Tiêu đề của Bảng mốc thời gian */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                marginBottom: '1rem', 
                paddingBottom: '0.65rem', 
                borderBottom: `2px solid ${table.color}35`,
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div style={{ 
                    width: '12px', 
                    height: '24px', 
                    backgroundColor: table.color, 
                    borderRadius: '4px' 
                  }} />
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                    {table.title}
                  </h2>
                  <span style={{ fontSize: '0.92rem', color: table.color, fontWeight: 600 }}>
                    ({table.subtitle})
                  </span>
                </div>

                <span style={{ 
                  fontSize: '0.82rem', 
                  fontWeight: 700, 
                  backgroundColor: `${table.color}15`, 
                  color: table.color, 
                  padding: '0.25rem 0.65rem', 
                  borderRadius: '0.4rem' 
                }}>
                  {table.badge}
                </span>
              </div>

              {/* LƯỚI 4 Ô THẺ (GIỐNG CARD TRÊN BẢN VẼ / ẢNH MẪU) */}
              <div className="dashboard-cards-grid">
                {visibleTenses.map(tense => {
                  const matchInfo = getSearchMatchInfo(tense, searchQuery);
                  const isSelected = selectedTenseId === tense.id;
                  return (
                    <div 
                      key={tense.id} 
                      className="card dashboard-quiz-card"
                      onClick={() => handleOpenTense(tense.id)}
                      style={{ 
                        cursor: 'pointer',
                        border: isSelected 
                          ? `2.5px solid ${table.color}` 
                          : matchInfo ? `2px solid ${table.color}` : '1.5px solid var(--border-color)',
                        borderRadius: '0.85rem',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        backgroundColor: 'var(--card-bg)',
                        boxShadow: isSelected
                          ? `0 8px 25px ${table.color}35`
                          : matchInfo ? `0 6px 20px ${table.color}20` : '0 2px 10px rgba(0,0,0,0.04)',
                        transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.transform = 'translateY(-3px)';
                          e.currentTarget.style.borderColor = table.color;
                          e.currentTarget.style.boxShadow = `0 6px 20px ${table.color}25`;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.borderColor = matchInfo ? table.color : 'var(--border-color)';
                          e.currentTarget.style.boxShadow = matchInfo ? `0 6px 20px ${table.color}20` : '0 2px 10px rgba(0,0,0,0.04)';
                        }
                      }}
                    >
                      <div>
                        {/* Huy hiệu loại thì */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', minHeight: '1.8rem' }}>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 700, 
                            padding: '0.25rem 0.6rem', 
                            borderRadius: '0.35rem',
                            backgroundColor: `${table.color}15`,
                            color: table.color,
                            textTransform: 'uppercase',
                            letterSpacing: '0.02em'
                          }}>
                            {tense.type === 'simple' ? 'Dạng Đơn' : tense.type === 'continuous' ? 'Tiếp diễn' : tense.type === 'perfect' ? 'Hoàn thành' : 'HT Tiếp diễn'}
                          </span>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            {isSelected && (
                              <span style={{ 
                                fontSize: '0.72rem', 
                                fontWeight: 800, 
                                padding: '0.2rem 0.5rem', 
                                borderRadius: '0.35rem',
                                backgroundColor: table.color,
                                color: '#fff'
                              }}>
                                ● ĐANG MỞ
                              </span>
                            )}
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              {tense.signals.length} dấu hiệu
                            </span>
                          </div>
                        </div>

                        {/* Tiêu đề thì đồng đều chiều cao tuyệt đối */}
                        <div style={{ minHeight: '4.75rem', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.25rem 0', lineHeight: 1.3 }}>
                            {tense.nameVi}
                          </h3>
                          <div style={{ fontSize: '0.86rem', color: table.color, fontWeight: 600, lineHeight: 1.25 }}>
                            {tense.nameEn}
                          </div>
                        </div>

                        {/* Điểm nhấn khi khớp từ khóa tìm kiếm */}
                        {matchInfo && (
                          <div style={{
                            marginBottom: '0.85rem',
                            padding: '0.4rem 0.65rem',
                            borderRadius: '0.45rem',
                            backgroundColor: matchInfo.type === 'signal' ? 'rgba(16, 185, 129, 0.12)' : matchInfo.type === 'formula' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(14, 165, 233, 0.12)',
                            border: `1px solid ${matchInfo.type === 'signal' ? '#10b981' : matchInfo.type === 'formula' ? '#6366f1' : '#0ea5e9'}45`,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            color: matchInfo.type === 'signal' ? '#10b981' : matchInfo.type === 'formula' ? '#6366f1' : '#0ea5e9',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem'
                          }}>
                            {matchInfo.type === 'signal' && <>🔑 Khớp dấu hiệu: "{matchInfo.text}"</>}
                            {matchInfo.type === 'formula' && <>📐 Khớp công thức: <code>{matchInfo.text}</code></>}
                            {matchInfo.type === 'name' && <>✨ Khớp tên thì</>}
                            {matchInfo.type === 'usage' && <>🎯 Khớp cách dùng: {matchInfo.text.slice(0, 40)}...</>}
                          </div>
                        )}

                        {/* Hộp tóm tắt công thức chính căn đều chiều cao ngang bằng nhau */}
                        <div style={{ 
                          backgroundColor: 'var(--neutral-bg)', 
                          padding: '0.75rem 0.85rem', 
                          borderRadius: '0.55rem', 
                          marginBottom: '1.25rem',
                          border: '1px solid var(--border-color)',
                          minHeight: '4.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center'
                        }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>
                            Công thức cốt lõi:
                          </div>
                          <code style={{ fontSize: '0.96rem', fontWeight: 700, color: table.color, fontFamily: 'monospace' }}>
                            {tense.shortFormula}
                          </code>
                        </div>
                      </div>

                      {/* Nút Xem chi tiết lý thuyết & công thức */}
                      <button 
                        type="button"
                        className="btn btn-primary" 
                        style={{ 
                          width: '100%', 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          gap: '0.45rem',
                          fontWeight: 700,
                          padding: '0.75rem 1rem',
                          borderRadius: '0.55rem',
                          fontSize: '0.92rem'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenTense(tense.id);
                        }}
                      >
                        <BookOpen size={16} /> Tra cứu chi tiết
                      </button>
                    </div>
                  );
                })}
              </div>


            </div>
          );
        })}
      </div>
    </div>
  );
}