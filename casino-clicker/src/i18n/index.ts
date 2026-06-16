import { texts as deTexts } from "./de/texts";
import { texts as enTexts } from "./en/texts";

export type Language = "en" | "de";
export type TextKey = keyof typeof enTexts;

const dictionaries: Record<Language, typeof enTexts> = {
  en: enTexts,
  de: deTexts,
};

let currentLanguage: Language =
  (window.localStorage.getItem("mineCasinoLanguage") as Language | null) ?? "en";

export const getLanguage = (): Language => currentLanguage;

export const setLanguage = (language: Language): void => {
  currentLanguage = language;
  window.localStorage.setItem("mineCasinoLanguage", language);
};

export const t = (
  key: TextKey,
  values: Record<string, string | number> = {},
): string => {
  let text = dictionaries[currentLanguage][key] ?? dictionaries.en[key] ?? key;

  for (const [name, value] of Object.entries(values)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }

  return text;
};
