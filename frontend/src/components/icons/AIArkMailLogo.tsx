interface AIArkMailLogoProps {
  idPrefix?: string;
  size?: number;
  className?: string;
}

export function AIArkMailLogo({
  idPrefix = "arkMail",
  size = 44,
  className = "",
}: AIArkMailLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 108 108"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${idPrefix}_sail`}
          x1="48"
          y1="8"
          x2="54"
          y2="66"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1A9BFF" />
          <stop offset="52%" stopColor="#0070DC" />
          <stop offset="100%" stopColor="#004DA8" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}_sail_deep`}
          x1="20"
          y1="30"
          x2="52"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0068D1" />
          <stop offset="100%" stopColor="#003E8C" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}_silver`}
          x1="44"
          y1="28"
          x2="70"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E4ECF5" />
          <stop offset="100%" stopColor="#9EB0C4" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}_mast`}
          x1="40"
          y1="60"
          x2="48"
          y2="70"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#DCE5F0" />
          <stop offset="100%" stopColor="#8FA3BA" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}_hull`}
          x1="16"
          y1="74"
          x2="84"
          y2="74"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0F2647" />
          <stop offset="48%" stopColor="#0052B4" />
          <stop offset="100%" stopColor="#1288F0" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}_wave`}
          x1="12"
          y1="87"
          x2="88"
          y2="87"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0B6BD3" />
          <stop offset="50%" stopColor="#1694F6" />
          <stop offset="100%" stopColor="#0B6BD3" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}_badge`}
          x1="68"
          y1="68"
          x2="104"
          y2="104"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1A9BFF" />
          <stop offset="100%" stopColor="#0052B4" />
        </linearGradient>
      </defs>

      {/* 主站帆船 A 图标（样式保持不变） */}
      <g>
        <path
          d="M53.5 26.5 L42.5 50.5 L57.5 46 L48.5 61.5 L70 62.5 C65 50 59.5 37.5 53.5 26.5 Z"
          fill={`url(#${idPrefix}_silver)`}
        />
        <path
          d="M44.5 60.5 L50.5 60.5 L42 70.5 L36.5 70.5 Z"
          fill={`url(#${idPrefix}_mast)`}
        />
        <path
          d="M48 9 C44.5 28 35 47.5 18.5 64 C29.5 62 39.5 61.2 49.5 61.2 L58.5 44.8 L42.8 49.2 L53.6 26.8 C59.2 38.2 64.5 50.5 69.4 62.4 C72.2 62.6 74.8 63 77.5 63.6 C73.2 41 62.8 20.5 48 9 Z"
          fill={`url(#${idPrefix}_sail)`}
        />
        <path
          d="M48 9 C44.5 28 35 47.5 18.5 64 C24.5 62.8 30.2 62.1 35.8 61.7 C42.8 48.5 48 31.5 49.5 14.5 Z"
          fill={`url(#${idPrefix}_sail_deep)`}
          opacity="0.28"
        />
        <path
          d="M12.5 68.5 C34 71.2 62 70.2 87 65.5 C84.5 72.2 79.8 77.6 74.5 80.5 C56 79.2 38 79.4 22.5 80.5 C17.8 77.2 14.4 73 12.5 68.5 Z"
          fill={`url(#${idPrefix}_hull)`}
        />
        <path
          d="M11.5 67.6 C34 70.5 62.5 69.5 87.8 64.6 C88.3 66 87.7 67.5 86.4 68.2 C62 72.6 34 73.4 13.2 70.6 C11.8 69.8 11.2 68.6 11.5 67.6 Z"
          fill="#132B4C"
        />
        <path
          d="M9 85.4 Q50 83.2 91 85.4 Q65 87.2 50 91.2 Q35 87.2 9 85.4 Z"
          fill={`url(#${idPrefix}_wave)`}
        />
      </g>

      {/* 右下角小信封角标 */}
      <g>
        <circle
          cx="86"
          cy="86"
          r="19"
          fill={`url(#${idPrefix}_badge)`}
          stroke="#FFFFFF"
          strokeWidth="3.5"
        />
        <rect
          x="74.5"
          y="78.5"
          width="23"
          height="15"
          rx="2.6"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          fill="none"
        />
        <path
          d="M76 80 L86 87.6 L96 80"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
