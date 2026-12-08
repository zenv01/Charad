import type { Building, Incident, RoadSegment, TrafficStatus } from '../types';

export const MOCK_BUILDINGS: Building[] = [
  {
    id: 'bld-fire-station',
    name: 'สถานีดับเพลิงกลาง',
    englishName: 'Central Fire Station',
    type: 'FIRE_STATION',
    position3D: [-8, 1.2, 6],
    size3D: [4.2, 2.4, 3.4],
    position2D: { x: 140, y: 380 },
    size2D: [110, 76],
    color: '#2563EB',
    floors: 2,
    assemblyPoint: 'ลานจอดรถหน้าสถานีดับเพลิงกลาง',
  },
  {
    id: 'bld-academic-1',
    name: 'อาคารเรียนรวม 1',
    englishName: 'Academic Building 1',
    type: 'ACADEMIC',
    position3D: [-6, 2.2, -5],
    size3D: [4.6, 4.4, 3.6],
    position2D: { x: 170, y: 120 },
    size2D: [120, 82],
    color: '#475569',
    floors: 5,
    assemblyPoint: 'ลานอเนกประสงค์ฝั่งตะวันตก (จุดรวมพล A)',
  },
  {
    id: 'bld-dorm-a',
    name: 'หอพักนักศึกษา A',
    englishName: 'Student Dormitory A',
    type: 'DORMITORY',
    position3D: [7, 2.8, -5],
    size3D: [3.8, 5.6, 3.8],
    position2D: { x: 610, y: 125 },
    size2D: [108, 86],
    color: '#64748B',
    floors: 7,
    assemblyPoint: 'สนามกีฬาหญ้าเทียมด้านทิศเหนือ (จุดรวมพล B)',
  },
  {
    id: 'bld-community-mall',
    name: 'ศูนย์การค้าชุมชน',
    englishName: 'Community Mall',
    type: 'COMMERCIAL',
    position3D: [7, 1.6, 6],
    size3D: [5.0, 3.2, 4.2],
    position2D: { x: 600, y: 375 },
    size2D: [130, 90],
    color: '#334155',
    floors: 3,
    assemblyPoint: 'ลานน้ำพุหน้าศูนย์การค้า (จุดรวมพล C)',
  },
];

// ถนนเชื่อมระหว่างอาคารทั้ง 4 แห่ง (รวมถึงจุดตัดกลางเมืองที่ (0, 0) / (385, 250))
export const MOCK_ROADS: RoadSegment[] = [
  {
    id: 'road-station-academic',
    fromBuildingId: 'bld-fire-station',
    toBuildingId: 'bld-academic-1',
    points2D: [
      { x: 140, y: 380 },
      { x: 140, y: 250 },
      { x: 170, y: 250 },
      { x: 170, y: 120 },
    ],
    points3D: [
      [-8, 0.05, 6],
      [-8, 0.05, 0.5],
      [-6, 0.05, 0.5],
      [-6, 0.05, -5],
    ],
  },
  {
    id: 'road-station-mall',
    fromBuildingId: 'bld-fire-station',
    toBuildingId: 'bld-community-mall',
    points2D: [
      { x: 140, y: 380 },
      { x: 385, y: 380 },
      { x: 600, y: 375 },
    ],
    points3D: [
      [-8, 0.05, 6],
      [0, 0.05, 6],
      [7, 0.05, 6],
    ],
  },
  {
    id: 'road-station-dorm',
    fromBuildingId: 'bld-fire-station',
    toBuildingId: 'bld-dorm-a',
    points2D: [
      { x: 140, y: 380 },
      { x: 140, y: 250 },
      { x: 610, y: 250 },
      { x: 610, y: 125 },
    ],
    points3D: [
      [-8, 0.05, 6],
      [-8, 0.05, 0.5],
      [7, 0.05, 0.5],
      [7, 0.05, -5],
    ],
  },
  {
    id: 'road-academic-dorm',
    fromBuildingId: 'bld-academic-1',
    toBuildingId: 'bld-dorm-a',
    points2D: [
      { x: 170, y: 120 },
      { x: 385, y: 120 },
      { x: 610, y: 125 },
    ],
    points3D: [
      [-6, 0.05, -5],
      [0, 0.05, -5],
      [7, 0.05, -5],
    ],
  },
  {
    id: 'road-dorm-mall',
    fromBuildingId: 'bld-dorm-a',
    toBuildingId: 'bld-community-mall',
    points2D: [
      { x: 610, y: 125 },
      { x: 610, y: 250 },
      { x: 600, y: 250 },
      { x: 600, y: 375 },
    ],
    points3D: [
      [7, 0.05, -5],
      [7, 0.05, 0.5],
      [7, 0.05, 6],
    ],
  },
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
    'bld-fire-station': 0.1,
    'bld-academic-1': 1.4,
    'bld-community-mall': 2.1,
    'bld-dorm-a': 2.8,
  };
  const distanceKm = distanceMap[buildingId] ?? 1.8;

  let etaMinutesRange: [number, number] = [3, 5];
  if (trafficStatus === 'MODERATE') {
    etaMinutesRange = [6, 10];
  } else if (trafficStatus === 'HEAVY') {
    etaMinutesRange = [12, 18];
  }

  return { trafficStatus, etaMinutesRange, distanceKm };
}

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'INC-2026-041',
    buildingId: 'bld-academic-1',
    buildingName: 'อาคารเรียนรวม 1',
    severity: 'MODERATE',
    description: 'ตรวจพบกลุ่มควันและกลิ่นไหม้บริเวณห้องปฏิบัติการชั้น 3',
    reporterName: 'สมชาย ใจดี (รปภ.)',
    reporterPhone: '081-234-5678',
    status: 'DISPATCHED',
    trafficStatus: 'MODERATE',
    etaMinutesRange: [6, 10],
    distanceKm: 1.4,
    createdAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
  },
];
