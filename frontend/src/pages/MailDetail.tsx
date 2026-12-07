import { useTranslation } from "react-i18next";
import { format } from "date-fns/format";
import UserCircleIcon from "../components/icons/UserCircleIcon.tsx";
import type { Email } from "../database_types";

interface MailDetailProps {
  email: Email;
  onClose: () => void;
}

export function MailDetail({ email }: MailDetailProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col text-[#132b4c]">
      <div className="flex items-start mb-5 pb-4 border-b border-[#132b4c]/10">
        <div className="flex items-start gap-3 text-sm">
          <div className="p-1.5 rounded-full bg-[#edf5ff] text-[#0070dc]">
            <UserCircleIcon className="w-6 h-6" />
          </div>
          <div className="grid gap-1">
            <div className="font-bold text-[#0c1d36]">{email.from.name}</div>
            <div className="line-clamp-1 text-xs font-semibold text-[#132b4c]">
              {email.subject}
            </div>
            <div className="line-clamp-1 text-xs text-[#526780]">
              <span className="font-medium text-[#132b4c]">
                {t("Reply-To:")}
              </span>{" "}
              {email.from.address}
            </div>
          </div>
        </div>
        {email.date && (
          <div className="ml-auto text-xs text-[#7288a2] shrink-0">
            {format(new Date(email.date), "PPpp")}
          </div>
        )}
      </div>
      <div className="flex-1 flex text-sm bg-white border border-[#132b4c]/10 rounded-xl overflow-hidden min-h-0">
        <iframe
          srcDoc={email.html || `<pre style="font-family:system-ui,sans-serif;padding:16px;color:#132b4c;white-space:pre-wrap;">${email.text || ""}</pre>`}
          className="w-full h-[60vh] border-0 bg-white"
          sandbox="allow-popups allow-popups-to-escape-sandbox"
          title="Email Content"
        />
      </div>
    </div>
  );
}
