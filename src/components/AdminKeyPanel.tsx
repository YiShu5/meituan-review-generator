"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

const STORAGE_KEY = "yisuops_admin_key";

export default function AdminKeyPanel() {
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isBrowser, setIsBrowser] = useState(false);

  useEffect(() => {
    setIsBrowser(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setAdminKey(stored);
    }
  }, []);

  const openModal = () => {
    setInputValue(adminKey || "");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setInputValue("");
  };

  const handleSave = () => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed);
      setAdminKey(trimmed);
      // Dispatch custom event for same-window updates
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("yisuops-admin-key-changed"));
      }
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setAdminKey(null);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("yisuops-admin-key-changed"));
      }
    }
    closeModal();
  };

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAdminKey(null);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isModalOpen) {
        closeModal();
      }
    };

    if (isModalOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen]);

  const hasKey = adminKey !== null;

  return (
    <>
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="admin-key-shell mx-auto max-w-4xl">
          <div className="admin-key-panel relative overflow-hidden rounded-[28px] p-6 sm:p-8">
            <div className="admin-key-shimmer absolute inset-0 pointer-events-none" />
            <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6 flex-1">
                <div className="flex flex-col gap-3">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full backdrop-blur-md" style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.16)",
                    color: "var(--text-primary)"
                  }}>
                    <span className="text-lg">🔑</span>
                    <span>密钥管理</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
                      运营宝后台专属密钥
                    </p>
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      请输入管理密钥以启用 Excel 导入与高级能力
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col w-full gap-4 sm:w-auto sm:flex-row sm:items-center">
                <div
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                    hasKey
                      ? "bg-emerald-500/15 text-emerald-600 border border-emerald-400/40 admin-key-glow-green"
                      : "bg-rose-500/15 text-rose-600 border border-rose-400/40 admin-key-glow-red"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      hasKey ? "bg-emerald-400" : "bg-rose-400"
                    }`}
                  />
                  <span>{hasKey ? "已设置" : "未设置"}</span>
                </div>
                <button
                  onClick={openModal}
                  className="admin-key-button px-6 py-3 rounded-2xl font-semibold text-white text-sm sm:text-base transition-all duration-300 relative"
                >
                  <span className="relative z-10">输入密钥</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isBrowser &&
        isModalOpen &&
        createPortal(
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
            onClick={handleBackdropClick}
          />
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
            <div
              className="admin-key-modal relative w-full max-w-md pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                aria-label="关闭"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Modal Content */}
              <div className="p-6 sm:p-8">
                <h2 className="text-2xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>输入管理密钥</h2>
                <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
                  请输入您的管理密钥以启用高级功能
                </p>

                <div className="space-y-4">
                  <input
                    type="password"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="请输入密钥"
                    className="w-full px-4 py-3 rounded-xl transition-all"
                    style={{
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      color: "var(--text-primary)"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "rgba(142, 108, 255, 0.4)";
                      e.target.style.background = "rgba(255, 255, 255, 0.08)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      e.target.style.background = "rgba(255, 255, 255, 0.05)";
                    }}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSave();
                      }
                    }}
                  />

                  <div className="flex gap-3">
                    <button
                      onClick={handleSave}
                      className="flex-1 px-4 py-3 font-semibold rounded-xl transition-all duration-300"
                      style={{
                        background: "linear-gradient(90deg, #6C63F9 0%, #A36CFF 100%)",
                        color: "#ffffff",
                        boxShadow: "var(--shadow-button)"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = "var(--shadow-button-hover)";
                        e.currentTarget.style.transform = "translateY(-2px) scale(1.02)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "var(--shadow-button)";
                        e.currentTarget.style.transform = "translateY(0) scale(1)";
                      }}
                    >
                      保存
                    </button>
                    {hasKey && (
                      <button
                        onClick={handleClear}
                        className="px-4 py-3 font-medium rounded-xl transition-colors"
                        style={{
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          color: "var(--text-secondary)"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                          e.currentTarget.style.color = "var(--text-primary)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                          e.currentTarget.style.color = "var(--text-secondary)";
                        }}
                      >
                        清除
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
}

