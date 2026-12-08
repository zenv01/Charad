import React from 'react';
import { Building2, Flame, ShieldCheck } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';

/**
 * แถบสรุปสถานะอาคารในเมืองจำลอง (ใช้ประกอบในมุมมอง Dashboard)
 */
export const Sidebar: React.FC = () => {
  const { buildings, activeIncidents, setSelectedIncidentId } = useIncidents();

  return (
    <aside className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
      <div className="mb-3 flex items-center gap-2">
        <Building2 className="h-4 w-4 text-light-primary dark:text-dark-primary" />
        <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
          สถานะอาคารในเมือง (4 แห่ง)
        </h3>
      </div>

      <div className="space-y-2">
        {buildings.map((bld) => {
          const incident = activeIncidents.find((i) => i.buildingId === bld.id);
          const isBurning = Boolean(incident);

          return (
            <button
              key={bld.id}
              type="button"
              onClick={() => incident && setSelectedIncidentId(incident.id)}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                isBurning
                  ? 'border-light-error/60 bg-light-error-container/30 dark:border-dark-error/60 dark:bg-dark-error-container/30'
                  : 'border-light-outline-variant/60 bg-light-surface-container dark:border-dark-outline-variant/60 dark:bg-dark-surface-container'
              }`}
            >
              <div>
                <div className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {bld.name}
                </div>
                <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {bld.floors} ชั้น • {bld.englishName}
                </div>
              </div>
              {isBurning ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-light-error-container px-2 py-0.5 text-[10px] font-semibold text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container">
                  <Flame className="h-3 w-3" />
                  เกิดเหตุ
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-light-safe-container px-2 py-0.5 text-[10px] font-semibold text-light-on-safe-container dark:bg-dark-safe-container dark:text-dark-on-safe-container">
                  <ShieldCheck className="h-3 w-3" />
                  ปกติ
                </span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
