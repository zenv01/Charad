import React, { createContext, useCallback, useContext, useState } from 'react';
import type {
  Building,
  FireSeverity,
  Incident,
  IncidentStatus,
  NewIncidentInput,
  ToastMessage,
  UserRole,
} from '../types';
import {
  INITIAL_INCIDENTS,
  MOCK_BUILDINGS,
  calculateTrafficAndEta,
} from '../data/mockCityData';
import { sendLineFireAlert } from '../services/lineNotifyService';

interface IncidentContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  buildings: Building[];
  incidents: Incident[];
  activeIncidents: Incident[];
  selectedIncident: Incident | null;
  selectedIncidentId: string | null;
  setSelectedIncidentId: (id: string | null) => void;
  reportFire: (input: NewIncidentInput) => Promise<Incident>;
  updateIncidentStatus: (id: string, status: IncidentStatus) => void;
  updateIncidentSeverity: (id: string, severity: FireSeverity) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const IncidentContext = createContext<IncidentContextValue | undefined>(
  undefined
);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [role, setRole] = useState<UserRole>('CITIZEN');
  const [buildings] = useState<Building[]>(MOCK_BUILDINGS);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    INITIAL_INCIDENTS[0]?.id ?? null
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const reportFire = useCallback(
    async (input: NewIncidentInput): Promise<Incident> => {
      const building = buildings.find((b) => b.id === input.buildingId);
      const { trafficStatus, etaMinutesRange, distanceKm } =
        calculateTrafficAndEta(input.buildingId);

      const nextNum = 42 + incidents.length;
      const newIncident: Incident = {
        id: `INC-2026-${String(nextNum).padStart(3, '0')}`,
        buildingId: input.buildingId,
        buildingName: building?.name ?? 'ไม่ระบุอาคาร',
        severity: input.severity,
        description: input.description,
        reporterName: input.reporterName?.trim() || 'ผู้แจ้งเหตุทั่วไป',
        reporterPhone: input.reporterPhone?.trim() || '-',
        status: 'PENDING',
        trafficStatus,
        etaMinutesRange,
        distanceKm,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setIncidents((prev) => [newIncident, ...prev]);
      setSelectedIncidentId(newIncident.id);

      // เรียกใช้ LINE API Placeholder
      const lineSuccess = await sendLineFireAlert({
        incidentId: newIncident.id,
        location: newIncident.buildingName,
        severity: newIncident.severity,
        description: newIncident.description,
        timestamp: newIncident.createdAt,
      });

      if (lineSuccess) {
        pushToast({
          title: 'จำลองการส่งแจ้งเตือนไปยัง LINE API สำเร็จ',
          description: `ส่งข้อมูลเหตุ ${newIncident.id} (${newIncident.buildingName}) เข้ากลุ่ม LINE OA แล้ว`,
          variant: 'success',
        });
      }

      return newIncident;
    },
    [buildings, incidents.length, pushToast]
  );

  const updateIncidentStatus = useCallback(
    (id: string, status: IncidentStatus) => {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? { ...inc, status, updatedAt: new Date().toISOString() }
            : inc
        )
      );

      const statusLabels: Record<IncidentStatus, string> = {
        PENDING: 'รอรับเรื่อง',
        DISPATCHED: 'ส่งต่อให้หน่วยดับเพลิงแล้ว',
        ACKNOWLEDGED: 'หน่วยดับเพลิงรับทราบเหตุ',
        EN_ROUTE: 'รถดับเพลิงกำลังเดินทาง',
        RESOLVED: 'ควบคุมเพลิงสำเร็จ',
      };

      pushToast({
        title: `อัปเดตสถานะ ${id}`,
        description: `สถานะปัจจุบัน: ${statusLabels[status]}`,
        variant: status === 'RESOLVED' ? 'success' : 'info',
      });
    },
    [pushToast]
  );

  const updateIncidentSeverity = useCallback(
    (id: string, severity: FireSeverity) => {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? { ...inc, severity, updatedAt: new Date().toISOString() }
            : inc
        )
      );
      pushToast({
        title: `ปรับระดับความรุนแรง ${id}`,
        description: `เปลี่ยนระดับความรุนแรงเป็น ${severity}`,
        variant: 'warning',
      });
    },
    [pushToast]
  );

  const activeIncidents = incidents.filter((inc) => inc.status !== 'RESOLVED');
  const selectedIncident =
    incidents.find((inc) => inc.id === selectedIncidentId) ??
    activeIncidents[0] ??
    incidents[0] ??
    null;

  return (
    <IncidentContext.Provider
      value={{
        role,
        setRole,
        buildings,
        incidents,
        activeIncidents,
        selectedIncident,
        selectedIncidentId,
        setSelectedIncidentId,
        reportFire,
        updateIncidentStatus,
        updateIncidentSeverity,
        toasts,
        dismissToast,
        pushToast,
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = (): IncidentContextValue => {
  const ctx = useContext(IncidentContext);
  if (!ctx) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return ctx;
};
