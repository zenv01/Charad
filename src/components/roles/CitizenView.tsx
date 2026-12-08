import React, { useState } from 'react';
import { Siren } from 'lucide-react';
import { CityMapContainer } from '../map/CityMapContainer';
import { FireSeverityCard } from '../dashboard/FireSeverityCard';
import { EtaTrafficCard } from '../dashboard/EtaTrafficCard';
import { IncidentList } from '../dashboard/IncidentList';
import { SensorTelemetryCard } from '../dashboard/SensorTelemetryCard';
import { Sidebar } from '../layout/Sidebar';
import { ReportFireModal } from '../forms/ReportFireModal';

interface CitizenViewProps {
  isDark: boolean;
}

export const CitizenView: React.FC<CitizenViewProps> = ({ isDark }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Hero / Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low px-5 py-4 dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
        <div>
          <h1 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
            ศูนย์ติดตามสถานการณ์และแจ้งเหตุสำหรับประชาชน
          </h1>
          <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ตรวจสอบจุดเกิดเหตุเพลิงไหม้แบบ Real-time คำแนะนำการอพยพ และเวลาที่รถดับเพลิงจะมาถึง
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2.5 rounded-xl bg-light-error px-5 py-3 font-title text-sm font-bold text-light-on-error shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] dark:bg-dark-error dark:text-dark-on-error"
        >
          <Siren className="h-5 w-5 animate-pulse" />
          🚨 แจ้งเหตุไฟไหม้
        </button>
      </div>

      {/* Main Grid: Map + Dashboard Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3D/2D Map + Incident List */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <CityMapContainer isDark={isDark} />
          <IncidentList />
        </div>

        {/* Right: Severity + ETA + Sensor Telemetry + Building Status */}
        <div className="space-y-6 lg:col-span-5 xl:col-span-4">
          <FireSeverityCard />
          <EtaTrafficCard />
          <SensorTelemetryCard />
          <Sidebar />
        </div>
      </div>

      <ReportFireModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
