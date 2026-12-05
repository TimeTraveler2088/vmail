import { AccountButton } from "./Account";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "../dashboard/Icon";
import "./header.css";

// 支持的语言列表
const languages = [
  { code: "zh", name: "简体中文", flag: "🇨🇳" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "pt", name: "Português", flag: "🇧🇷" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "tr", name: "Türkçe", flag: "🇹🇷" },
  { code: "zh-TW", name: "繁體中文", flag: "🇹🇼" },
];

export function Header() {
  const { i18n } = useTranslation(),
    zh = i18n.language.startsWith("zh");

  return (
    <header className="public-header">
      <div className="public-header-inner" style={{ maxWidth: "none" }}>
        <Link to="/" className="public-brand">
          <span>
            <Icon name="mail" size={20} />
          </span>
          AI ARK
        </Link>
        <nav
          className="public-nav"
          aria-label={zh ? "主导航" : "Main navigation"}
        >
          <NavLink to="/" end>
            {zh ? "临时邮箱" : "Inbox"}
          </NavLink>
        </nav>
        <div className="public-actions">
          <select
            aria-label={zh ? "选择语言" : "Language"}
            value={
              languages.some((l) => l.code === i18n.language)
                ? i18n.language
                : i18n.language.split("-")[0]
            }
            onChange={(e) => void i18n.changeLanguage(e.target.value)}
          >
            {languages.map((l) => (
              <option value={l.code} key={l.code}>
                {l.name}
              </option>
            ))}
          </select>
          <AccountButton />
        </div>
      </div>
    </header>
  );
}
