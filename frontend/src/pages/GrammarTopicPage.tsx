import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice } from '../utils/tts';

export type GrammarTopicId = 'this-that' | 'countable' | 'a-an' | 'how-much-many' | 'some-any-a-an';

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

  'how-much-many': {
    title: 'How much & How many',
    intro: 'Dùng để hỏi về số lượng ("bao nhiêu"). Nguyên tắc vàng: sau HOW MANY danh từ đếm được LUÔN ở dạng số nhiều (thêm -s / -es hoặc bất quy tắc); sau HOW MUCH là danh từ không đếm được (KHÔNG có -s) hoặc dùng để hỏi giá tiền.',
    table: {
      head: ['Tiêu chí', 'HOW MANY', 'HOW MUCH'],
      rows: [
        ['Loại danh từ', 'Đếm được số nhiều (BẮT BUỘC có -s / -es hoặc số nhiều BQT)', 'Không đếm được (KHÔNG thêm -s / -es)'],
        ['Ví dụ danh từ', 'apples, books, students, boxes, people, children', 'water, milk, rice, sugar, money, time, coffee'],
        ['Công thức hỏi số lượng', 'How many + N(s/es) + are there / do you have...?', 'How much + N (không đếm được) + is there / do you need...?'],
        ['Động từ đi kèm', 'Số nhiều: are, were, do...', 'Số ít: is, was, does...'],
        ['Hỏi giá tiền', 'Không dùng', 'How much is/are + N? / How much does/do + S + cost?'],
        ['Lỗi thường gặp', '✗ How many book...? → ✓ How many books...?', '✗ How much waters...? → ✓ How much water...?'],
      ],
    },
    sections: [
      {
        title: '1. HOW MANY + Danh từ số nhiều (LUÔN CÓ -s / -es)',
        color: '#10b981',
        rules: [
          {
            rule: 'Sau How many, danh từ đếm được PHẢI chia số nhiều (thêm -s / -es): How many + N(s/es) + are there...?',
            examples: [
              { en: 'How many students are there in your class?', vi: 'Có bao nhiêu học sinh trong lớp bạn? (students có -s)' },
              { en: 'How many apples do you want?', vi: 'Bạn muốn bao nhiêu quả táo? (apples có -s)' },
              { en: 'How many boxes did he carry?', vi: 'Anh ấy đã mang bao nhiêu cái hộp? (boxes thêm -es)' },
            ],
          },
          {
            rule: 'Với danh từ số nhiều bất quy tắc (không thêm -s nhưng vẫn là số nhiều): people, children, men, women, teeth, feet, mice',
            examples: [
              { en: 'How many people live in your house?', vi: 'Có bao nhiêu người sống trong nhà bạn?' },
              { en: 'How many children do they have?', vi: 'Họ có bao nhiêu người con?' },
            ],
          },
        ],
      },
      {
        title: '2. HOW MUCH + Danh từ không đếm được & Hỏi giá tiền',
        color: '#f59e0b',
        rules: [
          {
            rule: 'Hỏi lượng (danh từ không đếm được — KHÔNG thêm -s): How much + N + is there / do(es) + S + V0?',
            examples: [
              { en: 'How much water do you drink every day?', vi: 'Bạn uống bao nhiêu nước mỗi ngày?' },
              { en: 'How much sugar is there in the jar?', vi: 'Có bao nhiêu đường trong lọ?' },
              { en: 'How much money do you need?', vi: 'Bạn cần bao nhiêu tiền?' },
            ],
          },
          {
            rule: 'Hỏi giá tiền: How much is + N (số ít)? / How much are + N (số nhiều)? / How much does + S + cost?',
            examples: [
              { en: 'How much is this shirt?', vi: 'Cái áo sơ mi này giá bao nhiêu?' },
              { en: 'How much are these shoes?', vi: 'Đôi giày này giá bao nhiêu?' },
              { en: 'How much does a ticket cost?', vi: 'Một chiếc vé giá bao nhiêu?' },
            ],
          },
        ],
      },
      {
        title: '3. Mẹo đổi giữa How much và How many bằng đơn vị đo',
        color: '#3b82f6',
        rules: [
          {
            rule: 'Hỏi chất liệu/chất lỏng trực tiếp → dùng How much; hỏi theo đơn vị đếm được (có -s) → dùng How many',
            examples: [
              { en: 'How much coffee do you drink? ↔ How many cups of coffee do you drink?', vi: 'Bạn uống bao nhiêu cà phê? ↔ Bạn uống bao nhiêu tách cà phê?' },
              { en: 'How much milk is left? ↔ How many bottles of milk are left?', vi: 'Còn bao nhiêu sữa? ↔ Còn bao nhiêu chai sữa?' },
            ],
          },
        ],
      },
    ],
    notes: [
      'Nhớ kỹ: sau "How many" KHÔNG BAO GIỜ để danh từ số ít (✗ How many pen → ✓ How many pens; ✗ How many day → ✓ How many days).',
      'Money (tiền) là không đếm được → How much money; nhưng đơn vị tiền đếm được (dollars, euros) → How many dollars.',
      'Time (thời gian) không đếm được → How much time; nhưng time (số lần) đếm được → How many times (bao nhiêu lần).',
      'Khi hỏi giá, chia động từ is/are theo món đồ: How much is this bag? (số ít) ≠ How much are those apples? (số nhiều).',
    ],
  },

  'some-any-a-an': {
    title: 'Some / Any / A / An',
    intro: 'Bốn từ chỉ số lượng & mạo từ cơ bản nhất trong tiếng Anh. Phân biệt nhanh dựa vào 2 câu hỏi: (1) Danh từ là số ít, số nhiều hay không đếm được? và (2) Câu là khẳng định (+), phủ định (-) hay nghi vấn (?)?',
    table: {
      head: ['Từ', 'Danh từ đi kèm', 'Loại câu thường dùng', 'Ví dụ'],
      rows: [
        ['A', 'Đếm được SỐ ÍT (âm phụ âm)', '(+), (-), (?)', 'a book, a dog, a university'],
        ['AN', 'Đếm được SỐ ÍT (âm nguyên âm)', '(+), (-), (?)', 'an apple, an egg, an hour'],
        ['SOME', 'Đếm được SỐ NHIỀU (-s/-es) & Không đếm được', 'Khẳng định (+) & câu mời / yêu cầu lịch sự', 'some apples, some water, Would you like some tea?'],
        ['ANY', 'Đếm được SỐ NHIỀU (-s/-es) & Không đếm được', 'Phủ định (-) & Câu hỏi (?); trong (+) = "bất kỳ"', 'any books, any milk, Do you have any questions?'],
      ],
    },
    sections: [
      {
        title: '1. A / AN — Chỉ dùng cho danh từ đếm được SỐ ÍT (nghĩa "một")',
        color: '#10b981',
        rules: [
          {
            rule: 'Dùng được trong cả câu (+), (-), (?): "a" trước âm phụ âm, "an" trước âm nguyên âm (u, e, o, a, i)',
            examples: [
              { en: 'I have a pen and an eraser.', vi: 'Tôi có một cây bút và một cục tẩy.' },
              { en: 'She doesn\'t have a car.', vi: 'Cô ấy không có xe hơi.' },
              { en: 'Do you need an umbrella?', vi: 'Bạn có cần một chiếc ô không?' },
            ],
          },
          {
            rule: 'KHÔNG dùng a / an trước danh từ số nhiều (có -s) hoặc danh từ không đếm được',
            examples: [
              { en: '✓ I need some water. (✗ a water)', vi: 'Tôi cần một ít nước.' },
              { en: '✓ He bought some oranges. (✗ an oranges)', vi: 'Anh ấy đã mua vài quả cam.' },
            ],
          },
        ],
      },
      {
        title: '2. SOME — Một vài / một ít (Câu khẳng định + & Lời mời)',
        color: '#f59e0b',
        rules: [
          {
            rule: 'Dùng trong câu khẳng định (+) với N số nhiều (có -s/-es) hoặc N không đếm được',
            examples: [
              { en: 'There are some books on the desk.', vi: 'Có vài quyển sách trên bàn.' },
              { en: 'I bought some milk and some eggs.', vi: 'Tôi đã mua một ít sữa và vài quả trứng.' },
            ],
          },
          {
            rule: 'Dùng trong câu hỏi mang tính MỜI, ĐỀ NGHỊ, XIN PHÉP (mong câu trả lời "Có")',
            examples: [
              { en: 'Would you like some coffee?', vi: 'Bạn có muốn uống chút cà phê không?' },
              { en: 'Can I have some water, please?', vi: 'Làm ơn cho tôi xin một ít nước được không?' },
            ],
          },
        ],
      },
      {
        title: '3. ANY — Chút nào / Nào (Câu phủ định - & Câu hỏi ?)',
        color: '#3b82f6',
        rules: [
          {
            rule: 'Dùng trong câu phủ định (-) và câu hỏi (?) với N số nhiều (có -s/-es) hoặc N không đếm được',
            examples: [
              { en: 'I don\'t have any brothers or sisters.', vi: 'Tôi không có anh chị em nào.' },
              { en: 'There isn\'t any sugar in the kitchen.', vi: 'Không còn chút đường nào trong bếp.' },
              { en: 'Do you have any questions?', vi: 'Bạn có câu hỏi nào không?' },
            ],
          },
          {
            rule: 'Dùng trong câu khẳng định (+) khi mang nghĩa "bất kỳ ... nào" (thường đi với N số ít hoặc không đếm được)',
            examples: [
              { en: 'You can take any bus to the station.', vi: 'Bạn có thể bắt bất kỳ chuyến xe buýt nào ra ga.' },
              { en: 'Call me any time if you need help.', vi: 'Gọi cho tôi bất cứ lúc nào nếu bạn cần giúp.' },
            ],
          },
        ],
      },
      {
        title: '4. Đối chiếu nhanh trên cùng một câu (A/An – Some – Any)',
        color: '#8b5cf6',
        rules: [
          {
            rule: 'Đếm được số ít (dùng a / an cho cả 3 thể)',
            examples: [
              { en: '(+) There is an apple. / (-) There isn\'t an apple. / (?) Is there an apple?', vi: 'Có / Không có / Có ... một quả táo không?' },
            ],
          },
          {
            rule: 'Đếm được số nhiều (khẳng định: some + N-s; phủ định & hỏi: any + N-s)',
            examples: [
              { en: '(+) There are some apples. / (-) There aren\'t any apples. / (?) Are there any apples?', vi: 'Có vài quả táo / Không có quả táo nào / Có quả táo nào không?' },
            ],
          },
          {
            rule: 'Không đếm được (khẳng định: some + N; phủ định & hỏi: any + N; động từ luôn số ít)',
            examples: [
              { en: '(+) There is some milk. / (-) There isn\'t any milk. / (?) Is there any milk?', vi: 'Có một ít sữa / Không có chút sữa nào / Có chút sữa nào không?' },
            ],
          },
        ],
      },
    ],
    notes: [
      'Sau some và any, nếu là danh từ đếm được thì nhớ chia SỐ NHIỀU (có -s / -es): some friends, any pencils.',
      'Dùng ANY sau các từ mang nghĩa phủ định ẩn như: without, never, hardly, seldom, rarely (VD: He went out without any money.).',
      'Mẹo chọn nhanh khi làm trắc nghiệm: Danh từ số ít đếm được → a/an; Số nhiều hoặc không đếm được → câu (+) chọn some, câu (-)/(?) chọn any (trừ lời mời Would you like some...?).',
    ],
  },
};

const isValidTopic = (value: string | undefined): value is GrammarTopicId =>
  !!value && Object.prototype.hasOwnProperty.call(TOPICS, value);

export default function GrammarTopicPage() {
  const { topic } = useParams<{ topic: string }>();
  const [speaking, setSpeaking] = useState<string | null>(null);

  if (!isValidTopic(topic)) {
    return <Navigate to="/english" replace />;
  }

  const data = TOPICS[topic];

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
                      onPointerEnter={() => preloadGoogleVoice(ex.en)}
                      onTouchStart={() => preloadGoogleVoice(ex.en)}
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
