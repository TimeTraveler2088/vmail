import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useConfig } from "../hooks/useConfig";
import { AIArkMailLogo } from "./icons/AIArkMailLogo";

export interface Account {
  id: string;
  name: string;
  email: string;
  role: string;
}

export async function accountRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch("/api/account" + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error?.message ?? data.message ?? "Request failed");
  return data as T;
}

export function useAccount() {
  const config = useConfig();
  return useQuery({
    queryKey: ["account"],
    enabled: config.authEnabled,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await fetch("/api/account/me");
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Unable to load account");
      return (await res.json()).user as Account;
    },
  });
}

export function LoginDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { i18n } = useTranslation(),
    zh = i18n.language.startsWith("zh");
  const config = useConfig(),
    dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(""),
    [error, setError] = useState("");

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  const signIn = async (provider: "github" | "google") => {
    setBusy(provider);
    setError("");
    try {
      const response = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          callbackURL: window.location.pathname.startsWith("/dashboard")
            ? window.location.pathname + window.location.search
            : "/dashboard/keys",
          errorCallbackURL: "/api-docs?login=failed",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.url)
        throw new Error(
          data.message ??
            (zh
              ? "暂时无法登录，请重试。"
              : "Unable to sign in. Please retry."),
        );
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed");
      setBusy("");
    }
  };

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#132b4c]/15 bg-white p-0 text-[#132b4c] shadow-2xl backdrop:bg-[#0c1d36]/45"
      aria-labelledby="login-title"
    >
      <div className="relative p-7 sm:p-9">
        <button
          type="button"
          onClick={onClose}
          aria-label={zh ? "关闭登录弹框" : "Close sign-in dialog"}
          className="absolute right-4 top-3 rounded-lg p-2 text-[#526780] hover:bg-[#edf5ff] hover:text-[#0070dc] transition-colors"
        >
          ✕
        </button>
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#0070dc]/15 bg-[#f6faff]">
          <AIArkMailLogo idPrefix="loginArk" size={40} />
        </div>
        <h2 id="login-title" className="text-2xl font-bold text-[#0c1d36]">
          {zh ? "登录 AIArk" : "Sign in to AIArk"}
        </h2>
        <p className="mb-7 mt-2.5 text-sm leading-6 text-[#526780]">
          {zh
            ? "管理 API Key、邮箱和账户信息。每个账号最多 3 个免费 Key，共享使用额度。"
            : "Create free API keys and connect email to your app. Up to 3 keys per account, with shared usage limits."}
        </p>
        <div className="space-y-3">
          {(["github", "google"] as const).map((provider) => (
            <button
              type="button"
              key={provider}
              disabled={!!busy || !config.authEnabled}
              onClick={() => void signIn(provider)}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#132b4c]/15 bg-[#f8fbff] px-4 py-3.5 font-semibold text-[#132b4c] hover:border-[#0070dc]/40 hover:bg-[#edf5ff] hover:text-[#0070dc] disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              <img
                src={
                  provider === "github"
                    ? "/brand/github.svg"
                    : "/brand/google.png"
                }
                alt=""
                aria-hidden="true"
                className={
                  "h-5 w-5 shrink-0 object-contain" +
                  (provider === "github" ? " invert" : "")
                }
              />
              {busy === provider
                ? zh
                  ? "正在跳转…"
                  : "Redirecting…"
                : (zh ? "使用 " : "Continue with ") +
                  (provider === "github" ? "GitHub" : "Google") +
                  (zh ? " 登录" : "")}
            </button>
          ))}
        </div>
        {!config.authEnabled && (
          <p role="status" className="mt-4 text-sm text-amber-600">
            {zh
              ? "登录服务正在配置中，请稍后再试。"
              : "Sign-in is being configured. Please check back soon."}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
        <p className="mt-6 text-xs leading-5 text-[#7288a2]">
          {zh
            ? "无需信用卡。为保证服务可用，API 设有每日额度。"
            : "No credit card required. Daily quotas keep the service available."}
        </p>
      </div>
    </dialog>
  );
}

export function AccountButton() {
  const { data: account } = useAccount(),
    [open, setOpen] = useState(false),
    { i18n } = useTranslation(),
    zh = i18n.language.startsWith("zh");

  return (
    <>
      {account ? (
        <Link className="public-account-button" to="/dashboard">
          <span className="public-avatar">
            {account.name.slice(0, 1).toUpperCase()}
          </span>
          {zh ? "控制台" : "Dashboard"}
          <span>↗</span>
        </Link>
      ) : (
        <button className="public-account-button" onClick={() => setOpen(true)}>
          {zh ? "登录 / 注册" : "Sign in"}
          <span>→</span>
        </button>
      )}
      <LoginDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
