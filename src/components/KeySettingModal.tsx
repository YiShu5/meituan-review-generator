"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/store/useAdminAuth";

interface KeySettingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function KeySettingModal({ isOpen, onClose }: KeySettingModalProps) {
  const router = useRouter();
  const { setAdminAuthed, setAdminKey } = useAdminAuth();
  const [inputValue, setInputValue] = useState("");
  const [isBrowser, setIsBrowser] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsBrowser(true);
    }
  }, []);

  useEffect(() => {
    if (isOpen && typeof window !== "undefined") {
      setInputValue("");
      setErrorMessage(null); // 重置错误信息
    }
  }, [isOpen]);

  const handleSave = async () => {
    const trimmed = inputValue.trim();
    setErrorMessage(null);
    
    // 如果输入为空，不执行任何操作
    if (!trimmed) {
      setErrorMessage("请输入密钥");
      return;
    }

    // 验证密钥
    setIsValidating(true);
    try {
      const res = await fetch("/api/validate-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: trimmed }),
      });

      const data = await res.json();
      if (data.ok) {
        // 验证成功，设置内存状态并跳转到 /admin
        setAdminKey(trimmed);
        setAdminAuthed(true);
        onClose();
        router.push("/admin");
      } else {
        // 验证失败，显示错误提示
        setErrorMessage("密钥错误，请重新输入");
      }
    } catch (error) {
      console.error("密钥验证失败:", error);
      setErrorMessage("验证失败，请稍后重试");
    } finally {
      setIsValidating(false);
    }
  };

  const handleClear = () => {
    setInputValue("");
    setErrorMessage(null);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  const hasKey = false; // 不再使用持久化存储，始终显示未设置状态

  if (!isOpen || typeof window === "undefined") {
    return null;
  }

  return createPortal(
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-[9998]"
        style={{
          background: "rgba(15, 22, 41, 0.75)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)"
        }}
        onClick={handleBackdropClick}
      />

      {/* Modal 本体 */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="relative w-full max-w-md pointer-events-auto rounded-[16px] p-6 sm:p-8 shadow-2xl"
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            backdropFilter: "blur(20px) saturate(180%)",
            WebkitBackdropFilter: "blur(20px) saturate(180%)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            boxShadow: 
              "0 20px 60px rgba(0, 0, 0, 0.5), " +
              "0 0 0 1px rgba(142, 108, 255, 0.2), " +
              "inset 0 0 40px rgba(218, 63, 240, 0.1), " +
              "0 0 40px rgba(142, 108, 255, 0.15)"
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 关闭按钮 */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-[8px] text-xl leading-none transition-all duration-200 font-bold"
            style={{
              color: "rgba(169, 179, 202, 0.8)",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "rgba(233, 236, 248, 1)";
              e.currentTarget.style.background = "rgba(142, 108, 255, 0.15)";
              e.currentTarget.style.borderColor = "rgba(142, 108, 255, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "rgba(169, 179, 202, 0.8)";
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
            }}
            aria-label="关闭密钥设置"
          >
            ×
          </button>

          {/* Modal 内容 */}
          <div className="space-y-6">
            {/* 标题区域 */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md" style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                color: "var(--text-primary)"
              }}>
                <span className="text-lg">🔑</span>
                <span>密钥管理</span>
              </div>
              <h2 className="text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
                运营宝后台专属密钥
              </h2>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                请输入管理密钥以启用 Excel 导入与高级能力
              </p>
            </div>

            {/* 密钥状态 */}
            <div className="flex items-center gap-3">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={hasKey ? {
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
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: hasKey ? "#51cf66" : "#ff6b6b"
                  }}
                />
                <span>{hasKey ? "已设置" : "未设置"}</span>
              </div>
            </div>

            {/* 输入区域 */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-primary)" }}>
                  密钥输入
                </label>
                <input
                  type="password"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    setErrorMessage(null); // 输入时清除错误提示
                  }}
                  placeholder="请输入密钥"
                  className="admin-input w-full"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: errorMessage 
                      ? "1px solid rgba(255, 107, 107, 0.4)" 
                      : "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "12px",
                    color: "#ffffff",
                    padding: "0.75rem 1rem"
                  }}
                  onFocus={(e) => {
                    if (!errorMessage) {
                      e.currentTarget.style.borderColor = "rgba(142, 108, 255, 0.5)";
                      e.currentTarget.style.boxShadow = "0 0 0 3px rgba(142, 108, 255, 0.1), 0 0 20px rgba(142, 108, 255, 0.2)";
                    }
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = errorMessage 
                      ? "rgba(255, 107, 107, 0.4)" 
                      : "rgba(255, 255, 255, 0.1)";
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  autoFocus
                  disabled={isValidating}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isValidating) {
                      handleSave();
                    }
                  }}
                />
                {/* 错误提示 */}
                {errorMessage && (
                  <div className="mt-2 flex items-center gap-2 text-sm" style={{ color: "#ff6b6b" }}>
                    <span>❌</span>
                    <span>{errorMessage}</span>
                  </div>
                )}
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={isValidating}
                  className="flex-1 px-4 py-3 font-semibold transition-all duration-300 relative btn-primary"
                  style={{
                    background: isValidating 
                      ? "rgba(108, 99, 249, 0.5)" 
                      : "linear-gradient(90deg, #6C63F9, #A36CFF)",
                    borderRadius: "12px",
                    color: "#ffffff",
                    cursor: isValidating ? "not-allowed" : "pointer",
                    opacity: isValidating ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!isValidating) {
                      e.currentTarget.style.transform = "scale(1.03)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                  onMouseDown={(e) => {
                    if (!isValidating) {
                      e.currentTarget.style.transform = "scale(0.97)";
                    }
                  }}
                  onMouseUp={(e) => {
                    if (!isValidating) {
                      e.currentTarget.style.transform = "scale(1.03)";
                    }
                  }}
                >
                  {isValidating ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      验证中...
                    </span>
                  ) : (
                    "保存"
                  )}
                </button>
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
                  disabled={!inputValue.trim() || isValidating}
                >
                  清除
                </button>
              </div>
            </div>

            {/* 提示信息 */}
            {!hasKey && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{
                background: "rgba(255, 184, 77, 0.1)",
                border: "1px solid rgba(255, 184, 77, 0.2)"
              }}>
                <span className="text-base">💡</span>
                <p className="text-sm" style={{ color: "#ffb84d" }}>
                  <span className="font-medium">提示：</span>输入密钥后可启用 Excel 导入和高级报表功能。
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

