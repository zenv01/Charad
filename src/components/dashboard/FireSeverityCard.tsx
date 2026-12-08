import React from 'react';
import { AlertTriangle, CheckCircle2, Flame, MapPin, ShieldAlert } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import type { FireSeverity } from '../../types';

const SEVERITY_CONFIG: Record<
  FireSeverity,
  {
    label: string;
    badge: string;
    advice: string;
    containerClass: string;
    badgeClass: string;
    icon: React.ReactNode;
  }
> = {
  LOW: {
    label: 'ระดับต่ำ (Low)',
    badge: '🟢 เฝ้าระวัง',
    advice: 'ควันเล็กน้อย — เฝ้าระวัง ติดตามข่าวสารจากศูนย์บัญชาการอย่างใกล้ชิด',
    containerClass:
      'border-light-safe/40 bg-light-surface-container dark:border-dark-safe/40 dark:bg-dark-surface-container',
    badgeClass:
      'bg-light-safe-container text-light-on-safe-container dark:bg-dark-safe-container dark:text-dark-on-safe-container',
    icon: <ShieldAlert className="h-5 w-5 text-light-safe dark:text-dark-safe" />,
  },
  MODERATE: {
    label: 'ระดับปานกลาง (Moderate)',
    badge: '🟡 เตรียมพร้อม',
    advice: 'เพลิงไหม้บางส่วน — เตรียมพร้อมอพยพ หลีกเลี่ยงพื้นที่ใกล้เคียงและเปิดทางให้รถดับเพลิง',
    containerClass:
      'border-light-warning/50 bg-light-surface-container dark:border-dark-warning/50 dark:bg-dark-surface-container',
    badgeClass:
      'bg-light-warning-container text-light-on-warning-container dark:bg-dark-warning-container dark:text-dark-on-warning-container',
    icon: <AlertTriangle className="h-5 w-5 text-light-warning dark:text-dark-warning" />,
  },
  CRITICAL: {
    label: 'ระดับรุนแรง (Critical)',
    badge: '🔴 อพยพด่วน',
    advice: 'เพลิงลุกลามหนัก — ควรอพยพออกจากพื้นที่ทันที! ห้ามใช้ลิฟต์และมุ่งหน้าสู่จุดรวมพลที่ปลอดภัย',
    containerClass:
      'border-light-error bg-light-error-container/35 dark:border-dark-error dark:bg-dark-error-container/30',
    badgeClass:
      'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container',
    icon: <Flame className="h-5 w-5 text-light-error dark:text-dark-error animate-pulse" />,
  },
};

export const FireSeverityCard: React.FC = () => {
  const { selectedIncident, activeIncidents, buildings } = useIncidents();

  const targetIncident =
    selectedIncident && selectedIncident.status !== 'RESOLVED'
      ? selectedIncident
      : activeIncidents[0] ?? null;

  if (!targetIncident) {
    return (
      <div className="rounded-xl border border-light-safe/40 bg-light-surface-container p-5 dark:border-dark-safe/40 dark:bg-dark-surface-container">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-light-safe dark:text-dark-safe" />
            <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              การประเมินความรุนแรงและอพยพ
            </h3>
          </div>
          <span className="rounded-full bg-light-safe-container px-2.5 py-0.5 text-xs font-semibold text-light-on-safe-container dark:bg-dark-safe-container dark:text-dark-on-safe-container">
            🟢 สถานการณ์ปกติ
          </span>
        </div>
        <p className="mt-3 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          ขณะนี้ไม่พบเหตุเพลิงไหม้ที่กำลังดำเนินการในพื้นที่เมืองจำลอง ทุกอาคารอยู่ในภาวะปลอดภัย
        </p>
      </div>
    );
  }

  const cfg = SEVERITY_CONFIG[targetIncident.severity];
  const building = buildings.find((b) => b.id === targetIncident.buildingId);

  return (
    <div className={`rounded-xl border p-5 transition-colors ${cfg.containerClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {cfg.icon}
          <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            การประเมินความรุนแรงและคำแนะนำการอพยพ
          </h3>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.badgeClass}`}>
          {cfg.badge}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span className="font-mono font-medium text-light-on-surface dark:text-dark-on-surface">
          {targetIncident.id}
        </span>
        <span>•</span>
        <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
          {targetIncident.buildingName}
        </span>
        <span>•</span>
        <span>{cfg.label}</span>
      </div>

      <p
        className={`mt-3 font-headline text-lg font-semibold leading-snug ${
          targetIncident.severity === 'CRITICAL'
            ? 'text-light-error dark:text-dark-error'
            : 'text-light-on-surface dark:text-dark-on-surface'
        }`}
      >
        {cfg.advice}
      </p>

      {building && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/80 px-3 py-2 text-xs dark:border-dark-outline-variant/60 dark:bg-dark-surface-container-low/80">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-light-safe dark:text-dark-safe" />
          <div>
            <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
              จุดรวมพลที่ปลอดภัย:{' '}
            </span>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {building.assemblyPoint}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
