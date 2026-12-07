export default function Loader() {
  return (
    <div className="mail-envelope-loader" aria-hidden="true">
      <div className="mail-envelope-halo" />
      <svg
        width="82"
        height="82"
        viewBox="0 0 84 84"
        fill="none"
        className="mail-envelope-svg"
      >
        <defs>
          <linearGradient
            id="inboxEnvBg"
            x1="10"
            y1="18"
            x2="74"
            y2="66"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F2F8FF" />
            <stop offset="100%" stopColor="#DCEEFF" />
          </linearGradient>
          <linearGradient
            id="inboxEnvStroke"
            x1="12"
            y1="18"
            x2="72"
            y2="66"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1694F6" />
            <stop offset="55%" stopColor="#0070DC" />
            <stop offset="100%" stopColor="#0052B4" />
          </linearGradient>
        </defs>
        <rect
          x="10"
          y="18"
          width="64"
          height="48"
          rx="11"
          fill="url(#inboxEnvBg)"
          stroke="url(#inboxEnvStroke)"
          strokeWidth="3"
        />
        <path
          d="M14 23 L42 45 L70 23"
          stroke="url(#inboxEnvStroke)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 60 L33 43 M69 60 L51 43"
          stroke="#1694F6"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
    </div>
  );
}
