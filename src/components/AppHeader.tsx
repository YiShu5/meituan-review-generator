"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import KeySettingModal from "@/components/KeySettingModal";

export default function AppHeader() {
  const pathname = usePathname();
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const isBrowser = typeof window !== "undefined";

  const openContactModal = () => {
    setIsContactOpen(true);
  };

  const closeContactModal = () => {
    setIsContactOpen(false);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      closeContactModal();
    }
  };

  // ESC 键关闭弹窗
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isContactOpen) {
        setIsContactOpen(false);
      }
    };

    if (isContactOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isContactOpen]);

  const isActive = (targetPath: string) => pathname === targetPath;

  // 统一的导航按钮样式类 - 星辉蓝紫渐变
  const navButtonBase = "px-5 py-2 rounded-[16px] text-sm font-medium transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] text-white shadow-[0_4px_20px_rgba(108,99,249,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,249,0.4)] hover:scale-[1.02] hover:-translate-y-[2px]";
  const navButtonActive = "shadow-[0_8px_30px_rgba(109,124,255,0.5)] scale-[1.02]";

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b"
      style={{ 
        background: "rgba(15, 22, 41, 0.85)", 
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        borderColor: "rgba(255, 255, 255, 0.08)",
        height: "68px"
      }}
    >
      <div className="mx-auto max-w-7xl h-full flex items-center justify-between px-6">
        {/* 左侧 Logo 和品牌标题 */}
        <Link 
          href="/" 
          className="flex items-center gap-3 group"
        >
          {/* Logo 图标 */}
          <div className="flex-shrink-0">
            <Image
              src="/brand/logo_starry_small.png"
              alt="YISU Studio"
              width={40}
              height={40}
              className="transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          
          {/* 品牌文字 */}
          <div className="flex flex-col">
            <span 
              className="text-base font-semibold leading-tight"
              style={{ 
                letterSpacing: "0.02em",
                background: "linear-gradient(135deg, #6D7CFF, #A277FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text"
              }}
            >
              运营宝
            </span>
            <span 
              className="text-xs font-medium leading-tight"
              style={{ 
                letterSpacing: "0.12em",
                color: "rgba(169, 179, 202, 0.8)"
              }}
            >
              YISU OPS Studio
            </span>
          </div>
        </Link>

        {/* 右侧导航 - 统一渐变按钮样式 */}
        <nav className="hidden md:flex items-center gap-3">
          {/* 首页按钮 */}
          <Link 
            href="/" 
            className={`nav-button ${navButtonBase} ${isActive("/") ? navButtonActive : ""}`}
          >
            首页
          </Link>

          {/* 运营工具介绍按钮 */}
          <Link 
            href="/demo" 
            className={`nav-button ${navButtonBase} ${isActive("/demo") ? navButtonActive : ""}`}
          >
            运营工具介绍
          </Link>

          {/* 接通率预警 */}
          <Link
            href="/call-alert"
            className={`nav-button ${navButtonBase} ${isActive("/call-alert") ? navButtonActive : ""}`}
          >
            接通率预警
          </Link>

          {/* 密钥设置按钮 */}
          <button
            type="button"
            onClick={() => setIsKeyModalOpen(true)}
            className={`nav-button ${navButtonBase}`}
            aria-label="open key setting modal"
          >
            🔑 密钥设置
          </button>

          {/* 联系我们按钮 */}
          <button
            type="button"
            onClick={openContactModal}
            className={`nav-button ${navButtonBase}`}
          >
            联系我们
          </button>
        </nav>

        {/* 移动端菜单 */}
        <details className="md:hidden relative">
          <summary className="cursor-pointer text-sm font-medium text-[rgba(255,255,255,0.7)] hover:text-white transition-colors list-none">
            <svg 
              className="w-6 h-6" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 6h16M4 12h16M4 18h16" 
              />
            </svg>
          </summary>
          <div className="absolute right-0 top-full mt-2 flex flex-col rounded-[16px] border border-white/8 bg-[rgba(15,22,41,0.95)] backdrop-blur-xl p-3 text-sm shadow-xl min-w-[180px] gap-2" style={{ backdropFilter: "blur(20px) saturate(180%)" }}>
            <Link 
              href="/" 
              className={`nav-button px-4 py-2 rounded-[16px] text-sm font-medium transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] text-white shadow-[0_4px_20px_rgba(108,99,249,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,249,0.4)] hover:scale-[1.02] ${isActive("/") ? "shadow-[0_8px_30px_rgba(108,99,249,0.5)] scale-[1.02]" : ""}`}
            >
              首页
            </Link>
            <Link
              href="/demo"
              className={`nav-button px-4 py-2 rounded-[16px] text-sm font-medium transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] text-white shadow-[0_4px_20px_rgba(108,99,249,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,249,0.4)] hover:scale-[1.02] ${isActive("/demo") ? "shadow-[0_8px_30px_rgba(108,99,249,0.5)] scale-[1.02]" : ""}`}
            >
              运营工具介绍
            </Link>
            <Link
              href="/call-alert"
              className={`nav-button px-4 py-2 rounded-[16px] text-sm font-medium transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] text-white shadow-[0_4px_20px_rgba(108,99,249,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,249,0.4)] hover:scale-[1.02] ${isActive("/call-alert") ? "shadow-[0_8px_30px_rgba(108,99,249,0.5)] scale-[1.02]" : ""}`}
            >
              接通率预警
            </Link>
            <button
              type="button"
              onClick={() => setIsKeyModalOpen(true)}
              className="nav-button px-4 py-2 rounded-[16px] text-sm font-medium transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] text-white shadow-[0_4px_20px_rgba(108,99,249,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,249,0.4)] hover:scale-[1.02]"
              aria-label="open key setting modal"
            >
              🔑 密钥设置
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                openContactModal();
              }}
              className="nav-button px-4 py-2 rounded-[16px] text-sm font-medium transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] text-white shadow-[0_4px_20px_rgba(108,99,249,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,249,0.4)] hover:scale-[1.02]"
            >
              联系我们
            </button>
          </div>
        </details>
      </div>

      {/* 联系弹窗 Modal - 使用 Portal 渲染到 body */}
      {isBrowser && isContactOpen && createPortal(
        <>
          {/* 遮罩（固定，不滚动） */}
          <div
            className="fixed inset-0 z-40"
            style={{
              background: "rgba(15, 22, 41, 0.75)",
              backdropFilter: "blur(12px)"
            }}
            onClick={handleBackdropClick}
          />

          {/* 弹窗本体（固定在屏幕中央，背景可滚动） */}
          <div
            className="fixed top-1/2 left-1/2 rounded-[16px] p-10 shadow-2xl max-w-md w-[90%] z-[9999]"
            style={{
              transform: 'translate(-50%, -50%)',
              background: "rgba(255, 255, 255, 0.08)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(142, 108, 255, 0.2), 0 0 40px rgba(142, 108, 255, 0.15)"
            }}
          >
            {/* 关闭按钮 - 更明显 */}
            <button
              type="button"
              onClick={closeContactModal}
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
              aria-label="关闭"
            >
              ×
            </button>

            {/* 弹窗内容 */}
            <div className="text-center">
              <h2 className="text-3xl text-center mb-6 font-semibold" style={{ color: "rgba(233, 236, 248, 1)" }}>
                联系豆芽（黄超）
              </h2>
              
              <p className="text-center text-lg mb-6 leading-relaxed" style={{ color: "rgba(169, 179, 202, 0.9)" }}>
                如需开通或咨询，请添加下方豆芽：
              </p>

              {/* 豆芽号显示 */}
              <div>
                <p className="text-center text-sm mb-2" style={{ color: "rgba(169, 179, 202, 0.8)" }}>豆芽号：</p>
                <p className="text-center text-4xl font-semibold tracking-wider" style={{
                  background: "linear-gradient(90deg, #6C63F9, #A36CFF)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  textShadow: "0 0 20px rgba(142, 108, 255, 0.4)"
                }}>
                  25090825
                </p>
              </div>
            </div>
          </div>
        </>,
        document.body
      )}

      {/* 密钥设置 Modal */}
      <KeySettingModal 
        isOpen={isKeyModalOpen} 
        onClose={() => setIsKeyModalOpen(false)} 
      />
    </header>
  );
}


