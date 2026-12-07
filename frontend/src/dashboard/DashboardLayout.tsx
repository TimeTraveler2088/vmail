import { useState, useEffect } from "react";
import {
  NavLink,
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { LoginDialog, useAccount } from "../components/Account";
import { Icon } from "./Icon";
import "./dashboard.css";

const arkGradientDark = {
  fontStyle: "normal" as const,
  backgroundImage:
    "linear-gradient(110deg, #b9e5a7 0%, #96d28e 42%, #34d399 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

const arkGradientLight = {
  fontStyle: "normal" as const,
  backgroundImage: "linear-gradient(110deg, #2d8a5b 0%, #197568 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

function DashAiArkMailLogo({
  idPrefix,
  size = 40,
}: {
  idPrefix: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <defs>
        <linearGradient
          id={`${idPrefix}_main`}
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
          id={`${idPrefix}_spark`}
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

      <path
        d="M48 8 L81 86 L67 86 L48 39 L29 86 L15 86 Z"
        fill={`url(#${idPrefix}_main)`}
      />
      <path
        d="M48 8 L81 86 L73.5 86 L48 24 Z"
        fill="#0c3b27"
        opacity="0.34"
      />

      <path
        d="M48 42 Q49.5 54.5 61 56 Q49.5 57.5 48 70 Q46.5 57.5 35 56 Q46.5 54.5 48 42 Z"
        fill={`url(#${idPrefix}_spark)`}
      />
      <path
        d="M73 28 Q73.8 33.2 79 34 Q73.8 34.8 73 40 Q72.2 34.8 67 34 Q72.2 33.2 73 28 Z"
        fill="#b9e5a7"
        opacity="0.92"
      />

      <g transform="rotate(-26 48 52)">
        <path
          d="M 88 52 A 40 16 0 0 1 8 52"
          stroke={`url(#${idPrefix}_main)`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      <circle cx="11" cy="64" r="3.6" fill="#34d399" />
      <circle cx="82" cy="30" r="3.8" fill="#b9e5a7" />

      <circle
        cx="76"
        cy="76"
        r="20"
        fill="#09120f"
        stroke={`url(#${idPrefix}_main)`}
        strokeWidth="2.8"
      />
      <rect
        x="65"
        y="68.5"
        width="22"
        height="15"
        rx="3"
        fill={`url(#${idPrefix}_main)`}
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

export function DashboardLayout() {
  const { data: account, isLoading, error } = useAccount(),
    { i18n } = useTranslation(),
    zh = i18n.language.startsWith("zh");
  const [open, setOpen] = useState(false),
    [login, setLogin] = useState(false),
    [signoutError, setSignoutError] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("vmail-dashboard-theme") === "light"
        ? "light"
        : "dark";
    } catch {
      return "dark";
    }
  });
  const arkGradientStyle =
    theme === "light" ? arkGradientLight : arkGradientDark;

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("vmail-dashboard-theme", next);
    } catch {}
  };
  const location = useLocation(),
    navigate = useNavigate(),
    client = useQueryClient();
  useEffect(() => setOpen(false), [location.pathname]);
  const workspace = [
    ["/dashboard", "grid", "概览", "Overview"],
    ["/dashboard/keys", "key", "API Key", "API keys"],
    ["/dashboard/mailboxes", "inbox", "我的邮箱", "Mailboxes"],
    ["/dashboard/messages", "mail", "邮件", "Messages"],
    ["/dashboard/outbound", "mail", "发件记录", "Sent mail"],
    ["/dashboard/account", "user", "账户信息", "Account"],
  ];
  const admin = [
    ["/dashboard/admin", "grid", "管理概览", "Admin overview"],
    ["/dashboard/admin/users", "users", "用户管理", "Users"],
    ["/dashboard/admin/logs", "log", "调用日志", "Request logs"],
    ["/dashboard/admin/outbound", "mail", "发件管理", "Outgoing mail"],
    ["/dashboard/admin/settings", "settings", "部署配置", "Deployment"],
  ];
  const active =
    [...workspace, ...admin].find((x) => x[0] === location.pathname)?.[
      zh ? 2 : 3
    ] ??
    (location.pathname.startsWith("/dashboard/messages/")
      ? zh
        ? "邮件详情"
        : "Message"
      : location.pathname.startsWith("/dashboard/outbound/") ||
          location.pathname.startsWith("/dashboard/admin/outbound/")
        ? zh
          ? "发件详情"
          : "Outgoing message"
        : zh
          ? "用户详情"
          : "User details");
  const signOut = async () => {
    try {
      const r = await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (r.ok) {
        client.clear();
        navigate("/");
      } else setSignoutError(zh ? "退出失败，请重试" : "Sign out failed");
    } catch {
      setSignoutError(zh ? "退出失败，请重试" : "Sign out failed");
    }
  };
  const links = (items: string[][]) =>
    items.map(([to, icon, cn, en]) => (
      <NavLink
        key={to}
        to={to}
        end={to === "/dashboard" || to === "/dashboard/admin"}
        className={({ isActive }) => "dash-link " + (isActive ? "active" : "")}
      >
        <Icon name={icon} />
        <span>{zh ? cn : en}</span>
        {to === "/dashboard/keys" && <span className="nav-hint">API</span>}
      </NavLink>
    ));
  if (isLoading)
    return (
      <div className="dashboard-app dashboard-gate" data-theme={theme}>
        {zh ? "正在加载控制台…" : "Loading dashboard…"}
      </div>
    );
  if (!account)
    return (
      <div className="dashboard-app dashboard-gate" data-theme={theme}>
        <Link className="dash-brand" to="/">
          <span className="brand-mark">
            <DashAiArkMailLogo idPrefix="dash_gate" size={40} />
          </span>
          <span>
            AI<em style={arkGradientStyle}>Ark</em>
          </span>
        </Link>
        <h1>{zh ? "登录控制台" : "Sign in to your dashboard"}</h1>
        <p>
          {error
            ? error.message
            : zh
              ? "管理 API Key、邮箱和账户信息。"
              : "Manage your API keys, mailboxes and account."}
        </p>
        <button className="dash-primary" onClick={() => setLogin(true)}>
          {zh ? "登录 / 注册" : "Sign in / Register"}
        </button>
        <Link to="/api-docs">
          {zh ? "查看 API 文档" : "Read the API documentation"}
        </Link>
        <LoginDialog open={login} onClose={() => setLogin(false)} />
      </div>
    );
  return (
    <div className="dashboard-app" data-theme={theme}>
      {open && (
        <button
          aria-label={zh ? "关闭导航" : "Close navigation"}
          className="dash-overlay"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={"dash-sidebar " + (open ? "is-open" : "")}>
        <Link to="/dashboard" className="dash-brand">
          <span className="brand-mark">
            <DashAiArkMailLogo idPrefix="dash_side" size={40} />
          </span>
          <span>
            AI<em style={arkGradientStyle}>Ark</em>
          </span>
        </Link>
        <button
          className="mobile-close dash-icon-button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <Icon name="close" />
        </button>
        <p className="nav-label">{zh ? "工作空间" : "WORKSPACE"}</p>
        <nav aria-label={zh ? "工作空间导航" : "Workspace navigation"}>
          {links(workspace)}
        </nav>
        {account.role === "admin" && (
          <>
            <p className="nav-label">{zh ? "管理" : "ADMINISTRATION"}</p>
            <nav aria-label={zh ? "管理导航" : "Administration navigation"}>
              {links(admin)}
            </nav>
          </>
        )}
        <div className="sidebar-bottom">
          <Link className="dash-link" to="/api-docs">
            <Icon name="book" />
            {zh ? "API 文档" : "API documentation"}
            <Icon name="arrow" size={16} />
          </Link>
          <Link className="dash-link" to="/">
            <Icon name="inbox" />
            {zh ? "临时邮箱" : "Temporary inbox"}
          </Link>
          <Link to="/dashboard/account" className="sidebar-profile">
            <span className="dash-avatar">
              {account.name.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{account.name}</strong>
              <small>{account.email}</small>
            </span>
            <Icon name="chevron" size={15} />
          </Link>
        </div>
      </aside>
      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-breadcrumb">
            <button
              className="dash-icon-button mobile-toggle"
              onClick={() => setOpen(true)}
              aria-label={zh ? "打开导航" : "Open navigation"}
            >
              <Icon name="menu" />
            </button>
            <span className="breadcrumb-root">
              {zh ? "控制台" : "Dashboard"}
            </span>
            <Icon name="chevron" size={14} />
            <strong>{active}</strong>
          </div>
          <div className="topbar-actions">
            <button
              className="dash-icon-button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? zh
                    ? "切换浅色主题"
                    : "Switch to light theme"
                  : zh
                    ? "切换深色主题"
                    : "Switch to dark theme"
              }
              title={
                theme === "dark"
                  ? zh
                    ? "切换浅色主题"
                    : "Switch to light theme"
                  : zh
                    ? "切换深色主题"
                    : "Switch to dark theme"
              }
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
            </button>
            <span className="service-status">
              <i />
              {zh ? "免费计划" : "Free plan"}
            </span>
            <button
              className="dash-icon-button"
              onClick={() => void i18n.changeLanguage(zh ? "en" : "zh")}
            >
              {zh ? "EN" : "中"}
            </button>
            <button
              className="dash-icon-button"
              onClick={() => void signOut()}
              aria-label={zh ? "退出登录" : "Sign out"}
              title={zh ? "退出登录" : "Sign out"}
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </header>
        <main className="dash-content">
          {signoutError && <p role="alert">{signoutError}</p>}
          <Outlet />
        </main>
        <footer className="dash-footer">
          <span>AIArk · {zh ? "临时邮件服务" : "Temp Mail"}</span>
          <a
            href="https://aiark.cc"
            target="_blank"
            rel="noopener noreferrer"
          >
            aiark.cc ↗
          </a>
        </footer>
      </div>
    </div>
  );
}
