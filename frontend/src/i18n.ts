import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";

const supportedLngs = [
  "en",
  "zh",
  "fr",
  "ja",
  "hi",
  "de",
  "ko",
  "zh-TW",
  "it",
  "pt",
  "tr",
  "ru",
];

// 将浏览器上报的区域语言代码（如 zh-CN、zh-HK、en-US）映射到实际的语言包目录
const resolveLocaleDir = (lng: string) => {
  const lower = lng.toLowerCase();
  if (
    lower === "zh-tw" ||
    lower === "zh-hk" ||
    lower === "zh-mo" ||
    lower.startsWith("zh-hant")
  ) {
    return "zh-TW";
  }
  const base = lower.split("-")[0];
  return supportedLngs.includes(base) ? base : "en";
};

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: false,
    fallbackLng: "en",
    ns: ["common"],
    defaultNS: "common",
    supportedLngs,
    // 允许 zh-CN、en-US 等带地区后缀的浏览器语言匹配到 zh、en
    nonExplicitSupportedLngs: true,
    // 仅请求当前语言包，配合下方 loadPath 避免请求不存在的 zh-CN.json
    load: "currentOnly",
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: (lngs: string[], namespaces: string[]) =>
        `/locales/${resolveLocaleDir(lngs[0] || "en")}/${namespaces[0] || "common"}.json`,
    },
    detection: {
      order: ["cookie", "localStorage", "navigator", "path", "subdomain"],
      caches: ["cookie", "localStorage"],
      lookupCookie: "i18next",
      lookupLocalStorage: "i18nextLng",
    },
  });

export default i18n;
