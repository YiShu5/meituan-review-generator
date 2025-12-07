"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { addNotice, type Notice } from "@/lib/noticeStorage";
import CustomSelect from "@/components/ui/CustomSelect";

const STORAGE_KEY = "yisuops_admin_key";
const AUTH_FLAG = "yisuops_admin_authed";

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

export default function AdminCenterPage() {
  const router = useRouter();
  const [isAuthed, setIsAuthed] = useState(false);
  const [isBrowser, setIsBrowser] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [keyError, setKeyError] = useState<string | null>(null);
  
  // Excel upload state
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadStatusType, setUploadStatusType] = useState<StatusType>("success");
  
  // Notice publish state
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeLevel, setNoticeLevel] = useState<"普通提醒" | "重要" | "紧急">("普通提醒");
  const [publishSuccess, setPublishSuccess] = useState(false);

  useEffect(() => {
    setIsBrowser(true);
    if (typeof window === "undefined") return;
    
    const authed = localStorage.getItem(AUTH_FLAG) === "1";
    if (authed) {
      setIsAuthed(true);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setAdminToken(stored);
      }
    } else {
      setShowKeyModal(true);
    }
  }, []);

  const handleKeySubmit = async () => {
    setKeyError(null);
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setKeyError("请输入密钥");
      return;
    }

    try {
      const res = await fetch("/api/validate-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: trimmed }),
      });

      const data = await res.json();
      if (data.ok) {
        localStorage.setItem(STORAGE_KEY, trimmed);
        localStorage.setItem(AUTH_FLAG, "1");
        setAdminToken(trimmed);
        setIsAuthed(true);
        setShowKeyModal(false);
        setKeyInput("");
        setKeyError(null);
        
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("yisuops-admin-key-changed"));
        }
      } else {
        setKeyError("密钥错误，请重新输入");
      }
    } catch (error) {
      setKeyError("验证失败，请稍后重试");
    }
  };

  const handleExcelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !adminToken) return;
    
    setUploading(true);
    setUploadStatus(null);
    try {
      await validateExcelHeaders(file);

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload-call-data", {
        method: "POST",
        body: formData,
        headers: {
          "x-call-admin-token": adminToken,
        },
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

  if (!isBrowser) {
    return null;
  }

  return (
    <>
      {showKeyModal && !isAuthed && (
        <>
          {createPortal(
            <>
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={() => {}}
              />
              <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
                <div
                  className="admin-key-modal relative w-full max-w-md pointer-events-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    className="absolute top-4 right-4 h-8 w-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 cursor-pointer transition backdrop-blur-sm"
                    onClick={() => {
                      localStorage.removeItem(AUTH_FLAG);
                      router.push("/");
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-white opacity-80"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </div>
                  <div className="p-6 sm:p-8">
                    <h2 className="text-2xl font-bold text-white mb-2">
                      请输入后台密钥
                    </h2>
                    <p className="text-white/70 text-sm mb-6">
                      请输入后台密钥以进入控制中心
                    </p>

                    <div className="space-y-4">
                      <input
                        type="password"
                        value={keyInput}
                        onChange={(e) => {
                          setKeyInput(e.target.value);
                          setKeyError(null);
                        }}
                        placeholder="请输入密钥"
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleKeySubmit();
                          }
                        }}
                      />
                      {keyError && (
                        <p className="text-sm text-rose-400">{keyError}</p>
                      )}

                      <button
                        onClick={handleKeySubmit}
                        className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        确认
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>,
            document.body
          )}
        </>
      )}

      {isAuthed && (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-3">
                运营宝 · 后台控制中心
              </h1>
              <p className="text-slate-600 text-lg">
                管理 Excel 导入与通知公告发布
              </p>
            </div>

            {/* Excel Import Section */}
            <section className="card p-6 sm:p-8 space-y-4">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                  导入今日 Excel
                </h2>
                <p className="text-sm text-slate-500">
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
                      disabled={uploading || !adminToken}
                    />
                    <span className={`btn-primary px-5 py-2 ${uploading ? "opacity-70" : ""}`}>
                      {uploading ? "导入中..." : "上传 Excel"}
                    </span>
                  </label>
                </div>
              </div>
              
              {uploadStatus && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    uploadStatusType === "error"
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-emerald-200 bg-emerald-50 text-emerald-600"
                  }`}
                >
                  {uploadStatus}
                </div>
              )}
            </section>

            {/* Notice Publish Section */}
            <section className="card p-6 sm:p-8 space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                  通知公告发布中心
                </h2>
                <p className="text-sm text-slate-500">
                  发布通知到通知公告板，供所有用户查看
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    标题 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="请输入通知标题"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    内容 <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    value={noticeContent}
                    onChange={(e) => setNoticeContent(e.target.value)}
                    placeholder="请输入通知内容"
                    rows={6}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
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
                >
                  发布到通知公告板
                </button>

                {publishSuccess && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
                    已发布到通知公告板
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

