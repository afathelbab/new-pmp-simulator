import {
  domainBreakdown,
  examMinutesForQuestionCount,
  keyToChoiceKey,
  sampleQuestions,
  scoreAnswers,
  transformRawItem,
} from "./quizUtils";
import { PMP_REFERENCE_MINUTES, PMP_REFERENCE_QUESTION_COUNT } from "../constants/examConfig";

describe("transformRawItem", () => {
  it("extracts A–D from Right Answer", () => {
    const q = transformRawItem({
      Question: "Q1",
      "Choice 1": "A) a",
      "Choice 2": "B) b",
      "Choice 3": "C) c",
      "Choice 4": "D) d",
      "Right Answer": "b",
      Explanation: "exp",
    });
    expect(q.correctAnswer).toBe("B");
  });
});

describe("examMinutesForQuestionCount", () => {
  it("scales from reference length", () => {
    expect(examMinutesForQuestionCount(PMP_REFERENCE_QUESTION_COUNT)).toBe(
      PMP_REFERENCE_MINUTES
    );
    expect(examMinutesForQuestionCount(60)).toBe(
      Math.max(1, Math.round((PMP_REFERENCE_MINUTES * 60) / PMP_REFERENCE_QUESTION_COUNT))
    );
  });
});

describe("sampleQuestions", () => {
  it("returns at most n items", () => {
    const pool = Array.from({ length: 20 }, (_, i) => ({
      question: `q${i}`,
      choices: { A: "a", B: "b", C: "c", D: "d" },
      correctAnswer: "A",
      explanation: "e",
    }));
    const s = sampleQuestions(pool, 5);
    expect(s).toHaveLength(5);
  });
});

describe("scoreAnswers", () => {
  it("counts matches", () => {
    const questions = [
      { correctAnswer: "A" },
      { correctAnswer: "B" },
    ];
    const r = scoreAnswers(questions, { 0: "A", 1: "C" });
    expect(r.correct).toBe(1);
    expect(r.total).toBe(2);
    expect(r.percent).toBe(50);
  });
});

describe("domainBreakdown", () => {
  it("groups by domainLabel", () => {
    const questions = [
      { correctAnswer: "A", domainLabel: "X" },
      { correctAnswer: "B", domainLabel: "X" },
    ];
    const b = domainBreakdown(questions, { 0: "A", 1: "B" });
    expect(b.X).toEqual({ correct: 2, total: 2 });
  });
});

describe("keyToChoiceKey", () => {
  it("maps keys 1–4 and a–d", () => {
    expect(keyToChoiceKey("1")).toBe("A");
    expect(keyToChoiceKey("d")).toBe("D");
  });
});
