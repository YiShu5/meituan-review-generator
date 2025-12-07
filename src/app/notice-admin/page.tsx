"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function NoticeAdminPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("请上传图片文件");
        return;
      }
      setQrFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setQrPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!title.trim() || !content.trim()) {
      setError("标题和内容为必填项");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("content", content.trim());
      if (qrFile) {
        formData.append("qrCode", qrFile);
      }

      const res = await fetch("/api/notifications", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "发布失败");
      }

      setSuccess(true);
      setTitle("");
      setContent("");
      setQrFile(null);
      setQrPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setTimeout(() => {
        router.push("/notice");
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "发布失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative py-8 sm:py-12 px-4 sm:px-6 lg:px-8 starry-transition-layer">
      {/* 背景装饰 */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#8E6CFF]/12 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#DA3FF0]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2" style={{ color: "#d3d9ff" }}>
            <span className="bg-gradient-to-r from-[#6C63F9] to-[#A36CFF] bg-clip-text text-transparent">
              发布通知
            </span>
          </h1>
          <p style={{ color: "rgba(255, 255, 255, 0.85)" }}>发布新通知和反馈二维码</p>
        </div>

        {/* Form */}
        <div className="card p-6 sm:p-8" style={{ borderRadius: "18px" }}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-semibold mb-2"
                style={{ color: "rgba(255, 255, 255, 0.85)" }}
              >
                标题 <span style={{ color: "#ff6b6b" }}>*</span>
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="admin-input w-full"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  padding: "0.75rem 1rem"
                }}
                placeholder="请输入通知标题"
                required
              />
            </div>

            {/* Content */}
            <div>
              <label
                htmlFor="content"
                className="block text-sm font-semibold mb-2"
                style={{ color: "rgba(255, 255, 255, 0.85)" }}
              >
                内容 <span style={{ color: "#ff6b6b" }}>*</span>
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={10}
                className="admin-input w-full"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  padding: "0.75rem 1rem",
                  minHeight: "200px"
                }}
                placeholder="请输入通知内容"
                required
              />
            </div>

            {/* QR Code Upload */}
            <div>
              <label
                htmlFor="qrCode"
                className="block text-sm font-semibold mb-2"
                style={{ color: "rgba(255, 255, 255, 0.85)" }}
              >
                反馈二维码（可选）
              </label>
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  id="qrCode"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={handleFileChange}
                  className="admin-input w-full"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "12px",
                    color: "#ffffff",
                    padding: "0.75rem 1rem"
                  }}
                />
                {qrPreview && (
                  <div className="p-4 rounded-xl border" style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    borderColor: "rgba(255, 255, 255, 0.1)",
                    borderRadius: "12px"
                  }}>
                    <p className="text-xs mb-2" style={{ color: "rgba(255, 255, 255, 0.85)" }}>预览：</p>
                    <img
                      src={qrPreview}
                      alt="二维码预览"
                      className="w-48 h-48 object-contain mx-auto"
                    />
                  </div>
                )}
              </div>
              <p className="mt-2 text-xs" style={{ color: "rgba(255, 255, 255, 0.65)" }}>
                支持 PNG、JPG、JPEG 格式
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border px-4 py-3 text-sm" style={{
                borderRadius: "12px",
                borderColor: "rgba(255, 107, 107, 0.3)",
                background: "rgba(255, 107, 107, 0.1)",
                color: "#ff6b6b"
              }}>
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="rounded-xl border px-4 py-3 text-sm" style={{
                borderRadius: "12px",
                borderColor: "rgba(81, 207, 102, 0.3)",
                background: "rgba(81, 207, 102, 0.1)",
                color: "#51cf66"
              }}>
                发布成功！正在跳转...
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 btn-primary py-3 px-6 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: "linear-gradient(90deg, #6C63F9, #A36CFF)",
                  borderRadius: "12px"
                }}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                    发布中...
                  </span>
                ) : (
                  "发布通知"
                )}
              </button>
              <button
                type="button"
                onClick={() => router.push("/notice")}
                className="px-6 py-3 rounded-xl font-semibold transition-all duration-300"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "rgba(255, 255, 255, 0.85)",
                  borderRadius: "12px"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                }}
              >
                查看通知
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}




