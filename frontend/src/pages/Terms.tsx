import { useTranslation } from "react-i18next";

export function Terms() {
  const { i18n } = useTranslation();
  const zh = i18n.language.startsWith("zh");

  return (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
      <p>
        {zh
          ? "欢迎使用 AIArk 临时邮箱（mail.aiark.cc）！本服务条款规范你对本网站及相关 API 服务的访问与使用。访问或使用本服务即表示你同意遵守以下条款；如不同意，请勿使用本服务。"
          : 'Welcome to AIArk Temp Mail (mail.aiark.cc)! These Terms of Service ("Terms") govern your access to and use of our website and API services. By using our services, you agree to these Terms.'}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "1. 服务说明" : "1. Description of Service"}
      </h3>
      <p>
        {zh
          ? "AIArk 临时邮箱提供免注册虚拟收信与开发者 RESTful API 服务，支持多域名后缀切换，基于 Cloudflare 网络运行。临时邮箱仅适用于验证码接收与短期测试，请勿用于接收重要、长期保存或敏感的个人资料。"
          : "AIArk Temp Mail provides disposable email reception and a developer RESTful API with multiple domain options on the Cloudflare network. It is intended for verification codes and short-term testing only—do not use it for critical, permanent, or sensitive communications."}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "2. 使用规范与限制" : "2. Usage Restrictions"}
      </h3>
      <p>
        {zh
          ? "2.1 禁止滥用：不得利用本服务从事违法违规活动、恶意批量注册、高频爬虫攻击或干扰平台正常运行。为保障服务稳定，系统对邮箱数量、单封邮件大小及 API 调用频率设有配额限制；如发现违规或滥用行为，我们保留随时封禁账号并吊销 API Key 的权利。"
          : "2.1 No Abuse: You may not use this service for illegal activities, bulk automated sign-ups, abusive traffic, or disrupting service availability. Quotas apply to mailbox creation, message size, and API usage. We reserve the right to ban accounts and revoke API keys for any abuse."}
      </p>
      <p>
        {zh
          ? "2.2 版权归属：AIArk 品牌、网站内容及服务相关权益归 AIArk（aiark.cc）所有，未经许可不得擅自冒用或用于商业盗用。"
          : "2.2 Copyright: All rights to the AIArk brand and site content belong to AIArk (aiark.cc). Unauthorized impersonation or commercial misappropriation is prohibited."}
      </p>

      <h3 className="pt-2 text-lg font-bold text-white">
        {zh ? "3. 免责声明与条款变更" : "3. Disclaimer & Changes"}
      </h3>
      <p>
        {zh
          ? "本服务按“现状”免费提供，我们不对邮件送达率、送达时效或因邮件到期自动销毁造成的任何损失承担责任，并保留随时调整功能、可用域名、额度限制及本条款的权利。"
          : 'This service is provided "as is" free of charge. We are not liable for email delivery failures, delays, or data loss caused by automatic expiration, and we reserve the right to update features, available domains, quotas, or these Terms at any time.'}
      </p>

      <p className="border-t border-zinc-700/80 pt-3 text-xs text-zinc-400">
        {zh ? "最后更新：2027-01-01" : "Last updated: 2027-01-01"}
      </p>
    </div>
  );
}
