import {
  useEffect,
  useState,
  useRef,
  useCallback,
  type FormEvent,
} from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Turnstile } from "@marsidev/react-turnstile";
import { useTranslation } from "react-i18next";
import Cookies from "js-cookie";
// feat: 导入全局 toast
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

import PasswordIcon from "../components/icons/Password.tsx";
import Close from "../components/icons/Close.tsx"; // 导入关闭图标

// refactor: 将导入从 'database' 包更改为本地的类型定义文件
import type { Email } from "../database_types.ts";
import { InfoModal } from "../components/InfoModal.tsx";
import { MailDetail } from "./MailDetail.tsx";
// feat: 导入倒计时组件
import { CountdownTimer } from "../components/CountdownTimer.tsx";
// feat: 导入发件弹窗
import { useSenderModal } from "../components/sender.tsx";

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
  const [showLoginModal, setShowLoginModal] = useState(false); // 密码登录弹窗状态
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(()
    
