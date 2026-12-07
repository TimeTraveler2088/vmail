import { AccountButton } from "./Account";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { InfoModal } from "./InfoModal";
import { About } from "../pages/About";
import { Privacy } from "../pages/Privacy";
import { Terms } from "../pages/Terms";
import "./header.css";

const arkGradientStyle = {
  fontStyle: "normal" as const,
  backgroundImage:
    "linear-gradient(110deg, #b9e5a7 0%, #96d28e 42%, #34d399 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

function AiArkMailLogo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      style={{
        display: "block",
        filter: "drop-shadow(0 0 10px rgba(120, 232, 142, 0.28))",
      }}
    >
      <defs>
        <linearGradient
          id="hdr_main"
          x1="16"
          y1="8"
          x2="84"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#b9e5a7" />
          <stop offset="45%" stopColor="#96d28e" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
        <linearGradient
          id="hdr_spark"
          x1="36"
          y1="42"
          x2="60"
          y2="70"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f0fde8" />
          <stop offset="55%" stopColor="#b9e5a7" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
      </defs>

      {/* 背面量子轨道 */}
      <g transform="rotate(-26 48 52)">
        <path
          d="M 8 52 A 40 16 0 0 1 88 52"
          stroke="#34d399"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 15 52 A 33 12 0 0 1 81 52"
          stroke="#96d28e"
          strokeWidth="1.6"
          strokeDasharray="3 4"
          opacity="0.5"
        />
      </g>

      {/* 立体渐变 A */}
      <path
        d="M48 8 L81 86 L67 86 L48 39 L29 86 L15 86 Z"
        fill="url(#hdr_main)"
      />
      <path
        d="M48 8 L81 86 L73.5 86 L48 24 Z"
        fill="#0c3b27"
        opacity="0.34"
      />

      {/* 中心与右上 AI 星火 */}
      <path
        d="M48 42 Q49.5 54.5 61 56 Q49.5 57.5 48 70 Q46.5 57.5 35 56 Q46.5 54.5 48 42 Z"
        fill="url(#hdr_spark)"
      />
      <path
        d="M73 28 Q73.8 33.2 79 34 Q73.8 34.8 73 40 Q72.2 34.8 67 34 Q72.2 33.2 73 28 Z"
        fill="#b9e5a7"
        opacity="0.92"
      />

      {/* 正面环绕轨道与发光节点 */}
      <g transform="rotate(-26 48 52)">
        <path
          d="M 88 52 A 40 16 0 0 1 8 52"
          stroke="url(#hdr_main)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      <circle cx="11" cy="64" r="3.6" fill="#34d399" />
      <circle cx="82" cy="30" r="3.8" fill="#b9e5a7" />

      {/* 右下角信封徽章 */}
      <circle
        cx="76"
        cy="76"
        r="20"
        fill="#09120f"
        stroke="url(#hdr_main)"
        strokeWidth="2.8"
      />
      <rect
        x="65"
        y="68.5"
        width="22"
        height="15"
        rx="3"
        fill="url(#hdr_main)"
        fillOpacity="0.18"
        stroke="#edf6ef"
        strokeWidth="2.3"
      />
      <path
        d="M66.2 70.6 L76 77.6 L85.8 70.6"
        stroke="#b9e5a7"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

  const handleMenuMouseEnter = () => {
    clearCloseTimer();
  };

  const handleMenuMouseLeave = () => {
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
              <AiArkMailLogo size={38} />
            </span>
            <strong style={{ fontWeight: "inherit", color: "#edf6ef" }}>
              AI<em style={arkGradientStyle}>Ark</em>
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
              onMouseEnter={handleMenuMouseEnter}
              onMouseLeave={handleMenuMouseLeave}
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
