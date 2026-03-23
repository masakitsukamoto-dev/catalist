"use client";

import { useRef, useState } from "react";

interface Props {
  onExtract: (data: {
    purpose: string;
    strategy: string;
    tactics: string;
    execution: string;
  }) => void;
  disabled?: boolean;
}

export default function PdfUploader({ onExtract, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = async (file: File) => {
    if (!file || file.type !== "application/pdf") {
      setError("PDFファイルを選択してください");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/extract-pdf", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "PDF解析に失敗しました");
      }
      const data = await res.json();
      onExtract(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  return (
    <div className="mb-5">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && !loading && inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? "#c084fc" : "#2e2e4a"}`,
          background: dragging ? "#1a1a24" : "transparent",
          borderRadius: "10px",
          padding: "18px",
          cursor: disabled || loading ? "not-allowed" : "pointer",
          transition: "all 0.2s",
          textAlign: "center",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleChange}
          disabled={disabled || loading}
        />
        {loading ? (
          <div className="flex flex-col items-center gap-2">
            <div
              style={{
                width: 28,
                height: 28,
                border: "3px solid #2e2e4a",
                borderTopColor: "#c084fc",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <span style={{ color: "#6b6b8a", fontSize: "0.85rem" }}>PDF解析中...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="1.8">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="12" y1="18" x2="12" y2="12"/>
              <line x1="9" y1="15" x2="15" y2="15"/>
            </svg>
            <span style={{ color: "#a5a5c0", fontSize: "0.85rem", fontWeight: 600 }}>
              PDFをドロップ or クリックしてアップロード
            </span>
            <span style={{ color: "#6b6b8a", fontSize: "0.75rem" }}>
              事業計画書などをアップロードするとフォームに自動入力されます
            </span>
          </div>
        )}
      </div>
      {error && (
        <p style={{ color: "#f87171", fontSize: "0.8rem", marginTop: "6px" }}>{error}</p>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
