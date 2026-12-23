import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, RefreshCw, ChevronDown, CheckCircle2 } from 'lucide-react';
import type { QuizSummary } from '../types';
import { examStatus, lookupSchedule, type Exam, type Schedule } from '../utils/examSchedule';

const key = 'quiz.hubt.schedule.v1';
const interval = 30 * 60000;
type Saved = { msv: string; updated: number; exams: Schedule };
function readSaved(): Saved | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return value?.exams && /^\d{6,15}$/.test(value.msv) ? value : null;
  } catch { return null; }
}

export function useExamSchedule(quizzes: QuizSummary[], enabled: boolean) {
  const [saved, setSaved] = useState(readSaved);
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const lastAttempt = useRef(0);

  const sync = useCallback(async (msv: string) => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    lastAttempt.current = Date.now();
    setBusy(true);
    setError('');
    try {
      const exams = await lookupSchedule(msv, quizzes, controller.signal);
      if (controller.signal.aborted) return;
      if (!Object.keys(exams).length) {
        setError('Chưa tìm thấy lịch khớp với bộ đề. Kiểm tra mã sinh viên hoặc lịch chi tiết trên HUBT.');
        return;
      }
      const next = { msv, exams, updated: Date.now() };
      setSaved(next);
      try { localStorage.setItem(key, JSON.stringify(next)); }
      catch { setError('Trình duyệt không cho lưu lịch. Lịch chỉ dùng được trong phiên này.'); }
    } catch {
      if (!controller.signal.aborted) setError('Không tải được lịch HUBT. Đang dùng lịch có sẵn.');
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }, [quizzes]);

  useEffect(() => {
    if (!enabled || !quizzes.length) return;
    const tick = () => {
      if (document.hidden) return;
      const ts = Date.now();
      setNow(ts);
      if (saved && ts - Math.max(saved.updated, lastAttempt.current) >= interval) void sync(saved.msv);
    };
    tick();
    const timer = window.setInterval(tick, 10000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [enabled, quizzes, saved, sync]);

  useEffect(() => {
    const restore = (e: StorageEvent) => {
      if (e.key === key || !e.key) {
        request.current?.abort();
        setSaved(readSaved());
        setError('');
      }
    };
    window.addEventListener('storage', restore);
    return () => {
      window.removeEventListener('storage', restore);
      request.current?.abort();
      request.current = null;
      lastAttempt.current = 0;
    };
  }, []);

  const forget = () => {
    localStorage.removeItem(key);
    setSaved(null);
    setError('');
  };
  const examFor = (q: QuizSummary): Exam | undefined =>
    saved?.exams[q.id] ?? (q.date ? { date: q.date, time: q.examTime, room: q.examRoom } : undefined);
  return { saved, now, error, busy, sync, forget, examFor };
}

export function ScheduleSettings({ state }: { state: ReturnType<typeof useExamSchedule> }) {
  const [params, setParams] = useSearchParams();
  const { key: navigationKey } = useLocation();
  const open = params.has('lich-thi');
  const { saved, error, busy, sync, forget } = state;
  const [msv, setMsv] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      input.current?.focus({ preventScroll: true });
    }
  }, [open, navigationKey]);
  return <section className="exam-settings">
    <button type="button" className="exam-toggle" aria-expanded={open}
      onClick={() => setParams(open ? {} : { 'lich-thi': '1' }, { replace: true })}>
      <CalendarDays size={20} /> Lịch thi HUBT
      <span>{busy ? 'Đang cập nhật…' : saved
        ? `Đã cập nhật ${new Date(saved.updated).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`
        : 'Kết nối mã sinh viên'}</span>
      <ChevronDown size={17} />
    </button>
    {error && <p role="alert">{error}</p>}
    {open && <form onSubmit={e => {
      e.preventDefault();
      const id = msv || saved?.msv;
      if (id) void sync(id).then(() => setMsv(''));
    }}>
      <p>Mã sinh viên được lưu trên trình duyệt này và gửi trực tiếp đến <a href="https://fit.hubt.edu.vn/lichthi/" target="_blank" rel="noreferrer">HUBT</a>. Lịch tự cập nhật mỗi 30 phút khi bạn mở danh sách đề.</p>
      <input ref={input} aria-label="Mã sinh viên" type="text" inputMode="numeric" pattern="[0-9]{6,15}"
        required={!saved} value={msv} onChange={e => setMsv(e.target.value.trim())} disabled={busy}
        placeholder={saved ? 'MSV ••••' + saved.msv.slice(-4) : 'Nhập mã sinh viên'} />
      <button className="btn btn-primary" disabled={busy}><RefreshCw size={15} /> {saved && !msv ? 'Cập nhật' : 'Kết nối'}</button>
      {saved && <button type="button" className="btn btn-outline" disabled={busy}
        onClick={() => { forget(); setMsv(''); }}>Quên mã</button>}
    </form>}
  </section>;
}

export function ExamDetails({ exam, now }: { exam: Exam; now: number }) {
  const status = examStatus(exam, now);
  return <div className="exam-details">
    <div><span><CalendarDays size={15}/>{exam.date}</span>
      <span className="exam-status">{status === 'Đã thi' && <CheckCircle2 size={13}/>}{status}</span>
    </div>
    <div><span><Clock size={15}/>{exam.time || 'Chưa có giờ'}</span>
      <span><MapPin size={15}/>{exam.room ? 'Phòng ' + exam.room : 'Chưa có phòng'}</span>
    </div>
  </div>;
}
