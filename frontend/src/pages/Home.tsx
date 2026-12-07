import { useEffect, useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Turnstile } from "@marsidev/react-turnstile";
import { useTranslation } from "react-i18next";
import Cookies from "js-cookie";
// feat: 导入全局 toast
import { toast } from "react-hot-toast";

import { SiteStats } from "../components/SiteStats";
import { MailList } from "../components/MailList.tsx";
import { CopyButton } from "../components/CopyButton.tsx";
// feat: 导入 loginByPassword
import {
  getEmails,
  getEmailById,
  getMailboxMeta,
  deleteEmails,
  loginByPassword,
  refreshMailboxToken,
  verifyTurnstile,
} from "../services/api.ts";
import { useConfig } from "../hooks/useConfig.ts";

// feat: 导入密码模态框和相关 hook
import { usePasswordModal } from "../components/password.tsx";
import PasswordIcon from "../components/icons/Password.tsx";
import Close from "../components/icons/Close.tsx"; // 导入关闭图标

// 图标导入
import ShieldCheck from "../components/icons/ShieldCheck.tsx";
import ServerIcon from "../components/icons/ServerIcon.tsx";
import GlobeAltIcon from "../components/icons/GlobeAltIcon.tsx";

// refactor: 将导入从 'database' 包更改为本地的类型定义文件
import type { Email } from "../database_types.ts";
import { InfoModal } from "../components/InfoModal.tsx";
import { MailDetail } from "./MailDetail.tsx";
// feat: 导入倒计时组件
import { CountdownTimer } from "../components/CountdownTimer.tsx";
// feat: 导入发件弹窗
import { useSenderModal } from "../components/sender.tsx";

const arkGradientStyle = {
  backgroundImage:
    "linear-gradient(110deg, #b9e5a7 0%, #96d28e 42%, #34d399 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

export function Home() {
  const config = useConfig();
  const { t, i18n } = useTranslation();
  const zh = i18n.language.startsWith("zh");
  const queryClient = useQueryClient();

  // 状态管理
  const [address, setAddress] = useState<string | undefined>(() =>
    Cookies.get("userMailbox"),
  );
  const [mailboxToken, setMailboxToken] = useState<string>(
    () => Cookies.get("mailboxToken") || "",
  );
  useEffect(() => {
    if (
      address &&
      !mailboxToken &&
      config.upgradeNotice === "signed-mailbox-tokens-v2"
    ) {
      Cookies.remove("userMailbox");
      Cookies.remove("emailExpiry");
      setAddress(undefined);
      toast(
        t(
          "Mailbox security has been upgraded. Please create a new mailbox; legacy passwords no longer work.",
        ),
        { duration: 10000 },
      );
    }
  }, [address, mailboxToken, config.upgradeNotice, t]);
  // feat: 新增状态，用于存储邮箱过期时间戳
  const [expiryTimestamp, setExpiryTimestamp] = useState<number | undefined>(
    () => {
      const expiry = Cookies.get("emailExpiry");
      return expiry ? parseInt(expiry, 10) : undefined;
    },
  );
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null); // 新增状态，用于存储当前选中的邮件
  const [selectedDomain, setSelectedDomain] = useState<string>(
    config.emailDomain[0],
  ); // feat: 新增状态，用于存储当前选中的域名
  const [showEmailModal, setShowEmailModal] = useState(false); // feat: 新增状态，用于控制邮件详情模态框的显示
  const [showPromoModal, setShowPromoModal] = useState(() => {
    // 如果未启用推广，不弹出
    if (!config.showAff) return false;
    // 检查是否已经显示过弹框（使用 localStorage）
    const hasShown = localStorage.getItem("aiark_promo_shown");
    return !hasShown; // 如果没显示过，则自动弹出
  });

  // feat: 初始化密码模态框
  const { PasswordModal, setShowPasswordModal } = usePasswordModal();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // feat: 初始化发件弹窗
  const { SenderModal, setShowSenderModal } = useSenderModal(
    address || "",
    mailboxToken,
  );
  const canSendEmails = Boolean(address && mailboxToken && config.sendChannel);

  // feat: 新增状态，用于跟踪当前邮箱地址是否曾经收到过邮件
  const [hasReceivedEmail, setHasReceivedEmail] = useState(false);

  // 使用 React Query 获取邮件列表
  const {
    data: emails = [],
    isLoading,
    isFetching,
    refetch,
    error: emailsError,
  } = useQuery<Email[], Error>({
    queryKey: ["emails", address],
    queryFn: () => getEmails(address!, 50),
    enabled: !!address && !!mailboxToken, // 只有在 address 存在时才执行查询
    refetchInterval: false,
    retry: false, // 失败后不自动重试
  });

  useEffect(() => {
    if (emailsError) {
      toast.error(`${t("Failed to get emails")}: ${emailsError.message}`, {
        duration: 5000,
      });
    }
  }, [emailsError, t]);

  const mailboxMetaSignatureRef = useRef<string | null>(null);

  const { data: mailboxMeta } = useQuery({
    queryKey: ["emails-meta", address],
    queryFn: () => getMailboxMeta(address!),
    enabled: !!address && !!mailboxToken,
    refetchInterval: () =>
      document.visibilityState === "visible" ? 60000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
  });

  useEffect(() => {
    if (!mailboxMeta) {
      return;
    }

    const signature = `${mailboxMeta.latestEmailId}:${mailboxMeta.latestEmailCreatedAt ?? ""}`;
    if (mailboxMetaSignatureRef.current === null) {
      mailboxMetaSignatureRef.current = signature;
      return;
    }

    if (mailboxMetaSignatureRef.current !== signature) {
      mailboxMetaSignatureRef.current = signature;
      queryClient.invalidateQueries({ queryKey: ["emails", address] });
    }
  }, [address, mailboxMeta, queryClient]);

  // feat: 将密码提示封装成一个函数，并用 useCallback 包裹以优化性能。
  // refactor: 移除自定义的 toast.custom, 使用全局 toast
  const showPasswordToast = useCallback(
    (password: string) => {
      toast(
        (toastInstance) => (
          // 优化：为弹窗添加独立的标题栏和关闭按钮，并调整整体样式
          <div className="w-full max-w-lg p-4 bg-[#0e1b13] text-[#edf6ef] rounded-xl shadow-2xl border border-[#aedbb9]/20">
            {/* 标题栏：包含图标、标题和关闭按钮 */}
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#aedbb9]/15">
              <div className="flex items-center gap-2">
                <PasswordIcon className="h-6 w-6 text-[#34d399]" />
                <h3 className="text-lg font-semibold">{t("View password")}</h3>
              </div>
              <button
                onClick={() => toast.dismiss(toastInstance.id)}
                className="p-1 rounded-full text-[#96a99b] hover:bg-[#101e17] hover:text-[#edf6ef] focus:outline-none focus:ring-2 focus:ring-[#34d399]"
                aria-label="Close"
              >
                <Close className="h-5 w-5" />
              </button>
            </div>

            {/* 内容区域 */}
            <div>
              <p className="text-sm text-[#c7d9cb]">
                {t("Save your password and continue using this email in 1 day")}
              </p>
              <div className="mt-2 flex items-center text-sm bg-[#101e17] border border-[#aedbb9]/15 px-3 py-1.5 rounded-lg">
                <span className="flex-1 font-mono break-all text-[#edf6ef]">
                  {password}
                </span>
                <CopyButton text={password} className="p-1" />
              </div>
              <p className="mt-3 text-xs text-[#b9e5a7]">
                {t(
                  "Remember your password, otherwise your email will expire and cannot be retrieved",
                )}
              </p>
            </div>
          </div>
        ),
        {
          id: "password-notification", // 防止重复通知
          duration: 5000, // 5秒后自动关闭
          position: "top-center",
          // 优化：移除默认样式，让自定义组件完全控制外观
          style: {
            background: "transparent",
            border: "none",
            padding: 0,
            boxShadow: "none",
          },
        },
      );
    },
    [t],
  );

  // feat: 当弹框关闭时，记录到 localStorage
  useEffect(() => {
    if (!showPromoModal) {
      localStorage.setItem("aiark_promo_shown", "true");
    }
  }, [showPromoModal]);

  // feat(fix): 使用useEffect来检测新邮件、显示密码通知，并控制”查看密码”按钮的可见性
  const prevEmailsLength = useRef(emails.length);
  useEffect(() => {
    // 修复：只要邮件列表不为空，就确保 hasReceivedEmail 状态为 true。
    // 这修复了从其他页面导航回来时，因组件重新挂载导致状态重置、图标不显示的问题。
    if (emails.length > 0 && !hasReceivedEmail) {
      setHasReceivedEmail(true);
    }

    // 当用户停止使用邮箱时（地址被清除），重置状态并关闭通知
    if (!address) {
      setHasReceivedEmail(false);
      // feat: 清除过期时间戳状态
      setExpiryTimestamp(undefined);
      toast.dismiss("password-notification");
    } else {
      // feat: 当地址存在时，尝试读取过期时间 cookie
      const expiry = Cookies.get("emailExpiry");
      if (expiry && !expiryTimestamp) {
        setExpiryTimestamp(parseInt(expiry, 10));
      }
    }

    prevEmailsLength.current = emails.length;
  }, [emails, address, hasReceivedEmail, expiryTimestamp]);

  // 创建新邮箱地址的处理函数
  const handleCreateAddress = async () => {
    const requireTurnstile = config.turnstileEnabled;

    if (requireTurnstile && !turnstileToken) {
      toast.error(t("No captcha response"));
      return;
    }

    try {
      const authorization = await verifyTurnstile(
        selectedDomain,
        requireTurnstile ? turnstileToken : undefined,
      );
      const mailbox = authorization.mailbox;
      // feat: 计算并存储过期时间戳 (当前时间 + 24小时)
      const now = Date.now();
      const expires = now + 24 * 60 * 60 * 1000;
      Cookies.set("userMailbox", mailbox, { expires: 1 }); // cookie 有效期1天
      Cookies.set("emailExpiry", expires.toString(), { expires: 1 }); // 存储过期时间戳
      if (authorization.mailboxToken) {
        Cookies.set("mailboxToken", authorization.mailboxToken, { expires: 1 });
      } else {
        Cookies.remove("mailboxToken");
      }
      setAddress(mailbox);
      setMailboxToken(authorization.mailboxToken || "");
      setExpiryTimestamp(expires); // 更新状态
      setHasReceivedEmail(false); // 重置接收邮件状态
      toast.success(t("Email created successfully")); // feat: 使用全局 toast 提示
    } catch (error) {
      toast.error(t("Failed to verify captcha"));
      console.error("Turnstile verification failed:", error);
    }
  };

  // 停止使用当前邮箱地址
  const handleStopAddress = () => {
    Cookies.remove("userMailbox");
    Cookies.remove("mailboxToken");
    // feat: 移除过期时间 cookie
    Cookies.remove("emailExpiry");
    setAddress(undefined);
    setMailboxToken("");
    mailboxMetaSignatureRef.current = null;
    setHasReceivedEmail(false); // 重置状态
    setSelectedEmail(null); // 清除选中的邮件
    setExpiryTimestamp(undefined); // 清除过期时间状态
    queryClient.invalidateQueries({ queryKey: ["emails"] }); // 清理缓存
  };

  // feat: 手动刷新邮件
  const handleRefresh = () => {
    refetch();
    toast.success(t("Mailbox refreshed"));
  };

  // 修改：将延长邮箱有效期改为重置邮箱有效期
  const handleResetExpiry = useCallback(async () => {
    if (mailboxToken) {
      try {
        const refreshedToken = await refreshMailboxToken(mailboxToken);
        Cookies.set("mailboxToken", refreshedToken, { expires: 1 });
        setMailboxToken(refreshedToken);
      } catch {
        toast.error(t("SEND_UNAUTHORIZED"));
        return;
      }
    }

    // feat: 计算新的过期时间戳 (当前时间 + 24小时)
    const newExpiry = Date.now() + 24 * 60 * 60 * 1000;
    // 计算新的 Cookie 过期时间（相对于当前时间1天）
    const cookieExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    Cookies.set("emailExpiry", newExpiry.toString(), {
      expires: cookieExpires,
    }); // 更新 Cookie，有效期设为从现在起1天
    setExpiryTimestamp(newExpiry); // 更新状态
    toast.success(t("Validity reset successfully")); // 修改：显示重置成功提示
  }, [mailboxToken, t]);

  // 删除邮件的 useMutation hook
  const deleteMutation = useMutation({
    mutationFn: (ids: string[]) => deleteEmails(ids),
    onSuccess: () => {
      toast.success(t("Emails deleted successfully")); // feat: 使用全局 toast 提示
      setSelectedIds([]); // 清空选择
      if (selectedEmail && selectedIds.includes(selectedEmail.id)) {
        setSelectedEmail(null); // 如果删除的邮件是被选中的，则清除
      }
      queryClient.invalidateQueries({ queryKey: ["emails", address] }); // 刷新列表
    },
    onError: () => {
      toast.error(t("Failed to delete emails")); // feat: 使用全局 toast 提示
    },
  });

  // 定义 handleDeleteEmails 函数
  const handleDeleteEmails = (ids: string[]) => {
    if (ids.length === 0) {
      toast.error(t("Please select emails to delete"));
      return;
    }
    deleteMutation.mutate(ids);
  };

  // feat: 处理密码登录的函数
  // fix: 移除登录时的 turnstile token 校验逻辑
  const handleLogin = async (password: string) => {
    setIsLoggingIn(true);
    try {
      // fix: 调用更新后的 loginByPassword 函数，不再传递 token
      const data = await loginByPassword(password);
      // feat: 登录成功后也设置过期时间戳
      const now = Date.now();
      const expires = now + 24 * 60 * 60 * 1000;
      Cookies.set("userMailbox", data.address, { expires: 1 });
      Cookies.set("emailExpiry", expires.toString(), { expires: 1 });
      if (data.mailboxToken) {
        Cookies.set("mailboxToken", data.mailboxToken, { expires: 1 });
      } else {
        Cookies.remove("mailboxToken");
      }
      setAddress(data.address);
      setMailboxToken(data.mailboxToken || "");
      setExpiryTimestamp(expires); // 更新状态
      setShowPasswordModal(false); // 关闭模态框
      toast.success(t("Login successful"));
    } catch (error: any) {
      // fix: 使用 i18n 翻译错误信息
      toast.error(`${t("Login failed")}: ${t(error.message)}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSelectEmail = async (email: Email) => {
    try {
      setSelectedEmail(await getEmailById(email.id));
    } catch {
      toast.error(t("Failed to get emails"));
    }
  };

  // 新增：关闭邮件详情
  const handleCloseDetail = () => {
    setSelectedEmail(null);
  };

  // feat: 新增处理函数，用于在模态框中显示邮件
  const handleExpandEmail = () => {
    setShowEmailModal(true);
  };

  const promoText = zh
    ? "AI商店：Muse、ChatGPT、Gemini、Codex、Claude Code、账号、api、充值"
    : "AI Store: Muse, ChatGPT, Gemini, Codex, Claude Code, Accounts, API & Top-Up";

  return (
    <div className="home-workspace">
      <PasswordModal onLogin={handleLogin} isLoggingIn={isLoggingIn} />
      <SenderModal />
      {selectedEmail && (
        <InfoModal
          showModal={showEmailModal}
          setShowModal={setShowEmailModal}
          title={t("Email Detail")}
        >
          <MailDetail
            email={selectedEmail}
            onClose={() => setShowEmailModal(false)}
          />
        </InfoModal>
      )}
      {config.showAff && showPromoModal && (
        <InfoModal
          showModal={showPromoModal}
          setShowModal={setShowPromoModal}
          title={zh ? "AIArk · AI商店" : "AIArk · AI Store"}
        >
          <div className="space-y-4 text-[#edf6ef]">
            <div className="text-center">
              <p className="text-base font-semibold text-[#b9e5a7] mb-1">
                {promoText}
              </p>
              <p className="text-xs text-[#96a99b]">
                {zh
                  ? "一站式 AI 账号、API 密钥与订阅充值服务"
                  : "One-stop service for AI accounts, API keys, and subscription top-ups"}
              </p>
            </div>

            <div className="bg-[#101e17] border border-[#aedbb9]/15 rounded-xl p-3.5 space-y-2">
              <h3 className="text-xs font-semibold text-[#edf6ef] flex items-center gap-1.5">
                <span className="text-[#b9e5a7]">✨</span>{" "}
                {zh ? "主营服务" : "Featured Services"}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#c6d7cb]">
                <li className="flex items-start gap-1.5">
                  <span className="text-[#34d399] mt-0.5">✓</span>
                  <span>
                    {zh
                      ? "支持 Muse、ChatGPT、Gemini、Claude Code、Codex"
                      : "Supports Muse, ChatGPT, Gemini, Claude Code, and Codex"}
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#34d399] mt-0.5">✓</span>
                  <span>
                    {zh
                      ? "提供成品账号、API 额度及订阅代充"
                      : "Ready-to-use accounts, API credits, and subscription top-ups"}
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#34d399] mt-0.5">✓</span>
                  <span>
                    {zh
                      ? "稳定交付，即买即用"
                      : "Reliable delivery, ready to use immediately"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-1">
              {/* 如需跳转独立的 AIArk · AI商店网址，直接替换下面的 href */}
              <a
                href="https://aiark.cc"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center rounded-xl px-5 py-3 font-bold text-[#07120b] transition-all duration-200 hover:scale-[1.01]"
                style={{
                  background: "linear-gradient(115deg, #a9df98, #5bd3a0)",
                  boxShadow:
                    "0 8px 28px rgba(90, 220, 139, 0.22), inset 0 1px rgba(255, 255, 255, 0.45)",
                }}
              >
                {zh ? "前往 AIArk · AI商店查看" : "Visit AI Store"}
              </a>
            </div>
          </div>
        </InfoModal>
      )}
      <div className="home-sidebar flex flex-col text-[#edf6ef] items-start gap-2">
        {/* 左侧信息面板 */}
        <div className="w-full mb-4 md:max-w-[350px] shrink-0 group group-hover:before:duration-500 group-hover:after:duration-500 after:duration-500 hover:border-[#34d399]/50 hover:before:[box-shadow:_20px_20px_20px_30px_#34d399] duration-500 before:duration-500 hover:duration-500 hover:after:-right-8 hover:before:right-12 hover:before:-bottom-8 hover:before:blur origin-left hover:decoration-2 relative bg-[#101e17] border text-left p-4 rounded-xl overflow-hidden border-[#aedbb9]/15 before:absolute before:w-12 before:h-12 before:content[''] before:right-1 before:top-1 before:z-10 before:bg-[#1f6e52] before:rounded-full before:blur-lg after:absolute after:z-10 after:w-20 after:h-20 after:content[''] after:bg-[#b9e5a7]/70 after:right-8 after:top-3 after:rounded-full after:blur-lg">
          <h1 className="text-[#edf6ef] text-xl font-bold mb-3 duration-500">
            AI<span style={arkGradientStyle}>Ark</span>{" "}
            {zh ? "临时邮箱" : "Temp Mail"}
          </h1>
          {config.showAff && (
            <button
              type="button"
              onClick={() => setShowPromoModal(true)}
              className="mb-6 text-left text-sm text-[#91bd86] hover:text-[#b9e5a7] transition-colors underline underline-offset-4 decoration-[#91bd86]/60"
            >
              {promoText}
            </button>
          )}
          <div className="flex flex-col gap-4 text-sm text-[#dcece0]">
            <a
              href="https://aiark.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center after:content-['↗'] gap-1.5 hover:text-[#b9e5a7] transition-colors cursor-pointer"
            >
              <GlobeAltIcon className="size-5 text-[#34d399] shrink-0" />
              {zh
                ? "AIArk 官网：https://aiark.cc"
                : "AIArk Website: https://aiark.cc"}
            </a>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-5 text-[#34d399] shrink-0" />
              {zh
                ? "免注册使用，保护隐私"
                : "No registration required, privacy protected"}
            </div>
            <div className="flex items-center gap-1.5">
              <ServerIcon className="size-5 text-[#34d399] shrink-0" />
              {zh
                ? "邮件24小时自动销毁"
                : "Emails are automatically destroyed after 24 hours"}
            </div>
            <div className="flex items-center gap-1.5">
              <GlobeAltIcon className="size-5 text-[#34d399] shrink-0" />
              {zh
                ? "多个邮箱后缀，自由切换"
                : "Multiple email domains, free to switch"}
            </div>
          </div>
        </div>

        {/* 根据是否存在邮箱地址显示不同内容 */}
        {address ? (
          <div className="w-full md:max-w-[350px] mb-4">
            <div className="mb-4 font-semibold text-sm text-[#edf6ef]">
              {t("Email address")}
            </div>
            <div className="flex items-center text-[#edf6ef] bg-[#101e17] border border-[#aedbb9]/15 backdrop-blur-xl shadow-inner px-4 py-4 rounded-xl w-full">
              <span className="truncate">{address}</span>
              <CopyButton text={address} className="p-1 rounded-md ml-auto" />
            </div>
            {/* 修改：将 onExtend 更改为 onReset 并传递 handleResetExpiry */}
            {expiryTimestamp && (
              <CountdownTimer
                expiryTimestamp={expiryTimestamp}
                onReset={handleResetExpiry}
              />
            )}
            <button
              onClick={handleStopAddress}
              className="py-2.5 rounded-xl w-full bg-cyan-600 hover:opacity-95 disabled:cursor-not-allowed disabled:bg-zinc-600"
            >
              {t("Stop")}
            </button>
          </div>
        ) : (
          <div className="w-full md:max-w-[350px]">
            {/* 邮箱域名后缀选择 */}
            <div className="mb-4">
              <div className="mb-3 font-semibold text-[#edf6ef]">
                {t("Domain")}
              </div>
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#101e17] text-[#edf6ef] border border-[#aedbb9]/18 focus:border-[#34d399] focus:outline-none"
              >
                {config.emailDomain.map((domain) => (
                  <option
                    key={domain}
                    value={domain}
                    className="bg-[#0e1b13] text-[#edf6ef]"
                  >
                    @{domain}
                  </option>
                ))}
              </select>
            </div>
            {config.turnstileEnabled && (
              <div className="text-sm relative mb-4">
                <div className="mb-3 font-semibold text-[#edf6ef]">
                  {t("Validater")}
                </div>
                <div className="[&_iframe]:!w-full h-[65px] max-w-full bg-[#101e17] rounded-lg overflow-hidden">
                  <Turnstile
                    className="w-full border border-[#aedbb9]/15"
                    siteKey={config.turnstileKey}
                    onSuccess={setTurnstileToken}
                    options={{ theme: "dark", size: "flexible" }}
                  />
                </div>
              </div>
            )}
            <button
              onClick={handleCreateAddress}
              disabled={config.turnstileEnabled && !turnstileToken}
              className="py-2.5 rounded-xl w-full bg-cyan-600 hover:opacity-95 disabled:cursor-not-allowed disabled:bg-zinc-600"
            >
              {t("Create temporary email")}
            </button>
            <p
              className="mt-4 text-sm text-[#91bd86] hover:text-[#b9e5a7] transition-colors cursor-pointer"
              onClick={() => setShowPasswordModal(true)}
            >
              <PasswordIcon className="inline-block w-4 h-4 mr-2" />
              {t("Have a password? Login.")}
            </p>
          </div>
        )}
      </div>

      {/* 右侧邮件列表或邮件详情 */}
      {/* refactor: 始终渲染 MailList，并通过 selectedEmail prop 控制其内部显示逻辑 */}
      <div className="home-inbox">
        <MailList
          isAddressCreated={!!address}
          emails={emails}
          isLoading={isLoading}
          isFetching={isFetching}
          onDelete={handleDeleteEmails}
          isDeleting={deleteMutation.isPending}
          onRefresh={handleRefresh} // feat: 传递新的刷新函数
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          onSelectEmail={handleSelectEmail} // 传递选择邮件的函数
          // feat: 传递新状态和回调函数
          showViewPasswordButton={hasReceivedEmail}
          onShowPassword={() => {
            if (mailboxToken) {
              showPasswordToast(mailboxToken);
            }
          }}
          // feat: 传递当前选中的邮件和关闭详情页的回调
          selectedEmail={selectedEmail}
          onCloseDetail={handleCloseDetail}
          onExpand={handleExpandEmail} // feat: 传递展开邮件的回调
          canSendEmails={canSendEmails}
          onOpenSender={() => setShowSenderModal(true)} // 打开发件弹窗
        />
      </div>
      <div className="home-statistics">
        <SiteStats />
      </div>
    </div>
  );
}
