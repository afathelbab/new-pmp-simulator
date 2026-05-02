import React from "react";
import { useTranslation } from "react-i18next";

/**
 * @param {{
 *   categories: Array<{ id: string, label: string, questionCount: number }>,
 *   onSelect: (categoryId: string) => void,
 * }} props
 */
export default function CategorySelection({ categories, onSelect }) {
  const { t } = useTranslation();

  return (
    <div className="category-container">
      <h1>{t("practice.heading")}</h1>
      <div className="category-list">
        {categories.map((c) => (
          <div
            key={c.id}
            className="category-card"
            role="button"
            tabIndex={0}
            onClick={() => onSelect(c.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(c.id);
              }
            }}
          >
            <span className="category-name">{c.label}</span>
            <span className="category-count">
              {t("practice.questionsCount", { count: c.questionCount })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
