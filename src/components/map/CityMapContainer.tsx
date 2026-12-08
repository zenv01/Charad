import React, { useState } from 'react';
import { Box, Map as MapIcon } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { City3DView } from './City3DView';
import { City2DView } from './City2DView';

interface CityMapContainerProps {
  isDark: boolean;
}

export const CityMapContainer: React.FC<CityMapContainerProps> = ({ isDark }) => {
  const [viewMode, setViewMode] = useState<'3D' | '2D'>('3D');
  const {
    buildings,
    activeIncidents,
    selectedIncident,
    setSelectedIncidentId,
  } = useIncidents();

  const handleSelectBuilding = (buildingId: string) => {
    const match = activeIncidents.find((inc) => inc.buildingId === buildingId);
    if (match) {
      setSelectedIncidentId(match.id);
    }
  };

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
      {/* Map Header & Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant bg-light-surface-container-low px-4 py-3 dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
        <div>
          <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            แผนที่เมืองจำลองแบบ Real-time
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ติดตามตำแหน่งอาคาร จุดเกิดเหตุเพลิงไหม้ และเส้นทางรถดับเพลิง
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Legend */}
          <div className="hidden items-center gap-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
              เกิดเหตุเพลิงไหม้
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              สถานีดับเพลิง
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F66018]" />
              เส้นทางรถดับเพลิง
            </span>
          </div>

          {/* 3D / 2D Toggle */}
          <div
            className="inline-flex rounded-lg border border-light-outline-variant bg-light-surface-container-high p-0.5 dark:border-dark-outline-variant dark:bg-dark-surface-container-high"
            role="group"
            aria-label="สลับโหมดแผนที่ 3D และ 2D"
          >
            <button
              type="button"
              onClick={() => setViewMode('3D')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === '3D'
                  ? 'bg-light-primary-container text-light-on-primary-container shadow-sm dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              3D View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2D')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === '2D'
                  ? 'bg-light-primary-container text-light-on-primary-container shadow-sm dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              2D View
            </button>
          </div>
        </div>
      </div>

      {/* Map Viewport */}
      <div className="h-[400px] w-full sm:h-[440px]">
        {viewMode === '3D' ? (
          <City3DView
            buildings={buildings}
            activeIncidents={activeIncidents}
            selectedIncident={selectedIncident}
            onSelectBuilding={handleSelectBuilding}
            isDark={isDark}
          />
        ) : (
          <City2DView
            buildings={buildings}
            activeIncidents={activeIncidents}
            selectedIncident={selectedIncident}
            onSelectBuilding={handleSelectBuilding}
            isDark={isDark}
          />
        )}
      </div>
    </section>
  );
};
