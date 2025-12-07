"use client";

// 方案3：偏系统工具风格 Logo
// 左半美团黄 + 右半科技蓝（双色融合）+ 抽象对话框+勾形状
export default function OpsLogoAlt({ className = "" }: { className?: string }) {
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
        {/* 双色融合渐变 - 左半美团黄，右半科技蓝 */}
        <linearGradient id="dualColorGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFD100" />
          <stop offset="48%" stopColor="#FFB800" />
          <stop offset="52%" stopColor="#31D9FF" />
          <stop offset="100%" stopColor="#5D7BFF" />
        </linearGradient>
      </defs>
      
      {/* 背景圆形 - 双色融合（左半美团黄，右半科技蓝） */}
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="url(#dualColorGradient)"
        opacity="1"
      />
      
      {/* 抽象对话框形状（象征运营/审核） */}
      <path
        d="M 10 12 L 26 12 L 28 16 L 26 20 L 10 20 Z"
        fill="white"
        fillOpacity="1"
        stroke="rgba(0,0,0,0.1)"
        strokeWidth="0.3"
      />
      
      {/* 对话框小三角（对话气泡尾巴） */}
      <path
        d="M 20 20 L 24 24 L 16 24 Z"
        fill="white"
        fillOpacity="1"
        stroke="rgba(0,0,0,0.1)"
        strokeWidth="0.3"
      />
      
      {/* 勾形状（象征审核通过/内容生成） */}
      <path
        d="M 14 16 L 18 20 L 24 14"
        stroke="#10B981"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

