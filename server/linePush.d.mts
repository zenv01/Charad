export interface LinePushPayload {
  incidentId?: string;
  title?: string;
  eventType?: 'ALERT' | 'RESOLVED';
  location?: string;
  severity?: 'LOW' | 'MODERATE' | 'CRITICAL';
  description?: string;
  timestamp?: string;
}

export interface LinePushConfig {
  channelAccessToken?: string;
  targetId?: string;
}

export interface LinePushResult {
  ok: boolean;
  status: number;
  error?: string;
}

export function buildLineFlexMessage(payload: LinePushPayload): Record<string, unknown>;

export function sendLinePush(
  payload: LinePushPayload,
  config: LinePushConfig
): Promise<LinePushResult>;
