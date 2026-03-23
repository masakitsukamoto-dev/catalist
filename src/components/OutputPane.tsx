"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  content: string | null;
  loading: boolean;
  timestamp?: string;
}

export default function OutputPane({ content, loading, timestamp }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleExportPdf = async () => {
    if (!contentRef.current || !content) return;
    setExporting(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;

      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#0f0f13",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let yOffset = 10;
      let remaining = imgHeight;

      while (remaining > 0) {
        const sliceHeight = Math.min(pageHeight - 20, remaining);
        const srcY = (imgHeight - remaining) * (canvas.height / imgHeight);
        const srcH = sliceHeight * (canvas.height / imgHeight);

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width;
        tempCanvas.height = srcH;
        const ctx = tempCanvas.getContext("2d")!;
        ctx.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH);

        pdf.addImage(
          tempCanvas.toDataURL("image/png"),
          "PNG",
          10,
          yOffset,
          imgWidth,
          sliceHeight
        );

        remaining -= sliceHeight;
        if (remaining > 0) {
          pdf.addPage();
          yOffset = 10;
        }
      }

      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      pdf.save(`CATALIST_添削レポート_${dateStr}.pdf`);
    } catch (e) {
      console.error("PDF export error:", e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="flex flex-col h-full"
      style={{
        borderLeft: "1px solid #2e2e4a",
        background: "#0f0f13",
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 20px",
          borderBottom: "1px solid #2e2e4a",
          background: "#1a1a24",
          flexShrink: 0,
        }}
      >
        <div>
          <span style={{ color: "#c084fc", fontWeight: 700, fontSize: "0.88rem" }}>
            添削レポート
          </span>
          {timestamp && (
            <span style={{ color: "#6b6b8a", fontSize: "0.74rem", marginLeft: "10px" }}>
              {timestamp}
            </span>
          )}
        </div>
        <button
          onClick={handleExportPdf}
          disabled={!content || loading || exporting}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: !content || loading || exporting ? "#1a1a24" : "#22223a",
            border: `1px solid ${!content || loading || exporting ? "#2e2e4a" : "#7c3aed"}`,
            borderRadius: "6px",
            padding: "7px 14px",
            color: !content || loading || exporting ? "#6b6b8a" : "#c084fc",
            fontSize: "0.8rem",
            fontWeight: 600,
            cursor: !content || loading || exporting ? "not-allowed" : "pointer",
            transition: "all 0.2s",
          }}
        >
          {exporting ? (
            <>
              <span
                style={{
                  display: "inline-block",
                  width: 12,
                  height: 12,
                  border: "2px solid #7c3aed",
                  borderTopColor: "#c084fc",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              出力中...
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="12" y1="18" x2="12" y2="12"/>
                <line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
              PDFダウンロード
            </>
          )}
        </button>
      </div>

      {/* Content area */}
      <div className="flex-1 scrollbar-thin" style={{ overflowY: "auto", padding: "24px 24px" }}>
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4" style={{ minHeight: "300px" }}>
            <div style={{ position: "relative", width: 56, height: 56 }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  border: "3px solid #2e2e4a",
                  borderTopColor: "#c084fc",
                  borderRadius: "50%",
                  animation: "spin 0.9s linear infinite",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 8,
                  border: "2px solid #2e2e4a",
                  borderBottomColor: "#7c3aed",
                  borderRadius: "50%",
                  animation: "spin 1.3s linear infinite reverse",
                }}
              />
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#c084fc", fontWeight: 700, fontSize: "0.95rem" }}>
                AI添削中...
              </p>
              <p style={{ color: "#6b6b8a", fontSize: "0.8rem", marginTop: "4px" }}>
                戦略コンサルタントが厳格にレビューしています
              </p>
            </div>
          </div>
        ) : content ? (
          <div ref={contentRef} style={{ padding: "8px 0" }}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 style={{ color: "#c084fc", fontSize: "1.4rem", fontWeight: 800, marginBottom: "16px", paddingBottom: "8px", borderBottom: "2px solid #2e2e4a" }}>
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 style={{ color: "#a78bfa", fontSize: "1.1rem", fontWeight: 700, marginTop: "24px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ display: "inline-block", width: 4, height: 16, background: "linear-gradient(#7c3aed, #c084fc)", borderRadius: 2 }} />
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 style={{ color: "#c4b5fd", fontSize: "0.95rem", fontWeight: 700, marginTop: "16px", marginBottom: "8px" }}>
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p style={{ color: "#e8e8ef", lineHeight: 1.75, marginBottom: "12px", fontSize: "0.88rem" }}>
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul style={{ paddingLeft: "20px", marginBottom: "12px", listStyleType: "disc" }}>
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol style={{ paddingLeft: "20px", marginBottom: "12px", listStyleType: "decimal" }}>
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li style={{ color: "#e8e8ef", lineHeight: 1.7, marginBottom: "4px", fontSize: "0.88rem" }}>
                    {children}
                  </li>
                ),
                strong: ({ children }) => (
                  <strong style={{ color: "#f3f3ff", fontWeight: 700 }}>{children}</strong>
                ),
                blockquote: ({ children }) => (
                  <blockquote style={{
                    borderLeft: "4px solid #7c3aed",
                    background: "#1a1a24",
                    padding: "12px 16px",
                    margin: "16px 0",
                    borderRadius: "0 8px 8px 0",
                    color: "#a5a5c0",
                    fontSize: "0.88rem",
                  }}>
                    {children}
                  </blockquote>
                ),
                code: ({ children, className }) => {
                  const isBlock = className?.includes("language-");
                  return isBlock ? (
                    <code style={{
                      display: "block",
                      background: "#22223a",
                      color: "#c084fc",
                      padding: "12px 16px",
                      borderRadius: "8px",
                      fontSize: "0.82rem",
                      overflowX: "auto",
                      marginBottom: "12px",
                    }}>
                      {children}
                    </code>
                  ) : (
                    <code style={{
                      background: "#22223a",
                      color: "#c084fc",
                      padding: "2px 6px",
                      borderRadius: "4px",
                      fontSize: "0.82rem",
                    }}>
                      {children}
                    </code>
                  );
                },
                hr: () => (
                  <hr style={{ border: "none", borderTop: "1px solid #2e2e4a", margin: "20px 0" }} />
                ),
                table: ({ children }) => (
                  <div style={{ overflowX: "auto", marginBottom: "16px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead style={{ background: "#1a1a24" }}>{children}</thead>
                ),
                th: ({ children }) => (
                  <th style={{ padding: "8px 12px", borderBottom: "2px solid #2e2e4a", color: "#c084fc", textAlign: "left", fontWeight: 700 }}>
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid #2e2e4a", color: "#e8e8ef" }}>
                    {children}
                  </td>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-3" style={{ minHeight: "300px", opacity: 0.5 }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="1.2">
              <path d="M12 20h9"/>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
            </svg>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#6b6b8a", fontWeight: 600, fontSize: "0.9rem" }}>
                添削結果がここに表示されます
              </p>
              <p style={{ color: "#4a4a6a", fontSize: "0.78rem", marginTop: "4px" }}>
                左側のフォームに入力して「AI添削を開始」を押してください
              </p>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
