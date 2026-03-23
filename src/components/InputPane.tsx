"use client";

import { CatalistFormData } from "@/types";
import PdfUploader from "./PdfUploader";

interface Props {
  form: CatalistFormData;
  onChange: (field: keyof CatalistFormData, value: string) => void;
  onSubmit: () => void;
  onReset: () => void;
  loading: boolean;
}

const fields: {
  key: keyof CatalistFormData;
  label: string;
  sublabel: string;
  placeholder: string;
  rows: number;
}[] = [
  {
    key: "purpose",
    label: "① 目的（Why / 意思決定の出口）",
    sublabel: "このロードマップで誰に・何の意思決定を求めるか？現場の痛みや顧客の利得を具体的に記述してください",
    placeholder: "例：2025年度Q2までに経営会議で「DX推進予算1億円」の承認を得る。現場課題は…",
    rows: 4,
  },
  {
    key: "strategy",
    label: "② 戦略（勝ち方の選択 / やらないこと）",
    sublabel: "今回フォーカスする領域と、意識的に捨てるトレードオフ・撤退基準を明記してください",
    placeholder: "例：既存顧客の業務効率化に集中し、新規顧客獲得は対象外とする。KPIは…",
    rows: 4,
  },
  {
    key: "tactics",
    label: "③ 作戦・戦術（施策の優先順位 / 業務設計）",
    sublabel: "施策の優先順位と実行順序、PoC・パイロット・展開の業務フローを記述してください",
    placeholder: "例：Phase1: アーリーアダプター3部署でPoC（8週間）→ Phase2: 全社展開。施策優先順位は…",
    rows: 5,
  },
  {
    key: "execution",
    label: "④ 実行・体制（WBS / RACI / リソース / リスク管理）",
    sublabel: "誰が最終責任者(A)か、WBSマイルストーン、必要リソース、想定リスクと対策を記述してください",
    placeholder: "例：プロジェクトオーナー: 営業本部長（A）, PM: 経営企画部 田中（R）\nリスク: 現場反発 → 対策: アーリーアダプターを先行選定…",
    rows: 5,
  },
];

export default function InputPane({ form, onChange, onSubmit, onReset, loading }: Props) {
  const handleExtract = (data: {
    purpose: string;
    strategy: string;
    tactics: string;
    execution: string;
  }) => {
    onChange("purpose", data.purpose || "");
    onChange("strategy", data.strategy || "");
    onChange("tactics", data.tactics || "");
    onChange("execution", data.execution || "");
  };

  const isEmpty = !form.purpose && !form.strategy && !form.tactics && !form.execution;

  return (
    <div
      className="flex flex-col h-full scrollbar-thin"
      style={{ overflowY: "auto", padding: "24px 20px" }}
    >
      {/* Header */}
      <div style={{ marginBottom: "20px" }}>
        <div className="flex items-center gap-2 mb-1">
          <span style={{
            background: "linear-gradient(135deg, #7c3aed, #c084fc)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontSize: "1.4rem",
            fontWeight: 800,
            letterSpacing: "-0.5px",
          }}>
            CATALIST
          </span>
          <span style={{ color: "#6b6b8a", fontSize: "0.9rem", fontWeight: 500 }}>赤ペン先生</span>
        </div>
        <p style={{ color: "#6b6b8a", fontSize: "0.78rem", lineHeight: 1.5 }}>
          戦略・ロードマップをCATALISTガイドラインで厳格添削
        </p>
      </div>

      {/* PDF Uploader */}
      <PdfUploader onExtract={handleExtract} disabled={loading} />

      {/* Form */}
      <div className="flex flex-col gap-4 flex-1">
        {fields.map((f) => (
          <div key={f.key}>
            <label
              style={{
                display: "block",
                color: "#c084fc",
                fontSize: "0.82rem",
                fontWeight: 700,
                marginBottom: "3px",
                letterSpacing: "0.02em",
              }}
            >
              {f.label}
            </label>
            <p style={{ color: "#6b6b8a", fontSize: "0.73rem", marginBottom: "6px", lineHeight: 1.4 }}>
              {f.sublabel}
            </p>
            <textarea
              value={form[f.key]}
              onChange={(e) => onChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              rows={f.rows}
              disabled={loading}
              style={{
                width: "100%",
                background: "#1a1a24",
                border: "1px solid #2e2e4a",
                borderRadius: "8px",
                color: "#e8e8ef",
                fontSize: "0.85rem",
                padding: "10px 12px",
                resize: "vertical",
                lineHeight: 1.6,
                outline: "none",
                transition: "border-color 0.15s",
                fontFamily: "inherit",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
              onBlur={(e) => (e.target.style.borderColor = "#2e2e4a")}
            />
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mt-6" style={{ paddingBottom: "8px" }}>
        <button
          onClick={onSubmit}
          disabled={loading || isEmpty}
          style={{
            flex: 1,
            background: loading || isEmpty
              ? "#2e2e4a"
              : "linear-gradient(135deg, #7c3aed, #c084fc)",
            color: loading || isEmpty ? "#6b6b8a" : "#fff",
            border: "none",
            borderRadius: "8px",
            padding: "12px",
            fontSize: "0.9rem",
            fontWeight: 700,
            cursor: loading || isEmpty ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            letterSpacing: "0.02em",
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span
                style={{
                  display: "inline-block",
                  width: 16,
                  height: 16,
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderTopColor: "#fff",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              添削中...
            </span>
          ) : (
            "✦ AI添削を開始"
          )}
        </button>
        {!isEmpty && (
          <button
            onClick={onReset}
            disabled={loading}
            style={{
              background: "transparent",
              border: "1px solid #2e2e4a",
              borderRadius: "8px",
              padding: "12px 16px",
              color: "#6b6b8a",
              fontSize: "0.85rem",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.borderColor = "#7c3aed";
              (e.target as HTMLButtonElement).style.color = "#c084fc";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.borderColor = "#2e2e4a";
              (e.target as HTMLButtonElement).style.color = "#6b6b8a";
            }}
          >
            リセット
          </button>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
