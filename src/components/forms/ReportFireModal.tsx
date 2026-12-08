import React, { useState } from 'react';
import { Flame, Send, X } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import type { FireSeverity } from '../../types';

interface ReportFireModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReportFireModal: React.FC<ReportFireModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { buildings, reportFire } = useIncidents();
  const selectableBuildings = buildings.filter(
    (b) => b.type !== 'FIRE_STATION'
  );

  const [buildingId, setBuildingId] = useState(
    selectableBuildings[0]?.id ?? 'bld-academic-1'
  );
  const [severity, setSeverity] = useState<FireSeverity>('MODERATE');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsSubmitting(true);
    try {
      await reportFire({
        buildingId,
        severity,
        description: description.trim(),
        reporterName,
        reporterPhone,
      });
      setDescription('');
      setReporterName('');
      setReporterPhone('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-fire-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-high shadow-2xl dark:border-dark-outline-variant dark:bg-dark-surface-container-high">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-light-outline-variant bg-light-error-container/50 px-5 py-4 dark:border-dark-outline-variant dark:bg-dark-error-container/40">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="report-fire-title"
                className="font-title text-lg font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                แจ้งเหตุเพลิงไหม้ฉุกเฉิน
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ข้อมูลจะถูกส่งไปยังศูนย์รับแจ้งเหตุและหน่วยดับเพลิงทันที
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-light-on-surface-variant hover:bg-light-surface-container-highest dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-highest"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Building */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              สถานที่ / อาคารที่เกิดเหตุ *
            </label>
            <select
              value={buildingId}
              onChange={(e) => setBuildingId(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:focus:border-dark-primary"
            >
              {selectableBuildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.englishName})
                </option>
              ))}
            </select>
          </div>

          {/* Severity */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              ระดับความรุนแรงที่พบเห็น *
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { value: 'LOW' as FireSeverity, label: '🟢 เล็กน้อย', sub: 'มีควันเล็กน้อย' },
                { value: 'MODERATE' as FireSeverity, label: '🟡 ปานกลาง', sub: 'เพลิงไหม้บางส่วน' },
                { value: 'CRITICAL' as FireSeverity, label: '🔴 รุนแรง', sub: 'ไฟลุกลามหนัก' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSeverity(opt.value)}
                  className={`rounded-lg border p-2.5 text-left transition-all ${
                    severity === opt.value
                      ? 'border-light-primary bg-light-primary-container/15 ring-2 ring-light-primary/30 dark:border-dark-primary dark:bg-dark-primary-container/25 dark:ring-dark-primary/30'
                      : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-highest/50 dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-highest/50'
                  }`}
                >
                  <div className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {opt.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {opt.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              รายละเอียดเพิ่มเติม *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="เช่น เห็นควันดำพวยพุ่งจากชั้น 3 ใกล้ห้องปฏิบัติการ..."
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant/60 dark:focus:border-dark-primary"
            />
          </div>

          {/* Reporter (Optional) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ชื่อผู้แจ้ง (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="ชื่อ-นามสกุล"
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                เบอร์ติดต่อ (ไม่บังคับ)
              </label>
              <input
                type="tel"
                value={reporterPhone}
                onChange={(e) => setReporterPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-light-outline-variant px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-highest dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:bg-dark-surface-container-highest"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !description.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-light-error px-5 py-2 text-sm font-semibold text-light-on-error shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-dark-error dark:text-dark-on-error"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ส่งแจ้งเหตุทันที'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
