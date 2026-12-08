import type { FireSeverity } from '../types';

export interface LineAlertPayload {
  incidentId?: string;
  title?: string;
  eventType?: 'ALERT' | 'RESOLVED';
  location: string;
  severity: FireSeverity;
  description: string;
  timestamp: string;
}

export interface LineNotifyResult {
  ok: boolean;
  error?: string;
}

/**
 * ส่งแจ้งเตือนไปยัง Backend API Route (/api/notify-line)
 * เพื่อส่งข้อความเข้า LINE Messaging API โดยไม่เปิดเผย Token บนฝั่ง Frontend
 */
export const sendLineFireAlert = async (
  payload: LineAlertPayload
): Promise<LineNotifyResult> => {
  try {
    const res = await fetch('/api/notify-line', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as LineNotifyResult;

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error || `HTTP ${res.status}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ /api/notify-line ได้',
    };
  }
};
