import { assetUrl } from "../utils/assetUrl";
import { getQuizLocale } from "../utils/quizLocale";

/** @typedef {{ version: number, generated: string, categories: Array<{ id: string, label: string, file: string, questionCount: number }> }} QuizManifest */

/** @returns {Promise<QuizManifest>} */
export async function fetchManifest() {
  const loc = getQuizLocale();
  const primary =
    loc === "ar" ? "/data/manifest-ar.json" : "/data/manifest.json";
  let res = await fetch(assetUrl(primary));
  if (!res.ok && loc === "ar") {
    res = await fetch(assetUrl("/data/manifest.json"));
  }
  if (!res.ok) {
    throw new Error(`Failed to load manifest (${res.status})`);
  }
  return res.json();
}

/** @param {string} filePath e.g. `/data/categories/framework.json` */
export async function fetchCategoryRaw(filePath) {
  const res = await fetch(assetUrl(filePath));
  if (!res.ok) {
    throw new Error(`Failed to load category (${res.status})`);
  }
  return res.json();
}
