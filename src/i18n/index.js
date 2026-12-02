import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { localStorageService, STORAGE_KEYS } from "@/services/storage/localStorage";

import en from "./locales/en.json";
import hi from "./locales/hi.json";
import fr from "./locales/fr.json";
import de from "./locales/de.json";

export const SUPPORTED_UI_LANGUAGES = ["en", "hi", "fr", "de"];

export const LANGUAGE_METADATA = Object.freeze({
  en: { code: "en", nativeName: "English", englishName: "English", dir: "ltr" },
  hi: { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", dir: "ltr" },
  fr: { code: "fr", nativeName: "Français", englishName: "French", dir: "ltr" },
  de: { code: "de", nativeName: "Deutsch", englishName: "German", dir: "ltr" },
});

const savedLang = localStorageService.getItem(STORAGE_KEYS.LANGUAGE, "en");
const initialLang = SUPPORTED_UI_LANGUAGES.includes(savedLang) ? savedLang : "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    fr: { translation: fr },
    de: { translation: de },
  },
  lng: initialLang,
  fallbackLng: "en",
  supportedLngs: SUPPORTED_UI_LANGUAGES,
  returnNull: false,
  returnEmptyString: false,
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== "undefined") {
  document.documentElement.lang = initialLang;
  document.documentElement.dir = LANGUAGE_METADATA[initialLang]?.dir || "ltr";
}

export default i18n;
