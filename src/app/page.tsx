"use client";

import { useState } from "react";
import InputPane from "@/components/InputPane";
import OutputPane from "@/components/OutputPane";
import { CatalistFormData } from "@/types";

const emptyForm: CatalistFormData = {
  purpose: "",
  strategy: "",
  tactics: "",
  execution: "",
};

export default function Home() {
  const [form, setForm] = useState<CatalistFormData>(emptyForm);
  const [feedbackContent, setFeedbackContent] = useState<string | null>(null);
  const [feedbackTimestamp, setFeedbackTimestamp] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof CatalistFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setFeedbackContent(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "AI添削に失敗しました");
      }
      const data = await res.json();
      setFeedbackContent(data.content);
      setFeedbackTimestamp(
        new Date().toLocaleString("ja-JP", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch (e: unknown) {
      setFeedbackContent(
        `## エラー\n\n${e instanceof Error ? e.message : "エラーが発生しました"}\n\nAPIキーが設定されているか確認してください。`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(emptyForm);
    setFeedbackContent(null);
    setFeedbackTimestamp(undefined);
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "420px 1fr",
        height: "100vh",
        overflow: "hidden",
        background: "#0f0f13",
      }}
    >
      <InputPane
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
        loading={loading}
      />
      <OutputPane
        content={feedbackContent}
        loading={loading}
        timestamp={feedbackTimestamp}
      />
    </div>
  );
}
