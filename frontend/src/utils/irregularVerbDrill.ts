export type VerbFormKey = 'v1' | 'v2' | 'v3';

export interface IrregularVerbItem {
  stt: number;
  v1: string;
  v2: string;
  v3: string;
  ipa1?: string;
  ipa2?: string;
  ipa3?: string;
  ipa?: string;
  pronunciationNote?: string;
  meaning: string;
  term: string;
}

export interface WeakVerbEntry {
  stt: number;
  /** Số lần trả lời đúng liên tiếp kể từ lần sai gần nhất (đạt 2 sẽ thoát danh sách từ yếu) */
  consecutiveCorrect: number;
  /** Số lượt (turnCount) sớm nhất mà từ này được lặp lại (cách 3–5 câu) */
  dueAtTurn: number;
  /** Tổng số lần làm sai từ này */
  wrongCount: number;
  /** Dạng (v1/v2/v3) đã hiện ở lần gặp gần nhất của từ yếu này để lần sau đổi dạng khác */
  lastShownForm?: VerbFormKey;
}

export interface DrillCard {
  stt: number;
  shownForm: VerbFormKey;
  fromWeakList: boolean;
}

export interface DrillStats {
  totalAnswered: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
  masteredFromWeak: number;
}

export interface DrillProgressState {
  version: 1;
  round: number;
  deckQueue: number[];
  seenInRound: number[];
  weakMap: Record<number, WeakVerbEntry>;
  lastVerbStt: number | null;
  lastShownForm: VerbFormKey | null;
  currentCard: DrillCard | null;
  turnCount: number;
  stats: DrillStats;
}

export const DRILL_STORAGE_KEY = 'irregular_verbs_drill_v1';
export const SORT_STORAGE_KEY = 'irregular_verbs_sort_v1';
export const ALL_FORMS: VerbFormKey[] = ['v1', 'v2', 'v3'];
export const WEAK_MASTERY_STREAK = 2;

export interface SortTileItem {
  id: string;
  originForm: VerbFormKey;
  text: string;
}

const PERMUTATION_INDICES: Array<[number, number, number]> = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0]
];

/**
 * Tạo chữ ký trực quan của thứ tự 3 thẻ từ (gom các dạng viết giống nhau như V2=V3 về cùng ký hiệu)
 * để so sánh tránh lặp lại cùng 1 kiểu sắp xếp giữa 2 câu liền kề.
 */
export function getVerbTilesVisualSignature(
  tiles: SortTileItem[],
  verb: IrregularVerbItem
): string {
  const v1 = normalizeVerbInput(verb.v1);
  const v2 = normalizeVerbInput(verb.v2);
  const v3 = normalizeVerbInput(verb.v3);
  const canonicalOf = (text: string) => {
    const n = normalizeVerbInput(text);
    if (n === v1) return 'a';
    if (n === v2) return 'b';
    if (n === v3) return 'c';
    return n;
  };
  return tiles.map(t => canonicalOf(t.text)).join('-');
}

/**
 * Tạo 3 thẻ từ (V1, V2, V3) đã xáo trộn ngẫu nhiên cho chế độ kéo thả:
 * - Luôn KHÁC thứ tự đáp án gốc [V1, V2, V3]
 * - Luôn KHÁC thứ tự hiển thị của câu ngay trước đó (`prevSignature`) để không bị lặp khuôn
 */
export function buildScrambledVerbTiles(
  verb: IrregularVerbItem,
  prevSignature?: string | null,
  rng: () => number = Math.random
): SortTileItem[] {
  const base: SortTileItem[] = [
    { id: `${verb.stt}-v1`, originForm: 'v1', text: verb.v1 },
    { id: `${verb.stt}-v2`, originForm: 'v2', text: verb.v2 },
    { id: `${verb.stt}-v3`, originForm: 'v3', text: verb.v3 }
  ];

  const answerSig = getVerbTilesVisualSignature(base, verb);

  // Liệt kê tất cả các hoán vị trực quan khác biệt và khác đáp án gốc
  const uniqueBySig = new Map<string, SortTileItem[]>();
  for (const [i, j, k] of PERMUTATION_INDICES) {
    const perm = [base[i], base[j], base[k]];
    const sig = getVerbTilesVisualSignature(perm, verb);
    if (sig === answerSig) continue;
    if (!uniqueBySig.has(sig)) {
      uniqueBySig.set(sig, perm);
    }
  }

  const allValid = Array.from(uniqueBySig.entries());
  if (allValid.length === 0) {
    return shuffleArray(base, rng);
  }

  // Loại bỏ thứ tự giống hệt câu ngay trước đó
  let candidates = prevSignature
    ? allValid.filter(([sig]) => sig !== prevSignature)
    : allValid;

  if (candidates.length === 0) {
    candidates = allValid;
  }

  // Nếu còn nhiều lựa chọn, ưu tiên đổi luôn cả vị trí của V1 ('a') so với câu trước
  if (prevSignature && candidates.length > 1) {
    const prevParts = prevSignature.split('-');
    const prevAIdx = prevParts.indexOf('a');
    if (prevAIdx !== -1) {
      const diffV1Pos = candidates.filter(([sig]) => sig.split('-').indexOf('a') !== prevAIdx);
      if (diffV1Pos.length > 0) {
        candidates = diffV1Pos;
      }
    }
  }

  const [, chosen] = candidates[Math.floor(rng() * candidates.length)];
  return chosen;
}

/** Chấm 1 ô trong chế độ kéo thả theo nội dung chữ (tránh chấm sai khi V2 = V3 như bought/bought) */
export function isSortSlotCorrect(placedText: string | null | undefined, expectedText: string): boolean {
  if (!placedText) return false;
  return normalizeVerbInput(placedText) === normalizeVerbInput(expectedText);
}

const VARIANT_GROUPS: string[][] = [
  ['burnt', 'burned'],
  ['learned', 'learnt'],
  ['smelt', 'smelled'],
  ['spoilt', 'spoiled']
];

export function normalizeVerbInput(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Tạo tập hợp toàn bộ các cách viết hợp lệ cho 1 dạng động từ:
 * - Không phân biệt hoa/thường, bỏ khoảng trắng thừa
 * - Tách theo dấu "/" (vd "was/were", "got/gotten")
 * - Với "could / (been able to)": chấp nhận "could", "been able to", "(been able to)"
 * - Chấp nhận biến thể: burnt/burned, learned/learnt, smelt/smelled, spoilt/spoiled
 */
export function getAcceptedAnswers(expectedRaw: string): Set<string> {
  const accepted = new Set<string>();
  const normalizedFull = normalizeVerbInput(expectedRaw);
  if (!normalizedFull) return accepted;

  const parts = expectedRaw
    .split('/')
    .map(p => normalizeVerbInput(p))
    .filter(Boolean);

  for (const part of parts) {
    accepted.add(part);
    const stripped = normalizeVerbInput(part.replace(/^\((.*)\)$/, '$1'));
    if (stripped) {
      accepted.add(stripped);
    }
  }

  if (parts.length > 1) {
    accepted.add(normalizedFull);
    accepted.add(parts.join('/'));
    accepted.add(parts.join(' / '));
  }

  for (const group of VARIANT_GROUPS) {
    if (group.some(variant => accepted.has(variant))) {
      for (const variant of group) {
        accepted.add(variant);
      }
    }
  }

  return accepted;
}

/** Chấm riêng một ô nhập (V1, V2 hoặc V3) */
export function isFormAnswerCorrect(userInput: string, expectedRaw: string): boolean {
  const normalized = normalizeVerbInput(userInput);
  if (!normalized) return false;
  const accepted = getAcceptedAnswers(expectedRaw);
  if (accepted.has(normalized)) return true;

  if (normalized.includes('/')) {
    const compactSlash = normalized.replace(/\s*\/\s*/g, '/');
    if (accepted.has(compactSlash)) return true;
  }
  return false;
}

export function getMissingForms(shownForm: VerbFormKey): [VerbFormKey, VerbFormKey] {
  const missing = ALL_FORMS.filter(f => f !== shownForm);
  return [missing[0], missing[1]];
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomInt(min: number, max: number, rng: () => number = Math.random): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickVariedForm(
  primaryExclude: VerbFormKey | null | undefined,
  secondaryExclude?: VerbFormKey | null,
  rng: () => number = Math.random
): VerbFormKey {
  // Ưu tiên tránh cả dạng câu ngay trước lẫn dạng lần trước của chính từ yếu đó
  const excludeBoth = ALL_FORMS.filter(
    f => f !== primaryExclude && f !== secondaryExclude
  );
  if (excludeBoth.length > 0) {
    return excludeBoth[Math.floor(rng() * excludeBoth.length)];
  }
  // Luôn đảm bảo khác dạng của câu ngay trước để 1 trong 3 ô nhảy qua lại liên tục
  const excludePrimary = ALL_FORMS.filter(f => f !== primaryExclude);
  if (excludePrimary.length > 0) {
    return excludePrimary[Math.floor(rng() * excludePrimary.length)];
  }
  return ALL_FORMS[Math.floor(rng() * ALL_FORMS.length)];
}

export function createInitialDrillState(
  verbs: IrregularVerbItem[],
  rng: () => number = Math.random
): DrillProgressState {
  const stts = verbs.map(v => v.stt);
  const base: DrillProgressState = {
    version: 1,
    round: 1,
    deckQueue: shuffleArray(stts, rng),
    seenInRound: [],
    weakMap: {},
    lastVerbStt: null,
    lastShownForm: null,
    currentCard: null,
    turnCount: 0,
    stats: {
      totalAnswered: 0,
      totalCorrect: 0,
      currentStreak: 0,
      bestStreak: 0,
      masteredFromWeak: 0
    }
  };
  return advanceToNextCard(base, verbs, rng);
}

/**
 * Chọn câu tiếp theo theo quy tắc:
 * 1. Ưu tiên từ yếu đã đến hạn (sau 3–5 câu), không lặp lại ngay từ vừa hỏi
 * 2. Rút từ danh sách 100 từ chưa gặp trong vòng hiện tại; hết 100 từ mới xáo vòng mới
 * 3. Đảm bảo không bao giờ lặp cùng 1 từ ngay liền nhau
 */
export function advanceToNextCard(
  state: DrillProgressState,
  verbs: IrregularVerbItem[],
  rng: () => number = Math.random
): DrillProgressState {
  if (verbs.length === 0) return state;

  const validSttSet = new Set(verbs.map(v => v.stt));
  const allStts = verbs.map(v => v.stt);
  const prevShownForm = state.currentCard?.shownForm ?? state.lastShownForm;

  // 1. Kiểm tra danh sách từ yếu đã đến hạn (dueAtTurn <= turnCount) và khác từ vừa hỏi
  const dueWeak = Object.values(state.weakMap).filter(
    entry =>
      validSttSet.has(entry.stt) &&
      entry.dueAtTurn <= state.turnCount &&
      (verbs.length <= 1 || entry.stt !== state.lastVerbStt)
  );

  if (dueWeak.length > 0) {
    dueWeak.sort((a, b) => a.dueAtTurn - b.dueAtTurn);
    const minDue = dueWeak[0].dueAtTurn;
    const topDue = dueWeak.filter(item => item.dueAtTurn === minDue);
    const chosen = topDue[Math.floor(rng() * topDue.length)];

    return {
      ...state,
      currentCard: {
        stt: chosen.stt,
        shownForm: pickVariedForm(prevShownForm, chosen.lastShownForm, rng),
        fromWeakList: true
      }
    };
  }

  // 2. Rút từ hàng đợi vòng 100 từ hiện tại
  let round = state.round;
  let seenInRound = state.seenInRound.filter(stt => validSttSet.has(stt));
  let deckQueue = state.deckQueue.filter(stt => validSttSet.has(stt));

  if (deckQueue.length === 0) {
    round += 1;
    seenInRound = [];
    deckQueue = shuffleArray(allStts, rng);
  }

  let pickIndex = deckQueue.findIndex(
    stt => verbs.length <= 1 || stt !== state.lastVerbStt
  );

  // Trường hợp hiếm: phần tử cuối duy nhất của vòng trùng với lastVerbStt
  if (pickIndex === -1) {
    const leftover = deckQueue[0];
    round += 1;
    seenInRound = [];
    const fresh = shuffleArray(
      allStts.filter(stt => stt !== leftover),
      rng
    );
    // Đặt 1 từ khác lên đầu, chèn từ còn sót lại vào vị trí thứ 2 để không bị bỏ sót và không lặp liền nhau
    deckQueue =
      fresh.length > 0 ? [fresh[0], leftover, ...fresh.slice(1)] : [leftover];
    pickIndex = 0;
  }

  const chosenStt = deckQueue[pickIndex];
  const nextDeckQueue = [
    ...deckQueue.slice(0, pickIndex),
    ...deckQueue.slice(pickIndex + 1)
  ];
  const existingWeakForChosen = state.weakMap[chosenStt];

  return {
    ...state,
    round,
    deckQueue: nextDeckQueue,
    seenInRound,
    currentCard: {
      stt: chosenStt,
      shownForm: pickVariedForm(prevShownForm, existingWeakForChosen?.lastShownForm, rng),
      fromWeakList: Boolean(existingWeakForChosen)
    }
  };
}

export interface GradeOutcome {
  nextState: DrillProgressState;
  wasWeak: boolean;
  nowWeak: boolean;
  justMasteredWeak: boolean;
  weakStreakAfter: number;
  repeatInTurns: number | null;
}

/**
 * Ghi nhận kết quả chấm 1 câu (chỉ ĐÚNG khi cả 2 ô đều đúng):
 * - Sai: đưa vào danh sách từ yếu, reset chuỗi đúng liên tiếp về 0, hẹn lặp sau 3–5 câu
 * - Đúng từ yếu lần 1: consecutiveCorrect = 1, hẹn lặp sau 3–5 câu để xác nhận lần 2
 * - Đúng từ yếu lần 2 liên tiếp: xóa khỏi danh sách từ yếu (coi là thuộc)
 */
export function recordDrillAnswer(
  state: DrillProgressState,
  stt: number,
  isAllCorrect: boolean,
  rng: () => number = Math.random
): GradeOutcome {
  const nextTurn = state.turnCount + 1;
  const nextWeakMap: Record<number, WeakVerbEntry> = { ...state.weakMap };
  const existingWeak = nextWeakMap[stt];
  const wasWeak = Boolean(existingWeak);

  let nowWeak = false;
  let justMasteredWeak = false;
  let weakStreakAfter = 0;
  let repeatInTurns: number | null = null;
  let masteredFromWeak = state.stats.masteredFromWeak;

  const shownFormNow = state.currentCard?.shownForm ?? state.lastShownForm ?? undefined;

  if (!isAllCorrect) {
    const gap = randomInt(3, 5, rng);
    repeatInTurns = gap;
    nextWeakMap[stt] = {
      stt,
      consecutiveCorrect: 0,
      dueAtTurn: nextTurn + gap,
      wrongCount: (existingWeak?.wrongCount ?? 0) + 1,
      lastShownForm: shownFormNow
    };
    nowWeak = true;
    weakStreakAfter = 0;
  } else if (existingWeak) {
    const newStreak = existingWeak.consecutiveCorrect + 1;
    if (newStreak >= WEAK_MASTERY_STREAK) {
      delete nextWeakMap[stt];
      nowWeak = false;
      justMasteredWeak = true;
      weakStreakAfter = newStreak;
      masteredFromWeak += 1;
    } else {
      const gap = randomInt(3, 5, rng);
      repeatInTurns = gap;
      nextWeakMap[stt] = {
        ...existingWeak,
        consecutiveCorrect: newStreak,
        dueAtTurn: nextTurn + gap,
        lastShownForm: shownFormNow
      };
      nowWeak = true;
      weakStreakAfter = newStreak;
    }
  }

  const nextStreak = isAllCorrect ? state.stats.currentStreak + 1 : 0;
  const seenInRound = state.seenInRound.includes(stt)
    ? state.seenInRound
    : [...state.seenInRound, stt];

  const nextState: DrillProgressState = {
    ...state,
    seenInRound,
    weakMap: nextWeakMap,
    lastVerbStt: stt,
    lastShownForm: shownFormNow ?? null,
    turnCount: nextTurn,
    stats: {
      totalAnswered: state.stats.totalAnswered + 1,
      totalCorrect: state.stats.totalCorrect + (isAllCorrect ? 1 : 0),
      currentStreak: nextStreak,
      bestStreak: Math.max(state.stats.bestStreak, nextStreak),
      masteredFromWeak
    }
  };

  return {
    nextState,
    wasWeak,
    nowWeak,
    justMasteredWeak,
    weakStreakAfter,
    repeatInTurns
  };
}

export function loadDrillProgress(
  verbs: IrregularVerbItem[],
  storageKey: string = DRILL_STORAGE_KEY
): DrillProgressState {
  if (typeof window === 'undefined' || verbs.length === 0) {
    return createInitialDrillState(verbs);
  }
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return createInitialDrillState(verbs);
    const parsed = JSON.parse(raw) as Partial<DrillProgressState>;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.deckQueue)) {
      return createInitialDrillState(verbs);
    }

    const validSttSet = new Set(verbs.map(v => v.stt));
    const cleanWeakMap: Record<number, WeakVerbEntry> = {};
    if (parsed.weakMap && typeof parsed.weakMap === 'object') {
      for (const entry of Object.values(parsed.weakMap)) {
        if (entry && typeof entry.stt === 'number' && validSttSet.has(entry.stt)) {
          cleanWeakMap[entry.stt] = {
            stt: entry.stt,
            consecutiveCorrect: Math.max(0, Number(entry.consecutiveCorrect) || 0),
            dueAtTurn: Math.max(0, Number(entry.dueAtTurn) || 0),
            wrongCount: Math.max(1, Number(entry.wrongCount) || 1),
            lastShownForm:
              entry.lastShownForm && ALL_FORMS.includes(entry.lastShownForm)
                ? entry.lastShownForm
                : undefined
          };
        }
      }
    }

    const currentCard =
      parsed.currentCard &&
      validSttSet.has(parsed.currentCard.stt) &&
      ALL_FORMS.includes(parsed.currentCard.shownForm)
        ? {
            stt: parsed.currentCard.stt,
            shownForm: parsed.currentCard.shownForm,
            fromWeakList: Boolean(parsed.currentCard.fromWeakList)
          }
        : null;

    const restored: DrillProgressState = {
      version: 1,
      round: Math.max(1, Number(parsed.round) || 1),
      deckQueue: parsed.deckQueue.filter(
        (id): id is number => typeof id === 'number' && validSttSet.has(id)
      ),
      seenInRound: Array.isArray(parsed.seenInRound)
        ? parsed.seenInRound.filter(
            (id): id is number => typeof id === 'number' && validSttSet.has(id)
          )
        : [],
      weakMap: cleanWeakMap,
      lastVerbStt:
        typeof parsed.lastVerbStt === 'number' && validSttSet.has(parsed.lastVerbStt)
          ? parsed.lastVerbStt
          : null,
      lastShownForm:
        parsed.lastShownForm && ALL_FORMS.includes(parsed.lastShownForm)
          ? parsed.lastShownForm
          : (currentCard?.shownForm ?? null),
      currentCard,
      turnCount: Math.max(0, Number(parsed.turnCount) || 0),
      stats: {
        totalAnswered: Math.max(0, Number(parsed.stats?.totalAnswered) || 0),
        totalCorrect: Math.max(0, Number(parsed.stats?.totalCorrect) || 0),
        currentStreak: Math.max(0, Number(parsed.stats?.currentStreak) || 0),
        bestStreak: Math.max(0, Number(parsed.stats?.bestStreak) || 0),
        masteredFromWeak: Math.max(0, Number(parsed.stats?.masteredFromWeak) || 0)
      }
    };

    if (!restored.currentCard || restored.currentCard.stt === restored.lastVerbStt) {
      return advanceToNextCard(restored, verbs);
    }
    return restored;
  } catch {
    return createInitialDrillState(verbs);
  }
}

export function saveDrillProgress(
  state: DrillProgressState,
  storageKey: string = DRILL_STORAGE_KEY
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function clearDrillProgress(storageKey: string = DRILL_STORAGE_KEY): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // ignore
  }
}
