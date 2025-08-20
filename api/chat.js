// api/chat.js  —— 服务器端代理，保护你的 SiliconFlow Key
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.SILICONFLOW_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Missing SILICONFLOW_API_KEY' });

  try {
    const { model, messages, temperature = 0.2 } = req.body || {};
    const upstream = 'https://api.siliconflow.com/v1/chat/completions';

    const resp = await fetch(upstream, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature }),
    });

    const text = await resp.text();
    // 透传上游状态码与内容
    res.status(resp.status).send(text);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
}