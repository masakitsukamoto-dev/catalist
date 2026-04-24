# catalist

Google Apps Script (GAS) で、Google Drive 内の Google スプレッドシートを Gemini に読み取らせ、
その内容にふさわしいファイル名へ自動的にリネームするツール。

## ファイル構成

- `appsscript.json` — GAS マニフェスト (OAuth スコープ / タイムゾーン)
- `Code.gs` — メイン処理 (フォルダ走査 / シート抜粋 / リネーム)
- `Gemini.gs` — Gemini API (Google AI Studio) 呼び出しラッパー

## セットアップ

1. Google AI Studio で API キーを発行する: <https://aistudio.google.com/app/apikey>
2. GAS プロジェクトを作成し、このリポジトリの `appsscript.json` / `*.gs` を配置する
   (手元で `clasp push` するか、Apps Script エディタに直接貼り付け)。
3. Apps Script エディタの「プロジェクトの設定 → スクリプト プロパティ」で
   `GEMINI_API_KEY` を追加してキーを保存する。
   (もしくは `Gemini.gs` の `setGeminiApiKey('AIza...')` を一度だけ実行)
4. `Code.gs` 冒頭の `CONFIG` を編集する。
   - `FOLDER_ID`: 対象フォルダの ID (マイドライブ直下なら `'root'`)
   - `RECURSIVE`: サブフォルダまで走査するか
   - `DRY_RUN`: `true` の間はリネームせずログ出力のみ

## 実行

1. まず `DRY_RUN: true` のまま `renameSpreadsheetsInFolder` を実行し、
   実行ログに出る `[DRY] 旧名 -> 新名` を確認する。
2. 問題なければ `DRY_RUN: false` に変更して再実行。元ファイルを直接リネームする。

## 注意

- `setName` でのリネームは元に戻せない (Drive のゴミ箱にも入らない)。
  先に `DRY_RUN` で確認してから本実行すること。
- 既定のモデルは `gemini-2.5-flash`。変更する場合は `Gemini.gs` の `GEMINI_MODEL` を編集。
- スプレッドシートの内容は `MAX_SHEETS` / `MAX_ROWS` / `MAX_CONTENT_CHARS` で抜粋される。
  機密情報を含むスプレッドシートは送信対象に含めないよう `FOLDER_ID` を限定すること。
