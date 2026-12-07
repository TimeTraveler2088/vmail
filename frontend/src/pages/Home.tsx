import { useEffect, useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Turnstile } from "@marsidev/react-turnstile";
import { useTranslation } from "react-i18next";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";

import { SiteStats } from "../components/SiteStats";
import { MailList } from "../components/MailList.tsx";
import { CopyButton } from "../components/CopyButton.tsx";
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

import { usePasswordModal } from "../components/password.tsx";
import PasswordIcon from "../components/icons/Password.tsx";
import Close from "../components/icons/Close.tsx";

import ShieldCheck from "../components/icons/ShieldCheck.tsx";
import ServerIcon from "../components/icons/ServerIcon.tsx";
import GlobeAltIcon from "../components/icons/GlobeAltIcon.tsx";

import type { Email } from "../database_types.ts";
import { InfoModal } from "../components/InfoModal.tsx";
import { MailDetail } from "./MailDetail.tsx";
import { CountdownTimer } from "../components/CountdownTimer.tsx";
import { useSenderModal } from "../components/sender.tsx";

const aiBlueGradientStyle = {
  backgroundImage:
    "linear-gradient(135deg, #1694F6 0%, #0070DC 55%, #0052B4 100%)",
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

  const [expiryTimestamp, setExpiryTimestamp] = useState<number | undefined>(
    () => {
      const expiry = Cookies.get("emailExpiry");
      return expiry ? parseInt(expiry, 10) : undefined;
    },
  );
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>(
    config.emailDomain[0],
  );
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(() => {
    if (!config.showAff) return false;
    const hasShown = localStorage.getItem("aiark_promo_shown");
    return !hasShown;
  });

  const { PasswordModal, setShowPasswordModal } = usePasswordModal();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const { SenderModal, setShowSenderModal } = useSenderModal(
    address || "",
    mailboxToken,
  );
  const canSendEmails = Boolean(address && mailboxToken && config.sendChannel);

  const [hasReceivedEmail, setHasReceivedEmail] = useState(false);

  const {
    data: emails = [],
    isLoading,
    isFetching,
    refetch,
    error: emailsError,
  } = useQuery<Email[], Error>({
    queryKey: ["emails", address],
    queryFn: () => getEmails(address!, 50),
    enabled: !!address && !!mailboxToken,
    refetchInterval: false,
    retry: false,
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

  const showPasswordToast = useCallback(
    (password: string) => {
      toast(
        (toastInstance) => (
          <div className="w-full max-w-lg p-4 bg-white text-[#132b4c] rounded-xl shadow-xl border border-[#132b4c]/15">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#132b4c]/10">
              <div className="flex items-center gap-2">
                <PasswordIcon className="h-5 w-5 text-[#0070dc]" />
                <h3 className="text-base font-bold text-[#0c1d36]">
                  {t("View password")}
                </h3>
              </div>
              <button
                onClick={() => toast.dismiss(toastInstance.id)}
                className="p-1 rounded-lg text-[#526780] hover:bg-[#edf5ff] hover:text-[#0070dc] focus:outline-none focus:ring-2 focus:ring-[#1694f6]"
                aria-label="Close"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>

            <div>
              <p className="text-sm text-[#526780]">
                {t("Save your password and continue using this email in 1 day")}
              </p>
              <div className="mt-2.5 flex items-center text-sm bg-[#f6faff] border border-[#0070dc]/20 px-3 py-2 rounded-lg">
                <span className="flex-1 font-mono break-all text-[#0c1d36]">
                  {password}
                </span>
                <CopyButton text={password} className="p-1" />
              </div>
              <p className="mt-3 text-xs text-amber-600 font-medium">
                {t(
                  "Remember your password, otherwise your email will expire and cannot be retrieved",
                )}
              </p>
            </div>
          </div>
        ),
        {
          id: "password-notification",
          duration: 5000,
          position: "top-center",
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

  useEffect(() => {
    if (!showPromoModal) {
      localStorage.setItem("aiark_promo_shown", "true");
    }
  }, [showPromoModal]);

  const prevEmailsLength = useRef(emails.length);
  useEffect(() => {
    if (emails.length > 0 && !hasReceivedEmail) {
      setHasReceivedEmail(true);
    }

    if (!address) {
      setHasReceivedEmail(false);
      setExpiryTimestamp(undefined);
      toast.dismiss("password-notification");
    } else {
      const expiry = Cookies.get("emailExpiry");
      if (expiry && !expiryTimestamp) {
        setExpiryTimestamp(parseInt(expiry, 10));
      }
    }

    prevEmailsLength.current = emails.length;
  }, [emails, address, hasReceivedEmail, expiryTimestamp]);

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
      const now = Date.now();
      const expires = now + 24 * 60 * 60 * 1000;
      Cookies.set("userMailbox", mailbox, { expires: 1 });
      Cookies.set("emailExpiry", expires.toString(), { expires: 1 });
      if (authorization.mailboxToken) {
        Cookies.set("mailboxToken", authorization.mailboxToken, { expires: 1 });
      } else {
        Cookies.remove("mailboxToken");
      }
      setAddress(mailbox);
      setMailboxToken(authorization.mailboxToken || "");
      setExpiryTimestamp(expires);
      setHasReceivedEmail(false);
      toast.success(t("Email created successfully"));
    } catch (error) {
      toast.error(t("Failed to verify captcha"));
      console.error("Turnstile verification failed:", error);
    }
  };

  const handleStopAddress = () => {
    Cookies.remove("userMailbox");
    Cookies.remove("mailboxToken");
    Cookies.remove("emailExpiry");
    setAddress(undefined);
    setMailboxToken("");
    mailboxMetaSignatureRef.current = null;
    setHasReceivedEmail(false);
    setSelectedEmail(null);
    setExpiryTimestamp(undefined);
    queryClient.invalidateQueries({ queryKey: ["emails"] });
  };

  const handleRefresh = () => {
    refetch();
    toast.success(t("Mailbox refreshed"));
  };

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

    const newExpiry = Date.now() + 24 * 60 * 60 * 1000;
    const cookieExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    Cookies.set("emailExpiry", newExpiry.toString(), {
      expires: cookieExpires,
    });
    setExpiryTimestamp(newExpiry);
    toast.success(t("Validity reset successfully"));
  }, [mailboxToken, t]);

  const deleteMutation = useMutation({
    mutationFn: (ids: string[]) => deleteEmails(ids),
    onSuccess: () => {
      toast.success(t("Emails deleted successfully"));
      setSelectedIds([]);
      if (selectedEmail && selectedIds.includes(selectedEmail.id)) {
        setSelectedEmail(null);
      }
      queryClient.invalidateQueries({ queryKey: ["emails", address] });
    },
    onError: () => {
      toast.error(t("Failed to delete emails"));
    },
  });

  const handleDeleteEmails = (ids: string[]) => {
    if (ids.length === 0) {
      toast.error(t("Please select emails to delete"));
      return;
    }
    deleteMutation.mutate(ids);
  };

  const handleLogin = async (password: string) => {
    setIsLoggingIn(true);
    try {
      const data = await loginByPassword(password);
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
      setExpiryTimestamp(expires);
      setShowPasswordModal(false);
      toast.success(t("Login successful"));
    } catch (error: any) {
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

  const handleCloseDetail = () => {
    setSelectedEmail(null);
  };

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
          <div className="space-y-4 text-[#526780]">
            <div className="text-center">
              <p className="text-base font-bold text-[#0070dc] mb-1">
                {promoText}
              </p>
              <p className="text-xs text-[#7288a2]">
                {zh
                  ? "一站式 AI 账号、API 密钥与订阅充值服务"
                  : "One-stop service for AI accounts, API keys, and subscription top-ups"}
              </p>
            </div>

            <div className="bg-[#f6faff] border border-[#0070dc]/15 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-[#0c1d36] flex items-center gap-1.5">
                <span className="text-[#0070dc]">✨</span>{" "}
                {zh ? "主营服务" : "Featured Services"}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#132b4c]">
                <li className="flex items-start gap-1.5">
                  <span className="text-[#0070dc] font-bold mt-0.5">✓</span>
                  <span>
                    {zh
                      ? "支持 Muse、ChatGPT、Gemini、Claude Code、Codex"
                      : "Supports Muse, ChatGPT, Gemini, Claude Code, and Codex"}
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#0070dc] font-bold mt-0.5">✓</span>
                  <span>
                    {zh
                      ? "提供成品账号、API 额度及订阅代充"
                      : "Ready-to-use accounts, API credits, and subscription top-ups"}
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#0070dc] font-bold mt-0.5">✓</span>
                  <span>
                    {zh
                      ? "稳定交付，即买即用"
                      : "Reliable delivery, ready to use immediately"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-1">
              <a
                href="https://aiark.cc"
                target="_blank"
                rel="noopener noreferrer"
                className="aiark-primary-btn block w-full text-center rounded-xl px-5 py-3 font-bold text-white"
              >
                {zh ? "前往 AIArk · AI商店查看" : "Visit AI Store"}
              </a>
            </div>
          </div>
        </InfoModal>
      )}
      <div className="home-sidebar flex flex-col text-[#132b4c] items-start gap-3">
        {/* 左侧信息面板 */}
        <div className="w-full mb-2 md:max-w-[350px] shrink-0 relative bg-white border border-[#132b4c]/10 hover:border-[#0070dc]/30 text-left p-5 rounded-2xl overflow-hidden shadow-[0_8px_28px_rgba(19,43,76,0.06)] transition-all duration-300 before:pointer-events-none before:absolute before:w-28 before:h-28 before:-right-8 before:-top-8 before:bg-[#1694f6]/15 before:rounded-full before:blur-2xl">
          <h1 className="text-[#0c1d36] text-xl font-extrabold mb-3 relative z-10 tracking-tight">
            <span style={aiBlueGradientStyle}>AI</span>Ark{" "}
            {zh ? "临时邮箱" : "Temp Mail"}
          </h1>
          {config.showAff && (
            <button
              type="button"
              onClick={() => setShowPromoModal(true)}
              className="mb-5 text-left text-sm font-semibold text-[#0070dc] hover:text-[#0052b4] transition-colors underline underline-offset-4 decoration-[#1694f6]/50 relative z-10"
            >
              {promoText}
            </button>
          )}
          <div className="flex flex-col gap-3.5 text-sm text-[#526780] relative z-10">
            <a
              href="https://aiark.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center after:content-['↗'] gap-2 text-[#132b4c] font-medium hover:text-[#0070dc] transition-colors cursor-pointer"
            >
              <GlobeAltIcon className="size-5 text-[#0070dc] shrink-0" />
              {zh
                ? "AIArk 官网：https://aiark.cc"
                : "AIArk Website: https://aiark.cc"}
            </a>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-[#0070dc] shrink-0" />
              {zh
                ? "免注册使用，保护隐私"
                : "No registration required, privacy protected"}
            </div>
            <div className="flex items-center gap-2">
              <ServerIcon className="size-5 text-[#0070dc] shrink-0" />
              {zh
                ? "邮件24小时自动销毁"
                : "Emails are automatically destroyed after 24 hours"}
            </div>
            <div className="flex items-center gap-2">
              <GlobeAltIcon className="size-5 text-[#0070dc] shrink-0" />
              {zh
                ? "多个邮箱后缀，自由切换"
                : "Multiple email domains, free to switch"}
            </div>
          </div>
        </div>

        {/* 根据是否存在邮箱地址显示不同内容 */}
        {address ? (
          <div className="w-full md:max-w-[350px] mb-4 bg-white border border-[#132b4c]/10 rounded-2xl p-5 shadow-[0_8px_28px_rgba(19,43,76,0.06)]">
            <div className="mb-3 font-bold text-sm text-[#0c1d36]">
              {t("Email address")}
            </div>
            <div className="flex items-center text-[#0c1d36] font-mono text-sm bg-[#f6faff] border border-[#0070dc]/20 px-3.5 py-3.5 rounded-xl w-full">
              <span className="truncate font-semibold">{address}</span>
              <CopyButton text={address} className="p-1 rounded-md ml-auto" />
            </div>
            {expiryTimestamp && (
              <CountdownTimer
                expiryTimestamp={expiryTimestamp}
                onReset={handleResetExpiry}
              />
            )}
            <button
              onClick={handleStopAddress}
              className="aiark-primary-btn py-2.5 rounded-xl w-full font-bold text-sm"
            >
              {t("Stop")}
            </button>
          </div>
        ) : (
          <div className="w-full md:max-w-[350px] bg-white border border-[#132b4c]/10 rounded-2xl p-5 shadow-[0_8px_28px_rgba(19,43,76,0.06)]">
            <div className="mb-4">
              <div className="mb-2.5 font-bold text-sm text-[#0c1d36]">
                {t("Domain")}
              </div>
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#f6faff] text-[#132b4c] font-medium border border-[#132b4c]/15 focus:outline-none focus:border-[#1694f6] focus:ring-2 focus:ring-[#1694f6]/20"
              >
                {config.emailDomain.map((domain) => (
                  <option
                    key={domain}
                    value={domain}
                    className="text-[#132b4c] bg-white"
                  >
                    @{domain}
                  </option>
                ))}
              </select>
            </div>
            {config.turnstileEnabled && (
              <div className="text-sm relative mb-4">
                <div className="mb-2.5 font-bold text-[#0c1d36]">
                  {t("Validater")}
                </div>
                <div className="[&_iframe]:!w-full min-h-[65px] max-w-full rounded-xl overflow-hidden bg-[#f6faff]">
                  <Turnstile
                    className="w-full"
                    siteKey={config.turnstileKey}
                    onSuccess={setTurnstileToken}
                    options={{ theme: "light", size: "flexible" }}
                  />
                </div>
              </div>
            )}
            <button
              onClick={handleCreateAddress}
              disabled={config.turnstileEnabled && !turnstileToken}
              className="aiark-primary-btn py-3 rounded-xl w-full font-bold text-sm"
            >
              {t("Create temporary email")}
            </button>
            <p
              className="mt-4 text-sm font-semibold text-[#0070dc] hover:text-[#0052b4] transition-colors cursor-pointer flex items-center"
              onClick={() => setShowPasswordModal(true)}
            >
              <PasswordIcon className="inline-block w-4 h-4 mr-2" />
              {t("Have a password? Login.")}
            </p>
          </div>
        )}
      </div>

      <div className="home-inbox">
        <MailList
          isAddressCreated={!!address}
          emails={emails}
          isLoading={isLoading}
          isFetching={isFetching}
          onDelete={handleDeleteEmails}
          isDeleting={deleteMutation.isPending}
          onRefresh={handleRefresh}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          onSelectEmail={handleSelectEmail}
          showViewPasswordButton={hasReceivedEmail}
          onShowPassword={() => {
            if (mailboxToken) {
              showPasswordToast(mailboxToken);
            }
          }}
          selectedEmail={selectedEmail}
          onCloseDetail={handleCloseDetail}
          onExpand={handleExpandEmail}
          canSendEmails={canSendEmails}
          onOpenSender={() => setShowSenderModal(true)}
        />
      </div>
      <div className="home-statistics">
        <SiteStats />
      </div>
    </div>
  );
}
