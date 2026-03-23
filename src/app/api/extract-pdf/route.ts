import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file || file.type !== "application/pdf") {
      return NextResponse.json({ error: "PDFファイルが必要です" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEYが設定されていません" },
        { status: 500 }
      );
    }

    // Convert PDF to base64
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    const client = new Anthropic({
      apiKey,
      baseURL: process.env.ANTHROPIC_BASE_URL,
    });

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: "application/pdf",
                data: base64,
              },
            },
            {
              type: "text",
              text: `このPDF文書を読み、以下の4つの項目を抽出してください。
内容が見当たらない場合は空文字列にしてください。
必ず以下のJSON形式のみで回答してください（他のテキストは不要）：

{
  "purpose": "目的・Why・意思決定の出口（誰に何の意思決定を求めるか、現場の痛みや顧客の利得）",
  "strategy": "戦略・勝ち方の選択・やらないこと・トレードオフ・撤退基準",
  "tactics": "作戦・戦術・施策の優先順位・業務設計・実行ステップ",
  "execution": "実行体制・WBS・RACI・リソース・リスク管理・マイルストーン"
}`,
            },
          ],
        },
      ],
    });

    const textContent = message.content.find((c) => c.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("AIからの応答が取得できませんでした");
    }

    // Extract JSON from response
    const text = textContent.text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("JSONの解析に失敗しました");
    }

    const extracted = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      purpose: extracted.purpose || "",
      strategy: extracted.strategy || "",
      tactics: extracted.tactics || "",
      execution: extracted.execution || "",
    });
  } catch (error: unknown) {
    console.error("PDF extraction error:", error);
    const message =
      error instanceof Error ? error.message : "PDF解析中にエラーが発生しました";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
