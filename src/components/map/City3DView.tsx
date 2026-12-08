import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Building, FireSeverity, Incident, RoadSegment } from '../../types';
import { MOCK_ROADS } from '../../data/mockCityData';
// Placeholder สำหรับโหลดโมเดล .glb/.gltf ในอนาคต
import { loadExternalModel } from '../../services/modelLoaderService';

interface City3DViewProps {
  buildings: Building[];
  activeIncidents: Incident[];
  selectedIncident: Incident | null;
  onSelectBuilding?: (buildingId: string) => void;
  isDark: boolean;
}

/**
 * อนุภาคไฟและควันจำลองเหนืออาคารที่เกิดเหตุ
 */
const FireSmokeParticles: React.FC<{
  position: [number, number, number];
  severity: FireSeverity;
}> = ({ position, severity }) => {
  const groupRef = useRef<THREE.Group>(null);
  const particleCount = severity === 'CRITICAL' ? 10 : severity === 'MODERATE' ? 6 : 4;

  const seeds = useMemo(
    () =>
      Array.from({ length: particleCount }, (_, i) => ({
        offsetX: Math.sin(i * 1.7) * 0.65,
        offsetZ: Math.cos(i * 2.1) * 0.65,
        speed: 1.4 + (i % 3) * 0.45,
        phase: i * 0.7,
        isFlame: i % 2 === 0,
      })),
    [particleCount]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const s = seeds[idx];
      if (!s) return;
      const cycle = ((t * s.speed + s.phase) % 2.4) / 2.4; // 0..1
      child.position.y = cycle * (severity === 'CRITICAL' ? 3.2 : 2.2);
      child.position.x = s.offsetX * (1 + cycle * 0.5);
      child.position.z = s.offsetZ * (1 + cycle * 0.5);
      const scale = s.isFlame ? (1 - cycle) * 0.55 + 0.15 : 0.25 + cycle * 0.65;
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {seeds.map((s, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[0.45, 10, 10]} />
          <meshStandardMaterial
            color={s.isFlame ? (severity === 'CRITICAL' ? '#FF2A1F' : '#F97316') : '#64748B'}
            emissive={s.isFlame ? '#EA580C' : '#000000'}
            emissiveIntensity={s.isFlame ? 1.6 : 0}
            transparent
            opacity={s.isFlame ? 0.9 : 0.55}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * โมเดลอาคาร 3D (BoxGeometry) พร้อมรองรับการเปลี่ยนเป็น .glb ในอนาคตผ่าน loadExternalModel()
 */
const BuildingMesh: React.FC<{
  building: Building;
  incident?: Incident;
  isSelected: boolean;
  onSelect?: (buildingId: string) => void;
  isDark: boolean;
}> = ({ building, incident, isSelected, onSelect, isDark }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [w, h, d] = building.size3D;
  const [px, py, pz] = building.position3D;
  const isBurning = Boolean(incident && incident.status !== 'RESOLVED');

  // ตัวอย่างการเรียก Placeholder หากต้องการโหลด .glb ในอนาคต:
  // void loadExternalModel({ buildingId: building.id, modelUrl: `/models/${building.id}.glb` });
  void loadExternalModel;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    if (isBurning) {
      const pulse = (Math.sin(clock.getElapsedTime() * 6) + 1) / 2;
      mat.emissive.set(
        incident?.severity === 'CRITICAL' ? '#DC2626' : '#EA580C'
      );
      mat.emissiveIntensity = 0.25 + pulse * 0.75;
    } else if (building.type === 'FIRE_STATION') {
      mat.emissive.set('#1D4ED8');
      mat.emissiveIntensity = 0.25;
    } else {
      mat.emissive.set('#000000');
      mat.emissiveIntensity = 0;
    }
  });

  const baseColor = isBurning
    ? '#B91C1C'
    : building.type === 'FIRE_STATION'
    ? '#2563EB'
    : isDark
    ? '#334155'
    : '#64748B';

  return (
    <group position={[px, py, pz]}>
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(building.id);
        }}
      >
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={baseColor}
          roughness={0.45}
          metalness={0.2}
        />
      </mesh>

      {/* กรอบไฮไลต์เมื่อถูกเลือก */}
      {isSelected && (
        <mesh position={[0, -py + 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.65, Math.max(w, d) * 0.76, 32]} />
          <meshBasicMaterial color="#FFB599" />
        </mesh>
      )}

      {/* เอฟเฟกต์ไฟและควันเหนือตึก */}
      {isBurning && incident && (
        <FireSmokeParticles
          position={[0, h / 2 + 0.3, 0]}
          severity={incident.severity}
        />
      )}

      {/* ป้ายชื่อลอยเหนือตึก */}
      <Html
        position={[0, h / 2 + (isBurning ? 2.8 : 1.1), 0]}
        center
        distanceFactor={18}
        zIndexRange={[10, 0]}
      >
        <div
          onClick={() => onSelect?.(building.id)}
          className={`cursor-pointer select-none whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold shadow-md transition-transform hover:scale-105 ${
            isBurning
              ? 'border-red-400 bg-red-950/90 text-red-100 animate-pulse'
              : building.type === 'FIRE_STATION'
              ? 'border-blue-400 bg-blue-950/90 text-blue-100'
              : 'border-slate-500/60 bg-slate-900/85 text-slate-100'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span>
              {isBurning ? '🔥' : building.type === 'FIRE_STATION' ? '🚒' : '🏢'}
            </span>
            <span>{building.name}</span>
          </div>
        </div>
      </Html>
    </group>
  );
};

/**
 * ถนนเชื่อมระหว่างอาคาร
 */
const RoadNetwork: React.FC<{
  roads: RoadSegment[];
  activeRouteBuildingId?: string;
  isDark: boolean;
}> = ({ roads, activeRouteBuildingId, isDark }) => {
  const segments = useMemo(() => {
    const list: {
      key: string;
      mid: [number, number, number];
      length: number;
      angle: number;
      isHighlighted: boolean;
    }[] = [];

    roads.forEach((road) => {
      const isHighlighted =
        Boolean(activeRouteBuildingId) &&
        road.fromBuildingId === 'bld-fire-station' &&
        road.toBuildingId === activeRouteBuildingId;

      for (let i = 0; i < road.points3D.length - 1; i++) {
        const [x1, y1, z1] = road.points3D[i];
        const [x2, , z2] = road.points3D[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const length = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        list.push({
          key: `${road.id}-${i}`,
          mid: [(x1 + x2) / 2, y1, (z1 + z2) / 2],
          length,
          angle,
          isHighlighted,
        });
      }
    });

    return list;
  }, [roads, activeRouteBuildingId]);

  return (
    <group>
      {segments.map((seg) => (
        <mesh
          key={seg.key}
          position={seg.mid}
          rotation={[0, seg.angle, 0]}
          receiveShadow
        >
          <boxGeometry args={[seg.isHighlighted ? 1.15 : 1.0, 0.08, seg.length + 0.8]} />
          <meshStandardMaterial
            color={
              seg.isHighlighted
                ? '#F66018'
                : isDark
                ? '#1E293B'
                : '#94A3B8'
            }
            emissive={seg.isHighlighted ? '#F66018' : '#000000'}
            emissiveIntensity={seg.isHighlighted ? 0.5 : 0}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * รถดับเพลิงจำลองเคลื่อนที่บนเส้นทางเมื่อสถานะเป็น EN_ROUTE
 */
const AnimatedFireTruck: React.FC<{
  targetBuildingId: string;
}> = ({ targetBuildingId }) => {
  const truckRef = useRef<THREE.Group>(null);
  const road = MOCK_ROADS.find(
    (r) =>
      r.fromBuildingId === 'bld-fire-station' &&
      r.toBuildingId === targetBuildingId
  );

  useFrame(({ clock }) => {
    if (!truckRef.current || !road || road.points3D.length < 2) return;
    const pts = road.points3D;
    const totalSegments = pts.length - 1;
    const progress = (clock.getElapsedTime() * 0.28) % 1;
    const scaled = progress * totalSegments;
    const idx = Math.min(Math.floor(scaled), totalSegments - 1);
    const localT = scaled - idx;

    const [x1, , z1] = pts[idx];
    const [x2, , z2] = pts[idx + 1];
    truckRef.current.position.set(
      x1 + (x2 - x1) * localT,
      0.45,
      z1 + (z2 - z1) * localT
    );
    truckRef.current.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  });

  if (!road) return null;

  return (
    <group ref={truckRef}>
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.55, 1.3]} />
        <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.35, 0.25]}>
        <boxGeometry args={[0.35, 0.15, 0.25]} />
        <meshStandardMaterial color="#60A5FA" emissive="#3B82F6" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
};

export const City3DView: React.FC<City3DViewProps> = ({
  buildings,
  activeIncidents,
  selectedIncident,
  onSelectBuilding,
  isDark,
}) => {
  const bgColor = isDark ? '#000F21' : '#EFF4FF';
  const groundColor = isDark ? '#07182C' : '#DCE9FF';

  const enRouteIncident = activeIncidents.find((i) => i.status === 'EN_ROUTE');

  return (
    <div className="relative h-full w-full min-h-[380px]">
      <Canvas
        shadows
        camera={{ position: [14, 13, 15], fov: 45 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={isDark ? 0.55 : 0.85} />
        <directionalLight
          position={[12, 18, 10]}
          intensity={isDark ? 1.1 : 1.3}
          castShadow
        />
        <pointLight position={[-10, 8, -10]} intensity={0.4} color="#60A5FA" />

        {/* พื้นเมืองจำลอง */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[32, 26]} />
          <meshStandardMaterial color={groundColor} roughness={0.9} />
        </mesh>

        <gridHelper
          args={[32, 32, isDark ? '#1E3A5F' : '#94A3B8', isDark ? '#0F2540' : '#CBD5E1']}
          position={[0, 0.01, 0]}
        />

        {/* ถนนเชื่อมอาคาร */}
        <RoadNetwork
          roads={MOCK_ROADS}
          activeRouteBuildingId={selectedIncident?.buildingId}
          isDark={isDark}
        />

        {/* อาคารทั้ง 4 หลัง */}
        {buildings.map((bld) => {
          const incident = activeIncidents.find((inc) => inc.buildingId === bld.id);
          return (
            <BuildingMesh
              key={bld.id}
              building={bld}
              incident={incident}
              isSelected={selectedIncident?.buildingId === bld.id}
              onSelect={onSelectBuilding}
              isDark={isDark}
            />
          );
        })}

        {/* รถดับเพลิงเคลื่อนที่เมื่อกด En Route */}
        {enRouteIncident && (
          <AnimatedFireTruck targetBuildingId={enRouteIncident.buildingId} />
        )}

        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={Math.PI / 2.15}
          minDistance={8}
          maxDistance={32}
        />
      </Canvas>

      {/* คำแนะนำการควบคุมกล้อง 3D */}
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-light-outline-variant/60 bg-light-surface-container-low/85 px-2.5 py-1 text-[11px] font-medium text-light-on-surface-variant backdrop-blur dark:border-dark-outline-variant/60 dark:bg-dark-surface-container-low/85 dark:text-dark-on-surface-variant">
        ลากเมาส์เพื่อหมุนมุมกล้อง • Scroll เพื่อซูมเข้า-ออก • คลิกที่อาคารเพื่อดูรายละเอียด
      </div>
    </div>
  );
};
