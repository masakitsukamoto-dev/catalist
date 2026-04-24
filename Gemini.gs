/**
 * Gemini (Google AI Studio) を UrlFetchApp 経由で呼び出すラッパー。
 * API キーは Script Properties の "GEMINI_API_KEY" から取得する。
 */

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

function callGemini_(prompt) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error('Script Properties に GEMINI_API_KEY が設定されていません。');
  }

  const url = `${GEMINI_ENDPOINT}/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 128,
      responseMimeType: 'text/plain',
    },
  };

  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });

  const code = response.getResponseCode();
  const body = response.getContentText();
  if (code < 200 || code >= 300) {
    throw new Error(`Gemini API error (${code}): ${body}`);
  }

  const json = JSON.parse(body);
  const text =
    json &&
    json.candidates &&
    json.candidates[0] &&
    json.candidates[0].content &&
    json.candidates[0].content.parts &&
    json.candidates[0].content.parts[0] &&
    json.candidates[0].content.parts[0].text;
  return text ? String(text).trim() : '';
}

/**
 * 初回セットアップ用。スクリプトエディタから一度だけ実行する想定。
 * 例: setGeminiApiKey('AIza...')
 */
function setGeminiApiKey(key) {
  if (!key) throw new Error('API キーを渡してください。');
  PropertiesService.getScriptProperties().setProperty('GEMINI_API_KEY', key);
  console.log('GEMINI_API_KEY を保存しました。');
}
