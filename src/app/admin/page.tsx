"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { addNotice, type Notice } from "@/lib/noticeStorage";
import { useAdminAuth } from "@/store/useAdminAuth";
import CustomSelect from "@/components/ui/CustomSelect";

const HEADER_SEQUENCE = [
  "门店_名称",
  "管家工号_编码",
  "管家工号_名称",
  "管家被呼数量(次)",
  "管家接通数量(次)",
] as const;

const OPTIONAL_HEADER = "管家接通率(%)";

type StatusType = "success" | "error";

const validateExcelHeaders = async (file: File) => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error("Excel 文件内容为空，请确认后重新上传");
  }
  const sheet = workbook.Sheets[sheetName];
  const headerRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    range: 0,
    blankrows: false,
    raw: true,
  });
  const headerRow = headerRows[0] ?? [];
  const normalized = headerRow.map((cell) => String(cell ?? "").trim());
  const hasOptional = normalized.includes(OPTIONAL_HEADER);
  const expectedLength = HEADER_SEQUENCE.length + (hasOptional ? 1 : 0);

  if (normalized.length !== expectedLength) {
    throw new Error(
      `Excel 表头数量不正确，应包含 ${
        HEADER_SEQUENCE.length
      } 列${
        hasOptional ? " + 接通率(%)" : ""
      }，当前列数为 ${normalized.length}`
    );
  }

  for (let i = 0; i < HEADER_SEQUENCE.length; i += 1) {
    if (normalized[i] !== HEADER_SEQUENCE[i]) {
      throw new Error(
        `第 ${i + 1} 列应为「${HEADER_SEQUENCE[i]}」，当前为「${
          normalized[i] || "空"
        }」`
      );
    }
  }

  if (hasOptional) {
    const last = normalized[normalized.length - 1];
    if (last !== OPTIONAL_HEADER) {
      throw new Error(`第 ${normalized.length} 列应为「${OPTIONAL_HEADER}」`);
    }
  }
};

export default function AdminPage() {
  const router = useRouter();
  const { adminAuthed, adminKey, setAdminAuthed, setAdminKey } = useAdminAuth();
  
  // Excel upload state
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadStatusType, setUploadStatusType] = useState<StatusType>("success");
  
  // Notice publish state
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeLevel, setNoticeLevel] = useState<"普通提醒" | "重要" | "紧急">("普通提醒");
  const [publishSuccess, setPublishSuccess] = useState(false);

  // 如果未授权，layout 会处理跳转，这里不需要额外检查
  if (!adminAuthed) {
    return null;
  }

  const handleExcelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    setUploadStatus(null);
    try {
      await validateExcelHeaders(file);

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload-call-data", {
        method: "POST",
        body: formData,
        headers: adminKey ? {
          "x-call-admin-token": adminKey,
        } : undefined,
      });

      if (!res.ok) {
        const message = (await res.json())?.message ?? "上传失败，请重试";
        throw new Error(message);
      }

      const payload = await res.json();
      setUploadStatusType("success");
      setUploadStatus(
        `上传成功，已更新 ${payload.recordCount ?? 0} 条数据`
      );
    } catch (err) {
      setUploadStatusType("error");
      setUploadStatus((err as Error).message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handlePublishNotice = () => {
    if (!noticeTitle.trim() || !noticeContent.trim()) {
      return;
    }

    addNotice({
      title: noticeTitle.trim(),
      content: noticeContent.trim(),
      level: noticeLevel,
    });

    setPublishSuccess(true);
    setNoticeTitle("");
    setNoticeContent("");
    setNoticeLevel("普通提醒");
    
    setTimeout(() => setPublishSuccess(false), 3000);
  };

  const handleLogout = () => {
    setAdminAuthed(false);
    setAdminKey(null);
    router.push("/");
  };

  return (
    <div className="min-h-screen relative py-12 px-4 sm:px-6 lg:px-8 starry-transition-layer">
      {/* 背景装饰 */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#8E6CFF]/12 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#DA3FF0]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1"></div>
            <h1 className="text-4xl sm:text-5xl font-bold" style={{ color: "#d3d9ff" }}>
              美评宝 · 后台控制中心
            </h1>
            <div className="flex-1 flex justify-end">
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium rounded-xl transition-all duration-300"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "rgba(255, 255, 255, 0.85)"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 107, 107, 0.15)";
                  e.currentTarget.style.borderColor = "rgba(255, 107, 107, 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                }}
              >
                退出登录
              </button>
            </div>
          </div>
          <p className="text-lg" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
            管理 Excel 导入与通知公告发布
          </p>
        </div>

        {/* Excel Import Section */}
        <section className="card p-6 sm:p-8 space-y-4" style={{ borderRadius: "18px" }}>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-2" style={{ color: "#d3d9ff" }}>
              导入今日 Excel
            </h2>
            <p className="text-sm" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
              表头需依次包含：门店_名称 / 管家工号_编码 / 管家工号_名称 / 管家被呼数量(次) / 管家接通数量(次) / （可选）管家接通率(%)
            </p>
          </div>
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <label className="relative inline-flex cursor-pointer">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  className="sr-only"
                  onChange={handleExcelUpload}
                  disabled={uploading}
                />
                <span className={`btn-primary px-5 py-3 ${uploading ? "opacity-70" : ""}`}>
                  {uploading ? "导入中..." : "上传 Excel"}
                </span>
              </label>
            </div>
          </div>
          
          {uploadStatus && (
            <div
              className="rounded-xl border px-4 py-3 text-sm"
              style={{
                borderRadius: "12px",
                ...(uploadStatusType === "error"
                  ? {
                      borderColor: "rgba(255, 107, 107, 0.3)",
                      background: "rgba(255, 107, 107, 0.1)",
                      color: "#ff6b6b"
                    }
                  : {
                      borderColor: "rgba(81, 207, 102, 0.3)",
                      background: "rgba(81, 207, 102, 0.1)",
                      color: "#51cf66"
                    })
              }}
            >
              {uploadStatus}
            </div>
          )}
        </section>

        {/* Notice Publish Section */}
        <section className="card p-6 sm:p-8 space-y-6" style={{ borderRadius: "18px" }}>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-2" style={{ color: "#d3d9ff" }}>
              通知公告发布中心
            </h2>
            <p className="text-sm" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
              发布通知到通知公告板，供所有用户查看
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
                标题 <span style={{ color: "#ff6b6b" }}>*</span>
              </label>
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="请输入通知标题"
                className="admin-input w-full"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  padding: "0.75rem 1rem"
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
                内容 <span style={{ color: "#ff6b6b" }}>*</span>
              </label>
              <textarea
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                placeholder="请输入通知内容"
                rows={8}
                className="admin-input w-full"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  color: "#ffffff",
                  padding: "0.75rem 1rem",
                  minHeight: "160px"
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
                级别
              </label>
              <CustomSelect
                options={[
                  { value: "普通提醒", label: "普通提醒" },
                  { value: "重要", label: "重要" },
                  { value: "紧急", label: "紧急" },
                ]}
                value={noticeLevel}
                onChange={(value) => setNoticeLevel(value as typeof noticeLevel)}
                className="w-full"
              />
            </div>

            <button
              onClick={handlePublishNotice}
              disabled={!noticeTitle.trim() || !noticeContent.trim()}
              className="btn-primary px-6 py-3 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(90deg, #6C63F9, #A36CFF)",
                borderRadius: "12px"
              }}
            >
              发布到通知公告板
            </button>

            {publishSuccess && (
              <div className="rounded-xl border px-4 py-3 text-sm" style={{
                borderRadius: "12px",
                borderColor: "rgba(81, 207, 102, 0.3)",
                background: "rgba(81, 207, 102, 0.1)",
                color: "#51cf66"
              }}>
                已发布到通知公告板
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

