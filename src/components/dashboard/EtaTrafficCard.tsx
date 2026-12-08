import React from 'react';
import { Clock, Navigation, TrafficCone, Truck } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import type { TrafficStatus } from '../../types';

const TRAFFIC_CONFIG: Record<
  TrafficStatus,
  { label: string; badgeClass: string; desc: string }
> = {
  LOW: {
    label: 'การจราจรคล่องตัว (Low Traffic)',
    badgeClass:
      'bg-light-safe-container text-light-on-safe-container dark:bg-dark-safe-container dark:text-dark-on-safe-container',
    desc: 'เส้นทางเปิดโล่ง รถดับเพลิงสามารถทำความเร็วได้เต็มที่',
  },
  MODERATE: {
    label: 'การจราจรหนาแน่นปานกลาง (Moderate Traffic)',
    badgeClass:
      'bg-light-warning-container text-light-on-warning-container dark:bg-dark-warning-container dark:text-dark-on-warning-container',
    desc: 'มีรถชะลอตัวบริเวณทางแยกหลัก แนะนำหลีกเลี่ยงเส้นทาง',
  },
  HEAVY: {
    label: 'การจราจรติดขัดหนัก (Heavy Traffic)',
    badgeClass:
      'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container',
    desc: 'โปรดเปิดทางให้รถฉุกเฉินและหลีกเลี่ยงถนนสายหลักโดยรอบ',
  },
};

export const EtaTrafficCard: React.FC = () => {
  const { selectedIncident, activeIncidents } = useIncidents();

  const targetIncident =
    selectedIncident && selectedIncident.status !== 'RESOLVED'
      ? selectedIncident
      : activeIncidents[0] ?? null;

  if (!targetIncident) {
    return (
      <div className="rounded-xl border border-light-outline-variant bg-light-surface-container p-5 dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="flex items-center gap-2.5">
          <Truck className="h-5 w-5 text-light-primary dark:text-dark-primary" />
          <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            เวลาถึงของรถดับเพลิง & การจราจร
          </h3>
        </div>
        <p className="mt-3 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          หน่วยดับเพลิงประจำการอยู่ที่สถานีดับเพลิงกลาง พร้อมออกปฏิบัติการทันทีเมื่อได้รับแจ้งเหตุ
        </p>
      </div>
    );
  }

  const trafficCfg = TRAFFIC_CONFIG[targetIncident.trafficStatus];
  const [minEta, maxEta] = targetIncident.etaMinutesRange;
  const isEnRoute = targetIncident.status === 'EN_ROUTE';

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container p-5 dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-light-primary dark:text-dark-primary" />
          <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            คาดการณ์เวลาถึง (ETA) & การจราจร
          </h3>
        </div>

        {isEnRoute && (
          <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-container px-2.5 py-0.5 text-xs font-semibold text-light-on-primary-container animate-pulse dark:bg-dark-primary-container dark:text-dark-on-primary-container">
            <Truck className="h-3.5 w-3.5" />
            กำลังเดินทาง
          </span>
        )}
      </div>

      {/* ETA Display */}
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div>
          <div className="font-display text-4xl font-bold leading-none tracking-tight text-light-on-surface tabular-nums dark:text-dark-on-surface">
            {minEta}–{maxEta}{' '}
            <span className="text-lg font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              นาที
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Navigation className="h-3.5 w-3.5 text-light-secondary dark:text-dark-secondary" />
            <span>
              จากสถานีดับเพลิงกลาง → {targetIncident.buildingName} (
              <span className="font-mono font-medium">{targetIncident.distanceKm} กม.</span>)
            </span>
          </div>
        </div>
      </div>

      {/* Traffic Status */}
      <div className="mt-4 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low p-3 dark:border-dark-outline-variant/60 dark:bg-dark-surface-container-low">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
            <TrafficCone className="h-4 w-4 text-light-warning dark:text-dark-warning" />
            สภาพจราจรปัจจุบัน
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${trafficCfg.badgeClass}`}>
            {trafficCfg.label}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {trafficCfg.desc}
        </p>
      </div>
    </div>
  );
};
