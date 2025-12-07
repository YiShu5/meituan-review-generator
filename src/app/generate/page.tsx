'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';

// ========================================
// 配置选项
const CATEGORY_OPTIONS = ['冰洗', '空调', '电视', '厨卫', '个护', '3C'];
const STYLE_OPTIONS = ['真实自然型', '服务夸赞型', '高能运营型', '人情温度型', '理性分析型', '家庭使用场景型'];

// 类别图标映射
const CATEGORY_ICONS = {
  冰洗: '❄️',
  空调: '🌡️',
  电视: '📺',
  厨卫: '🍳',
  个护: '🧴',
  '3C': '📱',
};

// 风格图标映射
const STYLE_ICONS = {
  真实自然型: '🌱',
  服务夸赞型: '⭐',
  高能运营型: '🔥',
  人情温度型: '💛',
  理性分析型: '📊',
  家庭使用场景型: '🏠',
};


export default function Generate() {
  // 状态管理
  const [productCategory, setProductCategory] = useState<string>('');
  const [opsStyle, setOpsStyle] = useState<string>('');
  const [productName, setProductName] = useState<string>('');
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // 结果引用
  const resultRef = useRef<HTMLDivElement>(null);

  // 生成运营内容
  const generateContent = async () => {
    if (!productCategory || !opsStyle) {
      alert('请选择商品类别和运营风格');
      return;
    }

    setErrorMessage('');
    setGeneratedContent('');
    setShowResult(false);
    setIsGenerating(true);

    try {
      const trimmedProductName = productName.trim();

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          category: productCategory,
          style: opsStyle,
          productName: trimmedProductName || undefined,
        }),
      });

      // 记录响应状态用于调试
      console.log('[前端] API 响应状态:', {
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
          console.error('[前端] API 返回错误:', errorData);
        } catch (e) {
          const text = await response.text().catch(() => '无法读取错误信息');
          console.error('[前端] 无法解析错误响应:', text);
          errorData = { error: `请求失败 (${response.status}): ${text.substring(0, 100)}` };
        }
        throw new Error(errorData?.error || `请求失败 (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      console.log('[前端] API 返回成功:', { hasContent: !!data.content, contentLength: data.content?.length });
      
      if (!data.content) {
        throw new Error('API 返回的数据格式不正确');
      }
      
      setGeneratedContent(data.content);
      setShowResult(true);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } catch (error) {
      console.error('[前端] 生成失败:', error);
      const message = error instanceof Error ? error.message : '生成失败，请稍后重试';
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent);
      alert('运营内容已复制到剪贴板！');
    } catch (err) {
      console.error('复制失败:', err);
      const textArea = document.createElement('textarea');
      textArea.value = generatedContent;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        alert('运营内容已复制到剪贴板！');
      } catch {
        alert('复制失败，请手动复制');
      }
      document.body.removeChild(textArea);
    }
  };

  const regenerateContent = () => {
    generateContent();
  };

  const saveContent = () => {
    try {
      const opsData = {
        category: productCategory,
        style: opsStyle,
        productName: productName || '',
        content: generatedContent,
        createdAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(opsData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `运营内容_${productCategory}_${new Date().getTime()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert('运营内容已保存！');
    } catch (err) {
      console.error('保存失败:', err);
      alert('保存失败，请稍后重试');
    }
  };

  // 页面渲染
  return (
    <div className="min-h-screen relative pt-20">
      {/* Navigation Header - 使用全局 AppHeader */}

      {/* Main Content */}
      <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="text-center mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4 backdrop-blur-sm" style={{
              background: "rgba(142, 108, 255, 0.1)",
              border: "1px solid rgba(142, 108, 255, 0.2)",
              color: "rgba(233, 236, 248, 0.9)"
            }}>
              <svg className="w-4 h-4" style={{ color: "#8E6CFF" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              AI 驱动的智能运营文案生成工具
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight mb-3 sm:mb-4">
              <span className="bg-gradient-to-r from-[#6C63F9] via-[#8E6CFF] to-[#A36CFF] bg-clip-text text-transparent">
                生成运营内容
              </span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl leading-relaxed max-w-2xl mx-auto" style={{ color: "rgba(169, 179, 202, 0.9)" }}>
              只需几秒钟，AI 就能为您生成高质量、符合规范的店铺运营内容
            </p>
          </div>

          {/* 配置信息卡片 */}
          <div className="card overflow-hidden mb-6 sm:mb-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-gradient-to-r from-[#6C63F9] via-[#8E6CFF] to-[#A36CFF] p-6 sm:p-8 flex items-center gap-4">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-[16px] bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl sm:text-2xl flex-shrink-0">⚙️</div>
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-semibold text-white mb-1">旗舰级运营配置</h2>
                <p className="text-white/90 text-xs sm:text-sm">分步骤完成配置，体验更轻盈的操作流程</p>
              </div>
            </div>

            <div className="p-8 space-y-6">
              {/* 商品类别选择 */}
              <div className="rounded-[16px] p-6 transition" style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)"
              }}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-[16px] flex items-center justify-center text-xl" style={{
                    background: "rgba(142, 108, 255, 0.15)"
                  }}>📦</div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: "rgba(142, 108, 255, 0.8)" }}>Step 01</p>
                    <label className="text-lg font-semibold" style={{ color: "rgba(233, 236, 248, 1)" }}>
                      商品类别 <span style={{ color: "#ff6b6b" }}>*</span>
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {CATEGORY_OPTIONS.map((option) => (
                    <button
                      key={option}
                      onClick={() => setProductCategory(option)}
                      className={`option-card ${productCategory === option ? 'option-card-active' : ''}`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-2xl">
                          {CATEGORY_ICONS[option as keyof typeof CATEGORY_ICONS]}
                        </span>
                        <span className="text-sm font-medium">
                          {option}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 运营风格选择 */}
              <div className="rounded-[16px] p-6 transition" style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)"
              }}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-[16px] flex items-center justify-center text-xl" style={{
                    background: "rgba(162, 119, 255, 0.15)"
                  }}>✨</div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: "rgba(162, 119, 255, 0.8)" }}>Step 02</p>
                    <label className="text-lg font-semibold" style={{ color: "rgba(233, 236, 248, 1)" }}>
                      运营风格 <span style={{ color: "#ff6b6b" }}>*</span>
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {STYLE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      onClick={() => setOpsStyle(option)}
                      className={`option-card ${opsStyle === option ? (option === '人情温度型' ? 'option-card-warm-active' : 'option-card-active') : ''}`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-2xl">
                          {STYLE_ICONS[option as keyof typeof STYLE_ICONS]}
                        </span>
                        <span className="text-sm font-medium leading-tight">
                          {option}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 商品名称输入 */}
              <div className="rounded-[16px] p-6 transition" style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)"
              }}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-[16px] flex items-center justify-center text-xl" style={{
                    background: "rgba(142, 108, 255, 0.15)"
                  }}>📝</div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: "rgba(142, 108, 255, 0.8)" }}>Step 03</p>
                    <label htmlFor="productName" className="text-lg font-semibold" style={{ color: "rgba(233, 236, 248, 1)" }}>
                      商品名称（可选）
                    </label>
                  </div>
                </div>
                <input
                  type="text"
                  id="productName"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="例如：iPhone 15、美的冰箱、海飞丝洗发水..."
                  className="w-full px-6 py-4 rounded-[16px] transition-all duration-300 text-base"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "rgba(233, 236, 248, 1)"
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(142, 108, 255, 0.4)";
                    e.target.style.background = "rgba(255, 255, 255, 0.08)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255, 255, 255, 0.08)";
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
              </div>

              {/* 生成按钮 */}
              <div className="pt-4">
                <button
                  onClick={generateContent}
                  disabled={isGenerating || !productCategory || !opsStyle}
                  className="btn-primary w-full py-4 sm:py-5 px-6 sm:px-8 text-base sm:text-lg lg:text-xl font-semibold"
                >
                  {isGenerating ? (
                    <div className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-5 w-5 sm:h-6 sm:w-6 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>AI 正在生成内容...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-3">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span>生成内容</span>
                    </div>
                  )}
                </button>
                {errorMessage && (
                  <div className="mt-4 rounded-[16px] px-4 py-3 text-sm" style={{
                    border: "1px solid rgba(255, 107, 107, 0.3)",
                    background: "rgba(255, 107, 107, 0.1)",
                    color: "#ff6b6b"
                  }}>
                    {errorMessage}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 生成结果 - 独立卡片，居中展示 */}
          {generatedContent && (
            <div
              ref={resultRef}
              className={`card overflow-hidden mb-6 mx-auto max-w-3xl px-4 sm:px-0 ${showResult ? 'animate-in fade-in slide-in-from-bottom-8' : 'opacity-0 translate-y-8'}`}
            >
              {/* 顶部标题区域 - 星辉蓝紫渐变 */}
              <div className="bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] p-6 sm:p-8 flex items-center gap-3 sm:gap-4">
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-[16px] bg-white/20 flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                  <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl sm:text-2xl font-semibold text-white mb-1 truncate">内容生成完成</h2>
                  <p className="text-white/90 text-xs sm:text-sm truncate">AI 已为您生成高质量运营内容</p>
                </div>
              </div>

              {/* 内容区域 */}
              <div className="p-4 sm:p-6 lg:p-8">
                {/* 商品信息层级 - 带图标，移动端自适应 */}
                <div className="mb-4 sm:mb-6 pb-4 sm:pb-6" style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:gap-4">
                    {/* 商品类别 */}
                    <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl flex-shrink-0" style={{
                      background: "rgba(142, 108, 255, 0.1)",
                      border: "1px solid rgba(142, 108, 255, 0.2)"
                    }}>
                      <span className="text-base sm:text-lg">{CATEGORY_ICONS[productCategory as keyof typeof CATEGORY_ICONS]}</span>
                      <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: "rgba(142, 108, 255, 0.9)" }}>商品类别</span>
                      <span className="text-xs sm:text-sm font-semibold truncate max-w-[80px] sm:max-w-none" style={{ color: "rgba(233, 236, 248, 1)" }}>{productCategory}</span>
                    </div>

                    {/* 运营风格 */}
                    <div className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl flex-shrink-0 ${
                      opsStyle === '人情温度型' 
                        ? '' 
                        : ''
                    }`} style={opsStyle === '人情温度型' ? {
                      background: "rgba(255, 184, 77, 0.1)",
                      border: "1px solid rgba(255, 184, 77, 0.2)"
                    } : {
                      background: "rgba(162, 119, 255, 0.1)",
                      border: "1px solid rgba(162, 119, 255, 0.2)"
                    }}>
                      <span className="text-base sm:text-lg">{STYLE_ICONS[opsStyle as keyof typeof STYLE_ICONS]}</span>
                      <span className={`text-xs sm:text-sm font-medium whitespace-nowrap`} style={opsStyle === '人情温度型' ? { color: "rgba(255, 184, 77, 0.9)" } : { color: "rgba(162, 119, 255, 0.9)" }}>运营风格</span>
                      <span className={`text-xs sm:text-sm font-semibold truncate max-w-[80px] sm:max-w-none`} style={{ color: "rgba(233, 236, 248, 1)" }}>{opsStyle}</span>
                    </div>

                    {/* 商品名称（如果有） */}
                    {productName && (
                      <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl flex-shrink-0" style={{
                        background: "rgba(142, 108, 255, 0.1)",
                        border: "1px solid rgba(142, 108, 255, 0.2)"
                      }}>
                        <span className="text-base sm:text-lg">📝</span>
                        <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: "rgba(142, 108, 255, 0.9)" }}>商品名称</span>
                        <span className="text-xs sm:text-sm font-semibold truncate max-w-[80px] sm:max-w-none" style={{ color: "rgba(233, 236, 248, 1)" }}>{productName}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 运营内容正文区域 */}
                <div className="mb-4 sm:mb-6">
                  <div className="rounded-xl sm:rounded-[16px] p-4 sm:p-6" style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.08)"
                  }}>
                    <div className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap word-break break-words" style={{ color: "rgba(233, 236, 248, 1)" }}>
                      {generatedContent}
                    </div>
                  </div>
                </div>

                {/* 操作按钮组 - 三个按钮，移动端自适应 */}
                <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
                  {/* 复制按钮 */}
                  <button
                    onClick={copyToClipboard}
                    className="result-action-button group inline-flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 text-white rounded-xl sm:rounded-[16px] font-semibold text-xs sm:text-sm transition-all duration-300 transform hover:scale-105 active:scale-95 flex-1 sm:flex-none"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span>复制</span>
                  </button>

                  {/* 重新生成按钮 */}
                  <button
                    onClick={regenerateContent}
                    disabled={isGenerating}
                    className="result-action-button group inline-flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 text-white rounded-xl sm:rounded-[16px] font-semibold text-xs sm:text-sm transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex-1 sm:flex-none"
                  >
                    {isGenerating ? (
                      <>
                        <svg className="animate-spin w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>生成中...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>重新生成</span>
                      </>
                    )}
                  </button>

                  {/* 保存按钮 */}
                  <button
                    onClick={saveContent}
                    className="result-action-button group inline-flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 text-white rounded-xl sm:rounded-[16px] font-semibold text-xs sm:text-sm transition-all duration-300 transform hover:scale-105 active:scale-95 flex-1 sm:flex-none"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                    </svg>
                    <span>保存</span>
                  </button>
                </div>

                {/* 技术支持信息 */}
                <div className="mt-6 pt-4" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  <p className="text-[12px] sm:text-[13px] text-center" style={{ color: "rgba(169, 179, 202, 0.6)" }}>
                    技术支持：黄超（豆芽号 25090825）
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {isGenerating && !generatedContent && (
            <div className="card overflow-hidden mb-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] px-8 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-white/20 rounded-full animate-pulse"></div>
                  <div className="h-5 bg-white/20 rounded w-32 animate-pulse"></div>
                </div>
              </div>
              <div className="p-8">
                <div className="rounded-[16px] p-8" style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)"
                }}>
                  <div className="flex items-start gap-6">
                    <div className="w-14 h-14 rounded-[16px] animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="h-6 rounded w-28 animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="w-5 h-5 rounded animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                          ))}
                        </div>
                        <div className="h-5 rounded w-24 animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                      </div>
                      <div className="space-y-3 mb-6">
                        <div className="h-5 rounded w-full animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                        <div className="h-5 rounded w-4/5 animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                        <div className="h-5 rounded w-3/4 animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                        <div className="h-5 rounded w-2/3 animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                      </div>
                      <div className="h-12 rounded-[16px] w-36 animate-pulse" style={{ background: "rgba(255, 255, 255, 0.1)" }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 返回首页 */}
          <div className="text-center mt-8">
            <Link
              href="/"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-[16px] text-base font-medium transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "rgba(233, 236, 248, 1)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(142, 108, 255, 0.15)";
                e.currentTarget.style.borderColor = "rgba(142, 108, 255, 0.3)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>返回首页</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
