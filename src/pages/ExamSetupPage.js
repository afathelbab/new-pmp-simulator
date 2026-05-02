import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchManifest, fetchCategoryRaw } from "../api/quizDataApi";
import {
  EXAM_PRESET_COUNTS,
  PMP_REFERENCE_MINUTES,
  PMP_REFERENCE_QUESTION_COUNT,
} from "../constants/examConfig";
import {
  examMinutesForQuestionCount,
  sampleQuestions,
  transformData,
} from "../utils/quizUtils";
import {
  readRandomizeNamesPreference,
  writeRandomizeNamesPreference,
} from "../utils/nameSubstitution";

export default function ExamSetupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [manifest, setManifest] = useState(null);
  const [loadingManifest, setLoadingManifest] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [questionCount, setQuestionCount] = useState(60);
  const [minutes, setMinutes] = useState(() =>
    examMinutesForQuestionCount(60)
  );
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState(null);
  const [randomizeNames, setRandomizeNames] = useState(() =>
    readRandomizeNamesPreference()
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const m = await fetchManifest();
        if (!cancelled) setManifest(m);
      } catch (e) {
        if (!cancelled) setLoadError(t("exam.loadFailed"));
      } finally {
        if (!cancelled) setLoadingManifest(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  useEffect(() => {
    setMinutes(examMinutesForQuestionCount(questionCount));
  }, [questionCount]);

  const handleStart = async () => {
    if (!manifest) return;
    setStarting(true);
    setStartError(null);
    try {
      const rawChunks = await Promise.all(
        manifest.categories.map(async (c) => {
          const raw = await fetchCategoryRaw(c.file);
          return transformData(raw, {
            domainId: c.id,
            domainLabel: c.label,
          });
        })
      );
      const pool = rawChunks.flat();
      const n = Math.min(
        Math.max(1, Number(questionCount) || 1),
        pool.length
      );
      const picked = sampleQuestions(pool, n);
      const timeLimitSec = Math.max(60, Math.round(Number(minutes) * 60) || 60);
      navigate("/exam/quiz", {
        state: {
          questions: picked,
          timeLimitSec,
        },
      });
    } catch (e) {
      setStartError(t("exam.buildFailed"));
    } finally {
      setStarting(false);
    }
  };

  if (loadingManifest) {
    return (
      <div className="center-message">
        <p>{t("exam.loading")}</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="center-message error">
        <p>{loadError}</p>
        <Link to="/">{t("exam.home")}</Link>
      </div>
    );
  }

  return (
    <div className="exam-setup quiz-container">
      <h1>{t("exam.setupTitle")}</h1>
      <p className="exam-setup-intro">
        {t("exam.setupIntro", {
          minutes: PMP_REFERENCE_MINUTES,
          questions: PMP_REFERENCE_QUESTION_COUNT,
        })}
      </p>

      <div className="exam-setup-form">
        <div className="field">
          <span className="field-label">{t("exam.presets")}</span>
          <div className="preset-row">
            {EXAM_PRESET_COUNTS.map((n) => (
              <button
                key={n}
                type="button"
                className="preset-btn"
                onClick={() => setQuestionCount(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          {t("exam.numQuestions")}
          <input
            type="number"
            min={1}
            max={5000}
            value={questionCount}
            onChange={(e) =>
              setQuestionCount(Math.max(1, Number(e.target.value) || 1))
            }
          />
        </label>

        <label className="field">
          {t("exam.timeMinutes")}
          <input
            type="number"
            min={1}
            max={600}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />
        </label>

        <label className="field checkbox-field">
          <input
            type="checkbox"
            checked={randomizeNames}
            onChange={(e) => {
              const v = e.target.checked;
              setRandomizeNames(v);
              writeRandomizeNamesPreference(v);
            }}
          />
          {t("exam.randomizeNames")}
        </label>

        {startError ? <p className="error-text">{startError}</p> : null}

        <div className="exam-setup-actions">
          <button
            type="button"
            className="next-button"
            onClick={handleStart}
            disabled={starting}
          >
            {starting ? t("exam.preparing") : t("exam.start")}
          </button>
          <Link to="/" className="link-button secondary">
            {t("exam.cancel")}
          </Link>
        </div>
      </div>
    </div>
  );
}
