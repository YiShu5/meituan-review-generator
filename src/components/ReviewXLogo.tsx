"use client";

// 方案2：偏亲和风格 Logo
// 蓝紫柔光圆背景 + 金色星星 + 微笑弧线
export default function OpsLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* 蓝紫柔光渐变 */}
        <radialGradient id="softGlowBluePurple" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#5D7BFF" stopOpacity="0.5" />
          <stop offset="50%" stopColor="#8F5CFF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#C885FF" stopOpacity="0.3" />
        </radialGradient>
        <filter id="glowEffect">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* 蓝紫柔光圆背景 */}
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="url(#softGlowBluePurple)"
      />
      
      {/* 金色星星元素（象征运营） */}
      <g filter="url(#glowEffect)">
        {/* 主星星 - 居中偏上 */}
        <path
          d="M20 10 L21.5 15 L27 15 L22.5 18 L24 23 L20 19.5 L16 23 L17.5 18 L13 15 L18.5 15 Z"
          fill="#FFD700"
          fillOpacity="0.95"
          stroke="#FFA500"
          strokeWidth="0.4"
          strokeOpacity="0.5"
        />
        {/* 小星星装饰 */}
        <circle cx="11" cy="11" r="1.2" fill="#FFD700" fillOpacity="0.8" />
        <circle cx="29" cy="11" r="1.2" fill="#FFD700" fillOpacity="0.8" />
      </g>
      
      {/* 微笑弧线（象征运营体验） */}
      <path
        d="M 12 26 Q 20 32 28 26"
        stroke="#31D9FF"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
    </svg>
  );
}

