import { sendLinePush } from '../server/linePush.mjs';

/**
 * Serverless API Route (POST /api/notify-line) สำหรับ Production (เช่น Vercel)
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const result = await sendLinePush(payload, {
      channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
      targetId: process.env.LINE_TARGET_ID,
    });
    res.status(result.status).json(result);
  } catch (err) {
    const safeMsg =
      err instanceof Error && !err.message.includes('Bearer')
        ? err.message
        : 'Internal Server Error';
    res.status(500).json({
      ok: false,
      error: safeMsg,
    });
  }
}
