import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { INFORMAL_PASS_PERCENT } from "../constants/examConfig";
import {
  CHOICE_KEYS,
  domainBreakdown,
  scoreAnswers,
} from "../utils/quizUtils";

export default function ExamResultsPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const { questions, answers, timedOut } = location.state || {};

  if (!questions?.length) {
    return <Navigate to="/exam" replace />;
  }

  const { correct, total, percent } = scoreAnswers(questions, answers || {});
  const passed = percent >= INFORMAL_PASS_PERCENT;
  const byDomain = domainBreakdown(questions, answers || {});

  const statusText = passed ? t("results.atOrAbove") : t("results.below");

  return (
    <div className="quiz-container results-page">
      <h1>{t("results.title")}</h1>
      {timedOut ? (
        <p className="banner-warn" role="status">
          {t("results.timeExpired")}
        </p>
      ) : null}

      <section className="results-summary" aria-labelledby="summary-heading">
        <h2 id="summary-heading">{t("results.score")}</h2>
        <p className="big-score">
          {correct} / {total} ({percent}%)
        </p>
        <p>
          {t("results.informal", {
            pct: INFORMAL_PASS_PERCENT,
            status: statusText,
          })}
        </p>
      </section>

      <section aria-labelledby="domain-heading">
        <h2 id="domain-heading">{t("results.byDomain")}</h2>
        <table className="domain-table">
          <thead>
            <tr>
              <th scope="col">{t("results.domain")}</th>
              <th scope="col">{t("results.correct")}</th>
              <th scope="col">{t("results.total")}</th>
              <th scope="col">%</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(byDomain)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([label, row]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{row.correct}</td>
                  <td>{row.total}</td>
                  <td>
                    {row.total
                      ? Math.round((100 * row.correct) / row.total)
                      : 0}
                    %
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="review-heading">
        <h2 id="review-heading">{t("results.review")}</h2>
        <p>{t("results.reviewIntro")}</p>
        {questions.every((q, i) => {
          const a = answers?.[i];
          return (
            a &&
            String(a).toUpperCase() === String(q.correctAnswer).toUpperCase()
          );
        }) ? (
          <p className="results-perfect">{t("results.perfect")}</p>
        ) : null}
        <ul className="results-missed">
          {questions.flatMap((q, i) => {
            const a = answers?.[i];
            const ok =
              a &&
              String(a).toUpperCase() ===
                String(q.correctAnswer).toUpperCase();
            if (ok) return [];
            return [
              <li key={i} className="results-missed-item">
                <h3>{t("results.questionN", { n: i + 1 })}</h3>
                {q.domainLabel ? (
                  <p className="domain-tag">
                    {t("results.domainLine", { name: q.domainLabel })}
                  </p>
                ) : null}
                <p>{q.question}</p>
                <p>
                  {t("results.yourAnswer", {
                    a: a || t("results.none"),
                    c: q.correctAnswer,
                  })}
                </p>
                <ul className="answer-lines">
                  {CHOICE_KEYS.map((k) => (
                    <li key={k}>
                      <strong>{k}.</strong> {q.choices[k]}
                    </li>
                  ))}
                </ul>
                <p className="explanation">{q.explanation}</p>
              </li>,
            ];
          })}
        </ul>
      </section>

      <div className="summary-actions">
        <Link to="/exam" className="link-button">
          {t("results.newExam")}
        </Link>
        <Link to="/practice" className="link-button secondary">
          {t("results.domainPractice")}
        </Link>
        <Link to="/" className="link-button secondary">
          {t("results.home")}
        </Link>
      </div>
    </div>
  );
}
