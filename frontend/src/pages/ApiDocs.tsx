import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useConfig } from "../hooks/useConfig";
import { ApiReference } from "../components/ApiReference";
import { CopyButton } from "../components/CopyButton";
import { LoginDialog, useAccount } from "../components/Account";

export function ApiDocs() {
  const config = useConfig(),
    { i18n } = useTranslation(),
    zh = i18n.language.startsWith("zh");
  const { data: account } = useAccount();
  const [login, setLogin] = useState(false);
  const sample =
    'curl -X POST "' +
    window.location.origin +
    '/api/v1/mailboxes" \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{}\'';
  const endpoints = [
    [
      "POST",
      "/mailboxes",
      zh
        ? "创建邮箱，默认有效期 24 小时"
        : "Create a mailbox; expires after 24 hours by default",
    ],
    ["GET", "/mailboxes/:id", zh ? "读取邮箱信息" : "Get mailbox information"],
    [
      "GET",
      "/mailboxes/:id/messages?limit=20&cursor=…",
      zh
        ? "读取邮件摘要，游标分页"
        : "List message summaries with cursor pagination",
    ],
    [
      "GET",
      "/mailboxes/:id/messages/:messageId",
      zh ? "读取邮件正文" : "Read the full message",
    ],
    [
      "DELETE",
      "/mailboxes/:id/messages/:messageId",
      zh ? "删除邮件" : "Delete a message",
    ],
  ];

  const quotas = [
    [
      zh ? "API 请求频率" : "API rate limit",
      zh
        ? "20 次 / 分钟（单账号所有 Key 共享）"
        : "20 requests / minute (shared across all keys)",
    ],
    [
      zh ? "API 每日额度" : "API daily quota",
      zh
        ? "260 次 / 天（单账号所有 Key 共享，UTC 00:00 重置）"
        : "260 requests / day (shared across all keys, resets at UTC 00:00)",
    ],
    [
      zh ? "邮箱数量限额" : "Mailbox limits",
      zh
        ? "每日最多创建 5 个；最多同时启用 10 个有效邮箱"
        : "Up to 5 created / day; up to 10 active mailboxes at once",
    ],
    [
      zh ? "收信限额" : "Inbound limits",
      zh
        ? "单邮箱 30 封 / 天；单封最大 128 KiB（131,072 字节）"
        : "30 messages / day per mailbox; max 128 KiB (131,072 bytes) per message",
    ],
    [
      zh ? "发信限额" : "Outbound limits",
      zh
        ? "单账号 3 封 / 分钟、10 封 / 天；单 IP 10 封 / 分钟（发信功能暂未开放）"
        : "3 / minute and 10 / day per account; 10 / minute per IP (outbound sending is currently unavailable)",
    ],
  ];

  return (
    <main className="public-docs mx-auto w-full max-w-5xl px-5 pb-20 pt-28 text-[#132b4c] md:px-10">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold">
          {zh ? "API 文档" : "API documentation"}
        </h1>
        <p className="my-4 text-[#526780]">
          {zh
            ? "通过 REST API 创建临时邮箱、查询邮件列表、读取和删除邮件。"
            : "Create mailboxes, list messages, and read or delete email through the REST API."}
        </p>
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#132b4c]/12 bg-white shadow-sm p-5">
          <p className="flex-1 text-sm text-[#526780]">
            {zh
              ? "登录后可免费创建 API Key，每个账号最多 3 个，共享每日 260 次调用与 5 个新建邮箱额度。"
              : "Sign in to create up to 3 free API keys sharing 260 daily requests and 5 new mailboxes per day."}
          </p>
          {account ? (
            <Link
              to="/dashboard/keys"
              className="aiark-primary-btn rounded-xl px-4 py-2.5 text-sm font-bold text-white"
            >
              {zh ? "管理 API Key" : "Manage API keys"}
            </Link>
          ) : (
            <button
              onClick={() => setLogin(true)}
              className="aiark-primary-btn rounded-xl px-4 py-2.5 text-sm font-bold text-white"
            >
              {zh ? "登录获取 API Key" : "Sign in for API keys"}
            </button>
          )}
        </div>
      </div>{" "}
      <section className="space-y-6">
        <div className="rounded-xl border border-[#132b4c]/12 bg-white shadow-sm p-5 text-sm leading-7 text-[#526780]">
          <p>
            Base URL:{" "}
            <code className="break-all text-[#0070dc] font-semibold">
              {window.location.origin}/api/v1
            </code>
          </p>
          <p>
            {zh ? "可用邮箱域名：" : "Available email domains: "}
            {config.emailDomain?.join(", ")}
          </p>
          <p>Content-Type: application/json</p>
        </div>
        <h2 className="text-2xl font-semibold">
          {zh ? "快速开始" : "Quick start"}
        </h2>
        <p className="text-sm leading-6 text-[#526780]">
          {zh
            ? "通过 Authorization: Bearer 或 X-API-Key 请求头传入密钥。密钥只能在服务端使用，请勿放入公开的前端代码。"
            : "Pass your key in the Authorization: Bearer or X-API-Key header. Keep it on your server; never expose it in public frontend code."}
        </p>
        <div className="relative rounded-xl border border-[#132b4c]/15 bg-[#0d1d35] shadow-md p-5">
          <div className="absolute right-3 top-3">
            <CopyButton text={sample} />
          </div>
          <pre className="overflow-x-auto pr-7 text-xs leading-7 text-[#dbeafe]">
            <code>{sample}</code>
          </pre>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#132b4c]/12 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f6faff] text-[#526780]">
              <tr>
                <th className="p-4">Method</th>
                <th className="p-4">Endpoint</th>
                <th className="p-4">{zh ? "说明" : "Description"}</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(([method, path, description]) => (
                <tr key={method + path} className="border-t border-[#132b4c]/10">
                  <td className="p-4 font-mono text-xs text-[#0070dc] font-bold">
                    {method}
                  </td>
                  <td className="p-4 font-mono text-xs">{path}</td>
                  <td className="p-4 text-[#526780]">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-7 text-[#526780]">
          {zh
            ? "创建请求支持 localPart、domain、expiresIn（60–86400 秒）。邮箱属于账号，3 个 Key 均可访问，同时最多保持 10 个有效邮箱。列表最多返回 50 封摘要，使用 pagination.nextCursor 获取下一页，不提供总数和页码。"
            : "Creation accepts localPart, domain and expiresIn (60–86400 seconds). Mailboxes belong to your account (up to 10 active at once) and are accessible with any of your 3 keys. Lists return up to 50 summaries; pass pagination.nextCursor for the next page. Total counts and page numbers are not returned."}
        </p>
        <div className="rounded-xl border border-[#132b4c]/12 bg-white shadow-sm p-5 text-sm leading-7 text-[#526780]">
          <h3 className="mb-3 font-medium text-[#0c1d36]">
            {zh ? "额度与轮询" : "Quotas and polling"}
          </h3>
          <div className="mb-4 overflow-x-auto rounded-lg border border-[#132b4c]/10">
            <table className="w-full text-left text-sm">
              <tbody>
                {quotas.map(([label, value]) => (
                  <tr
                    key={label}
                    className="border-t border-[#132b4c]/10 first:border-t-0"
                  >
                    <td className="whitespace-nowrap p-3 font-medium text-[#0c1d36]">
                      {label}
                    </td>
                    <td className="p-3 text-[#526780]">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {zh
              ? "收到 429 时遵守 Retry-After，收到 503 时暂停并退避。建议从每 15–30 秒轮询开始，空闲时逐步放慢。失败请求也可能占用额度，全站达到每日容量后会暂时暂停服务。"
              : "Respect Retry-After on 429 and back off on 503. Start polling every 15–30 seconds and slow down when idle. Failed requests may consume quota, and service pauses temporarily once global daily capacity is reached."}
          </p>
        </div>
      </section>
      <ApiReference zh={zh} domain={config.emailDomain?.[0] || "example.com"} />
      <LoginDialog open={login} onClose={() => setLogin(false)} />
    </main>
  );
}
