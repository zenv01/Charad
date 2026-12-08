import type { FireSeverity } from '../types';

export interface LineAlertPayload {
  incidentId: string;
  location: string;
  severity: FireSeverity;
  description: string;
  timestamp: string;
}

/**
 * ฟังก์ชันจำลองการส่งแจ้งเตือนเข้า LINE Group / LINE OA
 * TODO: เชื่อมต่อกับ LINE Messaging API หรือ Backend Proxy ในอนาคต
 */
export const sendLineFireAlert = async (
  payload: LineAlertPayload
): Promise<boolean> => {
  console.log(
    '[LINE API PLACEHOLDER] เตรียมส่งข้อมูลแจ้งเตือนไปยัง LINE:',
    payload
  );
  // อนาคต: ใช้ fetch('https://your-backend-api/send-line-alert', { method: 'POST', body: JSON.stringify(payload) })
  return new Promise((resolve) => setTimeout(() => resolve(true), 500));
};
