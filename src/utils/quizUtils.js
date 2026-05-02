import {
  PMP_REFERENCE_MINUTES,
  PMP_REFERENCE_QUESTION_COUNT,
} from "../constants/examConfig";

/** @typedef {{ question: string, choices: Record<string, string>, correctAnswer: string, explanation: string, domainId?: string, domainLabel?: string }} QuizQuestion */

/**
 * @param {Record<string, unknown>} item
 * @returns {Omit<QuizQuestion, 'domainId'|'domainLabel'>}
 */
export function transformRawItem(item) {
  return {
    question: item["Question"],
    choices: {
      A: item["Choice 1"],
      B: item["Choice 2"],
      C: item["Choice 3"],
      D: item["Choice 4"],
    },
    correctAnswer: (() => {
      const raw = String(item["Right Answer"] ?? "").trim().toUpperCase();
      const m = raw.match(/[ABCD]/);
      return m ? m[0] : "A";
    })(),
    explanation: item["Explanation"] || "No explanation provided.",
  };
}

/**
 * @param {Record<string, unknown>[]} data
 * @param {{ domainId?: string, domainLabel?: string }} [meta]
 * @returns {QuizQuestion[]}
 */
export function transformData(data, meta = {}) {
  return data.map((item) => ({
    ...transformRawItem(item),
    ...(meta.domainId ? { domainId: meta.domainId } : {}),
    ...(meta.domainLabel ? { domainLabel: meta.domainLabel } : {}),
  }));
}

/** Fisher–Yates shuffle (mutates copy). */
export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * @param {QuizQuestion[]} pool
 * @param {number} n
 */
export function sampleQuestions(pool, n) {
  const shuffled = shuffleArray(pool);
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

/**
 * Scaled minutes from reference exam length (minimum 1).
 * @param {number} questionCount
 */
export function examMinutesForQuestionCount(questionCount) {
  if (!questionCount || questionCount < 1) return 1;
  return Math.max(
    1,
    Math.round(
      (PMP_REFERENCE_MINUTES * questionCount) / PMP_REFERENCE_QUESTION_COUNT
    )
  );
}

/**
 * @param {QuizQuestion[]} questions
 * @param {Record<number, string | undefined | null>} answersByIndex
 */
export function scoreAnswers(questions, answersByIndex) {
  let correct = 0;
  for (let i = 0; i < questions.length; i++) {
    const a = answersByIndex[i];
    if (a && String(a).toUpperCase() === questions[i].correctAnswer) {
      correct += 1;
    }
  }
  const total = questions.length;
  const percent = total ? Math.round((100 * correct) / total) : 0;
  return { correct, total, percent };
}

/**
 * @param {QuizQuestion[]} questions
 * @param {Record<number, string | undefined | null>} answersByIndex
 * @returns {Record<string, { correct: number, total: number }>}
 */
export function domainBreakdown(questions, answersByIndex) {
  /** @type {Record<string, { correct: number, total: number }>} */
  const out = {};
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const label = q.domainLabel || "Unknown";
    if (!out[label]) out[label] = { correct: 0, total: 0 };
    out[label].total += 1;
    const a = answersByIndex[i];
    if (a && String(a).toUpperCase() === q.correctAnswer) {
      out[label].correct += 1;
    }
  }
  return out;
}

export const CHOICE_KEYS = ["A", "B", "C", "D"];

/** Map keyboard code to A–D (1–4 and a–d). */
export function keyToChoiceKey(key) {
  const k = key.length === 1 ? key.toUpperCase() : key;
  if (k >= "1" && k <= "4") {
    return CHOICE_KEYS[Number(k) - 1];
  }
  if (CHOICE_KEYS.includes(k)) return k;
  return null;
}
