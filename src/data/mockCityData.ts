import type {
  Building,
  Coordinates2D,
  Coordinates3D,
  Incident,
  RoadSegment,
  TrafficStatus,
} from '../types';

export const MAP_2D_WIDTH = 1024;
export const MAP_2D_HEIGHT = 680;
export const MAP_3D_WIDTH = 30;
export const MAP_3D_DEPTH = 20;

export const FIRE_STATION_ID = 'BLD-01';

interface BuildingSpecInput {
  id: string;
  name: string;
  englishName: string;
  type: Building['type'];
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  floors: number;
  color: string;
  assemblyPoint: string;
}

function createBuildingFromPercent(spec: BuildingSpecInput): Building {
  const height3D = Number((spec.floors * 0.72).toFixed(2));
  const width3D = Number(((spec.wPct / 100) * MAP_3D_WIDTH).toFixed(2));
  const depth3D = Number(((spec.hPct / 100) * MAP_3D_DEPTH).toFixed(2));

  const x3D = Number((((spec.xPct / 100) - 0.5) * MAP_3D_WIDTH).toFixed(2));
  const z3D = Number((((spec.yPct / 100) - 0.5) * MAP_3D_DEPTH).toFixed(2));

  return {
    id: spec.id,
    name: spec.name,
    englishName: spec.englishName,
    type: spec.type,
    position3D: [x3D, Number((height3D / 2).toFixed(2)), z3D],
    size3D: [width3D, height3D, depth3D],
    position2D: {
      x: Math.round((spec.xPct / 100) * MAP_2D_WIDTH),
      y: Math.round((spec.yPct / 100) * MAP_2D_HEIGHT),
    },
    size2D: [
      Math.round((spec.wPct / 100) * MAP_2D_WIDTH),
      Math.round((spec.hPct / 100) * MAP_2D_HEIGHT),
    ],
    color: spec.color,
    floors: spec.floors,
    assemblyPoint: spec.assemblyPoint,
  };
}

function createRoadFromPercent(
  id: string,
  fromBuildingId: string,
  toBuildingId: string,
  percentPoints: [number, number][]
): RoadSegment {
  const points2D: Coordinates2D[] = percentPoints.map(([xPct, yPct]) => ({
    x: Math.round((xPct / 100) * MAP_2D_WIDTH),
    y: Math.round((yPct / 100) * MAP_2D_HEIGHT),
  }));

  const points3D: Coordinates3D[] = percentPoints.map(([xPct, yPct]) => [
    Number((((xPct / 100) - 0.5) * MAP_3D_WIDTH).toFixed(2)),
    0.06,
    Number((((yPct / 100) - 0.5) * MAP_3D_DEPTH).toFixed(2)),
  ]);

  return {
    id,
    fromBuildingId,
    toBuildingId,
    points2D,
    points3D,
  };
}

export const MOCK_BUILDINGS: Building[] = [
  createBuildingFromPercent({
    id: 'BLD-01',
    name: 'สถานีดับเพลิงกลาง',
    englishName: 'Central Fire Station',
    type: 'FIRE_STATION',
    xPct: 12,
    yPct: 22,
    wPct: 13,
    hPct: 19,
    floors: 2,
    color: '#1D4ED8',
    assemblyPoint: 'ลานจอดรถหน้าสถานีดับเพลิงกลาง',
  }),
  createBuildingFromPercent({
    id: 'BLD-02',
    name: 'อาคาร A (โซนเหนือกลาง)',
    englishName: 'Building A (North Central)',
    type: 'ACADEMIC',
    xPct: 55,
    yPct: 19,
    wPct: 11,
    hPct: 25,
    floors: 4,
    color: '#64748B',
    assemblyPoint: 'ลานสวนสาธารณะด้านตะวันตก (จุดรวมพล A)',
  }),
  createBuildingFromPercent({
    id: 'BLD-03',
    name: 'อาคาร B (โซนเหนือขวา 1)',
    englishName: 'Building B (North East 1)',
    type: 'COMMERCIAL',
    xPct: 68,
    yPct: 13,
    wPct: 8,
    hPct: 13,
    floors: 2,
    color: '#64748B',
    assemblyPoint: 'ลานทางเดินสวนสาธารณะฝั่งเหนือ (จุดรวมพล B)',
  }),
  createBuildingFromPercent({
    id: 'BLD-04',
    name: 'อาคาร C (โซนเหนือขวา 2)',
    englishName: 'Building C (North East 2)',
    type: 'COMMERCIAL',
    xPct: 78,
    yPct: 12,
    wPct: 6,
    hPct: 16,
    floors: 3,
    color: '#64748B',
    assemblyPoint: 'ลานกว้างฝั่งตะวันออก (จุดรวมพล C)',
  }),
  createBuildingFromPercent({
    id: 'BLD-05',
    name: 'อาคาร D (โซนใต้ซ้าย)',
    englishName: 'Building D (South West)',
    type: 'DORMITORY',
    xPct: 30,
    yPct: 88,
    wPct: 14,
    hPct: 15,
    floors: 3,
    color: '#64748B',
    assemblyPoint: 'สวนหย่อมวงรีด้านทิศเหนือ (จุดรวมพล D)',
  }),
  createBuildingFromPercent({
    id: 'BLD-06',
    name: 'อาคาร E (โซนใต้กลาง)',
    englishName: 'Building E (South Central)',
    type: 'ACADEMIC',
    xPct: 44,
    yPct: 87,
    wPct: 6,
    hPct: 16,
    floors: 2,
    color: '#64748B',
    assemblyPoint: 'ลานพักผ่อนสวนกลาง (จุดรวมพล E)',
  }),
  createBuildingFromPercent({
    id: 'BLD-07',
    name: 'อาคาร F (โซนใต้ขวา)',
    englishName: 'Building F (South East)',
    type: 'DORMITORY',
    xPct: 55,
    yPct: 80,
    wPct: 10,
    hPct: 31,
    floors: 5,
    color: '#64748B',
    assemblyPoint: 'ลานน้ำพุสวนสาธารณะฝั่งตะวันออก (จุดรวมพล F)',
  }),
];

// เส้นทางเดินรถดับเพลิงจากสถานีดับเพลิงกลาง (BLD-01) ตามแนวถนนหลักของผังเมือง (y ≈ 46%)
export const MOCK_ROADS: RoadSegment[] = [
  createRoadFromPercent('road-bld01-bld02', 'BLD-01', 'BLD-02', [
    [12, 32],
    [12.5, 46],
    [55, 46],
    [55, 32],
  ]),
  createRoadFromPercent('road-bld01-bld03', 'BLD-01', 'BLD-03', [
    [12, 32],
    [12.5, 46],
    [68, 46],
    [68, 21],
  ]),
  createRoadFromPercent('road-bld01-bld04', 'BLD-01', 'BLD-04', [
    [12, 32],
    [12.5, 46],
    [78, 46],
    [78, 21],
  ]),
  createRoadFromPercent('road-bld01-bld05', 'BLD-01', 'BLD-05', [
    [12, 32],
    [12.5, 46],
    [30, 46],
    [30, 80],
  ]),
  createRoadFromPercent('road-bld01-bld06', 'BLD-01', 'BLD-06', [
    [12, 32],
    [12.5, 46],
    [44, 46],
    [44, 79],
  ]),
  createRoadFromPercent('road-bld01-bld07', 'BLD-01', 'BLD-07', [
    [12, 32],
    [12.5, 46],
    [55, 46],
    [55, 65],
  ]),
];

export function calculateTrafficAndEta(buildingId: string): {
  trafficStatus: TrafficStatus;
  etaMinutesRange: [number, number];
  distanceKm: number;
} {
  const trafficOptions: TrafficStatus[] = ['LOW', 'MODERATE', 'HEAVY'];
  const trafficStatus =
    trafficOptions[Math.floor(Math.random() * trafficOptions.length)];

  const distanceMap: Record<string, number> = {
    'BLD-01': 0.1,
    'BLD-02': 1.4,
    'BLD-03': 1.8,
    'BLD-04': 2.2,
    'BLD-05': 1.2,
    'BLD-06': 1.6,
    'BLD-07': 2.0,
  };
  const distanceKm = distanceMap[buildingId] ?? 1.6;

  let etaMinutesRange: [number, number] = [3, 5];
  if (trafficStatus === 'MODERATE') {
    etaMinutesRange = [6, 10];
  } else if (trafficStatus === 'HEAVY') {
    etaMinutesRange = [12, 18];
  }

  return { trafficStatus, etaMinutesRange, distanceKm };
}

export const INITIAL_INCIDENTS: Incident[] = [];
