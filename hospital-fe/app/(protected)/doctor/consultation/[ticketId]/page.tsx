'use client';

import React, { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  History,
  Loader2,
  Pill,
  Plus,
  Save,
  Search,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { doctorKeys } from '@/features/doctor/hooks/useDoctorData';
import {
  DoctorQueueItem,
  doctorQueueService,
  toQueuePatient,
} from '@/features/doctor/services/doctorQueueService';
import { catalogService } from '@/features/doctor/services/catalogService';
import { ICD10Code, MedicineItem, QueuePatient } from '@/features/doctor/types';
import { OrderedServicesPanel } from '@/features/medical-record/components/OrderedServicesPanel';
import { useServiceRequests } from '@/features/medical-record/hooks/useServiceRequests';
import { medicalRecordService } from '@/features/medical-record/services/medicalRecord.service';
import { PatientVisitHistory } from '@/features/medical-record/types';

interface PageProps {
  params: Promise<{ ticketId: string }>;
}

interface PrescriptionDraftItem {
  id: string;
  medicineName: string;
  quantity: number;
  instruction: string;
}

export default function DoctorConsultationDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const queryClient = useQueryClient();

  const [queueItem, setQueueItem] = useState<DoctorQueueItem | null>(null);
  const [patient, setPatient] = useState<QueuePatient | null>(null);
  const [patientHistory, setPatientHistory] = useState<PatientVisitHistory[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Reference catalogs (optional quick-pick helpers)
  const [icdCatalog, setIcdCatalog] = useState<ICD10Code[]>([]);
  const [medicineCatalog, setMedicineCatalog] = useState<MedicineItem[]>([]);
  const [icdPickerOpen, setIcdPickerOpen] = useState(false);
  const [icdSearch, setIcdSearch] = useState('');

  // Single-page clinical form (no fake pre-filled vitals!)
  const [symptoms, setSymptoms] = useState('');
  const [clinicalFindings, setClinicalFindings] = useState('');
  const [bp, setBp] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [temperature, setTemperature] = useState('');
  const [spO2, setSpO2] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  // Compact prescription list
  const [prescriptions, setPrescriptions] = useState<PrescriptionDraftItem[]>([]);
  const [medNameInput, setMedNameInput] = useState('');
  const [medInstruction, setMedInstruction] = useState('Uống sau ăn, sáng 1 viên - tối 1 viên');
  const [medQuantity, setMedQuantity] = useState(10);

  // Record persistence state
  const [loadingTicket, setLoadingTicket] = useState(true);
  const [ticketLoadError, setTicketLoadError] = useState<string | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [existingRecordId, setExistingRecordId] = useState<string | null>(null);
  const [existingRecordCode, setExistingRecordCode] = useState<string | null>(null);
  const [recordStatus, setRecordStatus] = useState<'DRAFT' | 'CONFIRMED' | 'CANCELLED'>('DRAFT');
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  // Live service requests for this draft/record (used to guard signing)
  const { data: orderedServices = [] } = useServiceRequests(existingRecordId ?? undefined);
  const pendingServicesCount = useMemo(
    () =>
      orderedServices.filter(
        (item) => item.status !== 'COMPLETED' && item.status !== 'CANCELLED'
      ).length,
    [orderedServices]
  );
  const completedServicesCount = useMemo(
    () => orderedServices.filter((item) => item.status === 'COMPLETED').length,
    [orderedServices]
  );

  // Load optional ICD-10 & medicine quick-pick catalogs
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      catalogService.getIcd10Codes().catch(() => [] as ICD10Code[]),
      catalogService.getMedicines().catch(() => [] as MedicineItem[]),
    ]).then(([icd, medicines]) => {
      if (cancelled) return;
      setIcdCatalog(icd);
      setMedicineCatalog(medicines);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load ticket + existing draft/confirmed medical record + patient history
  useEffect(() => {
    let cancelled = false;
    const loadTicket = async () => {
      setLoadingTicket(true);
      setTicketLoadError(null);
      try {
        const queue = await doctorQueueService.getMyQueue();
        if (cancelled) return;
        const found = queue.find((item) => item.appointmentId === resolvedParams.ticketId);
        if (!found) {
          setPatient(null);
          setQueueItem(null);
          setTicketLoadError(
            'Không tìm thấy lượt khám này trong hàng đợi hôm nay. Vui lòng mở lại từ trang Queue.'
          );
          return;
        }
        const mapped = toQueuePatient(found);
        setQueueItem(found);
        setPatient(mapped);
        setSymptoms(found.reason ?? '');
        setExistingRecordCode(found.recordCode ?? null);
        setExistingRecordId(found.medicalRecordId ?? null);

        if (found.status === 'COMPLETED' || found.status === 'CLOSED') {
          setRecordStatus('CONFIRMED');
        }

        // Hydrate existing medical record fields so returning to a DRAFT never shows empty inputs
        if (found.medicalRecordId) {
          try {
            const record = await medicalRecordService.getById(found.medicalRecordId);
            if (!cancelled && record) {
              setRecordStatus(record.status);
              setExistingRecordCode(record.recordCode ?? found.recordCode ?? null);
              if (record.symptoms) setSymptoms(record.symptoms);
              if (record.clinicalFindings) setClinicalFindings(record.clinicalFindings);
              if (record.diagnosis) setDiagnosis(record.diagnosis);
              if (record.treatmentPlan ?? record.treatment) {
                setTreatmentPlan(record.treatmentPlan ?? record.treatment ?? '');
              }
              if (record.notes) setNotes(record.notes);
            }
          } catch {
            // Keep basic queue info if record fetch fails
          }
        }

        if (found.patientId) {
          medicalRecordService
            .getPatientHistory(found.patientId)
            .then((history) => {
              if (!cancelled) setPatientHistory(history ?? []);
            })
            .catch(() => {
              if (!cancelled) setPatientHistory([]);
            });
        }
      } catch (error) {
        if (!cancelled) {
          setTicketLoadError(
            error instanceof Error ? error.message : 'Không thể tải dữ liệu lượt khám'
          );
        }
      } finally {
        if (!cancelled) setLoadingTicket(false);
      }
    };
    void loadTicket();
    return () => {
      cancelled = true;
    };
  }, [resolvedParams.ticketId]);

  const isLocked = recordStatus !== 'DRAFT';

  const filteredIcd = useMemo(() => {
    const q = icdSearch.trim().toLowerCase();
    return icdCatalog
      .filter(
        (item) =>
          !q ||
          item.code.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [icdCatalog, icdSearch]);

  const handleAddPrescription = () => {
    const name = medNameInput.trim();
    if (!name) return;
    setPrescriptions((prev) => [
      ...prev,
      {
        id: `RX-${Date.now()}`,
        medicineName: name,
        quantity: Math.max(1, Number(medQuantity) || 1),
        instruction: medInstruction.trim(),
      },
    ]);
    setMedNameInput('');
  };

  const handleRemovePrescription = (id: string) => {
    setPrescriptions((prev) => prev.filter((item) => item.id !== id));
  };

  const buildRecordPayload = () => {
    const vitalsParts = [
      bp.trim() ? `HA ${bp.trim()} mmHg` : null,
      heartRate.trim() ? `Mạch ${heartRate.trim()} l/p` : null,
      temperature.trim() ? `Nhiệt độ ${temperature.trim()}°C` : null,
      spO2.trim() ? `SpO2 ${spO2.trim()}%` : null,
    ].filter(Boolean);

    const findingsCombined = [
      clinicalFindings.trim() || null,
      vitalsParts.length > 0 ? `Sinh hiệu: ${vitalsParts.join(' · ')}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const planCombined = [
      treatmentPlan.trim() || null,
      followUpDate ? `Hẹn tái khám: ${followUpDate}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    return {
      visitDate: new Date().toISOString(),
      symptoms: symptoms.trim() || undefined,
      clinicalFindings: findingsCombined || undefined,
      diagnosis: diagnosis.trim() || undefined,
      treatmentPlan: planCombined || undefined,
      notes: notes.trim() || undefined,
    };
  };

  /**
   * Ensures a DRAFT medical record exists in the backend (updates it if already created).
   * Used by Save Draft, auto-creating before ordering the first service, and Sign & Complete.
   */
  const upsertDraftRecord = async (): Promise<string | null> => {
    if (!patient) return null;
    const payload = buildRecordPayload();

    if (existingRecordId) {
      const updated = await medicalRecordService.update(existingRecordId, payload);
      setExistingRecordCode(updated.recordCode ?? existingRecordCode);
      return updated.recordId;
    }

    const created = await medicalRecordService.create({
      appointmentId: patient.ticketId,
      ...payload,
    });
    setExistingRecordId(created.recordId);
    setExistingRecordCode(created.recordCode ?? null);
    void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
    return created.recordId;
  };

  const handleSaveDraft = async () => {
    if (!patient || isLocked) return;
    setRecordError(null);
    setSavingRecord(true);
    try {
      await upsertDraftRecord();
      const timeStr = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setDraftSavedAt(timeStr);
      toast.success('Đã lưu nháp bệnh án');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể lưu nháp bệnh án';
      setRecordError(msg);
      toast.error(msg);
    } finally {
      setSavingRecord(false);
    }
  };

  const handleCompleteConsultation = async () => {
    if (!patient || isLocked) return;

    if (pendingServicesCount > 0) {
      const msg = `Còn ${pendingServicesCount} dịch vụ cận lâm sàng chưa hoàn thành. Vui lòng đánh dấu hoàn thành (hoặc hủy) trước khi ký bệnh án.`;
      setRecordError(msg);
      toast.error(msg);
      return;
    }

    setRecordError(null);
    setSavingRecord(true);
    try {
      // 1. Create or update the DRAFT record cleanly (never double-creates!)
      const recordId = await upsertDraftRecord();
      if (!recordId) {
        throw new Error('Không thể lưu bệnh án.');
      }

      // 2. Save prescriptions if any were added
      if (prescriptions.length > 0) {
        try {
          await medicalRecordService.createPrescription({
            medicalId: recordId,
            prescriptionDetail: prescriptions.map((item) => ({
              medicineName: item.medicineName,
              quantity: item.quantity > 0 ? item.quantity : 1,
              instruction: item.instruction || undefined,
            })),
          });
        } catch (error) {
          toast.warning(
            `Bệnh án đã lưu nhưng chưa lưu được đơn thuốc: ${
              error instanceof Error ? error.message : 'lỗi không xác định'
            }`
          );
        }
      }

      // 3. Confirm record -> generates invoice (consultation fee + completed services)
      const signedRecord = await medicalRecordService.confirm(recordId);
      setExistingRecordCode(signedRecord.recordCode ?? existingRecordCode);
      setRecordStatus('CONFIRMED');

      // 4. Mark appointment COMPLETED so it leaves the active queue
      try {
        await doctorQueueService.completeAppointment(patient.ticketId);
      } catch {
        // Record & invoice are already confirmed; queue completion is idempotent.
      }

      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      toast.success('Đã hoàn thành khám, ký bệnh án và tạo hóa đơn cho thu ngân!');
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Không thể hoàn thành khám. Bệnh án vẫn đang ở trạng thái nháp.';
      setRecordError(msg);
      toast.error(msg);
    } finally {
      setSavingRecord(false);
    }
  };

  if (loadingTicket) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Đang tải phiếu khám...
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="mx-auto max-w-md py-20 text-center space-y-3">
        <p className="font-semibold text-foreground">Không tìm thấy phiếu khám</p>
        <p className="text-sm text-muted-foreground">
          {ticketLoadError ?? 'Lượt khám này không nằm trong hàng đợi hôm nay.'}
        </p>
        <Link
          href="/doctor/queue"
          className="inline-block rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
        >
          Quay lại hàng đợi
        </Link>
      </div>
    );
  }

  const roomLabel = queueItem?.roomName || 'Phòng khám';
  const departmentLabel = queueItem?.departmentName || '';

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-12 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/doctor/queue"
            className="rounded-xl border border-border p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Quay lại hàng đợi"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-primary" />
                Phiếu khám bệnh
              </h1>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
                {patient.ticketNumber}
              </span>
              {existingRecordCode && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    recordStatus === 'CONFIRMED'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-sky-200 bg-sky-50 text-sky-700'
                  }`}
                >
                  {existingRecordCode} · {recordStatus === 'CONFIRMED' ? 'Đã ký' : 'Nháp'}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {roomLabel}
              {departmentLabel ? ` · ${departmentLabel}` : ''}
              {patient.checkInTime ? ` · Giờ hẹn ${patient.checkInTime}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isLocked && (
            <>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={savingRecord}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Lưu nháp
              </button>
              <button
                type="button"
                onClick={handleCompleteConsultation}
                disabled={savingRecord || pendingServicesCount > 0}
                title={
                  pendingServicesCount > 0
                    ? 'Cần hoàn thành hoặc hủy tất cả dịch vụ trước khi ký bệnh án'
                    : 'Ký bệnh án và chuyển hóa đơn sang thu ngân'
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingRecord ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                {savingRecord ? 'Đang xử lý...' : 'Hoàn thành & Ký bệnh án'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status & Error Banners */}
      {recordStatus === 'CONFIRMED' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-bold">Đã ký bệnh án &amp; hoàn thành khám</p>
              <p className="text-xs text-emerald-800">
                Hóa đơn đã được tạo tự động (gồm phí khám chuyên khoa và các dịch vụ đã hoàn thành) để thu ngân chọn phương thức thanh toán.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {existingRecordId && (
              <Link
                href={`/doctor/medical-records/${existingRecordId}`}
                className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                Xem bệnh án
              </Link>
            )}
            <Link
              href="/doctor/queue"
              className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              Về hàng đợi
            </Link>
          </div>
        </div>
      )}

      {draftSavedAt && !isLocked && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs text-sky-800">
          Đã lưu nháp lúc <strong>{draftSavedAt}</strong>. Lịch hẹn vẫn giữ trong hàng đợi để bệnh nhân đi làm dịch vụ rồi quay lại ký bệnh án.
        </div>
      )}

      {recordError && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs font-medium text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{recordError}</span>
        </div>
      )}

      {/* Compact Patient Strip + Collapsible History */}
      <section className="rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
              {(patient.patientName || 'B').charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">{patient.patientName}</p>
              <p className="text-xs text-muted-foreground">
                {patient.patientGender}
                {patient.patientAge > 0 ? ` · ${patient.patientAge} tuổi` : ''}
                {patient.patientPhone ? ` · SĐT: ${patient.patientPhone}` : ''}
              </p>
            </div>
          </div>

          {patientHistory.length > 0 && (
            <button
              type="button"
              onClick={() => setHistoryOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <History className="h-3.5 w-3.5" />
              Lịch sử khám ({patientHistory.length})
              {historyOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>

        {historyOpen && patientHistory.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-border pt-3">
            {patientHistory.map((visit) => (
              <div
                key={visit.recordId}
                className="rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold text-foreground">
                    {visit.visitDate ? new Date(visit.visitDate).toLocaleDateString('vi-VN') : '—'}
                    {' · '}
                    {visit.doctorName ?? 'Bác sĩ'}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {visit.recordCode ?? visit.recordId.slice(0, 8)} · {visit.status}
                  </span>
                </div>
                {visit.diagnosis && (
                  <p className="mt-1 text-foreground">
                    <span className="font-semibold">Chẩn đoán: </span>
                    {visit.diagnosis}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 1: Clinical Assessment & Diagnosis (Single clean card) */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-foreground">1. Khám lâm sàng &amp; Chẩn đoán</h2>
        </div>

        {/* Optional compact vitals strip (blank by default) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <label className="block text-[11px] font-medium text-muted-foreground">
            Huyết áp (mmHg)
            <input
              type="text"
              disabled={isLocked}
              value={bp}
              onChange={(e) => setBp(e.target.value)}
              placeholder="VD: 120/80"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>
          <label className="block text-[11px] font-medium text-muted-foreground">
            Mạch (lần/phút)
            <input
              type="text"
              disabled={isLocked}
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="VD: 76"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>
          <label className="block text-[11px] font-medium text-muted-foreground">
            Nhiệt độ (°C)
            <input
              type="text"
              disabled={isLocked}
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="VD: 36.8"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>
          <label className="block text-[11px] font-medium text-muted-foreground">
            SpO2 (%)
            <input
              type="text"
              disabled={isLocked}
              value={spO2}
              onChange={(e) => setSpO2(e.target.value)}
              placeholder="VD: 98"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-xs font-semibold text-foreground">
            Triệu chứng &amp; Lý do khám
            <textarea
              rows={3}
              disabled={isLocked}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Ghi triệu chứng chính, thời gian khởi phát..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-normal text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground">
            Khám thực thể
            <textarea
              rows={3}
              disabled={isLocked}
              value={clinicalFindings}
              onChange={(e) => setClinicalFindings(e.target.value)}
              placeholder="Nhịp tim, phổi, bụng, dấu hiệu lâm sàng..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-normal text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>
        </div>

        {/* Diagnosis with optional ICD-10 quick-pick */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground">Chẩn đoán</label>
            {!isLocked && icdCatalog.length > 0 && (
              <button
                type="button"
                onClick={() => setIcdPickerOpen((open) => !open)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                <Activity className="h-3 w-3" />
                {icdPickerOpen ? 'Ẩn danh mục ICD-10' : 'Chọn nhanh mã ICD-10'}
              </button>
            )}
          </div>
          <input
            type="text"
            disabled={isLocked}
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="Nhập chẩn đoán chính (VD: I10 - Tăng huyết áp nguyên phát)"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          />

          {icdPickerOpen && !isLocked && (
            <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={icdSearch}
                  onChange={(e) => setIcdSearch(e.target.value)}
                  placeholder="Tìm mã hoặc tên bệnh ICD-10..."
                  className="w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-3 text-xs outline-none"
                />
              </div>
              <div className="grid max-h-40 gap-1.5 overflow-y-auto sm:grid-cols-2">
                {filteredIcd.map((code) => (
                  <button
                    key={code.code}
                    type="button"
                    onClick={() => {
                      const entry = `${code.code} - ${code.description}`;
                      setDiagnosis((prev) =>
                        prev.trim() ? `${prev.trim()}; ${entry}` : entry
                      );
                      setIcdPickerOpen(false);
                    }}
                    className="flex items-center justify-between rounded-lg border border-border bg-background px-2.5 py-1.5 text-left text-xs hover:border-primary/40 hover:bg-primary/5"
                  >
                    <span className="truncate">
                      <span className="mr-1.5 font-mono font-bold text-primary">{code.code}</span>
                      {code.description}
                    </span>
                    <Plus className="h-3 w-3 shrink-0 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="block text-xs font-semibold text-foreground md:col-span-2">
            Hướng điều trị &amp; Lời dặn bệnh nhân
            <textarea
              rows={2}
              disabled={isLocked}
              value={treatmentPlan}
              onChange={(e) => setTreatmentPlan(e.target.value)}
              placeholder="Phác đồ điều trị, chế độ ăn uống, sinh hoạt..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-normal text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            />
          </label>
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-foreground">
              Ngày tái khám (tùy chọn)
              <input
                type="date"
                disabled={isLocked}
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-normal text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              Ghi chú thêm (tùy chọn)
              <input
                type="text"
                disabled={isLocked}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ghi chú nội bộ..."
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-normal text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
              />
            </label>
          </div>
        </div>
      </section>

      {/* SECTION 2: Clinical Services (Order + Start / Complete / Cancel right here!) */}
      <OrderedServicesPanel
        recordId={existingRecordId}
        recordStatus={recordStatus}
        onEnsureRecord={upsertDraftRecord}
      />

      {/* SECTION 3: Compact Prescription */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Pill className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              3. Đơn thuốc ({prescriptions.length})
            </h2>
          </div>
        </div>

        {!isLocked && (
          <div className="grid gap-2.5 sm:grid-cols-12 items-end">
            <div className="sm:col-span-5">
              <label className="text-[11px] font-semibold text-muted-foreground">Tên thuốc</label>
              <input
                list="medicine-catalog-options"
                type="text"
                value={medNameInput}
                onChange={(e) => setMedNameInput(e.target.value)}
                placeholder="Chọn hoặc nhập tên thuốc (VD: Amlodipine 5mg)..."
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20"
              />
              {medicineCatalog.length > 0 && (
                <datalist id="medicine-catalog-options">
                  {medicineCatalog.map((m) => (
                    <option key={m.id} value={`${m.name} (${m.strength})`} />
                  ))}
                </datalist>
              )}
            </div>
            <div className="sm:col-span-4">
              <label className="text-[11px] font-semibold text-muted-foreground">Cách dùng</label>
              <input
                type="text"
                value={medInstruction}
                onChange={(e) => setMedInstruction(e.target.value)}
                placeholder="Sáng 1 viên, tối 1 viên sau ăn"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="text-[11px] font-semibold text-muted-foreground">SL</label>
              <input
                type="number"
                min={1}
                value={medQuantity}
                onChange={(e) => setMedQuantity(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-border bg-background px-2.5 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleAddPrescription}
                disabled={!medNameInput.trim()}
                className="flex w-full items-center justify-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm thuốc
              </button>
            </div>
          </div>
        )}

        {prescriptions.length > 0 ? (
          <ul className="divide-y divide-border rounded-xl border border-border bg-background">
            {prescriptions.map((item, idx) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <div>
                  <span className="font-bold text-foreground">
                    {idx + 1}. {item.medicineName}
                  </span>
                  <span className="ml-2 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                    x{item.quantity}
                  </span>
                  {item.instruction && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.instruction}</p>
                  )}
                </div>
                {!isLocked && (
                  <button
                    type="button"
                    onClick={() => handleRemovePrescription(item.id)}
                    className="rounded-lg p-1 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                    title="Xóa thuốc"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Chưa kê thuốc cho lượt khám này.</p>
        )}
      </section>

      {/* Bottom Summary & Action Bar */}
      {!isLocked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
          <div className="text-xs text-muted-foreground">
            {orderedServices.length > 0 ? (
              <span>
                Dịch vụ:{' '}
                <strong className={pendingServicesCount > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                  {completedServicesCount}/{orderedServices.filter((s) => s.status !== 'CANCELLED').length} hoàn thành
                </strong>
                {pendingServicesCount > 0 && ' · Cần hoàn thành hết trước khi ký'}
              </span>
            ) : (
              <span>Không chỉ định dịch vụ thêm · Sẽ tự động tạo hóa đơn phí khám chuyên khoa</span>
            )}
            {' · '}
            <span>Đơn thuốc: {prescriptions.length} món</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={savingRecord}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              Lưu nháp
            </button>
            <button
              type="button"
              onClick={handleCompleteConsultation}
              disabled={savingRecord || pendingServicesCount > 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingRecord ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {savingRecord ? 'Đang ký bệnh án...' : 'Hoàn thành & Ký bệnh án'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
