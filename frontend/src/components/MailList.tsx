import { useTranslation } from "react-i18next";
import { formatDistanceToNow, type Locale } from "date-fns";
import {
  zhCN,
  enUS,
  fr,
  ja,
  de,
  ko,
  zhTW,
  it,
  pt,
  tr,
  ru,
} from "date-fns/locale";
import clsx from "clsx";
import type { Email } from "../database_types";

import MailIcon from "./icons/MailIcon.tsx";
import RefreshIcon from "./icons/RefreshIcon.tsx";
import Loader from "./icons/Loader.tsx";
import { TrashIcon } from "./icons/TrashIcon.tsx";
import PasswordIcon from "./icons/Password.tsx";
import { MailDetail } from "../pages/MailDetail.tsx";
import ArrowUturnLeft from "./icons/ArrowUturnLeft.tsx";
import Expand from "./icons/Expand.tsx";
import SendIcon from "./icons/SendIcon.tsx";

const localeMap: Record<string, Locale> = {
  zh: zhCN,
  "zh-TW": zhTW,
  en: enUS,
  fr: fr,
  ja: ja,
  de: de,
  ko: ko,
  it: it,
  pt: pt,
  tr: tr,
  ru: ru,
};

interface MailListProps {
  emails: Email[];
  isLoading: boolean;
  isFetching: boolean;
  onDelete: (ids: string[]) => void;
  isDeleting: boolean;
  onRefresh: () => void;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  isAddressCreated: boolean;
  onSelectEmail: (email: Email) => void;
  showViewPasswordButton: boolean;
  onShowPassword: () => void;
  selectedEmail: Email | null;
  onCloseDetail: () => void;
  onExpand: () => void;
  canSendEmails: boolean;
  onOpenSender: () => void;
}

export function MailList({
  emails,
  isLoading,
  isFetching,
  onDelete,
  isDeleting,
  onRefresh,
  selectedIds,
  setSelectedIds,
  isAddressCreated,
  onSelectEmail,
  showViewPasswordButton,
  onShowPassword,
  selectedEmail,
  onCloseDetail,
  onExpand,
  canSendEmails,
  onOpenSender,
}: MailListProps) {
  const { t, i18n } = useTranslation();
  const currentLocale = localeMap[i18n.language] || enUS;

  const handleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (emails.length === 0) return;
    if (selectedIds.length === emails.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(emails.map((e) => e.id));
    }
  };

  const renderBody = () => {
    if (selectedEmail) {
      return <MailDetail email={selectedEmail} onClose={onCloseDetail} />;
    }

    if (!isAddressCreated) {
      return (
        <div className="mail-empty-state w-full items-center flex-col justify-center flex py-10">
          <Loader />
          <p className="text-[#526780] font-medium mt-4 text-sm">
            {t("Please create a temporary email address first")}
          </p>
        </div>
      );
    }

    if (isLoading || emails.length === 0) {
      return (
        <div className="mail-empty-state w-full items-center flex-col justify-center flex py-10">
          <Loader />
          <p className="text-[#526780] font-medium mt-4 text-sm">
            {t("Waiting for emails...")}
          </p>
        </div>
      );
    }

    return emails.map((email: Email) => (
      <div
        key={email.id}
        className="mail-message-row flex items-center gap-2.5 mb-2"
      >
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-[#132b4c]/25 bg-white accent-[#0070dc] cursor-pointer"
          checked={selectedIds.includes(email.id)}
          onChange={() => handleSelect(email.id)}
        />
        <div
          onClick={() => onSelectEmail(email)}
          className="cursor-pointer flex-1 flex flex-col items-start gap-1.5 rounded-xl border border-[#132b4c]/10 bg-white p-3.5 text-left text-sm transition-all hover:bg-[#f6faff] hover:border-[#0070dc]/35 hover:shadow-sm"
        >
          <div className="flex w-full flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="font-semibold text-[#0c1d36] truncate">
                {email.from?.name || email.messageFrom}{" "}
                {email.from?.address && (
                  <span className="font-normal text-[#7288a2]">
                    ({email.from.address})
                  </span>
                )}
              </div>
              <div className="ml-auto text-xs text-[#7288a2] shrink-0">
                {formatDistanceToNow(new Date(email.date || email.createdAt), {
                  addSuffix: true,
                  locale: currentLocale,
                })}
              </div>
            </div>
            <div className="text-xs font-semibold text-[#132b4c]">
              {email.subject}
            </div>
          </div>
          <div className="line-clamp-2 text-xs text-[#526780] font-normal w-full">
            {(email.text || email.html || "").substring(0, 300)}
          </div>
        </div>
      </div>
    ));
  };

  return (
    <div className="mail-panel rounded-2xl border border-[#132b4c]/10 bg-white text-[#132b4c] shadow-[0_8px_28px_rgba(19,43,76,0.06)] overflow-hidden">
      {/* 邮件列表头部 */}
      <div className="w-full px-4 py-3 flex items-center bg-[#f6faff] border-b border-[#132b4c]/10 text-[#132b4c] gap-2">
        <div className="flex items-center justify-start gap-2 font-bold text-sm">
          <MailIcon className="size-5 text-[#0070dc]" />
          <span className="text-[#0c1d36]">{t("INBOX")}</span>
          {isAddressCreated && emails.length > 0 && !selectedEmail && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-white bg-[#0070dc] rounded-full">
              {emails.length}
            </span>
          )}
          {selectedEmail && (
            <button
              onClick={onCloseDetail}
              className="flex items-center gap-1 text-sm font-semibold text-[#0070dc] hover:text-[#0052b4] ml-2"
            >
              <ArrowUturnLeft />
              {t("Return to email list")}
            </button>
          )}
        </div>

        {/* 操作按钮区域 */}
        <div className="ml-auto flex items-center gap-2">
          {selectedEmail ? (
            <>
              <button
                onClick={onExpand}
                className="p-1.5 rounded-lg text-[#0070dc] hover:bg-[#edf5ff] hover:text-[#0052b4] transition-colors"
                title={t("Expand")}
              >
                <Expand className="w-5 h-5" />
              </button>
              <button
                onClick={() => onDelete([selectedEmail.id])}
                disabled={isDeleting}
                className="p-1.5 rounded-lg text-red-500 disabled:text-slate-300 hover:bg-red-50 hover:text-red-600 transition-colors"
                title={t("Delete")}
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              {showViewPasswordButton && (
                <button
                  className="p-1.5 rounded-lg text-[#0070dc] hover:bg-[#edf5ff] hover:text-[#0052b4] transition-colors"
                  title={t("View password")}
                  onClick={onShowPassword}
                >
                  <PasswordIcon className="w-5 h-5" />
                </button>
              )}
              {canSendEmails && (
                <button
                  className="p-1.5 rounded-lg text-[#0070dc] hover:bg-[#edf5ff] hover:text-[#0052b4] transition-colors"
                  title={t("Send email")}
                  onClick={onOpenSender}
                >
                  <SendIcon className="w-5 h-5" />
                </button>
              )}
              {isAddressCreated && emails.length > 0 && (
                <>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-[#132b4c]/25 bg-white accent-[#0070dc] cursor-pointer"
                    title="全选"
                    checked={
                      selectedIds.length === emails.length && emails.length > 0
                    }
                    onChange={handleSelectAll}
                  />
                  <button
                    onClick={() => onDelete(selectedIds)}
                    disabled={selectedIds.length === 0 || isDeleting}
                    className="p-1.5 rounded-lg text-red-500 disabled:text-slate-300 hover:bg-red-50 hover:text-red-600 transition-colors"
                    title="删除选中"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </>
              )}
              <button
                className="p-1.5 rounded-lg text-[#0070dc] hover:bg-[#edf5ff] disabled:text-slate-300 disabled:hover:bg-transparent transition-colors"
                title="refresh"
                onClick={onRefresh}
                disabled={!isAddressCreated || isFetching}
              >
                <RefreshIcon
                  className={clsx("size-5", isFetching && "animate-spin")}
                />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 邮件列表主体（纯白无网格） */}
      <div className="mail-panel-body flex flex-col flex-1 overflow-y-auto p-3 bg-white">
        {renderBody()}
      </div>
    </div>
  );
}
