export type TimeRuleType = 'past' | 'to' | 'half' | 'oclock';

export interface ExplanationSegment {
  text: string;
  bold?: boolean;
}

export interface EnglishTimeInfo {
  hour: number;
  minute: number;
  nextHour: number;
  digital: string;
  english: string;
  vietnamese: string;
  rule: TimeRuleType;
  bullets: ExplanationSegment[][];
}

export interface TimeExampleItem {
  hour: number;
  minute: number;
  digital: string;
  english: string;
  tone: 'blue' | 'green' | 'purple' | 'orange';
}

const NUMBER_WORDS: Record<number, string> = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
  13: 'thirteen',
  14: 'fourteen',
  15: 'fifteen',
  16: 'sixteen',
  17: 'seventeen',
  18: 'eighteen',
  19: 'nineteen',
  20: 'twenty',
  21: 'twenty-one',
  22: 'twenty-two',
  23: 'twenty-three',
  24: 'twenty-four',
  25: 'twenty-five',
  26: 'twenty-six',
  27: 'twenty-seven',
  28: 'twenty-eight',
  29: 'twenty-nine',
};

const capitalize = (text: string): string =>
  text.length > 0 ? text.charAt(0).toUpperCase() + text.slice(1) : text;

export const normalizeHour12 = (hour: number): number => {
  const mod = ((Math.trunc(hour) % 12) + 12) % 12;
  return mod === 0 ? 12 : mod;
};

export const normalizeMinute = (minute: number): number => {
  const clamped = Math.trunc(minute);
  if (clamped < 0) return 0;
  if (clamped > 59) return 59;
  return clamped;
};

const formatMinutePhrase = (minutes: number): string => {
  const word = NUMBER_WORDS[minutes] ?? String(minutes);
  if (minutes % 5 === 0) return word;
  return minutes === 1 ? `${word} minute` : `${word} minutes`;
};

export const getEnglishTimeInfo = (rawHour: number, rawMinute: number): EnglishTimeInfo => {
  const hour = normalizeHour12(rawHour);
  const minute = normalizeMinute(rawMinute);
  const nextHour = hour === 12 ? 1 : hour + 1;

  const hourWord = NUMBER_WORDS[hour];
  const nextHourWord = NUMBER_WORDS[nextHour];
  const digital = `${hour}:${String(minute).padStart(2, '0')}`;
  const vietnamese =
    minute === 0 ? `${hour} giờ đúng` : `${hour} giờ ${minute} phút`;

  // 1. O'clock (0 phút)
  if (minute === 0) {
    const english = `${capitalize(hourWord)} o'clock`;
    return {
      hour,
      minute,
      nextHour,
      digital,
      english,
      vietnamese,
      rule: 'oclock',
      bullets: [
        [
          { text: 'Phút = 0 nên dùng ' },
          { text: "O'clock", bold: true },
          { text: '.' },
        ],
        [
          { text: 'Đọc: ' },
          { text: "giờ hiện tại + o'clock", bold: true },
          { text: '.' },
        ],
        [
          { text: 'Giờ hiện tại là ' },
          { text: String(hour), bold: true },
          { text: ' → ' },
          { text: `${english}.`, bold: true },
        ],
      ],
    };
  }

  // 2. Half past (30 phút)
  if (minute === 30) {
    const english = `Half past ${hourWord}`;
    return {
      hour,
      minute,
      nextHour,
      digital,
      english,
      vietnamese,
      rule: 'half',
      bullets: [
        [
          { text: 'Phút = 30 (nửa giờ) nên dùng ' },
          { text: 'Half past', bold: true },
          { text: '.' },
        ],
        [
          { text: 'Đọc: ' },
          { text: 'Half past + giờ hiện tại', bold: true },
          { text: '.' },
        ],
        [
          { text: 'Giờ hiện tại là ' },
          { text: String(hour), bold: true },
          { text: ' → ' },
          { text: `${english}.`, bold: true },
        ],
      ],
    };
  }

  // 3. Past (1 – 29 phút)
  if (minute < 30) {
    if (minute === 15) {
      const english = `A quarter past ${hourWord}`;
      return {
        hour,
        minute,
        nextHour,
        digital,
        english,
        vietnamese,
        rule: 'past',
        bullets: [
          [
            { text: 'Phút = 15 < 30 (một phần tư giờ) nên dùng ' },
            { text: 'Past', bold: true },
            { text: '.' },
          ],
          [
            { text: '15 phút đọc là ' },
            { text: 'A quarter past ...', bold: true },
          ],
          [
            { text: 'Giờ hiện tại là ' },
            { text: String(hour), bold: true },
            { text: ' → ' },
            { text: `${english}.`, bold: true },
          ],
        ],
      };
    }

    const phrase = formatMinutePhrase(minute);
    const english = `${capitalize(phrase)} past ${hourWord}`;
    return {
      hour,
      minute,
      nextHour,
      digital,
      english,
      vietnamese,
      rule: 'past',
      bullets: [
        [
          { text: `Phút = ${minute} < 30 nên dùng ` },
          { text: 'Past', bold: true },
          { text: '.' },
        ],
        [
          { text: 'Đọc số phút trước → ' },
          { text: `${capitalize(phrase)} past ...`, bold: true },
        ],
        [
          { text: 'Giờ hiện tại là ' },
          { text: String(hour), bold: true },
          { text: ' → ' },
          { text: `${english}.`, bold: true },
        ],
      ],
    };
  }

  // 4. To (31 – 59 phút)
  const remaining = 60 - minute;
  if (minute === 45) {
    const english = `A quarter to ${nextHourWord}`;
    return {
      hour,
      minute,
      nextHour,
      digital,
      english,
      vietnamese,
      rule: 'to',
      bullets: [
        [
          { text: 'Phút = 45 > 30 nên dùng ' },
          { text: 'To', bold: true },
          { text: '.' },
        ],
        [
          { text: '60 − 45 = 15 → ' },
          { text: 'A quarter to ...', bold: true },
        ],
        [
          { text: 'Giờ tiếp theo là ' },
          { text: String(nextHour), bold: true },
          { text: ' → ' },
          { text: `${english}.`, bold: true },
        ],
      ],
    };
  }

  const remainingPhrase = formatMinutePhrase(remaining);
  const english = `${capitalize(remainingPhrase)} to ${nextHourWord}`;
  return {
    hour,
    minute,
    nextHour,
    digital,
    english,
    vietnamese,
    rule: 'to',
    bullets: [
      [
        { text: `Phút = ${minute} > 30 nên dùng ` },
        { text: 'To', bold: true },
        { text: '.' },
      ],
      [
        { text: `60 − ${minute} = ${remaining} → ` },
        { text: `${capitalize(remainingPhrase)} to ...`, bold: true },
      ],
      [
        { text: 'Giờ tiếp theo là ' },
        { text: String(nextHour), bold: true },
        { text: ' → ' },
        { text: `${english}.`, bold: true },
      ],
    ],
  };
};

export const TIME_EXAMPLES: TimeExampleItem[] = [
  { hour: 7, minute: 20, digital: '7:20', english: 'Twenty past seven', tone: 'blue' },
  { hour: 7, minute: 30, digital: '7:30', english: 'Half past seven', tone: 'green' },
  { hour: 7, minute: 45, digital: '7:45', english: 'A quarter to eight', tone: 'purple' },
  { hour: 7, minute: 50, digital: '7:50', english: 'Ten to eight', tone: 'orange' },
  { hour: 8, minute: 0, digital: '8:00', english: "Eight o'clock", tone: 'blue' },
];
