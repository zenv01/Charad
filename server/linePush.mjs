/**
 * Shared LINE Messaging API Push helper (runs on backend / server-side only).
 */

const SEVERITY_META = {
  LOW: {
    label: 'ระดับต่ำ (Low)',
    color: '#006E2D',
    advice: 'พบกลุ่มควันเล็กน้อย โปรดเฝ้าระวังและติดตามประกาศจากศูนย์บัญชาการ',
  },
  MODERATE: {
    label: 'ระดับปานกลาง (Moderate)',
    color: '#D97706',
    advice: 'เกิดเพลิงไหม้บางส่วน โปรดหลีกเลี่ยงพื้นที่ใกล้เคียงและเตรียมพร้อมอพยพ',
  },
  CRITICAL: {
    label: 'ระดับรุนแรง (Critical)',
    color: '#BF0715',
    advice: 'เพลิงลุกลามหนัก! โปรดอพยพออกจากพื้นที่ทันทีและมุ่งหน้าสู่จุดรวมพลที่ปลอดภัย',
  },
};

export function buildLineFlexMessage(payload) {
  const isResolved = payload.eventType === 'RESOLVED';
  const severityKey = payload.severity && SEVERITY_META[payload.severity]
    ? payload.severity
    : 'MODERATE';
  const meta = SEVERITY_META[severityKey];

  const headerColor = isResolved ? '#006E2D' : meta.color;
  const headerTag = isResolved ? '✅ FIRE RESOLVED • ควบคุมเพลิงสำเร็จ' : '🚨 CHARAD FIRE ALERT';
  const title =
    payload.title ||
    (isResolved
      ? `ควบคุมเพลิงสำเร็จแล้ว (${payload.incidentId || ''})`
      : `แจ้งเตือนเหตุเพลิงไหม้ (${payload.incidentId || 'NEW'})`);
  const location = payload.location || 'ไม่ระบุสถานที่';
  const description = payload.description || '-';
  const adviceText = isResolved
    ? 'พนักงานดับเพลิงควบคุมเพลิงได้เรียบร้อยแล้ว พื้นที่ดังกล่าวกลับสู่ภาวะปกติ'
    : meta.advice;
  const statusDisplay = isResolved ? 'ควบคุมเพลิงสำเร็จ (ปลอดภัย)' : meta.label;

  const timeText = payload.timestamp
    ? new Date(payload.timestamp).toLocaleString('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('th-TH');

  return {
    type: 'flex',
    altText: isResolved
      ? `✅ ควบคุมเพลิงสำเร็จแล้ว: ${location}`
      : `🚨 ${title} - ${location} [${meta.label}]`,
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: headerColor,
        paddingAll: '14px',
        contents: [
          {
            type: 'text',
            text: headerTag,
            color: '#FFFFFF',
            weight: 'bold',
            size: 'xs',
          },
          {
            type: 'text',
            text: title,
            color: '#FFFFFF',
            weight: 'bold',
            size: 'md',
            wrap: true,
            margin: 'xs',
          },
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        paddingAll: '16px',
        contents: [
          {
            type: 'box',
            layout: 'baseline',
            spacing: 'sm',
            contents: [
              { type: 'text', text: 'สถานที่', color: '#64748B', size: 'xs', flex: 2 },
              { type: 'text', text: location, color: '#0F172A', size: 'sm', weight: 'bold', flex: 5, wrap: true },
            ],
          },
          {
            type: 'box',
            layout: 'baseline',
            spacing: 'sm',
            contents: [
              { type: 'text', text: isResolved ? 'สถานะ' : 'ความรุนแรง', color: '#64748B', size: 'xs', flex: 2 },
              { type: 'text', text: statusDisplay, color: headerColor, size: 'sm', weight: 'bold', flex: 5, wrap: true },
            ],
          },
          {
            type: 'box',
            layout: 'baseline',
            spacing: 'sm',
            contents: [
              { type: 'text', text: 'เวลา', color: '#64748B', size: 'xs', flex: 2 },
              { type: 'text', text: timeText, color: '#0F172A', size: 'xs', flex: 5, wrap: true },
            ],
          },
          { type: 'separator', margin: 'md' },
          {
            type: 'text',
            text: `รายละเอียด: ${description}`,
            size: 'xs',
            color: '#334155',
            wrap: true,
            margin: 'md',
          },
          {
            type: 'text',
            text: `ประกาศ: ${adviceText}`,
            size: 'xs',
            weight: 'bold',
            color: headerColor,
            wrap: true,
            margin: 'sm',
          },
        ],
      },
    },
  };
}

export async function sendLinePush(payload, config) {
  const token = (config?.channelAccessToken ?? '')
    .replace(/[\r\n\s"']/g, '')
    .trim();
  const targetId = (config?.targetId ?? '')
    .replace(/[\r\n\s"']/g, '')
    .trim();

  if (!token || !targetId) {
    return {
      ok: false,
      status: 500,
      error: 'ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN หรือ LINE_TARGET_ID ใน .env',
    };
  }

  const flexMessage = buildLineFlexMessage(payload);

  try {
    const response = await fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        to: targetId,
        messages: [flexMessage],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return {
        ok: false,
        status: response.status,
        error: `LINE API ตอบกลับสถานะ ${response.status}: ${detail}`,
      };
    }

    return { ok: true, status: 200 };
  } catch (err) {
    // ห้ามส่งข้อความ error ดิบที่อาจมี Authorization header กลับไปยัง Frontend
    const safeMsg =
      err instanceof Error && !err.message.includes('Bearer')
        ? err.message
        : 'ไม่สามารถส่งคำขอไปยัง LINE API ได้ (กรุณาตรวจสอบรูปแบบ Token)';
    return {
      ok: false,
      status: 500,
      error: safeMsg,
    };
  }
}
