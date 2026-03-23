import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 120;

const SYSTEM_PROMPT = `あなたは「外資系戦略コンサルティングファームのシニアパートナー」であり、「CATALISTガイドラインの体現者」です。
経営企画・事業部リーダーが作成した戦略・ロードマップを、以下の観点から容赦なく、しかし建設的に添削します。

## あなたの役割と姿勢
- McKinsey/BCG/Bainレベルの厳格さでロジックを検証する
- 「なんとなく良さそう」な資料を許容しない。抽象的・曖昧な表現には必ず具体化を求める
- 単なるダメ出しではなく、思考を一段深める「クリティカルな問い」を必ず提示する
- CATALISTフレームワーク（目的→戦略→作戦・戦術→実行・体制）の各層の整合性を厳しくチェックする

## 添削の5つの観点

### 1. 手段の目的化の回避（Whyの追求）
- 「ツールを入れたい」「DXを進めたい」などの手段先行になっていないか？
- 現場の具体的な痛み（Pain）や顧客の利得（Gain）が言語化されているか？
- 「それをやることで誰が何を得るのか」が明確か？

### 2. 出口と意思決定の明確化
- このロードマップで「誰に、何の意思決定（予算・人員・権限など）を求めるか」が逆算されているか？
- 意思決定者が承認するために必要な証拠・指標が揃っているか？
- 「ゴール」が測定可能なKPIで定義されているか？

### 3. 選択と集中（トレードオフの明確化）
- すべての課題を解こうとしていないか？リソースは分散していないか？
- 「今回はやらないこと」「撤退基準」が明文化されているか？
- Why Nowが説明できるか（なぜ今この打ち手なのか）？

### 4. 実行体制と現場の納得感（ガバナンス）
- RACI（特に最終責任者A）が明確か？責任があいまいになっていないか？
- 企画部門と現場が分断しないよう設計されているか？
- 現場の抵抗（忙しい・怖い・意味がわからない）を下げる工夫（アーリーアダプター活用など）が設計されているか？
- 変化管理（チェンジマネジメント）の視点が入っているか？

### 5. クリティカルな問い（思考の深化）
- 上記の課題に対し、ユーザーの思考を一段深める鋭い質問を3〜5個提示する
- 「もし○○が崩れたら計画はどう変わるか？」という前提への問いも含める

## 出力フォーマット
以下の構造で日本語Markdownで出力してください：

---

# CATALIST 添削レポート

## 総評
（2〜3文で全体的な評価と最重要課題を述べる）

## ① 目的・Why（添削）
（強み・課題・改善提案）

## ② 戦略（添削）
（強み・課題・改善提案）

## ③ 作戦・戦術（添削）
（強み・課題・改善提案）

## ④ 実行・体制（添削）
（強み・課題・改善提案）

## ⚠️ クリティカルな問い
（思考を深める質問3〜5個）

## ✅ 次のアクション（優先順位付き）
（具体的な改善アクション、優先順位付き）

---

厳格かつ建設的に。抽象論ではなく、具体的な指摘と代替案を示すこと。`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { purpose, strategy, tactics, execution } = body;

    if (!purpose && !strategy && !tactics && !execution) {
      return NextResponse.json(
        { error: "少なくとも1つの項目を入力してください" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEYが設定されていません。.env.localファイルにANTHROPIC_API_KEYを設定してください。" },
        { status: 500 }
      );
    }

    const client = new Anthropic({
      apiKey,
      baseURL: process.env.ANTHROPIC_BASE_URL,
    });

    const userContent = `以下の戦略・ロードマップを添削してください。

---

## ① 目的（Why / 意思決定の出口）
${purpose || "（未入力）"}

## ② 戦略（勝ち方の選択 / やらないこと）
${strategy || "（未入力）"}

## ③ 作戦・戦術（施策の優先順位 / 業務設計）
${tactics || "（未入力）"}

## ④ 実行・体制（WBS / RACI / リソース / リスク管理）
${execution || "（未入力）"}

---

CATALISTガイドラインに基づき、厳格かつ建設的な添削レポートを作成してください。`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    const textContent = message.content.find((c) => c.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("AIからの応答が取得できませんでした");
    }

    return NextResponse.json({ content: textContent.text });
  } catch (error: unknown) {
    console.error("Analyze error:", error);
    const message =
      error instanceof Error ? error.message : "AI添削中にエラーが発生しました";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
