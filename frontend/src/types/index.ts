export interface Answer {
  id: string;
  text: string;
  keywords?: string[];
}

export interface Question {
  id: string;
  stt?: number;
  nhan?: string;
  question: string;
  keywords?: string[];
  answerKeywords?: string[];
  image?: string;
  images?: string[];
  needsReview?: string | null;
  answers: Answer[];
  correctAnswerId: string | null;
  hint?: string;
  term?: string;
  v1?: string;
  v2?: string;
  v3?: string;
  ipa?: string;
  ipa1?: string;
  ipa2?: string;
  ipa3?: string;
  pronunciationNote?: string;
  definition?: string;
  enAnswers?: Answer[];
  correctEnAnswerId?: string | null;
}

export interface Quiz {
  id: string;
  title: string;
  category?: 'materials' | 'english';
  questions: Question[];
}

export interface QuizSummary {
  id: string;
  title: string;
  questionCount: number;
  category?: 'materials' | 'english';
  description?: string;
  date?: string;
  examTime?: string;
  examRoom?: string;
  fileUrl?: string;
}

export interface ProgressData {
  id: string;
  quizId: string;
  title: string;
  currentQuestionIndex: number;
  answers: Record<string, string>;
  markedQuestions: string[];
  timestamp: number;
  config: QuizConfig;
  questions: Question[]; // Need to store selected/shuffled questions
  timeLeftSeconds?: number | null;
  vocabDirection?: 'en-vi' | 'vi-en' | 'mixed';
}

export interface QuizConfig {
  questionCount: number | 'all';
  startIdx?: number;
  endIdx?: number;
  randomizeQuestions: boolean;
  randomizeAnswers: boolean;
  timeLimitMinutes: number | null; // null means no limit
  mode: 'exam' | 'practice';
  autoNextQuestion?: boolean;
  hideNeedsReview?: boolean;
  imageFilter?: 'all' | 'with-image' | 'without-image';
  vocabDirection?: 'en-vi' | 'vi-en' | 'mixed';
}

export interface QuizResult {
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  score: number;
  percentage: number;
  timeSpentSeconds: number;
}
