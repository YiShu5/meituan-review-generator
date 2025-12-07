"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomSelect from "@/components/ui/CustomSelect";

interface CallRecord {
  storeName: string;
  keeperCode: string;
  keeperName: string;
  callTotal: number;
  callConnected: number;
  connectRate: number;
}

interface CallReportResponse {
  lastUpdated: string | null;
  records: CallRecord[];
}

const formatTimestamp = (value: string | null) => {
  if (!value) return "暂无数据";
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
};

const getRateTone = (rate: number) => {
  if (rate < 60) {
    return {
      text: "text-rose-600",
      bg: "bg-rose-50",
      ring: "ring-rose-100",
    };
  }
  if (rate < 75) {
    return {
      text: "text-amber-600",
      bg: "bg-amber-50",
      ring: "ring-amber-100",
    };
  }
  return {
    text: "text-emerald-600",
    bg: "bg-emerald-50",
    ring: "ring-emerald-100",
  };
};

export default function CallAlertPage() {
  const [records, setRecords] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [storeFilter, setStoreFilter] = useState<string>("all");
  const [sortDirection, setSortDirection] = useState<"desc" | "asc">("desc");

  const fetchReport = useCallback(async () => {
    try {
      const res = await fetch("/api/call-report", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("加载接通率数据失败");
      }
      const data = (await res.json()) as CallReportResponse;
      setRecords(data.records ?? []);
      setLastUpdated(data.lastUpdated ?? null);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("数据加载失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
    const timer = setInterval(fetchReport, 60_000);
    return () => clearInterval(timer);
  }, [fetchReport]);



  const normalizedRecords = useMemo(() => {
    return records.map((item, index) => {
      const trimmed = (item.storeName ?? "").trim();
      return {
        ...item,
        storeName: trimmed || `未命名门店-${index + 1}`,
      };
    });
  }, [records]);

  const storeOptions = useMemo(() => {
    const unique = new Set(normalizedRecords.map((item) => item.storeName));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "zh-CN"));
  }, [normalizedRecords]);

  const filteredRecords = useMemo(() => {
    const dataset =
      storeFilter === "all"
        ? [...normalizedRecords]
        : normalizedRecords.filter((item) => item.storeName === storeFilter);

    return dataset.sort((a, b) =>
      sortDirection === "desc"
        ? b.connectRate - a.connectRate
        : a.connectRate - b.connectRate
    );
  }, [normalizedRecords, storeFilter, sortDirection]);

  const worstFive = useMemo(() => {
    if (!normalizedRecords.length) return [];
    return [...normalizedRecords]
      .sort((a, b) => a.connectRate - b.connectRate)
      .slice(0, 5);
  }, [normalizedRecords]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.3em]" style={{ color: "#8E6CFF" }}>
          实时监测
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
              接通率预警中心
            </h1>
            <p className="mt-2" style={{ color: "var(--text-secondary)" }}>
              快速定位接通率风险门店，辅助一键导入、自动计算与分级提示。
            </p>
          </div>
          <div className="text-sm" style={{ color: "var(--text-secondary)" }}>
            数据更新时间：
            <span className="font-medium" style={{ color: "var(--text-primary)" }}>
              {formatTimestamp(lastUpdated)}
            </span>
          </div>
        </div>
      </section>

      <section className="card p-6 space-y-4">
        <div className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
              数据监测
            </h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              实时查看接通率数据，快速定位风险门店
            </p>
          </div>
          <div className="rounded-lg px-4 py-3" style={{
            background: "rgba(109, 124, 255, 0.1)",
            border: "1px solid rgba(109, 124, 255, 0.2)"
          }}>
            <p className="text-sm" style={{ color: "var(--text-primary)" }}>
              <span className="font-medium">提示：</span>
              需要导入 Excel？请先去{" "}
              <Link
                href="/admin-center"
                className="font-semibold underline"
                style={{ color: "#6D7CFF" }}
                onMouseEnter={(e) => e.currentTarget.style.color = "#A277FF"}
                onMouseLeave={(e) => e.currentTarget.style.color = "#6D7CFF"}
              >
                【后台中心】
              </Link>
              {" "}中导入。
            </p>
          </div>
        </div>
      </section>

      <section className="card p-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.3em]" style={{ color: "var(--text-secondary)" }}>
              Today
            </div>
            <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
              今日接通率最差 TOP5
            </h2>
          </div>
          <button
            type="button"
            onClick={fetchReport}
            className="btn-secondary px-4 py-2 text-sm"
          >
            刷新数据
          </button>
        </div>
        {loading ? (
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>数据加载中...</p>
        ) : worstFive.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>暂无接通率数据。</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {worstFive.map((item, index) => {
              const tone = getRateTone(item.connectRate);
              return (
                    <div
                      key={`${item.keeperCode}-${item.storeName}`}
                  className="flex items-center justify-between rounded-[16px] px-5 py-4"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.08)"
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                      <span className="font-semibold">
                        #{index + 1}
                      </span>
                          <span>{item.keeperCode}</span>
                    </div>
                    <p className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                          {item.keeperName}
                    </p>
                        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                          {item.storeName}
                        </p>
                  </div>
                  <div
                    className="text-2xl font-semibold"
                    style={{ color: tone.text === "text-rose-600" ? "#ff6b6b" : tone.text === "text-amber-600" ? "#ffb84d" : "#51cf66" }}
                  >{`${item.connectRate.toFixed(1)}%`}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card p-6 space-y-4 overflow-hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
              全量接通率明细
            </h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              支持按门店筛选、按接通率排序，低于 60% 自动标红预警。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CustomSelect
              options={[
                { value: "all", label: "全部门店" },
                ...storeOptions.map((store) => ({ value: store, label: store })),
              ]}
              value={storeFilter}
              onChange={(value) => setStoreFilter(value)}
              placeholder="选择门店"
              className="text-sm"
            />
            <button
              type="button"
              onClick={() =>
                setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"))
              }
              className="rounded-full px-4 py-2 text-sm transition-colors"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "var(--text-primary)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(142, 108, 255, 0.3)";
                e.currentTarget.style.background = "rgba(142, 108, 255, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              }}
            >
              接通率排序：{sortDirection === "desc" ? "由高到低" : "由低到高"}
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm" style={{ borderColor: "rgba(255, 255, 255, 0.08)" }}>
            <thead>
              <tr className="text-xs uppercase tracking-[0.2em]" style={{ color: "var(--text-secondary)", borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
                <th className="py-3 pr-4">门店_名称</th>
                <th className="py-3 pr-4">管家工号_编码</th>
                <th className="py-3 pr-4">管家工号_名称</th>
                <th className="py-3 pr-4 text-right">管家被呼数量(次)</th>
                <th className="py-3 pr-4 text-right">管家接通数量(次)</th>
                <th className="py-3 pr-4 text-right">管家接通率(%)</th>
              </tr>
            </thead>
            <tbody style={{ borderColor: "rgba(255, 255, 255, 0.08)" }}>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center" style={{ color: "var(--text-secondary)" }}>
                    数据加载中...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center" style={{ color: "var(--text-secondary)" }}>
                    暂无符合条件的数据。
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item) => {
                  const tone = getRateTone(item.connectRate);
                  return (
                    <tr
                      key={`${item.keeperCode}-${item.storeName}`}
                      style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "rgba(142, 108, 255, 0.05)"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      <td className="py-3 pr-4 font-medium" style={{ color: "var(--text-primary)" }}>
                        {item.storeName}
                      </td>
                      <td className="py-3 pr-4" style={{ color: "var(--text-primary)" }}>{item.keeperCode}</td>
                      <td className="py-3 pr-4" style={{ color: "var(--text-primary)" }}>{item.keeperName}</td>
                      <td className="py-3 pr-4 text-right tabular-nums" style={{ color: "var(--text-secondary)" }}>
                        {item.callTotal}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums" style={{ color: "var(--text-secondary)" }}>
                        {item.callConnected}
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span
                          className="inline-flex items-center justify-end rounded-full px-3 py-1 text-sm font-semibold"
                          style={{
                            background: tone.bg === "bg-rose-50" ? "rgba(255, 107, 107, 0.1)" : tone.bg === "bg-amber-50" ? "rgba(255, 184, 77, 0.1)" : "rgba(81, 207, 102, 0.1)",
                            color: tone.text === "text-rose-600" ? "#ff6b6b" : tone.text === "text-amber-600" ? "#ffb84d" : "#51cf66",
                            border: `1px solid ${tone.text === "text-rose-600" ? "rgba(255, 107, 107, 0.2)" : tone.text === "text-amber-600" ? "rgba(255, 184, 77, 0.2)" : "rgba(81, 207, 102, 0.2)"}`
                          }}
                        >
                          {item.connectRate.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {error && (
        <div className="rounded-[16px] px-4 py-3 text-sm" style={{
          border: "1px solid rgba(255, 107, 107, 0.3)",
          background: "rgba(255, 107, 107, 0.1)",
          color: "#ff6b6b"
        }}>
          {error}
        </div>
      )}

    </div>
  );
}

