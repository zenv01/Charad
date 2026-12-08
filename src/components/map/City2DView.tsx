import React from 'react';
import type { Building, Incident } from '../../types';
import { MOCK_ROADS } from '../../data/mockCityData';
// Placeholder สำหรับโหลดภาพแผนที่ 2D ความละเอียดสูงในอนาคต
import { loadExternal2DMap } from '../../services/modelLoaderService';

interface City2DViewProps {
  buildings: Building[];
  activeIncidents: Incident[];
  selectedIncident: Incident | null;
  onSelectBuilding?: (buildingId: string) => void;
  isDark: boolean;
}

export const City2DView: React.FC<City2DViewProps> = ({
  buildings,
  activeIncidents,
  selectedIncident,
  onSelectBuilding,
  isDark,
}) => {
  void loadExternal2DMap;

  const activeRouteRoad = selectedIncident
    ? MOCK_ROADS.find(
        (r) =>
          r.fromBuildingId === 'bld-fire-station' &&
          r.toBuildingId === selectedIncident.buildingId
      )
    : undefined;

  const enRouteIncident = activeIncidents.find((i) => i.status === 'EN_ROUTE');
  const enRouteRoad = enRouteIncident
    ? MOCK_ROADS.find(
        (r) =>
          r.fromBuildingId === 'bld-fire-station' &&
          r.toBuildingId === enRouteIncident.buildingId
      )
    : undefined;

  const routePathD = (points: { x: number; y: number }[]) =>
    points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="relative flex h-full w-full min-h-[380px] items-center justify-center overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full max-h-[460px] select-none"
        role="img"
        aria-label="แผนที่เมืองจำลอง 2 มิติ มุมมองด้านบน"
      >
        <defs>
          <pattern
            id="grid-2d"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={isDark ? '#102A45' : '#DCE9FF'}
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* พื้นหลังตารางแผนที่ */}
        <rect width="800" height="500" fill="url(#grid-2d)" />

        {/* ถนนพื้นฐานทุกสาย */}
        {MOCK_ROADS.map((road) => (
          <path
            key={road.id}
            d={routePathD(road.points2D)}
            fill="none"
            stroke={isDark ? '#1E334D' : '#CBD5E1'}
            strokeWidth="20"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* เส้นประกลางถนน */}
        {MOCK_ROADS.map((road) => (
          <path
            key={`${road.id}-center`}
            d={routePathD(road.points2D)}
            fill="none"
            stroke={isDark ? '#334E6E' : '#F8FAFC'}
            strokeWidth="2"
            strokeDasharray="8 8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* เส้นทางรถดับเพลิงไปยังอาคารที่เลือก */}
        {activeRouteRoad && selectedIncident?.status !== 'RESOLVED' && (
          <path
            d={routePathD(activeRouteRoad.points2D)}
            fill="none"
            stroke="#F66018"
            strokeWidth="6"
            strokeDasharray="12 8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-pulse"
          />
        )}

        {/* แสดงจุดรถดับเพลิงกำลังเดินทาง */}
        {enRouteRoad && (
          <g>
            <circle r="11" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5">
              <animateMotion
                dur="4s"
                repeatCount="indefinite"
                path={routePathD(enRouteRoad.points2D)}
              />
            </circle>
            <text
              textAnchor="middle"
              dy="4"
              fontSize="11"
              fill="#FFFFFF"
            >
              🚒
              <animateMotion
                dur="4s"
                repeatCount="indefinite"
                path={routePathD(enRouteRoad.points2D)}
              />
            </text>
          </g>
        )}

        {/* อาคารทั้ง 4 หลัง */}
        {buildings.map((bld) => {
          const incident = activeIncidents.find((i) => i.buildingId === bld.id);
          const isBurning = Boolean(incident && incident.status !== 'RESOLVED');
          const isSelected = selectedIncident?.buildingId === bld.id;
          const [bw, bh] = bld.size2D;
          const x = bld.position2D.x - bw / 2;
          const y = bld.position2D.y - bh / 2;

          const fillColor = isBurning
            ? '#93000B'
            : bld.type === 'FIRE_STATION'
            ? '#004AC6'
            : isDark
            ? '#1B2B3F'
            : '#E5EEFF';

          const strokeColor = isBurning
            ? '#FFB4AB'
            : isSelected
            ? '#FFB599'
            : bld.type === 'FIRE_STATION'
            ? '#B4C5FF'
            : isDark
            ? '#434655'
            : '#737686';

          return (
            <g
              key={bld.id}
              onClick={() => onSelectBuilding?.(bld.id)}
              className="cursor-pointer transition-opacity hover:opacity-90"
            >
              {/* วงกะพริบแจ้งเตือนไฟไหม้ */}
              {isBurning && (
                <circle
                  cx={bld.position2D.x}
                  cy={bld.position2D.y}
                  r="58"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="3"
                  opacity="0.7"
                >
                  <animate
                    attributeName="r"
                    from="42"
                    to="82"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.85"
                    to="0"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              {/* ตัวอาคาร */}
              <rect
                x={x}
                y={y}
                width={bw}
                height={bh}
                rx="10"
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={isSelected || isBurning ? 3 : 1.5}
              />

              {/* ไอคอน */}
              <text
                x={bld.position2D.x}
                y={bld.position2D.y - 6}
                textAnchor="middle"
                fontSize="20"
              >
                {isBurning
                  ? '🔥'
                  : bld.type === 'FIRE_STATION'
                  ? '🚒'
                  : '🏢'}
              </text>

              {/* ชื่ออาคาร */}
              <text
                x={bld.position2D.x}
                y={bld.position2D.y + 18}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={
                  isBurning || bld.type === 'FIRE_STATION'
                    ? '#FFFFFF'
                    : isDark
                    ? '#D3E4FE'
                    : '#0B1C30'
                }
              >
                {bld.name}
              </text>

              {/* แสดงจุดรวมพลกรณีไฟไหม้รุนแรง */}
              {isBurning && incident?.severity === 'CRITICAL' && (
                <g transform={`translate(${bld.position2D.x}, ${y - 16})`}>
                  <rect
                    x="-62"
                    y="-12"
                    width="124"
                    height="22"
                    rx="11"
                    fill="#006E2D"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#FFFFFF"
                  >
                    จุดรวมพลปลอดภัย
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-light-outline-variant/60 bg-light-surface-container-low/85 px-2.5 py-1 text-[11px] font-medium text-light-on-surface-variant backdrop-blur dark:border-dark-outline-variant/60 dark:bg-dark-surface-container-low/85 dark:text-dark-on-surface-variant">
        มุมมองผังเมือง 2D (Top-Down) • เส้นประสีส้มแสดงเส้นทางรถดับเพลิงจากสถานีกลาง
      </div>
    </div>
  );
};
