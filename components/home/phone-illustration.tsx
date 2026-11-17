export function PhoneIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 340 440"
      className={className}
      role="img"
      aria-label="AI 在手机截图上标出下一步要点的按钮"
    >
      <defs>
        <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFF3E2" />
        </linearGradient>
        <linearGradient id="btn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6B27C" />
          <stop offset="1" stopColor="#E07B39" />
        </linearGradient>
      </defs>

      <ellipse cx="170" cy="410" rx="120" ry="20" fill="#EAD9C2" opacity="0.6" />
      <circle cx="285" cy="70" r="46" fill="#E8F1EA" />
      <circle cx="45" cy="330" r="34" fill="#FCE9D2" />

      {/* 手机 */}
      <rect x="70" y="30" width="200" height="360" rx="30" fill="#3A3226" />
      <rect x="80" y="42" width="180" height="336" rx="22" fill="url(#screen)" />
      <rect x="140" y="50" width="60" height="8" rx="4" fill="#3A3226" opacity="0.25" />

      {/* 屏幕内容 */}
      <rect x="96" y="74" width="148" height="26" rx="8" fill="#2F6FED" opacity="0.85" />
      <rect x="104" y="82" width="80" height="10" rx="5" fill="#FFFFFF" opacity="0.9" />
      <rect x="96" y="116" width="100" height="12" rx="6" fill="#3A3226" opacity="0.75" />
      <rect x="96" y="136" width="140" height="8" rx="4" fill="#8A7F6E" opacity="0.5" />

      {[168, 214, 260].map((y) => (
        <g key={y}>
          <rect x="96" y={y} width="148" height="34" rx="10" fill="#FFFFFF" stroke="#EFE2D0" />
          <rect x="108" y={y + 12} width="56" height="10" rx="5" fill="#3A3226" opacity="0.6" />
          <rect x="196" y={y + 12} width="36" height="10" rx="5" fill="#2F6FED" opacity="0.7" />
        </g>
      ))}

      {/* 高亮按钮 + 脉冲圈 */}
      <rect x="96" y="312" width="148" height="40" rx="14" fill="url(#btn)" />
      <rect x="130" y="326" width="80" height="12" rx="6" fill="#FFFFFF" opacity="0.95" />
      <rect
        x="90"
        y="306"
        width="160"
        height="52"
        rx="18"
        fill="none"
        stroke="#C2611A"
        strokeWidth="3"
        strokeDasharray="6 6"
        className="animate-float"
      />

      {/* AI 操作小手指 */}
      <g className="animate-tap" style={{ transformOrigin: "250px 360px" }}>
        <path
          d="M250 360c0-6 4-10 9-10s9 4 9 10v22l16 6c6 2 9 8 8 14l-4 20c-1 6-6 10-12 10h-26c-5 0-9-2-12-6l-16-22c-3-4-2-9 2-12 3-2 7-2 10 0l8 7z"
          fill="#F4A261"
          stroke="#C2611A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="259" cy="352" r="14" fill="#FCE9D2" opacity="0.7" />
      </g>

      {/* 标签气泡 */}
      <g>
        <rect x="150" y="384" width="120" height="30" rx="15" fill="#3A3226" />
        <text x="210" y="404" textAnchor="middle" fontSize="14" fill="#FFF9F0" fontWeight="700">
          点这里，下一步
        </text>
      </g>
    </svg>
  );
}