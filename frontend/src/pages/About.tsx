import { useTranslation } from "react-i18next";

export function About() {
  const { i18n } = useTranslation();
  const zh = i18n.language.startsWith("zh");

  return (
    <div className="space-y-4 text-sm leading-relaxed text-[#526780]">
      <p>
        <strong className="text-[#0c1d36]">
          {zh ? "AIArk 临时邮箱" : "AIArk Temp Mail"}
        </strong>{" "}
        {zh
          ? "是一款简洁、免注册的虚拟临时邮箱服务，帮助你在注册网站、接收验证码等日常场景中保护个人隐私。"
          : "is a minimalistic temporary email service that lets you receive verification codes and emails without revealing your personal information."}
      </p>

      <p>
        {zh
          ? "本服务支持多个邮箱后缀自由切换，邮件默认在 24 小时后自动销毁，提供稳定极速的收信体验，同时面向开发者开放 RESTful API。"
          : "It supports switching across multiple email domains with automatic 24-hour expiration, delivers fast and reliable email reception, and provides a RESTful API for developers."}
      </p>

      <p>
        {zh
          ? "请合理使用本服务。恶意滥用不仅违反服务条款，也会影响其他用户的正常使用体验。"
          : "Please use this service responsibly. Misuse violates our terms of service and may affect normal access for other users."}
      </p>

      <div className="pt-2">
        <h3 className="mb-2 text-lg font-bold text-[#0c1d36]">
          {zh ? "官网与版权" : "Website & Copyright"}
        </h3>
        <p>
          {zh ? "官方网站：" : "Official Website: "}
          <a
            href="https://aiark.cc"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0070dc] font-semibold underline underline-offset-4 hover:text-[#0052b4]"
          >
            https://aiark.cc
          </a>
        </p>
        <p className="mt-1">
          {zh
            ? "本站点相关品牌与内容版权归 AIArk（aiark.cc）所有。"
            : "All rights related to this site and brand belong to AIArk (aiark.cc)."}
        </p>
      </div>

      <p className="border-t border-[#132b4c]/10 pt-3 text-xs text-[#7288a2]">
        {zh ? "最后更新：2027-01-01" : "Last updated: 2027-01-01"}
      </p>
    </div>
  );
}
