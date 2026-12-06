import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Search, 
  SearchX,
  Volume2, 
  BookOpen, 
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  X,
  Zap,
  Target,
  KeyRound,
  Sigma,
  Pin,
  Circle
} from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice } from '../utils/tts';

interface Example {
  en: string;
  vi: string;
}

interface VerbFormGroup {
  title: string;
  affirmative: string;
  negative: string;
  question: string;
  examples?: { tag: string; en: string; vi: string }[];
}

interface ComparisonItem {
  en: string;
  vi: string;
  tense?: string;
}

interface AdverbsGuide {
  title?: string;
  rule: string;
  items: { word: string; meaning: string }[];
  examples: string[];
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
  formulaGroups?: VerbFormGroup[];
  comparisons?: ComparisonItem[];
  adverbsGuide?: AdverbsGuide;
  usages: string[];
  signals: string[];
  examples: Example[];
  note?: string;
}

export default function EnglishTensesPage() {
  const { tenseId } = useParams<{ tenseId?: string }>();
  const navigate = useNavigate();

  // Tương thích link cũ dạng #tense=past-simple -> tự chuyển sang URL /tenses/past-simple
  useEffect(() => {
    if (!tenseId && typeof window !== 'undefined' && window.location.hash.startsWith('#tense=')) {
      const hashId = window.location.hash.replace('#tense=', '');
      if (hashId) {
        navigate(`/tenses/${hashId}`, { replace: true });
      }
    }
  }, [tenseId, navigate]);

  const selectedTenseId = tenseId || null;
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

  // DANH SÁCH TOÀN BỘ 12 THÌ TIẾNG ANH CHUẨN
  const tensesList: TenseItem[] = [
    // --- 1. NHÓM QUÁ KHỨ (PAST) ---
    {
      id: "past-simple",
      nameVi: "Quá khứ đơn",
      nameEn: "Past Simple Tense",
      timeGroup: "past",
      type: "simple",
      color: "#f97316",
      shortFormula: "S + V2/ed | was/were",
      formula: {
        affirmative: "S + V2/ed   (Động từ có quy tắc thêm -ed | Bất quy tắc tra cột V2)",
        negative: "S + didn't + V0",
        question: "(Wh) + Did + S + V0 ?",
        beFormula: "S + was / were + ...   (wasn't / weren't)",
      },
      formulaGroups: [
        {
          title: "1. To be (was / were)",
          affirmative: "S + was / were + ...",
          negative: "S + was / were + not + ...   (wasn't / weren't)",
          question: "(Wh) + Was / Were + S + ... ?",
          examples: [
            { tag: "(+)", en: "He was a student.", vi: "Anh ấy từng là học sinh." },
            { tag: "(-)", en: "He was not a student.", vi: "Anh ấy không phải là học sinh." },
            { tag: "(?)", en: "Was he a student?", vi: "Anh ấy có phải là học sinh không?" },
          ],
        },
        {
          title: "2. Động từ thường (V thường)",
          affirmative: "S + V2/ed",
          negative: "S + didn't + V0",
          question: "(Wh) + Did + S + V0 ?",
          examples: [
            { tag: "(+)", en: "He ate a hamburger.", vi: "Anh ấy đã ăn một cái hamburger." },
            { tag: "(-)", en: "He didn't eat a hamburger.", vi: "Anh ấy đã không ăn hamburger." },
            { tag: "(?)", en: "Did he eat a hamburger?", vi: "Anh ấy có ăn hamburger không?" },
          ],
        },
      ],
      comparisons: [
        { en: "He ate a hamburger.", vi: "Đã ăn xong trong quá khứ", tense: "Quá khứ đơn" },
        { en: "He eats a hamburger every day.", vi: "Thói quen lặp lại", tense: "Hiện tại đơn" },
        { en: "He has eaten a hamburger.", vi: "Từ nãy đến giờ", tense: "Hiện tại hoàn thành" },
        { en: "He has just eaten a hamburger.", vi: "Vừa mới ăn xong", tense: "HTHT + just" },
      ],
      usages: [
        "Hành động xảy ra trong quá khứ – đã kết thúc — VD: I lived in Ho Chi Minh City 2 years ago. / I made a chocolate cake yesterday.",
        "Thói quen trong quá khứ (used to / when I was young, a child, a kid) — VD: I used to get up at 6 o'clock. / When I was young, I often went fishing with my dad.",
        "Một loạt hành động xảy ra liên tiếp trong quá khứ — VD: Last night I got home, I opened the door, I took off my jacket, I drank some water, I ate dinner.",
      ],
      signals: [
        "yesterday",
        "the day before yesterday",
        "ago (2 years ago / a week ago)",
        "last night",
        "last week",
        "last month",
        "last year",
        "last summer",
        "in + năm quá khứ (in 1995 / in 2020)",
        "in the past",
        "this morning (đã qua)",
        "just now",
        "earlier",
        "that day",
        "when I was young / a child / a kid",
        "used to",
        "once (đã từng)",
      ],
      adverbsGuide: {
        title: "Phân biệt cấu trúc Used to:",
        items: [
          { word: "used to + V0", meaning: "hồi trước đã từng (I used to cook every morning.)" },
          { word: "be (am/is/are) + used to + V-ing/N", meaning: "đã quen với (I am used to eating out.)" },
          { word: "get + used to + V-ing/N", meaning: "đang dần quen với (I get used to working on the farm.)" },
        ],
        rule: "To be ở quá khứ: I / He / She / It + was (wasn't); You / We / They + were (weren't). Phủ định & câu hỏi V thường nhớ trả về V0 sau did/didn't.",
        examples: [
          "I was at home.",
          "I used to ride a bike to work every day.",
        ],
      },
      examples: [
        { en: "I was at home.", vi: "Tôi đã ở nhà." },
        { en: "I lived in Ho Chi Minh City 2 years ago.", vi: "Tôi đã sống ở TP.HCM cách đây 2 năm." },
        { en: "I made a chocolate cake yesterday.", vi: "Hôm qua tôi đã làm một chiếc bánh sô-cô-la." },
        { en: "When I was young, I often went fishing with my dad.", vi: "Khi còn nhỏ, tôi thường đi câu cá với bố." },
        { en: "I used to ride a bike to work every day.", vi: "Hồi trước tôi từng đạp xe đi làm mỗi ngày." },
        { en: "Last night I got home, I opened the door, I took off my jacket, I drank some water, I ate dinner.", vi: "Tối qua tôi về nhà, mở cửa, cởi áo khoác, uống chút nước rồi ăn tối." },
      ],
    },
    {
      id: "past-continuous",
      nameVi: "Quá khứ tiếp diễn",
      nameEn: "Past Continuous Tense",
      timeGroup: "past",
      type: "continuous",
      color: "#f97316",
      shortFormula: "was/were + V-ing",
      formula: {
        affirmative: "S + was / were + V-ing",
        negative: "S + was / were + not + V-ing",
        question: "Was / Were + S + V-ing ?",
      },
      usages: [
        "Hành động đang diễn ra tại một thời điểm xác định cụ thể trong quá khứ.",
        "Một hành động đang diễn ra trong quá khứ thì một hành động khác xen vào (đang làm chia QKTD, xen vào chia QKĐ).",
        "Hai hay nhiều hành động diễn ra song song cùng lúc trong quá khứ (thường đi với While).",
      ],
      signals: [
        "at + giờ + thời gian quá khứ (at 8 PM last night)",
        "at this time yesterday",
        "at this time last week / last year",
        "at that time",
        "at that moment",
        "while",
        "when",
        "as / just as",
        "all day yesterday",
        "all night",
        "from ... to ... yesterday",
        "between ... and ... last night",
        "during + thời gian quá khứ",
      ],
      examples: [
        {
          en: "At 8 PM last night, I was studying English.",
          vi: "Vào lúc 8 giờ tối qua, tôi đang học tiếng Anh.",
        },
        {
          en: "While I was cooking, the phone rang.",
          vi: "Trong lúc tôi đang nấu ăn thì chuông điện thoại reo.",
        },
        {
          en: "While John was reading, Mary was listening to music.",
          vi: "Trong khi John đang đọc sách thì Mary đang nghe nhạc.",
        },
      ],
      note: "Cấu trúc kinh điển: While + QKTD, QKĐ (hành động xen ngang) | When + QKĐ, QKTD.",
    },
    {
      id: "past-perfect",
      nameVi: "Quá khứ hoàn thành",
      nameEn: "Past Perfect Tense",
      timeGroup: "past",
      type: "perfect",
      color: "#f97316",
      shortFormula: "had + V3/ed",
      formula: {
        affirmative: "S + had + V3/ed",
        negative: "S + had not (hadn't) + V3/ed",
        question: "Had + S + V3/ed ?",
      },
      usages: [
        "Hành động xảy ra và hoàn tất TRƯỚC một hành động khác trong quá khứ.",
        "Hành động xảy ra và hoàn tất TRƯỚC một mốc thời gian cụ thể trong quá khứ.",
      ],
      signals: [
        "before + QKĐ",
        "after + QKHT",
        "by the time + QKĐ",
        "by + mốc quá khứ (by 2020 / by yesterday)",
        "by the end of + quá khứ",
        "prior to",
        "as soon as",
        "until then / till then",
        "up to then",
        "already (trong quá khứ)",
        "just (trong quá khứ)",
        "never / ever (trước mốc quá khứ)",
        "when",
        "no sooner ... than",
        "hardly / scarcely ... when",
      ],
      examples: [
        {
          en: "When I arrived at the station, the train had already left.",
          vi: "Khi tôi đến nhà ga thì đoàn tàu đã rời đi mất rồi.",
        },
        {
          en: "By 2020, they had built five bridges.",
          vi: "Tính đến trước năm 2020, họ đã xây được năm cây cầu.",
        },
      ],
      note: 'Mẹo nhớ: "Trước QKĐ là QKHT". Cấu trúc: After + QKHT, QKĐ | Before + QKĐ, QKHT.',
    },
    {
      id: "past-perfect-continuous",
      nameVi: "Quá khứ hoàn thành tiếp diễn",
      nameEn: "Past Perfect Continuous Tense",
      timeGroup: "past",
      type: "perfect-continuous",
      color: "#f97316",
      shortFormula: "had been + V-ing",
      formula: {
        affirmative: "S + had + been + V-ing",
        negative: "S + had not been + V-ing",
        question: "Had + S + been + V-ing ?",
      },
      usages: [
        "Nhấn mạnh tính LIÊN TỤC kéo dài của một hành động bắt đầu và diễn ra liên tục trước một hành động khác trong quá khứ.",
      ],
      signals: [
        "for + khoảng thời gian (trước mốc QK)",
        "since + mốc quá khứ",
        "by the time + QKĐ",
        "before + QKĐ / mốc quá khứ",
        "until then",
        "prior to that time",
        "all day / all night / all week (trong QK)",
        "the whole day / morning (trong QK)",
        "how long (trong quá khứ)",
        "continuously / non-stop",
      ],
      examples: [
        {
          en: "He had been driving for 6 hours before he stopped to rest.",
          vi: "Anh ấy đã lái xe liên tục suốt 6 tiếng trước khi dừng lại nghỉ ngơi.",
        },
      ],
    },

    // --- 2. NHÓM HIỆN TẠI (PRESENT) ---
    {
      id: "present-simple",
      nameVi: "Hiện tại đơn",
      nameEn: "Present Simple Tense",
      timeGroup: "present",
      type: "simple",
      color: "#0ea5e9",
      shortFormula: "S + V1/s/es | am/is/are",
      formula: {
        affirmative: "S + V1 / V(s/es)   (Thêm -es với đuôi: o, s, ch, x, sh, z)",
        negative: "S + don't / doesn't + V0",
        question: "Do / Does + S + V0 ?",
        beFormula: "S + am / is / are + ...   (Phủ định: + not | Nghi vấn: Am/Is/Are + S + ...?)",
      },
      formulaGroups: [
        {
          title: "1. To be (am / is / are : thì, là, ở)",
          affirmative: "S + am / is / are + ...",
          negative: "S + am / is / are + not + ...",
          question: "Am / Is / Are + S + ... ?",
          examples: [
            { tag: "(+)", en: "She is a student.", vi: "Cô ấy là học sinh." },
            { tag: "(-)", en: "She is not a student.", vi: "Cô ấy không phải là học sinh." },
            { tag: "(?)", en: "Is she a student?", vi: "Cô ấy có phải là học sinh không?" },
          ],
        },
        {
          title: "2. Động từ thường (V thường)",
          affirmative: "S + V1 / s / es   (es: o, s, ch, x, sh, z)",
          negative: "S + don't / doesn't + V0",
          question: "Do / Does + S + V0 ?",
          examples: [
            { tag: "(+)", en: "He plays football every day.", vi: "Anh ấy chơi bóng đá mỗi ngày." },
            { tag: "(-)", en: "He doesn't play football every day.", vi: "Anh ấy không chơi bóng đá mỗi ngày." },
            { tag: "(?)", en: "Does he play football every day?", vi: "Anh ấy có chơi bóng đá mỗi ngày không?" },
          ],
        },
      ],
      comparisons: [
        { en: "He lives in Hanoi.", vi: "Cố định – không đổi", tense: "Hiện tại đơn" },
        { en: "He is living in Hanoi.", vi: "Tạm thời", tense: "Hiện tại tiếp diễn" },
        { en: "He lived in Hanoi.", vi: "Đã từng", tense: "Quá khứ đơn" },
        { en: "He has lived in Hanoi.", vi: "Từ trước đến nay", tense: "Hiện tại hoàn thành" },
      ],
      usages: [
        "Tình trạng cố định (nơi sống / công việc) — VD: I live in America. / He is a doctor.",
        "Sự thật / sở thích — VD: The winter is cold. / The earth goes around the sun. / I have 4 dogs.",
        "Thói quen – hành động lặp lại (kèm TTCTS) — VD: I get up at 6 o'clock every day. / They go shopping on weekends.",
        "Thời gian biểu cố định (giờ + ngày) — VD: The school starts at 7 am. / The cinema opens on Saturdays every week.",
      ],
      signals: [
        "always",
        "usually",
        "often",
        "normally",
        "frequently",
        "regularly",
        "generally",
        "sometimes",
        "occasionally",
        "rarely",
        "seldom",
        "hardly ever",
        "never",
        "every day / week / month / year",
        "every morning / evening",
        "once / twice / 3 times a day / week",
        "daily / weekly / monthly",
        "on Mondays / on Saturdays / on weekends",
        "in the morning / afternoon / evening",
        "whenever",
      ],
      adverbsGuide: {
        rule: "Trạng từ chỉ tần suất đứng SAU to be, đứng TRƯỚC động từ thường.",
        items: [
          { word: "always", meaning: "luôn luôn" },
          { word: "usually", meaning: "thường xuyên" },
          { word: "often = normally", meaning: "thường" },
          { word: "sometimes = occasionally", meaning: "đôi khi" },
          { word: "rarely = hardly ever = seldom", meaning: "hiếm khi" },
          { word: "never", meaning: "không bao giờ" },
        ],
        examples: [
          "He is sometimes hardworking.",
          "My mom often cooks dinner at 7 o'clock.",
        ],
      },
      examples: [
        { en: "I live in America. He is a doctor.", vi: "Tôi sống ở Mỹ. Anh ấy là bác sĩ." },
        { en: "The earth goes around the sun.", vi: "Trái đất quay quanh mặt trời." },
        { en: "I get up at 6 o'clock every day.", vi: "Tôi thức dậy lúc 6 giờ mỗi ngày." },
        { en: "The cinema opens on Saturdays every week.", vi: "Rạp chiếu phim mở cửa vào thứ 7 hàng tuần." },
        { en: "He is sometimes hardworking.", vi: "Anh ấy đôi khi chăm chỉ." },
        { en: "My mom often cooks dinner at 7 o'clock.", vi: "Mẹ tôi thường nấu bữa tối lúc 7 giờ." },
      ],
    },
    {
      id: "present-continuous",
      nameVi: "Hiện tại tiếp diễn",
      nameEn: "Present Continuous Tense",
      timeGroup: "present",
      type: "continuous",
      color: "#0ea5e9",
      shortFormula: "am/is/are + V-ing",
      formula: {
        affirmative: "S + am / is / are + V-ing   (Gấp đôi phụ âm sau nguyên âm u, e, o, a, i: swim → swimming)",
        negative: "S + am / is / are + not + V-ing",
        question: "(Wh) + Am / Is / Are + S + V-ing ?",
      },
      comparisons: [
        { en: "I cook every day.", vi: "Thói quen cố định", tense: "Hiện tại đơn" },
        { en: "I am cooking today.", vi: "Tạm thời hôm nay", tense: "Hiện tại tiếp diễn" },
        { en: "He is being so rude.", vi: "Đang tỏ ra thô lỗ (tạm thời lúc này)", tense: "HTTD" },
        { en: "Nowadays, being overweight is becoming a serious problem.", vi: "Khuynh hướng đang thay đổi", tense: "Trend" },
      ],
      usages: [
        "Hành động đang diễn ra (happening) — VD: I am watching TV now. / She is doing her homework at the moment. / The fish is swimming.",
        "Hành động mang tính tạm thời (temporary) — VD: I usually go to bed at 10 pm, but today I am going to sleep at 11 pm. / I cook every day — I am cooking today.",
        "Dự định, kế hoạch (plan) — VD: I am visiting my grandpa today. / She is moving to HCM City next month.",
        "Hành động gây khó chịu, bực bội (upsetting + always) — VD: He is always talking in his class. / My brother is always leaving his key at home.",
        "Khuynh hướng, sự thay đổi (trend) — VD: The weather is getting hotter and hotter. / Nowadays, young adults are moving to urban areas. / He is being so rude.",
      ],
      signals: [
        "now",
        "right now",
        "at the moment",
        "at present",
        "at this time",
        "currently",
        "presently",
        "for the time being",
        "today",
        "tonight (kế hoạch)",
        "nowadays",
        "these days",
        "this week / this month / this year",
        "Look!",
        "Listen!",
        "Be careful!",
        "Be quiet!",
        "Keep silent!",
        "Watch out!",
        "Hurry up!",
        "always / continually / constantly (phàn nàn)",
      ],
      adverbsGuide: {
        title: "So sánh nhanh Present Simple vs Present Continuous:",
        items: [
          { word: "Present Simple (4 ý)", meaning: "fact (sự thật) • routine (thói quen) • time table (lịch trình) • permanent (cố định)" },
          { word: "Present Continuous (5 ý)", meaning: "happening (đang diễn ra) • temporary (tạm thời) • plan (kế hoạch) • upsetting (khó chịu) • trend (khuynh hướng)" },
          { word: "Thêm -ing (u, e, o, a, i)", meaning: "1 nguyên âm + 1 phụ âm cuối → gấp đôi phụ âm (swim → swimming)" },
          { word: "Từ vựng Trend", meaning: "nowadays (ngày nay) • overweight (thừa cân) • become (trở thành) • serious problem (vấn đề nghiêm trọng)" },
        ],
        rule: "Phân biệt nhanh: HTĐ dùng cho cái cố định/lặp lại; HTTD dùng cho cái đang xảy ra, tạm thời, kế hoạch, bực bội (always) và xu hướng (trend).",
        examples: [
          "In the evening, I often play games, but today I am doing my homework.",
        ],
      },
      examples: [
        { en: "I am watching TV now.", vi: "Bây giờ tôi đang xem TV." },
        { en: "She is doing her homework at the moment.", vi: "Lúc này cô ấy đang làm bài tập về nhà." },
        { en: "I usually go to bed at 10 pm, but today I am going to sleep at 11 pm.", vi: "Tôi thường đi ngủ lúc 10h tối, nhưng hôm nay tôi ngủ lúc 11h." },
        { en: "She is moving to HCM City next month.", vi: "Tháng tới cô ấy sẽ chuyển vào TP.HCM. (kế hoạch)" },
        { en: "He is always talking in his class.", vi: "Anh ta lúc nào cũng nói chuyện trong lớp! (gây bực bội)" },
        { en: "The weather is getting hotter and hotter.", vi: "Thời tiết ngày càng trở nên nóng hơn. (khuynh hướng)" },
        { en: "Nowadays, young adults are moving to urban areas.", vi: "Ngày nay, nhiều người trẻ có khuynh hướng chuyển đến thành phố." },
        { en: "Nowadays, being overweight is becoming a serious problem.", vi: "Ngày nay, tình trạng thừa cân đang trở thành một vấn đề nghiêm trọng." },
      ],
    },
    {
      id: "present-perfect",
      nameVi: "Hiện tại hoàn thành",
      nameEn: "Present Perfect Tense",
      timeGroup: "present",
      type: "perfect",
      color: "#0ea5e9",
      shortFormula: "have/has + V3/ed",
      formula: {
        affirmative: "S + have / has + V3/ed   (VD: They have stayed here for a week.)",
        negative: "S + have / has + not + V3/ed   (haven't / hasn't — VD: They haven't stayed here for a week.)",
        question: "(Wh) + Have / Has + S + V3/ed ?   (VD: Have they stayed here for a week?)",
      },
      comparisons: [
        { en: "I have waited for you at the airport.", vi: "Từ nãy giờ vẫn còn đang đợi", tense: "HTHT" },
        { en: "I waited for you at the airport.", vi: "Đã bỏ đi rồi", tense: "QKĐ" },
        { en: "I have just eaten dinner.", vi: "Vừa mới ăn xong (chưa lâu)", tense: "HTHT + just" },
        { en: "I have eaten dinner.", vi: "Từ nãy đến giờ vẫn còn đang ăn", tense: "HTHT" },
        { en: "I ate dinner.", vi: "Đã ăn lâu rồi / xong rồi", tense: "QKĐ" },
        { en: "I cooked lunch. ≠ I have cooked lunch.", vi: "Đã nấu xong ≠ Nấu từ nãy giờ chưa xong", tense: "QKĐ vs HTHT" },
      ],
      usages: [
        "Từ quá khứ đến hiện tại, từ nãy giờ — VD: I have waited for you at the airport (còn đợi) ≠ I waited (bỏ đi rồi).",
        "Số lần (once, twice, 3 times...) — VD: I have been to New York three times. / She has played this video game 5 times.",
        "Kinh nghiệm, trải nghiệm (so sánh nhất the most / the best, the first/second/last time, ever, never) — VD: This is the most amazing book I have ever read. / I have never been to America.",
        "Hành động vừa xảy ra (just) — VD: I have just eaten dinner (vừa mới ăn xong).",
        "Kết quả của hành động (câu hỏi) — VD: Has he got married? (có hoặc không) / Have you done your homework yet?",
      ],
      signals: [
        "so far",
        "up to now",
        "up to the present",
        "until now / till now",
        "since + mốc thời gian",
        "since then",
        "for + khoảng thời gian",
        "just",
        "already (giữa câu)",
        "yet (cuối câu)",
        "ever",
        "never",
        "recently",
        "lately",
        "before (đứng cuối câu)",
        "once / twice / several times / many times",
        "this is the first / second / last time",
        "so sánh nhất (the most / the best)",
        "in the past / over the last + khoảng thời gian",
        "during the past few years",
        "how long",
      ],
      adverbsGuide: {
        title: "Phân biệt nhanh các từ khóa dễ nhầm:",
        items: [
          { word: "so far = up to now", meaning: "cho tới bây giờ (How have you been so far?)" },
          { word: "since + mốc thời gian", meaning: "since I was 3 years old" },
          { word: "for + khoảng thời gian", meaning: "for 4 years" },
          { word: "already (giữa have & V3/ed)", meaning: "rồi — I have already done my homework." },
          { word: "yet (cuối câu HTHT)", meaning: "rồi / chưa — Have you done your homework yet?" },
          { word: "yet = however (đầu/giữa câu)", meaning: "tuy nhiên — He has no money, and yet he decides to buy a new house." },
        ],
        rule: "Already đứng giữa have/has và V3/ed; Yet đứng cuối câu trong HTHT (còn đứng đầu/giữa câu mang nghĩa 'tuy nhiên' = however).",
        examples: [
          "I have already done my homework.",
          "Have you done your homework yet?",
        ],
      },
      examples: [
        { en: "They have stayed here for a week.", vi: "Họ đã ở đây được một tuần rồi." },
        { en: "How have you been so far?", vi: "Cho tới bây giờ bạn thế nào?" },
        { en: "I have learned English since I was 3 years old.", vi: "Tôi đã học tiếng Anh từ khi 3 tuổi. (since + mốc)" },
        { en: "I have learned English for 4 years.", vi: "Tôi đã học tiếng Anh được 4 năm. (for + khoảng)" },
        { en: "This is the most amazing book I have ever read.", vi: "Đây là cuốn sách tuyệt vời nhất tôi từng đọc." },
        { en: "I have been to New York three times.", vi: "Tôi đã đến New York 3 lần." },
        { en: "Has he got married?", vi: "Anh ấy đã kết hôn chưa? (hỏi kết quả)" },
      ],
    },
    {
      id: "present-perfect-continuous",
      nameVi: "Hiện tại hoàn thành tiếp diễn",
      nameEn: "Present Perfect Continuous Tense",
      timeGroup: "present",
      type: "perfect-continuous",
      color: "#0ea5e9",
      shortFormula: "have/has been + V-ing",
      formula: {
        affirmative: "S + have / has + been + V-ing",
        negative: "S + have / has + not + been + V-ing",
        question: "Have / Has + S + been + V-ing ?",
      },
      usages: [
        "Nhấn mạnh tính LIÊN TỤC kéo dài của hành động bắt đầu từ quá khứ đến hiện tại.",
        "Hành động vừa mới chấm dứt nhưng để lại hệ quả rõ ràng nhìn thấy được ở hiện tại.",
      ],
      signals: [
        "all day / all day long",
        "all morning / afternoon / evening",
        "all week / all month / all year",
        "the whole day / morning",
        "for + khoảng thời gian (for 2 hours)",
        "since + mốc thời gian",
        "how long",
        "recently / lately",
        "continuously",
        "non-stop",
        "so far (nhấn mạnh liên tục)",
      ],
      examples: [
        {
          en: "It has been raining all morning.",
          vi: "Trời mưa liên tục suốt cả buổi sáng nay.",
        },
        {
          en: "He is tired because he has been running for two hours.",
          vi: "Anh ấy mệt vì anh ấy đã chạy bộ liên tục suốt 2 tiếng.",
        },
      ],
    },

    // --- 3. NHÓM TƯƠNG LAI (FUTURE) ---
    {
      id: "future-simple",
      nameVi: "Tương lai đơn",
      nameEn: "Future Simple Tense",
      timeGroup: "future",
      type: "simple",
      color: "#10b981",
      shortFormula: "will + V_inf",
      formula: {
        affirmative: "S + will + V_inf",
        negative: "S + will not (won't) + V_inf",
        question: "Will + S + V_inf ?",
      },
      usages: [
        "Quyết định được đưa ra tức thời ngay tại thời điểm nói (không có dự định trước).",
        "Lời dự đoán tương lai dựa trên quan điểm, niềm tin cá nhân (không có căn cứ chắc chắn).",
        "Lời hứa (promise), lời đề nghị (offer), lời đe dọa (threat).",
      ],
      signals: [
        "tomorrow",
        "tonight",
        "soon",
        "next day / week / month / year",
        "in + khoảng thời gian (in 2 days / in 5 minutes)",
        "in the future",
        "someday / one day",
        "I think",
        "I believe",
        "I hope",
        "I expect",
        "I suppose",
        "I promise",
        "I'm sure / I'm afraid",
        "probably",
        "perhaps",
        "maybe",
        "possibly",
        "certainly / definitely",
      ],
      examples: [
        {
          en: "It is cold outside. I will close the window.",
          vi: "Trời ngoài kia lạnh quá. Tôi sẽ đóng cửa sổ lại ngay.",
        },
        {
          en: "I think it will rain tomorrow.",
          vi: "Tôi nghĩ ngày mai trời sẽ mưa.",
        },
        {
          en: "I will help you with your homework.",
          vi: "Tôi sẽ giúp bạn làm bài tập về nhà.",
        },
      ],
      note: 'Phân biệt với "Be going to + V_inf": Be going to dùng cho dự định đã tính trước hoặc dự đoán có bằng chứng cụ thể trước mắt.',
    },
    {
      id: "future-continuous",
      nameVi: "Tương lai tiếp diễn",
      nameEn: "Future Continuous Tense",
      timeGroup: "future",
      type: "continuous",
      color: "#10b981",
      shortFormula: "will be + V-ing",
      formula: {
        affirmative: "S + will be + V-ing",
        negative: "S + will not be + V-ing   (won't be + V-ing)",
        question: "Will + S + be + V-ing ?",
      },
      usages: [
        "Hành động đang diễn ra tại một thời điểm xác định cụ thể trong tương lai.",
        "Hành động đang diễn ra trong tương lai thì một hành động khác xen vào (hành động xen vào chia Hiện tại đơn).",
      ],
      signals: [
        "at + giờ + thời gian tương lai (at 9 AM tomorrow)",
        "at this time tomorrow",
        "at this time next week / next month / next year",
        "at that time tomorrow",
        "at this moment tomorrow",
        "this time next week / next Sunday",
        "all day tomorrow",
        "from ... to ... tomorrow",
        "between ... and ... tomorrow",
        "when + HTĐ (HĐ xen vào tương lai)",
        "in the future + mốc cụ thể",
      ],
      examples: [
        {
          en: "At 9 AM tomorrow, I will be flying to Da Nang.",
          vi: "Vào lúc 9 giờ sáng mai, tôi sẽ đang trên chuyến bay tới Đà Nẵng.",
        },
        {
          en: "When you arrive, they will be having dinner.",
          vi: "Khi bạn đến nơi, họ sẽ đang dùng bữa tối.",
        },
      ],
    },
    {
      id: "future-perfect",
      nameVi: "Tương lai hoàn thành",
      nameEn: "Future Perfect Tense",
      timeGroup: "future",
      type: "perfect",
      color: "#10b981",
      shortFormula: "will have + V3/ed",
      formula: {
        affirmative: "S + will have + V3/ed",
        negative: "S + will not have + V3/ed   (won't have + V3/ed)",
        question: "Will + S + have + V3/ed ?",
      },
      usages: [
        "Hành động sẽ hoàn tất TRƯỚC một mốc thời gian cụ thể trong tương lai.",
        "Hành động sẽ hoàn tất TRƯỚC một hành động khác trong tương lai (hành động sau chia Hiện tại đơn).",
      ],
      signals: [
        "by + mốc tương lai (by 2030 / by tomorrow / by next month)",
        "by the time + HTĐ",
        "by the end of + tương lai (by the end of this year)",
        "by then",
        "before + mốc tương lai",
        "before + HTĐ",
        "until / till + mốc tương lai",
        "within + khoảng thời gian",
      ],
      examples: [
        {
          en: "By next month, I will have finished my English course.",
          vi: "Trước tháng tới, tôi sẽ hoàn thành xong khóa học tiếng Anh của mình.",
        },
        {
          en: "They will have built the house before the rainy season starts.",
          vi: "Họ sẽ xây xong ngôi nhà trước khi mùa mưa bắt đầu.",
        },
      ],
    },
    {
      id: "future-perfect-continuous",
      nameVi: "Tương lai hoàn thành tiếp diễn",
      nameEn: "Future Perfect Continuous Tense",
      timeGroup: "future",
      type: "perfect-continuous",
      color: "#10b981",
      shortFormula: "will have been + V-ing",
      formula: {
        affirmative: "S + will have been + V-ing",
        negative: "S + will not have been + V-ing",
        question: "Will + S + have been + V-ing ?",
      },
      usages: [
        "Nhấn mạnh tính LIÊN TỤC của một hành động kéo dài đến một thời điểm xác định trong tương lai.",
      ],
      signals: [
        "by + mốc tương lai + for + khoảng thời gian",
        "by the time + HTĐ + for ...",
        "by next month / next year",
        "by the end of + tương lai",
        "by then",
        "before + mốc tương lai",
        "for + khoảng thời gian (nhấn mạnh liên tục)",
        "all day / all week (đến mốc tương lai)",
      ],
      examples: [
        {
          en: "By next year, she will have been teaching here for 15 years.",
          vi: "Tính đến năm tới, cô ấy sẽ dạy học ở đây liên tục được 15 năm.",
        },
      ],
    },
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
      color: '#0ea5e9',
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
    navigate(`/tenses/${id}`);
  };

  const handleBackToList = () => {
    navigate('/tenses');
  };

  const goToPrevTense = () => {
    if (currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + tensesList.length) % tensesList.length;
    navigate(`/tenses/${tensesList[prevIdx].id}`);
  };

  const goToNextTense = () => {
    if (currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % tensesList.length;
    navigate(`/tenses/${tensesList[nextIdx].id}`);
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
      .replace(/[̀-ͯ]/g, '')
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

  // ================= VIEW 1: TRANG CHI TIẾT THÌ TOÀN MÀN HÌNH (THAY THẾ TOÀN BỘ GIAO DIỆN) =================
  if (currentTense) {
    const currentTable = tenseTables.find(t => t.id === currentTense.timeGroup);
    const tableColor = currentTable?.color || currentTense.color;
    const tableTitle = currentTable?.title || '';

    return (
      <div className="quiz-setup-wrapper tense-full-page-wrapper" style={{ animation: 'fadeIn 0.2s ease' }}>
        <div className="quiz-setup-card" style={{ borderTop: `4px solid ${tableColor}` }}>
          
          {/* Header Tiêu đề bài với nút Quay lại danh sách tích hợp bên phải */}
          <div className="setup-title-section">
            <div className="setup-title-content">
              <h2 className="setup-quiz-title">
                Chi tiết thì: <span>{currentTense.nameVi}</span>{' '}
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  ({currentTense.nameEn})
                </span>
              </h2>
              <div className="setup-header-badge tense-header-badge" style={{ gap: '0.55rem' }}>
                <span style={{ color: tableColor, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Circle size={8} fill={tableColor} color={tableColor} /> {tableTitle}
                </span>
                <span>•</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  {currentTense.type === 'simple' ? 'Dạng Đơn' : currentTense.type === 'continuous' ? 'Tiếp diễn' : currentTense.type === 'perfect' ? 'Hoàn thành' : 'HT Tiếp diễn'}
                </span>
                <span>•</span>
                <span>{currentTense.signals.length} dấu hiệu nhận biết</span>
              </div>
            </div>

            <button 
              type="button"
              className="btn btn-neutral setup-back-btn" 
              onClick={handleBackToList}
              style={{ cursor: 'pointer' }}
              title="Quay lại danh sách 12 thì (Phím Esc)"
            >
              <ArrowLeft size={16} /> Quay lại danh sách các thì
            </button>
          </div>

          {/* Thanh chuyển nhanh 12 thì (Pills Bar) */}
          <div className="tense-pills-bar" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            overflowX: 'auto',
            paddingBottom: '0.5rem',
            marginBottom: '0.75rem',
            borderBottom: '1px solid var(--border-color)',
            scrollbarWidth: 'thin',
            flexShrink: 0
          }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginRight: '0.25rem', whiteSpace: 'nowrap' }}>
              12 Thì:
            </span>
            {tensesList.map((t, idx) => {
              const isCurrent = t.id === currentTense.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleOpenTense(t.id)}
                  style={{
                    padding: '0.3rem 0.65rem',
                    borderRadius: '9999px',
                    fontSize: '0.78rem',
                    fontWeight: isCurrent ? 700 : 500,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    border: isCurrent ? `1.5px solid ${t.color}` : '1px solid var(--border-color)',
                    backgroundColor: isCurrent ? t.color : 'var(--neutral-bg)',
                    color: isCurrent ? '#ffffff' : 'var(--text-secondary)',
                    transition: 'all 0.15s ease',
                    boxShadow: isCurrent ? `0 2px 8px ${t.color}40` : 'none'
                  }}
                >
                  {idx + 1}. {t.nameVi}
                </button>
              );
            })}
          </div>

          {/* Vùng nội dung cuộn linh hoạt với 3 phần chuẩn chỉ */}
          <div className="setup-card-content" style={{ gap: '1.25rem' }}>
            
            {/* 1. CÔNG THỨC CHUẨN */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <SlidersHorizontal size={15} color="var(--primary-color)" />
                <span>1. CÔNG THỨC CHUẨN (Ý CHÍNH)</span>
              </div>

              {currentTense.formulaGroups ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div className="tense-formula-groups-grid">
                    {currentTense.formulaGroups.map((group, gIdx) => (
                      <div key={gIdx} className="tense-formula-group-card">
                        <div className="tense-formula-group-title" style={{ color: tableColor }}>
                          {group.title}
                        </div>

                        <div
                          className="tense-formula-row-box"
                          style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.32)' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981', flexShrink: 0 }}>(+)</span>
                            <code style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                              {group.affirmative.split('(')[0].trim()}
                            </code>
                          </div>
                          {group.affirmative.includes('(') && (
                            <div style={{ fontSize: '0.78rem', color: '#10b981', marginTop: '0.18rem', fontStyle: 'italic' }}>
                              ({group.affirmative.split('(').slice(1).join('(')}
                            </div>
                          )}
                        </div>

                        <div
                          className="tense-formula-row-box"
                          style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.32)' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ef4444', flexShrink: 0 }}>(-)</span>
                            <code style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                              {group.negative.split('   (')[0].trim()}
                            </code>
                          </div>
                          {group.negative.includes('   (') && (
                            <div style={{ fontSize: '0.78rem', color: '#ef4444', marginTop: '0.18rem', fontStyle: 'italic' }}>
                              ({group.negative.split('   (').slice(1).join('   (')}
                            </div>
                          )}
                        </div>

                        <div
                          className="tense-formula-row-box"
                          style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.32)' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#3b82f6', flexShrink: 0 }}>(?)</span>
                            <code style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                              {group.question}
                            </code>
                          </div>
                        </div>

                        {group.examples && group.examples.length > 0 ? (
                          <div className="tense-formula-group-examples">
                            {group.examples.map((ex, eIdx) => (
                              <div key={eIdx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.84rem', minHeight: '30px' }}>
                                <div style={{ minWidth: 0 }}>
                                  <strong style={{ color: ex.tag === '(+)' ? '#10b981' : ex.tag === '(-)' ? '#ef4444' : '#3b82f6', marginRight: '0.35rem' }}>{ex.tag}</strong>
                                  <strong style={{ color: 'var(--text-primary)' }}>{ex.en}</strong>{' '}
                                  <span style={{ color: 'var(--text-secondary)' }}>({ex.vi})</span>
                                </div>
                                <button
                                  type="button"
                                  onPointerEnter={() => preloadGoogleVoice(ex.en)}
                                  onTouchStart={() => preloadGoogleVoice(ex.en)}
                                  onClick={() => speak(ex.en)}
                                  style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    color: activeSpeaking === ex.en ? '#fff' : 'var(--primary-color)',
                                    backgroundColor: activeSpeaking === ex.en ? 'var(--primary-color)' : 'var(--surface-color)',
                                    border: '1px solid var(--border-color)'
                                  }}
                                  title={`Nghe: ${ex.en}`}
                                >
                                  <Volume2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : <div />}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {/* Khẳng định (+) */}
                  <div style={{
                    padding: '0.85rem 1.15rem',
                    borderRadius: '0.65rem',
                    backgroundColor: 'rgba(16, 185, 129, 0.08)',
                    border: '1.5px solid rgba(16, 185, 129, 0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase' }}>
                        (+) Khẳng định:
                      </span>
                      <code style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                        {currentTense.formula.affirmative.split('(')[0].trim()}
                      </code>
                    </div>
                    {currentTense.formula.affirmative.includes('(') && (
                      <div style={{ fontSize: '0.82rem', color: '#10b981', fontStyle: 'italic', paddingLeft: '0.2rem' }}>
                        ({currentTense.formula.affirmative.split('(').slice(1).join('(')}
                      </div>
                    )}
                  </div>

                  {/* Phủ định (-) */}
                  <div style={{
                    padding: '0.85rem 1.15rem',
                    borderRadius: '0.65rem',
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    border: '1.5px solid rgba(239, 68, 68, 0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ef4444', textTransform: 'uppercase' }}>
                        (-) Phủ định:
                      </span>
                      <code style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                        {currentTense.formula.negative.split('(')[0].trim()}
                      </code>
                    </div>
                    {currentTense.formula.negative.includes('(') && (
                      <div style={{ fontSize: '0.82rem', color: '#ef4444', fontStyle: 'italic', paddingLeft: '0.2rem' }}>
                        ({currentTense.formula.negative.split('(').slice(1).join('(')}
                      </div>
                    )}
                  </div>

                  {/* Nghi vấn (?) */}
                  <div style={{
                    padding: '0.85rem 1.15rem',
                    borderRadius: '0.65rem',
                    backgroundColor: 'rgba(59, 130, 246, 0.08)',
                    border: '1.5px solid rgba(59, 130, 246, 0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#3b82f6', textTransform: 'uppercase' }}>
                        (?) Nghi vấn:
                      </span>
                      <code style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                        {currentTense.formula.question.split('   (')[0].trim()}
                      </code>
                    </div>
                    {currentTense.formula.question.includes('   (') && (
                      <div style={{ fontSize: '0.82rem', color: '#3b82f6', fontStyle: 'italic', paddingLeft: '0.2rem' }}>
                        ({currentTense.formula.question.split('   (').slice(1).join('   (')}
                      </div>
                    )}
                  </div>

                  {/* Dạng To be (nếu có) */}
                  {currentTense.formula.beFormula && (
                    <div style={{
                      padding: '0.85rem 1.15rem',
                      borderRadius: '0.65rem',
                      backgroundColor: 'rgba(245, 158, 11, 0.1)',
                      border: '1.5px solid rgba(245, 158, 11, 0.4)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase' }}>
                          (To be):
                        </span>
                        <code style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                          {currentTense.formula.beFormula.split('(')[0].trim()}
                        </code>
                      </div>
                      {currentTense.formula.beFormula.includes('(') && (
                        <div style={{ fontSize: '0.82rem', color: '#f59e0b', fontStyle: 'italic', paddingLeft: '0.2rem' }}>
                          ({currentTense.formula.beFormula.split('(').slice(1).join('(')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* So sánh nhanh sắc thái giữa các thì (nếu có) */}
              {currentTense.comparisons && currentTense.comparisons.length > 0 && (
                <div style={{
                  marginTop: '0.85rem',
                  background: 'var(--neutral-bg)',
                  borderRadius: '0.75rem',
                  padding: '0.85rem 1.1rem',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Zap size={14} color={tableColor} />
                    <span>So sánh nhanh sắc thái</span>
                  </div>
                  <div className="tense-usage-signals-grid" style={{ gap: '0.5rem' }}>
                    {currentTense.comparisons.map((cmp, cIdx) => (
                      <div
                        key={cIdx}
                        style={{
                          padding: '0.55rem 0.75rem',
                          borderRadius: '0.55rem',
                          backgroundColor: cIdx === 0 ? `${tableColor}14` : 'var(--surface-color)',
                          border: cIdx === 0 ? `1.5px solid ${tableColor}` : '1px solid var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem'
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cmp.en}</div>
                          <div style={{ fontSize: '0.78rem', color: cIdx === 0 ? tableColor : 'var(--text-secondary)', fontWeight: cIdx === 0 ? 700 : 500, display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.1rem' }}>
                            <ArrowRight size={12} style={{ flexShrink: 0 }} />
                            <span>{cmp.vi}{cmp.tense ? ` (${cmp.tense})` : ''}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onPointerEnter={() => preloadGoogleVoice(cmp.en.split('≠')[0].trim())}
                          onTouchStart={() => preloadGoogleVoice(cmp.en.split('≠')[0].trim())}
                          onClick={() => speak(cmp.en.split('≠')[0].trim())}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            color: activeSpeaking === cmp.en.split('≠')[0].trim() ? '#fff' : 'var(--text-secondary)',
                            backgroundColor: activeSpeaking === cmp.en.split('≠')[0].trim() ? 'var(--primary-color)' : 'var(--neutral-bg)',
                            border: '1px solid var(--border-color)'
                          }}
                          title={`Nghe: ${cmp.en}`}
                        >
                          <Volume2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. CÁCH DÙNG & DẤU HIỆU NHẬN BIẾT */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <BookOpen size={15} color="var(--primary-color)" />
                <span>2. CÁCH DÙNG CHÍNH & TỪ KHÓA DẤU HIỆU NHẬN BIẾT</span>
              </div>

              <div className="tense-usage-signals-grid">
                {/* Cột 1: Cách dùng chính */}
                <div style={{
                  background: 'var(--neutral-bg)',
                  borderRadius: '0.75rem',
                  padding: '1rem 1.25rem',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem'
                }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem' }}>
                    <Target size={16} color={tableColor} />
                    <span>Các trường hợp sử dụng chính</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {currentTense.usages.map((u, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                        <span style={{ 
                          minWidth: '22px', 
                          height: '22px', 
                          borderRadius: '50%', 
                          backgroundColor: `${tableColor}20`, 
                          color: tableColor, 
                          fontSize: '0.75rem', 
                          fontWeight: 800, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '0.1rem'
                        }}>
                          {i + 1}
                        </span>
                        {(() => {
                          const idx = u.indexOf('— VD:');
                          if (idx === -1) return <span>{u}</span>;
                          const desc = u.slice(0, idx).trim();
                          const examples = u.slice(idx + 5).split(/\s+\/\s+/).map(s => s.trim()).filter(Boolean);
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                              <span style={{ fontWeight: 600 }}>{desc}</span>
                              {examples.map((ex, j) => (
                                <span key={j} style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>VD: {ex}</span>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cột 2: Dấu hiệu nhận biết */}
                <div style={{
                  background: 'var(--neutral-bg)',
                  borderRadius: '0.75rem',
                  padding: '1rem 1.25rem',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem'
                }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem' }}>
                    <KeyRound size={16} color={tableColor} />
                    <span>Từ khóa nhận biết (Signal Words)</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      ({currentTense.signals.length} từ khóa)
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {currentTense.signals.map((sig, i) => (
                      <span 
                        key={i} 
                        style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: 700, 
                          padding: '0.35rem 0.65rem', 
                          borderRadius: '0.45rem', 
                          backgroundColor: 'var(--surface-color)', 
                          border: '1px solid var(--border-color)', 
                          color: 'var(--primary-color)',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                        }}
                      >
                        {sig}
                      </span>
                    ))}
                  </div>

                  {currentTense.adverbsGuide && (
                    <div style={{
                      marginTop: '0.4rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '0.6rem',
                      backgroundColor: 'var(--surface-color)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Pin size={14} color={tableColor} style={{ flexShrink: 0 }} />
                        <span>{currentTense.adverbsGuide.title || 'Trạng từ chỉ tần suất (TTCTS):'}</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.81rem' }}>
                        {currentTense.adverbsGuide.items.map((adv, aIdx) => (
                          <div key={aIdx} style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <strong style={{ color: tableColor }}>{adv.word}:</strong>
                            <span style={{ color: 'var(--text-secondary)' }}>{adv.meaning}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{
                        padding: '0.5rem 0.65rem',
                        borderRadius: '0.45rem',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        fontSize: '0.8rem',
                        color: '#f59e0b',
                        lineHeight: 1.45
                      }}>
                        <div><strong>Lưu ý:</strong> {currentTense.adverbsGuide.rule}</div>
                        <div style={{ marginTop: '0.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                          {currentTense.adverbsGuide.examples.join('  •  ')}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentTense.note && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '0.5rem',
                      backgroundColor: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      fontSize: '0.82rem',
                      color: '#f59e0b',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.45rem',
                      lineHeight: 1.45
                    }}>
                      <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span><strong>Lưu ý:</strong> {currentTense.note}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. CÂU VÍ DỤ MINH HỌA (CÓ LOA PHÁT ÂM) */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <Volume2 size={15} color="var(--primary-color)" />
                <span>3. CÂU VÍ DỤ THỰC TẾ (CÓ LOA PHÁT ÂM CHUẨN)</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {currentTense.examples.map((ex, i) => (
                  <div 
                    key={i} 
                    style={{ 
                      padding: '0.85rem 1.15rem', 
                      borderRadius: '0.65rem', 
                      backgroundColor: 'var(--neutral-bg)', 
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      transition: 'all 0.18s ease'
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {ex.en}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <ArrowRight size={13} style={{ flexShrink: 0 }} />
                        <span>{ex.vi}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onPointerEnter={() => preloadGoogleVoice(ex.en)}
                      onTouchStart={() => preloadGoogleVoice(ex.en)}
                      onClick={() => speak(ex.en)}
                      className="btn btn-neutral"
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        cursor: 'pointer',
                        color: activeSpeaking === ex.en ? '#ffffff' : 'var(--primary-color)',
                        backgroundColor: activeSpeaking === ex.en ? 'var(--primary-color)' : 'var(--surface-color)',
                        border: '1px solid var(--border-color)'
                      }}
                      title="Nghe phát âm chuẩn câu này"
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Footer Bar: Tóm tắt thông tin & nút điều hướng */}
          <div className="setup-footer-bar">
            <div className="setup-summary-info">
              <span className="summary-label">Tóm tắt:</span>
              <div className="summary-tags-group">
                <div className="summary-tag">
                  <Circle size={8} fill={tableColor} color={tableColor} />
                  <span>{currentTense.nameVi}</span>
                </div>
                <div className="summary-tag">
                  <Sigma size={14} color="var(--primary-color)" />
                  <code style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{currentTense.shortFormula}</code>
                </div>
                <div className="summary-tag">
                  <KeyRound size={13} color="var(--primary-color)" />
                  <span>{currentTense.signals.length} dấu hiệu</span>
                </div>
              </div>
            </div>

            <div className="tense-footer-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button 
                type="button"
                className="btn btn-neutral tense-nav-btn"
                onClick={goToPrevTense}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 0.85rem', fontSize: '0.85rem', fontWeight: 600 }}
                title="Xem thì phía trước (Phím ←)"
              >
                <ArrowLeft size={16} /> Thì trước
              </button>
              <button 
                type="button"
                className="btn btn-neutral tense-nav-btn"
                onClick={goToNextTense}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 0.85rem', fontSize: '0.85rem', fontWeight: 600 }}
                title="Xem thì kế tiếp (Phím →)"
              >
                Thì sau <ArrowRight size={16} />
              </button>
              <button 
                type="button"
                className="btn btn-primary tense-back-list-btn"
                onClick={handleBackToList}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.55rem 1.15rem', fontSize: '0.9rem', fontWeight: 700 }}
              >
                <ArrowLeft size={16} /> Quay lại danh sách các thì
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= VIEW 2: TRANG DANH SÁCH 12 THÌ (CÁC BẢNG QUÁ KHỨ, HIỆN TẠI, TƯƠNG LAI) =================
  const totalMatches = searchQuery.trim() ? tensesList.filter(matchesSearch).length : 12;

  const quickFilterChips = [
    { label: 'Tất cả 12 thì', query: '', type: 'all' },
    { label: 'yesterday', query: 'yesterday', type: 'signal' },
    { label: 'since / for', query: 'since', type: 'signal' },
    { label: 'by the time', query: 'by the time', type: 'signal' },
    { label: 'S + V2/ed', query: 'v2', type: 'formula' },
    { label: 'have/has + V3', query: 'have/has + v3', type: 'formula' },
    { label: 'was/were + V-ing', query: 'was/were', type: 'formula' },
    { label: 'will have + V3', query: 'will have', type: 'formula' },
  ];

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', paddingBottom: '3.5rem' }}>
      {/* Khung tìm kiếm & tra cứu nhanh các thì */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        {/* Thanh tìm kiếm tra cứu nhanh */}
        <div style={{ position: 'relative' }}>
          <Search 
            size={18} 
            color="var(--text-secondary)" 
            style={{ 
              position: 'absolute', 
              left: '1rem', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              pointerEvents: 'none' 
            }} 
          />
          <input
            type="text"
            className="input tense-search-input"
            placeholder="Tra dấu hiệu (yesterday, since...) hoặc công thức (had+V3...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '2.75rem',
              paddingRight: searchQuery ? '2.5rem' : '1rem',
              height: '48px',
              fontSize: '0.98rem',
              borderRadius: '0.65rem'
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa tìm kiếm"
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                padding: '0.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={17} />
            </button>
          )}
        </div>

        {/* Các nút bấm tra nhanh từ khóa phổ biến */}
        <div className="tense-quick-chips-row" style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
            <Sparkles size={14} color="var(--primary-color)" /> Tra nhanh:
          </span>
          <div className="tense-quick-chips" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {quickFilterChips.map((item, idx) => {
              const isSelected = item.query === '' ? !searchQuery.trim() : searchQuery.toLowerCase().includes(item.query.toLowerCase());
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSearchQuery(item.query)}
                  style={{
                    padding: '0.3rem 0.65rem',
                    fontSize: '0.82rem',
                    fontWeight: isSelected ? 700 : 500,
                    borderRadius: '9999px',
                    border: isSelected ? '1.5px solid var(--primary-color)' : '1px solid var(--border-color)',
                    backgroundColor: isSelected 
                      ? 'var(--primary-color)' 
                      : 'var(--neutral-bg)',
                    color: isSelected 
                      ? '#fff' 
                      : item.type === 'formula' ? 'var(--primary-color)' : 'var(--text-primary)',
                    transition: 'all 0.15s ease',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  {item.type === 'formula' ? (
                    <Sigma size={13} />
                  ) : item.type === 'all' ? (
                    <Zap size={13} />
                  ) : (
                    <KeyRound size={13} />
                  )}
                  <span>{item.label}</span>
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
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
            <SearchX size={42} />
          </div>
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
              <div className="tense-table-header" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                marginBottom: '1rem', 
                paddingBottom: '0.65rem', 
                borderBottom: `2px solid ${table.color}35`,
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <div style={{ 
                    width: '12px', 
                    height: '24px', 
                    backgroundColor: table.color, 
                    borderRadius: '4px',
                    flexShrink: 0
                  }} />
                  <h2 className="tense-table-title" style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                    {table.title}
                  </h2>
                  <span className="tense-table-subtitle" style={{ fontSize: '0.92rem', color: table.color, fontWeight: 600 }}>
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

              {/* LƯỚI 4 Ô THẺ - CĂN THẲNG HÀNG ĐỒNG ĐỀU */}
              <div className="dashboard-cards-grid">
                {visibleTenses.map(tense => {
                  const matchInfo = getSearchMatchInfo(tense, searchQuery);
                  return (
                    <div 
                      key={tense.id} 
                      className="card dashboard-quiz-card"
                      onClick={() => handleOpenTense(tense.id)}
                      style={{ 
                        cursor: 'pointer',
                        border: matchInfo ? `2px solid ${table.color}` : '1.5px solid var(--border-color)',
                        borderRadius: '0.85rem',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        backgroundColor: 'var(--card-bg)',
                        boxShadow: matchInfo ? `0 6px 20px ${table.color}20` : '0 2px 10px rgba(0,0,0,0.04)',
                        transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.borderColor = table.color;
                        e.currentTarget.style.boxShadow = `0 6px 20px ${table.color}25`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = matchInfo ? table.color : 'var(--border-color)';
                        e.currentTarget.style.boxShadow = matchInfo ? `0 6px 20px ${table.color}20` : '0 2px 10px rgba(0,0,0,0.04)';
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
                          
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {tense.signals.length} dấu hiệu
                          </span>
                        </div>

                        {/* Tiêu đề thì đồng đều chiều cao tuyệt đối */}
                        <div className="tense-card-title-box" style={{ minHeight: '4.75rem', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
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
                            backgroundColor: matchInfo.type === 'signal' ? 'rgba(16, 185, 129, 0.12)' : matchInfo.type === 'formula' ? 'rgba(249, 115, 22, 0.12)' : 'rgba(14, 165, 233, 0.12)',
                            border: `1px solid ${matchInfo.type === 'signal' ? '#10b981' : matchInfo.type === 'formula' ? '#f97316' : '#0ea5e9'}45`,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            color: matchInfo.type === 'signal' ? '#10b981' : matchInfo.type === 'formula' ? '#fb923c' : '#38bdf8',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            flexWrap: 'wrap'
                          }}>
                            {matchInfo.type === 'signal' && <><KeyRound size={13} style={{ flexShrink: 0 }} /><span>Khớp dấu hiệu: "{matchInfo.text}"</span></>}
                            {matchInfo.type === 'formula' && <><Sigma size={13} style={{ flexShrink: 0 }} /><span>Khớp công thức: <code>{matchInfo.text}</code></span></>}
                            {matchInfo.type === 'name' && <><Sparkles size={13} style={{ flexShrink: 0 }} /><span>Khớp tên thì</span></>}
                            {matchInfo.type === 'usage' && <><Target size={13} style={{ flexShrink: 0 }} /><span>Khớp cách dùng: {matchInfo.text.slice(0, 40)}...</span></>}
                          </div>
                        )}

                        {/* Hộp tóm tắt công thức chính căn đều chiều cao ngang bằng nhau */}
                        <div className="tense-card-formula-box" style={{ 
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
