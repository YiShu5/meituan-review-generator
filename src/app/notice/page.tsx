"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadNotices, type Notice } from "@/lib/noticeStorage";

export default function NoticePage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNoticesData = () => {
    try {
      const data = loadNotices();
      setNotices(data);
    } catch (err) {
      console.error("Failed to load notices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNoticesData();
  }, []);

  useEffect(() => {
    const handleNoticeUpdate = () => {
      loadNoticesData();
    };
    window.addEventListener("yisuops-notice-updated", handleNoticeUpdate);
    return () => {
      window.removeEventListener("yisuops-notice-updated", handleNoticeUpdate);
    };
  }, []);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // 截取内容摘要（最多2行）
  const getContentPreview = (content: string, maxLength: number = 120) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + "...";
  };

  // 获取级别样式配置 - YISU 星空科技紫主题
  const getLevelStyles = (level: Notice["level"]) => {
    switch (level) {
      case "紧急": // 🔥 超新星爆发、强能量紫
        return {
          bg: "linear-gradient(135deg, rgba(218, 63, 240, 0.15), rgba(218, 63, 240, 0.08))",
          leftBarColor: "#DA3FF0",
          tagColor: "#DA3FF0",
          tagBg: "#DA3FF0",
          tagHover: "#E44FEF",
          border: "1px solid rgba(218, 63, 240, 0.4)",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(218, 63, 240, 0.12), 0 0 12px rgba(218, 63, 240, 0.35)",
          textGlow: "0 0 8px rgba(255, 140, 255, 0.4)",
          hoverBorder: "rgba(218, 63, 240, 0.6)",
          hoverShadow: "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(218, 63, 240, 0.18), 0 0 20px rgba(218, 63, 240, 0.45)",
        };
      case "重要": // ⭐ 极光亮起
        return {
          bg: "linear-gradient(135deg, rgba(142, 108, 255, 0.18), rgba(149, 116, 255, 0.12))",
          leftBarColor: "#8E6CFF",
          tagColor: "#8E6CFF",
          tagBg: "#8E6CFF",
          tagHover: "#A68CFF",
          border: "1px solid rgba(142, 108, 255, 0.4)",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(142, 108, 255, 0.1), 0 0 15px rgba(180, 140, 255, 0.3)",
          textGlow: "0 0 8px rgba(180, 140, 255, 0.3)",
          hoverBorder: "rgba(142, 108, 255, 0.6)",
          hoverShadow: "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(142, 108, 255, 0.15), 0 0 20px rgba(180, 140, 255, 0.4)",
        };
      default: // 🌙 普通提醒 - 星云柔光紫
        return {
          bg: "linear-gradient(135deg, rgba(92, 82, 204, 0.2), rgba(111, 99, 217, 0.15))",
          leftBarColor: "#5C52CC",
          tagColor: "#5C52CC",
          tagBg: "#5C52CC",
          tagHover: "#6F63D9",
          border: "1px solid rgba(180, 160, 255, 0.25)",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(92, 82, 204, 0.08), 0 0 12px rgba(180, 160, 255, 0.2)",
          textGlow: "0 0 6px rgba(180, 160, 255, 0.25)",
          hoverBorder: "rgba(180, 160, 255, 0.4)",
          hoverShadow: "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(92, 82, 204, 0.12), 0 0 18px rgba(180, 160, 255, 0.3)",
        };
    }
  };

  return (
    <div 
      className="min-h-screen relative pt-20 starry-transition-layer"
      style={{
        background: "var(--bg-main)",
      }}
    >
      {/* 背景装饰 - YISU 星空科技紫 */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#8E6CFF]/12 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#DA3FF0]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* 紧凑型 Header - 高度缩小 40% */}
      <div
        className="relative w-full overflow-hidden pt-16 pb-12 flex items-center justify-center"
        style={{
          minHeight: "140px",
          background: "radial-gradient(circle at top center, rgba(142, 108, 255, 0.08) 0%, rgba(218, 63, 240, 0.05) 45%, transparent 70%)",
        }}
      >
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 max-w-7xl mx-auto">
          <h1
            className="text-3xl sm:text-4xl font-semibold mb-2"
            style={{
              background: "linear-gradient(135deg, #6C63F9 0%, #A36CFF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            📢 通知公告
          </h1>
          <p
            className="text-sm sm:text-base"
            style={{
              color: "rgba(255, 255, 255, 0.85)",
            }}
          >
            最新公告与反馈
          </p>
        </div>
      </div>

      {/* Back to Homepage Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium transition-colors duration-200"
          style={{ color: "rgba(255, 255, 255, 0.7)" }}
          onMouseEnter={(e) => e.currentTarget.style.color = "rgba(255, 255, 255, 0.9)"}
          onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)"}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>返回首页</span>
        </Link>
      </div>

      {/* Main Content Container - 两列瀑布流布局 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 relative z-10">
        {loading ? (
          <div 
            className="card p-12 text-center"
            style={{ borderRadius: "16px" }}
          >
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 mb-4" style={{ borderColor: "#6C63F9" }}></div>
            <p className="font-medium" style={{ color: "rgba(255, 255, 255, 0.85)" }}>加载中...</p>
          </div>
        ) : notices.length > 0 ? (
          <div 
            className="grid grid-cols-1 lg:grid-cols-2"
            style={{ 
              gap: "28px",
            }}
          >
            {notices.map((notice) => {
              const levelStyles = getLevelStyles(notice.level);
              return (
                <div
                  key={notice.id}
                  className="relative transition-all duration-300"
                style={{
                  background: "rgba(34, 37, 58, 0.65)",
                  border: levelStyles.border,
                  borderRadius: "20px",
                  padding: "24px 28px",
                  backdropFilter: "blur(20px)",
                  WebkitBackdropFilter: "blur(20px)",
                  boxShadow: "0 0 28px rgba(120, 80, 255, 0.12), " + levelStyles.boxShadow,
                  minHeight: "280px",
                  display: "flex",
                  flexDirection: "column",
                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",
                }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = levelStyles.hoverBorder;
                    e.currentTarget.style.boxShadow = levelStyles.hoverShadow;
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = levelStyles.border;
                    e.currentTarget.style.boxShadow = levelStyles.boxShadow;
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {/* 左侧垂直指示条 */}
                  <div
                    className="absolute left-0 top-0 bottom-0"
                    style={{
                      width: "6px",
                      background: levelStyles.leftBarColor,
                      boxShadow: `0 0 10px ${levelStyles.leftBarColor}, 0 0 20px ${levelStyles.leftBarColor}40`,
                      borderRadius: "20px 0 0 20px",
                    }}
                  />

                  {/* 类型徽章和发布时间 */}
                  <div className="mb-4 flex items-start justify-between pl-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: levelStyles.tagBg,
                          border: `1px solid ${levelStyles.tagColor}`,
                          color: "#FFFFFF",
                          boxShadow: `0 0 8px ${levelStyles.tagColor}40`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = levelStyles.tagHover;
                          e.currentTarget.style.boxShadow = `0 0 12px ${levelStyles.tagColor}60`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = levelStyles.tagBg;
                          e.currentTarget.style.boxShadow = `0 0 8px ${levelStyles.tagColor}40`;
                        }}
                      >
                        {notice.level === "紧急" ? "🚨" : notice.level === "重要" ? "⚠️" : "📢"}
                        {notice.level}
                      </span>
                    </div>
                    <p 
                      className="text-xs" 
                      style={{ 
                        color: "rgba(255, 255, 255, 0.7)",
                        textShadow: levelStyles.textGlow,
                      }}
                    >
                      {formatDate(notice.createdAt)}
                    </p>
                  </div>

                  {/* 标题 */}
                  <h2 
                    className="text-xl font-semibold mb-3 leading-tight flex-1 pl-2" 
                    style={{ 
                      color: "#ffffff",
                      textShadow: levelStyles.textGlow,
                    }}
                  >
                    {notice.title}
                  </h2>

                  {/* 内容摘要（最多2行） */}
                  <p 
                    className="text-sm leading-relaxed mb-4 line-clamp-2 pl-2" 
                    style={{ 
                      color: "rgba(255, 255, 255, 0.9)",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textShadow: levelStyles.textGlow,
                    }}
                  >
                    {getContentPreview(notice.content)}
                  </p>

                  {/* 查看全文按钮 - 靠右下角 */}
                  <div className="mt-auto flex justify-end pl-2">
                    <button
                      className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300"
                      style={{
                        background: "rgba(255, 255, 255, 0.06)",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                        color: "#E6E3FF",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                        e.currentTarget.style.borderColor = levelStyles.tagColor;
                        e.currentTarget.style.color = levelStyles.tagColor;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.15)";
                        e.currentTarget.style.color = "#E6E3FF";
                      }}
                      onClick={() => {
                        const fullContent = notice.content;
                        alert(fullContent);
                      }}
                    >
                      查看全文 →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div 
            className="card p-12 sm:p-16 text-center"
            style={{ borderRadius: "16px" }}
          >
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl sm:text-2xl font-semibold mb-2" style={{ color: "#d3d9ff" }}>
              暂无通知
            </h3>
            <p style={{ color: "rgba(255, 255, 255, 0.85)" }}>当前没有发布任何通知</p>
          </div>
        )}
      </div>
    </div>
  );
}

