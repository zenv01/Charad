import React from 'react';
import { Flame, Radio } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import type { FireSeverity, IncidentStatus } from '../../types';

const STATUS_LABEL: Record<IncidentStatus, string> = {
  PENDING: 'รอรับเรื่อง',
  DISPATCHED: 'ส่งต่อหน่วยดับเพลิง',
  ACKNOWLEDGED: 'รับทราบเหตุแล้ว',
  EN_ROUTE: 'รถดับเพลิงกำลังเดินทาง',
  RESOLVED: 'ควบคุมเพลิงสำเร็จ',
};

const SEVERITY_BADGE: Record<FireSeverity, string> = {
  LOW: 'bg-light-safe-container text-light-on-safe-container dark:bg-dark-safe-container dark:text-dark-on-safe-container',
  MODERATE:
    'bg-light-warning-container text-light-on-warning-container dark:bg-dark-warning-container dark:text-dark-on-warning-container',
  CRITICAL:
    'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container',
};

export const IncidentList: React.FC = () => {
  const { incidents, selectedIncidentId, setSelectedIncidentId } = useIncidents();

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <div className="flex items-center justify-between border-b border-light-outline-variant bg-light-surface-container-low px-4 py-3 dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-light-error dark:text-dark-error animate-pulse" />
          <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
            รายการเหตุการณ์ไฟไหม้ ({incidents.length})
          </h3>
        </div>
        <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          คลิกเพื่อดูบนแผนที่
        </span>
      </div>

      <div className="max-h-[260px] divide-y divide-light-outline-variant/60 overflow-y-auto dark:divide-dark-outline-variant/60">
        {incidents.length === 0 ? (
          <div className="p-6 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ยังไม่มีรายการแจ้งเหตุในระบบ
          </div>
        ) : (
          incidents.map((inc) => {
            const isSelected = inc.id === selectedIncidentId;
            const timeStr = new Date(inc.createdAt).toLocaleTimeString('th-TH', {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <button
                key={inc.id}
                type="button"
                onClick={() => setSelectedIncidentId(inc.id)}
                className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-light-surface-container-highest/60 dark:hover:bg-dark-surface-container-highest/60 ${
                  isSelected
                    ? 'bg-light-surface-container-high/80 dark:bg-dark-surface-container-high/80'
                    : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Flame
                      className={`h-4 w-4 shrink-0 ${
                        inc.status === 'RESOLVED'
                          ? 'text-light-safe dark:text-dark-safe'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    />
                    <span className="truncate font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {inc.buildingName}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        SEVERITY_BADGE[inc.severity]
                      }`}
                    >
                      {inc.severity}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {inc.description}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-mono">{inc.id}</span>
                    <span>•</span>
                    <span>{timeStr} น.</span>
                    <span>•</span>
                    <span className="font-medium text-light-primary dark:text-dark-primary">
                      {STATUS_LABEL[inc.status]}
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
