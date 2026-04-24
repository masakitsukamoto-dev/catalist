/**
 * Gemini を活用して Google Drive 内の Google スプレッドシートを
 * 中身に合ったファイル名にリネームする GAS スクリプト。
 *
 * 使い方:
 *   1. Apps Script プロジェクトの Script Properties に
 *      GEMINI_API_KEY を登録する (setGeminiApiKey(...) でも可)。
 *   2. 下の CONFIG を必要に応じて編集する。
 *   3. まずは DRY_RUN=true のまま renameSpreadsheetsInFolder() を実行し、
 *      ログで提案名を確認してから DRY_RUN=false にして本実行する。
 */

const CONFIG = {
  // 対象フォルダ ID。'root' でマイドライブ直下。
  FOLDER_ID: 'root',
  // サブフォルダも再帰的に対象にするか
  RECURSIVE: false,
  // Gemini に渡すスプレッドシート抜粋の最大文字数
  MAX_CONTENT_CHARS: 4000,
  // 各スプレッドシートで読み込むシート数 (先頭から)
  MAX_SHEETS: 3,
  // 各シートで読み込む行数 (先頭から)
  MAX_ROWS: 30,
  // 提案名の前に付けるプレフィックス (不要なら '')
  NAME_PREFIX: '',
  // true の間は実際にはリネームせず、提案内容をログ出力するだけ
  DRY_RUN: true,
};

function renameSpreadsheetsInFolder() {
  const folder = CONFIG.FOLDER_ID === 'root'
    ? DriveApp.getRootFolder()
    : DriveApp.getFolderById(CONFIG.FOLDER_ID);

  const files = collectSpreadsheets_(folder, CONFIG.RECURSIVE);
  console.log(`対象ファイル数: ${files.length}`);

  files.forEach((file) => {
    try {
      processFile_(file);
    } catch (e) {
      console.error(`[ERROR] ${file.getName()}: ${e && e.message ? e.message : e}`);
    }
  });
}

function processFile_(file) {
  const original = file.getName();
  const content = extractSpreadsheetContent_(file.getId());
  if (!content) {
    console.warn(`[SKIP] 内容が空: ${original}`);
    return;
  }

  const suggestion = suggestFileName_(original, content);
  if (!suggestion) {
    console.warn(`[SKIP] Gemini が名前を返しませんでした: ${original}`);
    return;
  }

  const newName = CONFIG.NAME_PREFIX + suggestion;
  if (newName === original) {
    console.log(`[SKIP] 同一名: ${original}`);
    return;
  }

  if (CONFIG.DRY_RUN) {
    console.log(`[DRY] ${original} -> ${newName}`);
    return;
  }

  file.setName(newName);
  console.log(`[OK] ${original} -> ${newName}`);
}

function collectSpreadsheets_(folder, recursive) {
  const result = [];
  const iter = folder.getFilesByType(MimeType.GOOGLE_SHEETS);
  while (iter.hasNext()) result.push(iter.next());

  if (recursive) {
    const subFolders = folder.getFolders();
    while (subFolders.hasNext()) {
      collectSpreadsheets_(subFolders.next(), true).forEach((f) => result.push(f));
    }
  }
  return result;
}

function extractSpreadsheetContent_(spreadsheetId) {
  const ss = SpreadsheetApp.openById(spreadsheetId);
  const sheets = ss.getSheets().slice(0, CONFIG.MAX_SHEETS);
  const parts = [];

  sheets.forEach((sheet) => {
    const lastRow = Math.min(sheet.getLastRow(), CONFIG.MAX_ROWS);
    const lastCol = sheet.getLastColumn();
    if (lastRow === 0 || lastCol === 0) return;

    const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    const text = values
      .map((row) => row.map((c) => String(c).trim()).join('\t'))
      .filter((line) => line.replace(/\t/g, '').length > 0)
      .join('\n');
    if (text) parts.push(`# ${sheet.getName()}\n${text}`);
  });

  const joined = parts.join('\n\n');
  return joined.length > CONFIG.MAX_CONTENT_CHARS
    ? joined.slice(0, CONFIG.MAX_CONTENT_CHARS) + '...'
    : joined;
}

function suggestFileName_(originalName, content) {
  const prompt = [
    'あなたは Google Drive 内のスプレッドシートに適切なファイル名を付けるアシスタントです。',
    'スプレッドシートの内容を最もよく表すファイル名を 1 つだけ提案してください。',
    '制約:',
    '- 40 文字以内の日本語 (必要に応じて英数字可)',
    '- 拡張子は付けない',
    '- ファイル名として使えない記号 ( / \\ : * ? " < > | ) は使わない',
    '- 前置き・説明・引用符・改行は一切含めず、ファイル名の文字列のみを返す',
    '',
    `元のファイル名: ${originalName}`,
    '',
    'スプレッドシートの内容:',
    '---',
    content,
    '---',
  ].join('\n');

  const raw = callGemini_(prompt);
  return sanitizeFileName_(raw);
}

function sanitizeFileName_(raw) {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/^["'`『「]+|["'`』」]+$/g, '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\/\\:*?"<>|]/g, '_')
    .slice(0, 80)
    .trim();
}
