"use client";

import { useState } from "react";

type SecretKeyBannerProps = {
  onInputKey: () => void;
  status?: "unset" | "set";
};

export function SecretKeyBanner({ onInputKey, status = "unset" }: SecretKeyBannerProps) {
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    if (clicked) return;
    setClicked(true);
    onInputKey?.();
    setTimeout(() => setClicked(false), 600);
  };

  const isSet = status === "set";

  return (
    <section className="relative mt-8">
      <div className="relative overflow-hidden rounded-[16px] p-[1px]" style={{
        background: "linear-gradient(135deg, rgba(142, 108, 255, 0.3), rgba(218, 63, 240, 0.3))",
        boxShadow: "0 18px 60px rgba(142, 108, 255, 0.3)"
      }}>
        <div className="key-banner-breath relative flex flex-col rounded-[15px]" style={{
          background: "var(--bg-card)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)"
        }}>
          {/* 顶部：密钥管理胶囊 */}
          <div className="px-6 sm:px-8 pt-6 pb-4">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-medium shadow-sm w-fit" style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              color: "var(--text-secondary)"
            }}>
              <span className="text-lg">🗝️</span>
              <span>密钥管理 · 后台专用</span>
            </div>
          </div>

          {/* 中部：主文案 + 右侧状态按钮区 */}
          <div className="px-6 sm:px-8 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            {/* 左侧文案区 */}
            <div className="flex flex-col gap-3 flex-1">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
                  这边请～密钥小管家正害羞等你输入呢 🙈🔑
                </h2>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  输入一次后台密钥，就能解锁 Excel 导入和高级报表能力
                </p>
              </div>
            </div>

            {/* 右侧状态 + 按钮区 */}
            <div className="flex flex-col items-start sm:items-end gap-3 w-full sm:w-auto">
              <div
                className={`key-badge-pulse inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${
                  isSet
                    ? ""
                    : ""
                }`}
                style={isSet ? {
                  background: "rgba(81, 207, 102, 0.1)",
                  border: "1px solid rgba(81, 207, 102, 0.2)",
                  color: "#51cf66"
                } : {
                  background: "rgba(255, 107, 107, 0.1)",
                  border: "1px solid rgba(255, 107, 107, 0.2)",
                  color: "#ff6b6b"
                }}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSet ? "" : ""
                  }`}
                  style={{
                    background: isSet ? "#51cf66" : "#ff6b6b"
                  }}
                />
                <span>{isSet ? "已设置" : "未设置"}</span>
              </div>

              <div className="relative w-full sm:w-auto">
                {clicked && <div className="key-button-ripple" />}
                <button
                  type="button"
                  onClick={handleClick}
                  className="key-button-bounce relative inline-flex items-center justify-center rounded-full px-7 py-2.5 text-sm font-semibold text-white outline-none transition w-full sm:w-auto"
                  style={{
                    background: "linear-gradient(90deg, #6C63F9 0%, #A36CFF 100%)",
                    boxShadow: "var(--shadow-button)"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "var(--shadow-button-hover)";
                    e.currentTarget.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "var(--shadow-button)";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <span className="mr-1.5 text-base">✨</span>
                  <span>输入密钥</span>
                </button>
              </div>
            </div>
          </div>

          {/* 底部：提示条 */}
          {!isSet && (
            <div className="px-6 sm:px-8 pb-6">
              <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{
                background: "rgba(255, 184, 77, 0.1)",
                border: "1px solid rgba(255, 184, 77, 0.2)"
              }}>
                <span className="text-base">💡</span>
                <p className="text-sm" style={{ color: "#ffb84d" }}>
                  <span className="font-medium">提示：</span>请先在首页输入密钥以启用导入 Excel 功能。
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

