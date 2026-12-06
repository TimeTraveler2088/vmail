import { AccountButton } from "./Account";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { InfoModal } from "./InfoModal";
import { About } from "../pages/About";
import { Privacy } from "../pages/Privacy";
import { Terms } from "../pages/Terms";
import { Icon } from "../dashboard/Icon";
import "./header.css";

const aiGradientStyle = {
  fontStyle: "normal" as const,
  backgroundImage: "linear-gradient(135deg, #A3F07A 0%, #34D399 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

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
  const { t, i18n } = useTranslation(),
    zh = i18n.language.startsWith("zh"),
    [about, setAbout] = useState(false),
    [privacy, setPrivacy] = useState(false),
    [terms, setTerms] = useState(false);

  const menuRef = useRef<HTMLDetailsElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const closeMenu = () => {
    clearCloseTimer();
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  };

  const handleMenuPointerEnter = (
    e: ReactPointerEvent<HTMLDetailsElement>,
  ) => {
    clearCloseTimer();
    if (e.pointerType === "mouse" && menuRef.current) {
      menuRef.current.open = true;
    }
  };

  const handleMenuPointerLeave = (
    e: ReactPointerEvent<HTMLDetailsElement>,
  ) => {
    if (e.pointerType !== "mouse") return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      if (menuRef.current?.open) {
        menuRef.current.open = false;
      }
    }, 200);
  };

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (
        menuRef.current?.open &&
        !menuRef.current.contains(e.target as Node)
      ) {
        closeMenu();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearCloseTimer();
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className="public-header">
        <div className="public-header-inner" style={{ maxWidth: "none" }}>
          <Link to="/" className="public-brand">
            <span>
              <Icon name="mail" size={20} />
            </span>
            <strong style={{ fontWeight: "inherit" }}>
              <em style={aiGradientStyle}>AI</em>Ark
            </strong>
          </Link>
          <nav
            className="public-nav"
            aria-label={zh ? "主导航" : "Main navigation"}
          >
            <NavLink to="/" end>
              {zh ? "临时邮箱" : "Inbox"}
            </NavLink>
            <NavLink to="/api-docs">{zh ? "API 文档" : "API docs"}</NavLink>
            <details
              ref={menuRef}
              className="public-resources"
              onPointerEnter={handleMenuPointerEnter}
              onPointerLeave={handleMenuPointerLeave}
            >
              <summary>
                {zh ? "更多" : "More"}
                <svg
                  className="resources-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    setAbout(true);
                  }}
                >
                  {t("About")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    setPrivacy(true);
                  }}
                >
                  {t("Privacy")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    setTerms(true);
                  }}
                >
                  {t("Terms")}
                </button>
              </div>
            </details>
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
      <InfoModal showModal={about} setShowModal={setAbout} title={t("About")}>
        <About />
      </InfoModal>
      <InfoModal
        showModal={privacy}
        setShowModal={setPrivacy}
        title={t("Privacy")}
      >
        <Privacy />
      </InfoModal>
      <InfoModal showModal={terms} setShowModal={setTerms} title={t("Terms")}>
        <Terms />
      </InfoModal>
    </>
  );
}
