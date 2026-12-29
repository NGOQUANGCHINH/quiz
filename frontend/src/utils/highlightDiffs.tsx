import React from 'react';
import { findKeywordRanges } from './questionKeywords';

const TOKEN_RE = /(\s+|<=|>=|!=|==|-->|->|→|≠|≤|≥|[.,;:!?(){}[\]=+\-*/<>"'–—|])/;
const WORD_OR_NUM_RE = /[\p{L}\p{N}]/u;

const tokenize = (text: string): string[] => text.split(TOKEN_RE).filter(Boolean);

const lcsSeq = (a: string[], b: string[]): string[] => {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i--) {
    const ai = a[i];
    const row = dp[i];
    const next = dp[i + 1];
    for (let j = m - 1; j >= 0; j--) {
      if (ai === b[j]) {
        row[j] = 1 + next[j + 1];
      } else {
        row[j] = next[j] >= row[j + 1] ? next[j] : row[j + 1];
      }
    }
  }

  const res: string[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      res.push(a[i]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return res;
};

const matchIndices = (tokens: string[], common: string[]): Set<number> => {
  const n = tokens.length;
  const m = common.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i--) {
    const ti = tokens[i];
    const row = dp[i];
    const next = dp[i + 1];
    for (let j = m - 1; j >= 0; j--) {
      if (ti === common[j]) {
        row[j] = 1 + next[j + 1];
      } else {
        row[j] = next[j] >= row[j + 1] ? next[j] : row[j + 1];
      }
    }
  }

  const matched = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (tokens[i] === common[j] && dp[i][j] === 1 + dp[i + 1][j + 1]) {
      matched.add(i);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return matched;
};

const countWordTokens = (tokens: string[]): number =>
  tokens.reduce((acc, t) => acc + (WORD_OR_NUM_RE.test(t) ? 1 : 0), 0);

const renderAnswerKeywords = (text: string, keywords?: string[]): React.ReactNode => {
  if (!keywords || keywords.length === 0) return text;
  const ranges = findKeywordRanges(text, keywords);
  if (ranges.length === 0) return text;

  const nodes: React.ReactNode[] = [];
  let pos = 0;
  ranges.forEach(([start, end], i) => {
    if (start > pos) {
      nodes.push(<React.Fragment key={`t-${i}`}>{text.slice(pos, start)}</React.Fragment>);
    }
    nodes.push(
      <mark key={`k-${i}`} className="answer-diff-highlight">
        {text.slice(start, end)}
      </mark>,
    );
    pos = end;
  });
  if (pos < text.length) {
    nodes.push(<React.Fragment key="t-end">{text.slice(pos)}</React.Fragment>);
  }
  return nodes;
};

/**
 * Tự động phát hiện và bôi điểm nhấn các đoạn khác nhau giữa các đáp án
 * khi các đáp án có cấu trúc gần giống nhau (dùng LCS theo thứ tự từ),
 * hoặc bôi theo danh sách từ khóa riêng (answer.keywords) nếu bộ đề đã gắn sẵn.
 * Trả về mảng ReactNode an toàn (không dùng dangerouslySetInnerHTML).
 */
export const highlightAnswerDiffs = (
  answers: { id: string; text: string; keywords?: string[] }[],
): React.ReactNode[] => {
  const k = answers.length;
  if (k < 2) return answers.map(a => renderAnswerKeywords(a.text, a.keywords));

  if (answers.some(a => a.keywords && a.keywords.length > 0)) {
    return answers.map(a => renderAnswerKeywords(a.text, a.keywords));
  }

  const allRaw = answers.map(a => tokenize(a.text));
  const allNonWs: string[][] = [];
  const allNonWsPos: number[][] = [];

  for (const raw of allRaw) {
    const nw: string[] = [];
    const pos: number[] = [];
    for (let idx = 0; idx < raw.length; idx++) {
      if (!/^\s+$/.test(raw[idx])) {
        nw.push(raw[idx]);
        pos.push(idx);
      }
    }
    allNonWs.push(nw);
    allNonWsPos.push(pos);
  }

  if (allNonWs.some(nw => nw.length === 0 || nw.length > 250)) {
    return answers.map(a => a.text);
  }

  // Tìm khung chung (LCS) trên tất cả các đáp án
  let commonAll = allNonWs[0];
  for (let i = 1; i < k; i++) {
    commonAll = lcsSeq(commonAll, allNonWs[i]);
    if (commonAll.length === 0) break;
  }

  const avgLen = allNonWs.reduce((sum, nw) => sum + nw.length, 0) / k;
  const commonAllWords = countWordTokens(commonAll);

  let participants = new Set<number>(Array.from({ length: k }, (_, i) => i));
  let backbone = commonAll;

  // Nếu không chung cả 4 đáp án (ví dụ 3 đáp án gần giống nhau + 1 đáp án "Chọn ngẫu nhiên" / "Tất cả đều đúng")
  if (!(commonAll.length / avgLen >= 0.35 && commonAllWords >= 2)) {
    const minCluster = Math.max(2, k - 1);
    let bestSubset: Set<number> | null = null;
    let bestBackbone: string[] = [];
    let bestScore = 0;

    for (let i = 0; i < k; i++) {
      for (let j = i + 1; j < k; j++) {
        const subLcs = lcsSeq(allNonWs[i], allNonWs[j]);
        const maxLen = Math.max(allNonWs[i].length, allNonWs[j].length);
        const sim = subLcs.length / maxLen;
        if (sim >= 0.6 && countWordTokens(subLcs) >= 5) {
          const subset = new Set<number>([i, j]);
          let curBb = subLcs;
          for (let m = 0; m < k; m++) {
            if (subset.has(m)) continue;
            const candBb = lcsSeq(curBb, allNonWs[m]);
            const candMax = Math.max(allNonWs[m].length, curBb.length);
            if (candBb.length / candMax >= 0.55) {
              subset.add(m);
              curBb = candBb;
            }
          }
          if (subset.size >= minCluster) {
            const score = subset.size * curBb.length;
            if (score > bestScore) {
              bestScore = score;
              bestSubset = subset;
              bestBackbone = curBb;
            }
          }
        }
      }
    }

    if (!bestSubset) {
      return answers.map(a => a.text);
    }
    participants = bestSubset;
    backbone = bestBackbone;
  }

  return answers.map((ans, i) => {
    if (!participants.has(i)) return ans.text;

    const raw = allRaw[i];
    const nw = allNonWs[i];
    const pos = allNonWsPos[i];
    const matchedNw = matchIndices(nw, backbone);
    const diffCount = nw.length - matchedNw.size;

    // Bỏ qua nếu không có khác biệt hoặc phần khác biệt chiếm quá 65% câu
    if (diffCount === 0 || diffCount / nw.length > 0.65) {
      return ans.text;
    }

    const isDiff = new Array<boolean>(raw.length).fill(false);
    for (let nwIdx = 0; nwIdx < pos.length; nwIdx++) {
      if (!matchedNw.has(nwIdx)) {
        isDiff[pos[nwIdx]] = true;
      }
    }

    // Nối khoảng trắng nằm giữa 2 từ khác biệt liền nhau để tạo thành 1 cụm điểm nhấn gọn đẹp
    for (let r = 1; r < raw.length - 1; r++) {
      if (/^\s+$/.test(raw[r]) && isDiff[r - 1] && isDiff[r + 1]) {
        isDiff[r] = true;
      }
    }

    const nodes: React.ReactNode[] = [];
    let r = 0;
    let keyIdx = 0;
    while (r < raw.length) {
      if (isDiff[r]) {
        let chunk = '';
        while (r < raw.length && isDiff[r]) {
          chunk += raw[r];
          r++;
        }
        nodes.push(
          <mark key={`d-${keyIdx++}`} className="answer-diff-highlight">
            {chunk}
          </mark>
        );
      } else {
        let chunk = '';
        while (r < raw.length && !isDiff[r]) {
          chunk += raw[r];
          r++;
        }
        nodes.push(<React.Fragment key={`t-${keyIdx++}`}>{chunk}</React.Fragment>);
      }
    }

    return nodes;
  });
};
