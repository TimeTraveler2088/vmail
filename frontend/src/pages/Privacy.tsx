import { useTranslation } from "react-i18next";

export function Privacy() {
  const { i18n } = useTranslation();
  const zh = i18n.language.startsWith("zh");

  return (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
      <p>
        {zh
          ? "AIArk（aiark.cc）高度重视用户隐私保护。本隐私政策说明你在使用 AIArk 临时邮箱（mail.aiark.cc）及相关 API 服务时，我们如何收集、存储与清理数据。"
          : "At AIArk (aiark.cc), we value your privacy. This Privacy Policy explains how data is collected, stored, and deleted when you use AIArk Temp Mail (mail.aiark.cc) and its API services."}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "1. 信息收集" : "1. Collection of Information"}
      </h3>
      <p>
        {zh
          ? "网页端匿名使用临时邮箱无需填写任何个人信息，系统仅在有效会话期间保存临时邮箱地址及访问凭证。若你主动选择通过 GitHub 或 Google 登录以创建 API Key，我们仅保存用于身份识别与额度管理的必要基础信息（名称与邮箱地址）。"
          : "Anonymous web usage requires no personal information; we only retain the temporary mailbox address and session token during the active session. If you choose to sign in via GitHub or Google for API keys, we only store minimal account details (name and email) needed for authentication and quota management."}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "2. 邮件存储" : "2. Storage of Emails"}
      </h3>
      <p>
        {zh
          ? "通过本服务接收的邮件将临时存储于 Cloudflare 数据中心，仅用于你在有效期内通过网页或本人 API Key 查阅。"
          : "Emails received through our service are temporarily stored in Cloudflare data centers solely for retrieval via the web inbox or your authorized API keys during the active period."}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "3. 邮件删除与自动销毁" : "3. Deletion of Emails"}
      </h3>
      <p>
        {zh
          ? "临时邮箱及邮件默认在 24 小时后过期。过期或手动删除后，相关邮件正文及关联数据将从系统中永久清除，无法恢复。"
          : "Temporary mailboxes and messages expire after 24 hours by default. Once expired or manually deleted, all email content and associated data are permanently removed and cannot be recovered."}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "4. 数据安全与防滥用" : "4. Data Security & Abuse Prevention"}
      </h3>
      <p>
        {zh
          ? "我们不会向任何第三方出售或出租你的数据。为防止恶意脚本与自动化刷量，本站会使用 Cloudflare 安全防护及必要的人机验证和频率限制机制。"
          : "We never sell or rent your data to third parties. To prevent automated abuse, we use Cloudflare security protections along with rate limiting and captcha verification where enabled."}
      </p>

      <p className="border-t border-zinc-700/80 pt-3 text-xs text-zinc-400">
        {zh ? "最后更新：2027-01-01" : "Last updated: 2027-01-01"}
      </p>
    </div>
  );
}
