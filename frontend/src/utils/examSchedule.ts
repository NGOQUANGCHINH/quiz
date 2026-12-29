import type { QuizSummary } from '../types';

export interface Exam {
  date: string;
  time?: string;
  room?: string;
}

export type Schedule = Record<string, Exam>;
const aliases: Record<string, string[]> = {
  'java-di-dong-2': ['Công nghệ Java cho di động', 'Công nghệ Java cho di động 2'],
  'lap-trinh-song-song': ['Khái quát về giải thuật song song', 'Lập trình song song'],
  'data-mining': ['Datamining', 'Khai phá dữ liệu', 'Data mining'],
  'triet-hoc-mac-lenin': ['Triết học Mác Lênin'],
  'triet-hoc-mac-lenin-le-thanh-dat': ['Triết học Mác Lênin'],
};

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
}

// HUBT uses Vietnam local time, even when the browser is in another time zone.
export function examStart({ date, time }: Exam) {
  const [day, month, year] = date.split('/');
  const start = Date.parse(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${time || '00:00'}:00+07:00`);
  return time ? start : start + 86400000;
}

// Chỉ khóa bộ đề sau khi hết ngày thi (23:59 giờ Việt Nam) thay vì khóa ngay lúc bắt đầu giờ thi.
export function examLockTime({ date }: Exam) {
  const [day, month, year] = date.split('/');
  return Date.parse(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T23:59:00+07:00`);
}

export function examStatus(exam: Exam, now: number) {
  const lockAt = examLockTime(exam);
  if (now >= lockAt) return 'Đã thi';
  const localDay = (ts: number) => Math.floor((ts + 7 * 3600000) / 86400000);
  const days = localDay(lockAt) - localDay(now);
  return days > 0 ? `Còn ${days} ngày` : 'Hôm nay';
}

export async function lookupSchedule(msv: string, quizzes: QuizSummary[], signal: AbortSignal) {
  const response = await fetch('https://fit.hubt.edu.vn/wp-json/hubt/v1/lookup', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mssv: msv, major: '' }), credentials: 'omit',
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  });
  if (!response.ok) throw new Error();
  const { html } = await response.json();
  if (typeof html !== 'string') throw new Error();

  // Inert template: never mount the returned page or persist personal details/grades.
  const template = document.createElement('template');
  template.innerHTML = html;
  const byName = new Map<string, string[]>();
  for (const quiz of quizzes.filter(q => q.category !== 'english')) {
    for (const name of [quiz.title, ...(aliases[quiz.id] ?? [])]) {
      const key = normalize(name);
      const list = byName.get(key);
      if (list) {
        if (!list.includes(quiz.id)) list.push(quiz.id);
      } else {
        byName.set(key, [quiz.id]);
      }
    }
  }

  const schedule: Schedule = {};
  for (const table of template.content.querySelectorAll<HTMLTableElement>('table.hubt-table')) {
    const headings = Array.from(table.rows[0]?.cells ?? [], c => normalize(c.textContent));
    const subject = headings.indexOf('monhoc');
    const slot = headings.findIndex(h => h.startsWith('lichthi'));
    const room = headings.indexOf('phong');
    if (subject < 0 || slot < 0 || room < 0) continue;
    for (const row of Array.from(table.rows).slice(1)) {
      const ids = byName.get(normalize(row.cells[subject]?.textContent ?? ''));
      const text = row.cells[slot]?.textContent ?? '';
      const date = text.match(/\d{2}\/\d{2}\/\d{4}/)?.[0];
      if (!ids?.length || !date) continue;
      const exam = {
        date, time: text.match(/(?:[01]\d|2[0-3]):[0-5]\d/)?.[0],
        room: row.cells[room]?.textContent.trim() || undefined,
      };
      if (!Number.isFinite(examStart(exam))) continue;
      for (const id of ids) {
        if (!schedule[id] || examStart(exam) > examStart(schedule[id])) schedule[id] = exam;
      }
    }
  }
  return schedule;
}
