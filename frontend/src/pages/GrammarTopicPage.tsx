import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playGoogleVoice } from '../utils/tts';

export type GrammarTopicId = 'this-that' | 'countable' | 'a-an';

interface Example { en: string; vi: string; }
interface Section {
  title: string;
  color: string;
  rules: { rule: string; examples: Example[] }[];
}
interface Topic {
  title: string;
  intro: string;
  table?: { head: string[]; rows: string[][] };
  sections: Section[];
  notes?: string[];
}

const TOPICS: Record<GrammarTopicId, Topic> = {
  'this-that': {
    title: 'This / That / These / Those',
    intro: 'Đại từ / từ chỉ định dùng để chỉ người, vật dựa vào khoảng cách (gần – xa) và số lượng (ít – nhiều).',
    table: {
      head: ['', 'Gần (here)', 'Xa (there)'],
      rows: [
        ['Số ít', 'this (này)', 'that (kia / đó)'],
        ['Số nhiều', 'these (những ... này)', 'those (những ... kia)'],
      ],
    },
    sections: [
      {
        title: 'This & These (gần người nói)',
        color: '#10b981',
        rules: [
          { rule: 'This + danh từ số ít / động từ "is"', examples: [
            { en: 'This is my book.', vi: 'Đây là quyển sách của tôi.' },
            { en: 'This cake is delicious.', vi: 'Cái bánh này rất ngon.' } ] },
          { rule: 'These + danh từ số nhiều / động từ "are"', examples: [
            { en: 'These are my shoes.', vi: 'Đây là đôi giày của tôi.' },
            { en: 'These apples are fresh.', vi: 'Những quả táo này rất tươi.' } ] },
        ],
      },
      {
        title: 'That & Those (xa người nói)',
        color: '#f59e0b',
        rules: [
          { rule: 'That + danh từ số ít / động từ "is"', examples: [
            { en: 'That is my house.', vi: 'Kia là nhà của tôi.' },
            { en: 'That man is my teacher.', vi: 'Người đàn ông kia là giáo viên của tôi.' } ] },
          { rule: 'Those + danh từ số nhiều / động từ "are"', examples: [
            { en: 'Those are my friends.', vi: 'Kia là những người bạn của tôi.' },
            { en: 'Those birds are beautiful.', vi: 'Những con chim kia thật đẹp.' } ] },
        ],
      },
      {
        title: 'Câu hỏi & rút gọn',
        color: '#3b82f6',
        rules: [
          { rule: 'Hỏi: What is this / that? – What are these / those?', examples: [
            { en: 'What is this? – It is a pen.', vi: 'Đây là gì? – Nó là cái bút.' },
            { en: 'What are those? – They are birds.', vi: 'Kia là gì? – Chúng là chim.' } ] },
          { rule: 'Rút gọn: that is → that\'s (this is, these are, those are không rút gọn)', examples: [
            { en: 'That\'s my bag.', vi: 'Kia là cặp của tôi.' } ] },
        ],
      },
    ],
    notes: [
      'Trả lời với this/that → dùng "It"; với these/those → dùng "They".',
      'This / that cũng có thể chỉ thời gian: this morning (sáng nay), that day (hôm đó).',
    ],
  },

  'countable': {
    title: 'Danh từ đếm được & không đếm được',
    intro: 'Countable nouns (đếm được) có thể đếm trực tiếp bằng số; Uncountable nouns (không đếm được) không thể đếm trực tiếp và không có dạng số nhiều.',
    table: {
      head: ['', 'Đếm được (Countable)', 'Không đếm được (Uncountable)'],
      rows: [
        ['Ví dụ', 'book, apple, student, car, egg', 'water, milk, rice, money, information, advice'],
        ['Số nhiều', 'có (-s / -es): books, apples', 'không có: ✗ waters, ✗ informations'],
        ['a / an', 'dùng được: a book, an apple', 'không dùng: ✗ a water'],
        ['Số đếm', 'one, two, three...', 'không đếm trực tiếp (dùng đơn vị đo)'],
        ['Động từ', 'is / are tùy số ít, nhiều', 'luôn số ít: is, has, does'],
        ['Câu hỏi số lượng', 'How many + N số nhiều?', 'How much + N?'],
        ['Lượng từ', 'many, a few, few, several, a number of', 'much, a little, little, a great deal of'],
        ['Dùng chung', 'some, any, a lot of, lots of, plenty of, no, enough', 'some, any, a lot of, lots of, plenty of, no, enough'],
      ],
    },
    sections: [
      {
        title: 'Đếm được (Countable)',
        color: '#10b981',
        rules: [
          { rule: 'Số ít: a / an / one + N; số nhiều: N + s/es và dùng many, a few, few', examples: [
            { en: 'I have a dog and two cats.', vi: 'Tôi có một con chó và hai con mèo.' },
            { en: 'How many students are there?', vi: 'Có bao nhiêu học sinh?' },
            { en: 'There are a few apples in the basket.', vi: 'Có vài quả táo trong giỏ.' } ] },
        ],
      },
      {
        title: 'Không đếm được (Uncountable)',
        color: '#f59e0b',
        rules: [
          { rule: 'Dùng much, a little, little; động từ chia số ít', examples: [
            { en: 'There is some milk in the fridge.', vi: 'Có một ít sữa trong tủ lạnh.' },
            { en: 'How much money do you have?', vi: 'Bạn có bao nhiêu tiền?' },
            { en: 'I need a little water.', vi: 'Tôi cần một ít nước.' } ] },
          { rule: 'Muốn đếm: dùng đơn vị đo lường — a glass of water, a piece of advice, a cup of coffee, a bottle of milk, a kilo of rice, a slice of bread', examples: [
            { en: 'She gave me a piece of advice.', vi: 'Cô ấy cho tôi một lời khuyên.' },
            { en: 'I drink two cups of coffee a day.', vi: 'Tôi uống hai tách cà phê mỗi ngày.' } ] },
        ],
      },
      {
        title: 'Câu phủ định & nghi vấn',
        color: '#3b82f6',
        rules: [
          { rule: 'Phủ định / nghi vấn dùng any (đếm được số nhiều & không đếm được)', examples: [
            { en: 'I don\'t have any brothers.', vi: 'Tôi không có anh em trai nào.' },
            { en: 'Is there any sugar?', vi: 'Có chút đường nào không?' } ] },
          { rule: 'a lot of / lots of dùng cho cả hai loại (thường trong câu khẳng định)', examples: [
            { en: 'She has a lot of friends / a lot of time.', vi: 'Cô ấy có nhiều bạn bè / nhiều thời gian.' } ] },
        ],
      },
    ],
    notes: [
      'Danh từ không đếm được thường gặp: water, milk, coffee, tea, rice, bread, money, information, advice, news, furniture, homework, weather, music, luggage.',
      'Một số từ thay đổi nghĩa: paper (giấy) – a paper (tờ báo / bài luận); hair (tóc) – a hair (một sợi tóc); time (thời gian) – a time (một lần).',
      'Lưu ý: news, information, advice, furniture, homework KHÔNG có "s" và đi với động từ số ít.',
    ],
  },

  'a-an': {
    title: 'Mạo từ A / AN (và THE)',
    intro: 'A / an là mạo từ không xác định, dùng trước danh từ đếm được số ít khi nói đến người / vật lần đầu hoặc chung chung. Chọn a hay an dựa vào ÂM đầu (phát âm), không phải chữ cái đầu.',
    table: {
      head: ['', 'A', 'AN'],
      rows: [
        ['Dùng trước', 'âm phụ âm (consonant sound)', 'âm nguyên âm (u, e, o, a, i)'],
        ['Ví dụ', 'a book, a cat, a student', 'an apple, an egg, an idea'],
        ['Ngoại lệ (chữ nguyên âm nhưng đọc phụ âm)', 'a university /juː/, a uniform, a European, a one-day trip', ''],
        ['Ngoại lệ (chữ phụ âm nhưng đọc nguyên âm)', '', 'an hour /aʊ/, an honest man, an heir, an MBA'],
      ],
    },
    sections: [
      {
        title: 'Dùng A',
        color: '#10b981',
        rules: [
          { rule: 'Trước từ bắt đầu bằng âm phụ âm', examples: [
            { en: 'She is a teacher.', vi: 'Cô ấy là một giáo viên.' },
            { en: 'He goes to a university.', vi: 'Anh ấy học ở một trường đại học.' } ] },
        ],
      },
      {
        title: 'Dùng AN',
        color: '#f59e0b',
        rules: [
          { rule: 'Trước từ bắt đầu bằng âm nguyên âm', examples: [
            { en: 'I eat an apple every day.', vi: 'Tôi ăn một quả táo mỗi ngày.' },
            { en: 'It takes an hour to get there.', vi: 'Mất một giờ để đến đó.' } ] },
          { rule: 'Trước tính từ: dựa vào âm đầu của từ đứng ngay sau a / an', examples: [
            { en: 'He is an honest boy.', vi: 'Cậu ấy là một cậu bé trung thực.' },
            { en: 'She has a beautiful and an expensive car.', vi: 'Cô ấy có một chiếc xe đẹp và đắt tiền.' } ] },
        ],
      },
      {
        title: 'Khi nào dùng a / an – Khi nào không',
        color: '#3b82f6',
        rules: [
          { rule: 'Dùng: nói về nghề nghiệp, giới thiệu vật lần đầu, nghĩa "một", "mỗi" (twice a week)', examples: [
            { en: 'My father is an engineer.', vi: 'Bố tôi là kỹ sư.' },
            { en: 'I saw a dog. The dog was big.', vi: 'Tôi thấy một con chó. Con chó đó rất to.' },
            { en: 'I go swimming twice a week.', vi: 'Tôi đi bơi hai lần một tuần.' } ] },
          { rule: 'KHÔNG dùng với danh từ số nhiều hoặc không đếm được (dùng some / any hoặc bỏ trống)', examples: [
            { en: 'I like music. / I have some books.', vi: 'Tôi thích âm nhạc. / Tôi có vài quyển sách.' } ] },
          { rule: 'Dùng THE khi người nghe đã biết rõ / duy nhất / đã nhắc trước đó', examples: [
            { en: 'The sun rises in the east.', vi: 'Mặt trời mọc ở hướng đông.' },
            { en: 'Please close the door.', vi: 'Làm ơn đóng cửa lại.' } ] },
        ],
      },
    ],
    notes: [
      'Mẹo: nhìn vào cách ĐỌC, không nhìn mặt chữ: an hour (đọc "aur"), a university (đọc "yu-").',
      'Chữ viết tắt cũng theo âm đọc: an FBI agent (ef-bi-ai), a UFO (yu-ef-ou).',
    ],
  },
};

interface Props {
  topic: GrammarTopicId;
  navigate?: (page: string, params?: any) => void;
}

export default function GrammarTopicPage({ topic }: Props) {
  const data = TOPICS[topic];
  const [speaking, setSpeaking] = useState<string | null>(null);

  const speak = (text: string) => {
    setSpeaking(text);
    playGoogleVoice(text, 1.0, () => setSpeaking(text), () => setSpeaking(null));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingBottom: '2rem' }}>
      <div style={{ background: 'var(--card-bg, var(--bg-secondary))', border: '1px solid var(--border-color)', borderRadius: 14, padding: '1.25rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{data.title}</h1>
        <p style={{ margin: '0.6rem 0 0', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{data.intro}</p>
      </div>

      {data.table && (
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 14 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
            <thead>
              <tr>
                {data.table.head.map((h, i) => (
                  <th key={i} style={{ padding: '0.7rem 0.9rem', textAlign: 'left', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} style={{ padding: '0.65rem 0.9rem', borderBottom: '1px solid var(--border-color)', fontWeight: j === 0 ? 700 : 400, verticalAlign: 'top' }}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.sections.map((sec, si) => (
        <div key={si} style={{ border: `1px solid ${sec.color}55`, borderLeft: `5px solid ${sec.color}`, borderRadius: 14, padding: '1rem 1.1rem', background: 'var(--bg-secondary)' }}>
          <h2 style={{ margin: '0 0 0.8rem', fontSize: '1.1rem', color: sec.color }}>{sec.title}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {sec.rules.map((r, ri) => (
              <div key={ri} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>{r.rule}</div>
                {r.examples.map((ex, ei) => (
                  <div key={ei} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', paddingLeft: '0.75rem' }}>
                    <div style={{ lineHeight: 1.45 }}>
                      <div style={{ fontStyle: 'italic', color: 'var(--text-primary)' }}>VD: {ex.en}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>({ex.vi})</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speak(ex.en)}
                      aria-label="Nghe phát âm"
                      style={{ flexShrink: 0, border: '1px solid var(--border-color)', background: speaking === ex.en ? sec.color : 'transparent', color: speaking === ex.en ? '#fff' : sec.color, borderRadius: 8, width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Volume2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}

      {data.notes && (
        <div style={{ border: '1px dashed var(--border-color)', borderRadius: 14, padding: '1rem 1.1rem' }}>
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.05rem', color: 'var(--text-primary)' }}>Lưu ý</h2>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
            {data.notes.map((n, i) => <li key={i}>{n}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
