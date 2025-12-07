"use client";

// 极简 Y 字母 Logo 占位符
export default function YISULogo({ className = "" }: { className?: string }) {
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
        <linearGradient id="yGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#31D9FF" />
          <stop offset="100%" stopColor="#9B5CF6" />
        </linearGradient>
      </defs>
      
      {/* 背景圆形 */}
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="url(#yGradient)"
        opacity="0.15"
      />
      
      {/* 极简 Y 字母 */}
      <path
        d="M 20 10 L 14 20 L 16 20 L 20 14 L 24 20 L 26 20 L 20 10 Z M 20 22 L 20 28 L 18 28 L 18 24 L 12 30 L 14 30 L 20 24 L 26 30 L 28 30 L 20 22 Z"
        fill="url(#yGradient)"
        stroke="none"
      />
    </svg>
  );
}

