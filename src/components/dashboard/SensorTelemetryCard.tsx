import React from 'react';
import { Activity, Flame, Thermometer, Wind } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';

export const SensorTelemetryCard: React.FC = () => {
  const { buildings, sensorReadings, firebaseStatus } = useIncidents();
  const monitoredBuildings = buildings.filter((b) => b.type !== 'FIRE_STATION');
  const readingsList = monitoredBuildings.map((b) => ({
    building: b,
    reading: sensorReadings[b.id],
  }));

  const hasLiveData = readingsList.some((item) => Boolean(item.reading));

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container p-5 dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-light-primary dark:text-dark-primary" />
          <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            ค่า Sensor แบบ Real-time (Firebase)
          </h3>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            firebaseStatus === 'connected'
              ? 'bg-light-safe-container text-light-on-safe-container dark:bg-dark-safe-container dark:text-dark-on-safe-container'
              : firebaseStatus === 'standby'
              ? 'bg-light-surface-container-high text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant'
              : 'bg-light-warning-container text-light-on-warning-container dark:bg-dark-warning-container dark:text-dark-on-warning-container'
          }`}
        >
          {firebaseStatus === 'connected'
            ? '● รับข้อมูลสดจาก Firebase'
            : firebaseStatus === 'standby'
            ? '○ เชื่อมต่อแล้ว (รอข้อมูล Sensor)'
            : '✕ ยังไม่พบค่า Firebase'}
        </span>
      </div>

      {!hasLiveData ? (
        <p className="mt-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          ระบบเชื่อมต่อ Firebase Project (<span className="font-mono">charad-dbede</span>) แล้ว
          กำลังรอข้อมูลจากบอร์ด Sensor ที่โหนด <span className="font-mono">/sensors</span>
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {readingsList.map(({ building, reading }) => (
            <div
              key={building.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low px-3 py-2 text-xs dark:border-dark-outline-variant/60 dark:bg-dark-surface-container-low"
            >
              <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                {building.name}
              </span>
              {reading ? (
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Thermometer className="h-3.5 w-3.5 text-orange-400" />
                    {reading.temperature.toFixed(1)}°C
                  </span>
                  <span className="inline-flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Wind className="h-3.5 w-3.5 text-sky-400" />
                    {reading.smoke} ppm
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      reading.flame
                        ? 'text-light-error dark:text-dark-error'
                        : 'text-light-safe dark:text-dark-safe'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    {reading.flame ? 'พบเปลวไฟ!' : 'ปกติ'}
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ไม่มีสัญญาณ
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
