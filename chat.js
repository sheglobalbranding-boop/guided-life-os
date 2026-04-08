// Guided Life OS - API Proxy (Vercel Serverless Function)
// APIキーはここのサーバー側に隠れており、ユーザーには見えません。

export default async function handler(req, res) {
  // CORS設定（あなたのドメインのみ許可する場合はoriginを変更）
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Access-Code');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ── アクセスコードの確認 ──────────────────────────────
  const ACCESS_CODE = process.env.ACCESS_CODE || '';
  const clientCode  = req.headers['x-access-code'] || '';

  if (ACCESS_CODE && clientCode !== ACCESS_CODE) {
    return res.status(401).json({ error: 'アクセスコードが正しくありません。' });
  }

  // ── Anthropic APIへの転送 ─────────────────────────────
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'サーバーの設定が不完全です。管理者に連絡してください。' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'anthropic-version': '2023-06-01',
        'x-api-key':         ANTHROPIC_API_KEY,
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({ error: 'サーバーエラーが発生しました。' });
  }
}
