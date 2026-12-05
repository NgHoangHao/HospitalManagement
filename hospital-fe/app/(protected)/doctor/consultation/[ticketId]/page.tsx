'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  Stethoscope,
  Activity,
  FileText,
  Pill,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Search,
  Plus,
  Trash2,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { doctorQueueService, toQueuePatient } from '@/features/doctor/services/doctorQueueService';
import { OrderedServicesPanel } from '@/features/medical-record/components/OrderedServicesPanel';
import { serviceRequestKeys } from '@/features/medical-record/hooks/useServiceRequests';
import { medicalRecordService } from '@/features/medical-record/services/medicalRecord.service';
import { serviceRequestService } from '@/features/medical-record/services/serviceRequest.service';
import { PatientVisitHistory } from '@/features/medical-record/types';
import {
  isServicePending,
  ServiceRequest,
} from '@/features/medical-record/types/serviceRequest';
import { serviceService } from '@/features/admin/services/service.service';
import { catalogService } from '@/features/doctor/services/catalogService';
import {
  QueuePatient,
  PatientVitals,
  ICD10Code,
  PrescribedMedicine,
} from '@/features/doctor/types';

interface PageProps {
  params: Promise<{ ticketId: string }>;
}

/** Minimal shape of a billable hospital service used by the consultation desk. */
interface HospitalServiceOption {
  serviceId: string;
  serviceName: string;
  price: number;
  departmentName?: string | null;
  description?: string | null;
}

export default function DoctorConsultationDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [patient, setPatient] = useState<QueuePatient | null>(null);
  const [roomName, setRoomName] = useState<string>('');
  const [departmentName, setDepartmentName] = useState<string>('');
  const [activeTab, setActiveTab] = useState<
    'vitals' | 'history' | 'diagnosis' | 'prescription' | 'summary'
  >('vitals');

  // Clinical State
  const [vitals, setVitals] = useState<PatientVitals>({
    systolicBp: 130,
    diastolicBp: 85,
    heartRate: 78,
    temperature: 36.8,
    respiratoryRate: 18,
    spO2: 98,
    heightCm: 170,
    weightKg: 68,
    bmi: 23.5,
    recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  const [chiefComplaint, setChiefComplaint] = useState('');
  const [symptomsHistory, setSymptomsHistory] = useState('');
  const [physicalExam, setPhysicalExam] = useState('');

  // Diagnosis
  const [icdSearch, setIcdSearch] = useState('');
  const [primaryDiagnosis, setPrimaryDiagnosis] = useState<ICD10Code | null>(null);
  const [secondaryDiagnoses, setSecondaryDiagnoses] = useState<ICD10Code[]>([]);

  // Clinical catalog (ICD-10) loaded from the catalog service.
  const [icdCatalog, setIcdCatalog] = useState<ICD10Code[]>([]);

  // Real hospital services (billed on the invoice) and the patient's past visits.
  const [availableServices, setAvailableServices] = useState<HospitalServiceOption[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceScope, setServiceScope] = useState<'suggested' | 'all'>('suggested');
  const [orderedRequests, setOrderedRequests] = useState<ServiceRequest[]>([]);
  const [pendingServiceNotice, setPendingServiceNotice] = useState<string | null>(null);
  const [patientHistory, setPatientHistory] = useState<PatientVisitHistory[]>([]);
  const [historyOpen, setHistoryOpen] = useState(true);

  // Prescriptions (optional — doctor enters medicine name directly; no database catalog)
  const [prescriptions, setPrescriptions] = useState<PrescribedMedicine[]>([]);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medUnit, setMedUnit] = useState('tablets');
  const [medFrequency, setMedFrequency] = useState('1 tablet twice daily (Morning, Evening)');
  const [medTiming, setMedTiming] = useState<'after_meals' | 'before_meals' | 'with_meals' | 'as_needed'>('after_meals');
  const [medDuration, setMedDuration] = useState(7);
  const [medQuantity, setMedQuantity] = useState(14);
  const [medNotes, setMedNotes] = useState('');

  // Doctor conclusion
  const [doctorNotes, setDoctorNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);

  // Persisting the signed consultation as a medical record (ticket id == appointment id)
  const [loadingTicket, setLoadingTicket] = useState(true);
  const [ticketLoadError, setTicketLoadError] = useState<string | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [savedRecordCode, setSavedRecordCode] = useState<string | null>(null);
  const [existingRecordCode, setExistingRecordCode] = useState<string | null>(null);
  /** Record created by "Save Draft" during this page visit, so the next save updates it. */
  const [existingRecordId, setExistingRecordId] = useState<string | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);

  // Billable services and the patient's previous visits (history + services + prescriptions).
  const loadPatientContext = async (patientId: string) => {
    try {
      const services = await serviceService.getAllServices();
      setAvailableServices(
        (services ?? [])
          .filter((service) => service.isActive)
          .map((service) => ({
            serviceId: service.serviceId,
            serviceName: service.serviceName,
            price: Number(service.price ?? 0),
            departmentName: service.departmentName ?? null,
            description: service.description ?? null,
          }))
      );
    } catch {
      setAvailableServices([]);
    }
    try {
      setPatientHistory(await medicalRecordService.getPatientHistory(patientId));
    } catch {
      setPatientHistory([]);
    }
  };

  // Reference catalog for the diagnosis tab.
  useEffect(() => {
    let cancelled = false;
    catalogService
      .getIcd10Codes()
      .catch(() => [] as ICD10Code[])
      .then((icd) => {
        if (cancelled) return;
        setIcdCatalog(icd);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  // Load the ticket from the doctor's real queue: every ticket is an appointment.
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
          setTicketLoadError(
            'This ticket is not in your queue today. Open it from your live queue.'
          );
          return;
        }
        const mapped = toQueuePatient(found);
        setPatient(mapped);
        setRoomName(found.roomName ?? '');
        setDepartmentName(found.departmentName ?? '');
        setChiefComplaint(mapped.chiefComplaint);
        setExistingRecordCode(found.recordCode);
        setExistingRecordId(found.medicalRecordId ?? null);
        if (found.status === 'COMPLETED' || found.status === 'CLOSED') {
          setIsCompleted(true);
        }
        if (found.medicalRecordId) {
          try {
            const existingRecord = await medicalRecordService.getById(found.medicalRecordId);
            if (!cancelled) {
              const existingIds = (existingRecord.services ?? [])
                .map((s) => s.serviceId)
                .filter((id): id is string => Boolean(id));
              setSelectedServiceIds(existingIds);

              if (existingRecord.symptoms) {
                const symptomParts = existingRecord.symptoms.split('\n\n');
                if (symptomParts.length >= 2) {
                  setChiefComplaint(symptomParts[0]);
                  setSymptomsHistory(symptomParts.slice(1).join('\n\n'));
                } else if (symptomParts[0]) {
                  setChiefComplaint(symptomParts[0]);
                }
              }

              if (existingRecord.clinicalFindings) {
                const findingParts = existingRecord.clinicalFindings.split('\n\n');
                const lastPart = findingParts[findingParts.length - 1] ?? '';
                const isVitalsLine = /^(BP|HR|RR|Temp|SpO2|BMI)\b/.test(lastPart.trim());
                if (isVitalsLine) {
                  if (findingParts.length > 1) {
                    setPhysicalExam(findingParts.slice(0, -1).join('\n\n'));
                  }
                  const bpMatch = lastPart.match(/BP\s+(\d+)\/(\d+)/);
                  const hrMatch = lastPart.match(/HR\s+(\d+)/);
                  const rrMatch = lastPart.match(/RR\s+(\d+)/);
                  const tempMatch = lastPart.match(/Temp\s+([\d.]+)/);
                  const spo2Match = lastPart.match(/SpO2\s+(\d+)/);
                  const bmiMatch = lastPart.match(/BMI\s+([\d.]+)/);
                  setVitals((prev) => ({
                    ...prev,
                    ...(bpMatch
                      ? { systolicBp: Number(bpMatch[1]), diastolicBp: Number(bpMatch[2]) }
                      : {}),
                    ...(hrMatch ? { heartRate: Number(hrMatch[1]) } : {}),
                    ...(rrMatch ? { respiratoryRate: Number(rrMatch[1]) } : {}),
                    ...(tempMatch ? { temperature: Number(tempMatch[1]) } : {}),
                    ...(spo2Match ? { spO2: Number(spo2Match[1]) } : {}),
                    ...(bmiMatch ? { bmi: Number(bmiMatch[1]) } : {}),
                  }));
                } else {
                  setPhysicalExam(existingRecord.clinicalFindings);
                }
              }

              if (existingRecord.diagnosis) {
                const diagParts = existingRecord.diagnosis
                  .split(';')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const parseDiag = (raw: string): ICD10Code => {
                  const sep = raw.indexOf(' - ');
                  if (sep > 0) {
                    return {
                      code: raw.slice(0, sep).trim(),
                      description: raw.slice(sep + 3).trim(),
                      category: 'Recorded',
                    };
                  }
                  return { code: raw, description: '', category: 'Recorded' };
                };
                if (diagParts.length > 0) {
                  setPrimaryDiagnosis(parseDiag(diagParts[0]));
                  setSecondaryDiagnoses(diagParts.slice(1).map(parseDiag));
                }
              }

              if (existingRecord.treatmentPlan) {
                const followUpMatch = existingRecord.treatmentPlan.match(
                  /Follow-up:\s*(\d{4}-\d{2}-\d{2})/
                );
                if (followUpMatch) {
                  setFollowUpDate(followUpMatch[1]);
                }
              }

              if (existingRecord.prescriptions && existingRecord.prescriptions.length > 0) {
                setPrescriptions(
                  existingRecord.prescriptions.map((rx, idx) => ({
                    id: `RX-SAVED-${idx}`,
                    medicineId: `SAVED-${idx}`,
                    name: rx.medicineName,
                    dosage: '',
                    frequency: rx.instruction || 'As directed',
                    timing: 'after_meals',
                    durationDays: 1,
                    quantity: rx.quantity > 0 ? rx.quantity : 1,
                    unit: 'units',
                    notes: '',
                  }))
                );
              }

              if (existingRecord.notes) {
                setDoctorNotes(existingRecord.notes);
              }
              if (existingRecord.status === 'CONFIRMED') {
                setIsCompleted(true);
              }
            }
          } catch {
            // Keep ticket defaults if draft details cannot be loaded.
          }
        }
        if (found.patientId) {
          void loadPatientContext(found.patientId);
        }
      } catch (error) {
        if (!cancelled) {
          setTicketLoadError(error instanceof Error ? error.message : 'Failed to load the queue');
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

  // Auto-calculate BMI
  const handleVitalsChange = (field: keyof PatientVitals, val: number) => {
    setVitals((prev) => {
      const updated = { ...prev, [field]: val };
      if (field === 'heightCm' || field === 'weightKg') {
        const heightM = (field === 'heightCm' ? val : updated.heightCm) / 100;
        const weight = field === 'weightKg' ? val : updated.weightKg;
        if (heightM > 0) {
          updated.bmi = parseFloat((weight / (heightM * heightM)).toFixed(1));
        }
      }
      return updated;
    });
  };

  // Allergy Conflict Detection (matches typed medicine name against recorded patient allergies)
  const checkAllergyWarning = (medicineName: string) => {
    const trimmed = medicineName.trim().toLowerCase();
    if (!patient || !patient.allergies.length || trimmed.length < 3) return null;
    const matched = patient.allergies.find((alg) => {
      const allergen = alg.allergen.trim().toLowerCase();
      return (
        allergen.length >= 2 &&
        (trimmed.includes(allergen) || allergen.includes(trimmed))
      );
    });
    return matched ?? null;
  };

  // Add Medication (free-text entry; optional)
  const handleAddMedication = () => {
    const trimmedName = medName.trim();
    if (!trimmedName) return;

    const trimmedDosage = medDosage.trim();
    const displayName = trimmedDosage ? `${trimmedName} (${trimmedDosage})` : trimmedName;
    const parsedDuration = Number(medDuration);
    const parsedQuantity = Number(medQuantity);

    const newPrescription: PrescribedMedicine = {
      id: `RX-${Date.now()}`,
      medicineId: `MANUAL-${Date.now()}`,
      name: displayName,
      dosage: trimmedDosage,
      frequency: medFrequency.trim() || 'As directed',
      timing: medTiming,
      durationDays: parsedDuration > 0 ? parsedDuration : 1,
      quantity: parsedQuantity > 0 ? parsedQuantity : 1,
      unit: medUnit.trim() || 'tablets',
      notes: medNotes.trim(),
    };

    setPrescriptions((prev) => [...prev, newPrescription]);
    setMedName('');
    setMedDosage('');
    setMedNotes('');
  };

  const handleRemoveMedication = (id: string) => {
    setPrescriptions((prev) => prev.filter((p) => p.id !== id));
  };

  const handleOrderedRequestsChange = useCallback((reqs: ServiceRequest[]) => {
    setOrderedRequests(reqs);
    const activeIds = Array.from(
      new Set(
        reqs
          .filter((r) => r.status !== 'CANCELLED')
          .map((r) => r.serviceId)
          .filter(Boolean)
      )
    );
    setSelectedServiceIds(activeIds);
    if (reqs.every((r) => !isServicePending(r.status))) {
      setPendingServiceNotice(null);
    }
  }, []);

  const pendingServicesCount = orderedRequests.filter((r) => isServicePending(r.status)).length;
  const completedServiceIds = new Set(
    orderedRequests.filter((r) => r.status === 'COMPLETED').map((r) => r.serviceId)
  );

  // Shared payload builder so "Save Draft" and "Sign & Complete" store identical data.
  const buildRecordPayload = () => {
    const vitalsSummary = [
      vitals.systolicBp && vitals.diastolicBp
        ? `BP ${vitals.systolicBp}/${vitals.diastolicBp} mmHg`
        : null,
      vitals.heartRate ? `HR ${vitals.heartRate} bpm` : null,
      vitals.respiratoryRate ? `RR ${vitals.respiratoryRate}/min` : null,
      vitals.temperature ? `Temp ${vitals.temperature}C` : null,
      vitals.spO2 ? `SpO2 ${vitals.spO2}%` : null,
      vitals.bmi ? `BMI ${vitals.bmi}` : null,
    ]
      .filter(Boolean)
      .join('; ');

    const diagnosisSummary = [primaryDiagnosis?.code, primaryDiagnosis?.description]
      .filter(Boolean)
      .join(' - ');

    return {
      payload: {
        visitDate: new Date().toISOString(),
        serviceIds: selectedServiceIds,
        symptoms: [chiefComplaint, symptomsHistory].filter(Boolean).join('\n\n') || undefined,
        clinicalFindings: [physicalExam, vitalsSummary].filter(Boolean).join('\n\n') || undefined,
        diagnosis:
          [
            diagnosisSummary,
            ...secondaryDiagnoses.map((d) =>
              [d.code, d.description].filter(Boolean).join(' - ')
            ),
          ]
            .filter(Boolean)
            .join('; ') || undefined,
        treatmentPlan:
          [
            prescriptions.length > 0
              ? `Prescriptions: ${prescriptions.map((p) => p.name).join(', ')}`
              : null,
            followUpDate ? `Follow-up: ${followUpDate}` : null,
          ]
            .filter(Boolean)
            .join('\n') || undefined,
        notes: doctorNotes || undefined,
      },
    };
  };

  // Complete Session: updates or creates the draft, verifies all services are confirmed, then signs.
  const handleCompleteConsultation = async () => {
    if (!patient) return;

    const { payload } = buildRecordPayload();

    setRecordError(null);
    setPendingServiceNotice(null);
    setSavingRecord(true);
    try {
      // If the doctor selected services on a brand-new consultation without saving draft first,
      // save the draft now so the doctor can confirm each service as completed before signing.
      if (!existingRecordId && selectedServiceIds.length > 0) {
        const created = await medicalRecordService.create({
          appointmentId: patient.ticketId,
          ...payload,
        });
        setExistingRecordId(created.recordId);
        setExistingRecordCode(created.recordCode ?? null);
        setDraftSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        await queryClient.invalidateQueries({
          queryKey: serviceRequestKeys.byRecord(created.recordId),
        });
        setPendingServiceNotice(
          `Selected services have been ordered on draft ${
            created.recordCode ?? created.recordId.slice(0, 8)
          }. Please click "Confirm completed" on each service below once the patient finishes it, then press Sign & Complete Visit.`
        );
        return;
      }

      const record = existingRecordId
        ? await medicalRecordService.update(existingRecordId, payload)
        : await medicalRecordService.create({
            appointmentId: patient.ticketId,
            ...payload,
          });

      if (!existingRecordId) {
        setExistingRecordId(record.recordId);
        setExistingRecordCode(record.recordCode ?? null);
      }

      await queryClient.invalidateQueries({
        queryKey: serviceRequestKeys.byRecord(record.recordId),
      });

      const latestRequests = await serviceRequestService.getByRecord(record.recordId);
      setOrderedRequests(latestRequests);
      if (latestRequests.some((r) => isServicePending(r.status))) {
        setPendingServiceNotice(
          'Please confirm completed (or cancel) all ordered services in the "Services ordered" panel below before signing & completing the visit.'
        );
        return;
      }

      // Prescriptions go through the dedicated prescription API (owned by the medical
      // record module), not through the record payload.
      if (prescriptions.length > 0) {
        try {
          await medicalRecordService.createPrescription({
            medicalId: record.recordId,
            prescriptionDetail: prescriptions.map((item) => ({
              medicineName: item.name,
              quantity: item.quantity > 0 ? item.quantity : 1,
              instruction:
                [
                  item.dosage,
                  item.frequency,
                  item.timing ? item.timing.replace('_', ' ') : null,
                  item.durationDays ? `${item.durationDays} days` : null,
                  item.notes,
                ]
                  .filter(Boolean)
                  .join(' - ') || undefined,
            })),
          });
        } catch (error) {
          const msg = error instanceof Error ? error.message : 'unknown error';
          if (!msg.toLowerCase().includes('already exists')) {
            setRecordError(`Medical record saved, but the prescription could not be stored: ${msg}`);
          }
        }
      }

      // Signing the visit also confirms the record and generates the invoice.
      let signedRecord = record;
      try {
        signedRecord = await medicalRecordService.confirm(record.recordId);
      } catch (error) {
        setRecordError(
          `Sign failed, the visit was NOT closed: ${
            error instanceof Error ? error.message : 'unknown error'
          }. The record is still a draft; fix the problem and press Sign again.`
        );
        return;
      }

      // Last step: move the appointment to COMPLETED so it leaves the queue.
      try {
        await doctorQueueService.completeAppointment(patient.ticketId);
      } catch (error) {
        setRecordError(
          `Record signed and invoice created, but the queue could not be updated: ${
            error instanceof Error ? error.message : 'unknown error'
          }. Press Sign & Complete again to retry.`
        );
      }

      setSavedRecordCode(signedRecord.recordCode ?? record.recordCode ?? null);
      setIsCompleted(true);
    } catch (error) {
      setRecordError(
        error instanceof Error
          ? `Could not save the medical record: ${error.message}. Nothing was signed.`
          : 'Could not save the medical record. Nothing was signed.'
      );
    } finally {
      setSavingRecord(false);
    }
  };

  /**
   * Save Draft: stores the record with status DRAFT so the doctor can order services,
   * confirm them as the patient finishes them, and come back to sign later.
   */
  const handleSaveDraft = async () => {
    if (!patient) return;

    setRecordError(null);
    setPendingServiceNotice(null);
    setSavingRecord(true);
    try {
      const { payload } = buildRecordPayload();

      let targetRecordId = existingRecordId;
      if (existingRecordId) {
        await medicalRecordService.update(existingRecordId, payload);
      } else {
        const created = await medicalRecordService.create({
          appointmentId: patient.ticketId,
          ...payload,
        });
        targetRecordId = created.recordId;
        setExistingRecordId(created.recordId);
        setExistingRecordCode(created.recordCode ?? null);
      }

      if (targetRecordId) {
        await queryClient.invalidateQueries({
          queryKey: serviceRequestKeys.byRecord(targetRecordId),
        });
      }

      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (error) {
      setRecordError(
        `Could not save the draft: ${error instanceof Error ? error.message : 'unknown error'}`
      );
    } finally {
      setSavingRecord(false);
    }
  };

  if (loadingTicket) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Loading patient clinical data...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="mx-auto max-w-md text-center py-20 space-y-3">
        <p className="font-semibold text-foreground">Ticket unavailable</p>
        <p className="text-sm text-muted-foreground">
          {ticketLoadError ?? 'This ticket is not in your queue today.'}
        </p>
        <Link
          href="/doctor/queue"
          className="inline-block px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
        >
          Back to live queue
        </Link>
      </div>
    );
  }

  const activeAllergyWarning = checkAllergyWarning(medName);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/doctor/queue"
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-primary" />
              Clinical Consultation Desk
            </h1>
            <p className="text-xs text-muted-foreground">
              {roomName || 'Consultation Desk'} • Ticket <span className="font-mono font-bold text-primary">{patient.ticketNumber}</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleSaveDraft}
            disabled={savingRecord || isCompleted}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border border-border bg-background text-foreground font-semibold text-xs hover:bg-muted transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button
            onClick={handleCompleteConsultation}
            disabled={savingRecord || isCompleted || (Boolean(existingRecordId) && pendingServicesCount > 0)}
            title={
              existingRecordId && pendingServicesCount > 0
                ? 'Please confirm completed or cancel all ordered services below before signing'
                : undefined
            }
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-900/30 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {savingRecord
                ? 'Saving medical record...'
                : existingRecordId && pendingServicesCount > 0
                ? `Awaiting ${pendingServicesCount} Service(s)`
                : 'Sign & Complete Visit'}
            </span>
          </button>
        </div>
      </div>

      {draftSavedAt && !isCompleted && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-800">
          Draft saved at {draftSavedAt}. The appointment stays in the queue and no invoice has
          been created yet — press <strong>Sign &amp; Complete Visit</strong> when the visit is
          finished.
        </div>
      )}

      {pendingServiceNotice && !isCompleted && (
        <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
          <span>{pendingServiceNotice}</span>
        </div>
      )}

      {recordError && (
        <div className="p-4 rounded-2xl border border-destructive/30 bg-destructive/5 text-xs font-semibold text-destructive">
          {recordError}
        </div>
      )}

      {existingRecordCode && !isCompleted && (
        <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 text-xs text-amber-800 flex flex-wrap items-center justify-between gap-2">
          <span>
            A medical record already exists for this visit: <strong>{existingRecordCode}</strong>
          </span>
          <Link
            href={existingRecordId ? `/doctor/medical-records/${existingRecordId}` : '/doctor/medical-records'}
            className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 font-bold hover:bg-amber-100"
          >
            Open record
          </Link>
        </div>
      )}

      {/* Patient history: previous visits, services and prescriptions */}
      {patientHistory.length > 0 && (
        <section className="rounded-2xl border border-border bg-card shadow-xs">
          <button
            type="button"
            onClick={() => setHistoryOpen((open) => !open)}
            className="flex w-full items-center justify-between px-5 py-3 text-left"
          >
            <span className="text-sm font-bold text-foreground">
              Visit history ({patientHistory.length})
            </span>
            <span className="text-xs text-muted-foreground">
              {historyOpen ? 'Hide' : 'Show'}
            </span>
          </button>

          {historyOpen && (
            <div className="space-y-3 border-t border-border px-5 py-4">
              {patientHistory.map((visit) => (
                <article key={visit.recordId} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        {visit.visitDate ? new Date(visit.visitDate).toLocaleDateString('vi-VN') : '—'}
                        {' · '}
                        {visit.doctorName ?? 'Unknown doctor'}
                        {visit.departmentName ? ` · ${visit.departmentName}` : ''}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {visit.recordCode ?? visit.recordId.slice(0, 8)} · {visit.status}
                      </p>
                    </div>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {visit.testResultCount} test result(s)
                    </span>
                  </div>

                  {visit.diagnosis && (
                    <p className="mt-2 text-xs text-foreground">
                      <span className="font-semibold">Diagnosis: </span>
                      {visit.diagnosis}
                    </p>
                  )}

                  {visit.services.length > 0 && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">Services: </span>
                      {visit.services.map((service) => service.serviceName).filter(Boolean).join(', ')}
                    </p>
                  )}

                  {visit.prescriptions.length > 0 && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">Prescriptions: </span>
                      {visit.prescriptions.map((item) => item.medicineName).join(', ')}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Billable services performed in this visit */}
      {availableServices.length > 0 && !isCompleted && (() => {
        const deptLower = departmentName.trim().toLowerCase();
        const isSuggestedService = (s: HospitalServiceOption) =>
          Boolean(deptLower && s.departmentName && s.departmentName.trim().toLowerCase() === deptLower);
        const suggestedServices = availableServices.filter(isSuggestedService);
        const query = serviceSearch.trim().toLowerCase();
        const selectedTotal = availableServices
          .filter((s) => selectedServiceIds.includes(s.serviceId))
          .reduce((sum, s) => sum + s.price, 0);

        const baseList =
          query.length > 0 || serviceScope === 'all' || suggestedServices.length === 0
            ? [...availableServices].sort((a, b) => Number(isSuggestedService(b)) - Number(isSuggestedService(a)))
            : suggestedServices;

        const visibleServices =
          query.length === 0
            ? baseList
            : baseList.filter(
                (service) =>
                  service.serviceName.toLowerCase().includes(query) ||
                  (service.departmentName ?? '').toLowerCase().includes(query)
              );

        return (
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-foreground">
                    Hospital services for this visit ({selectedServiceIds.length})
                  </h3>
                  {selectedServiceIds.length > 0 && (
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                      Est. {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedTotal)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Tick suggested services below and click <strong>Save Selected Services</strong>, then just
                  click <strong>Confirm completed</strong> when finished.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={savingRecord}
                className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{existingRecordId ? 'Update Selected Services' : 'Save Selected Services'}</span>
              </button>
            </div>

            {suggestedServices.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setServiceScope('suggested')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                    serviceScope === 'suggested'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  Suggested for {departmentName} ({suggestedServices.length})
                </button>
                <button
                  type="button"
                  onClick={() => setServiceScope('all')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                    serviceScope === 'all'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  All Services ({availableServices.length})
                </button>
              </div>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                placeholder="Filter hospital services by name or department (e.g. ECG, CBC, X-Ray)..."
                className="w-full rounded-xl border border-border bg-background py-2 pl-8 pr-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-2 max-h-64 overflow-y-auto pr-1">
              {visibleServices.map((service) => {
                const checked = selectedServiceIds.includes(service.serviceId);
                const alreadyCompleted = completedServiceIds.has(service.serviceId);
                const suggested = isSuggestedService(service);
                return (
                  <label
                    key={service.serviceId}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      alreadyCompleted
                        ? 'border-emerald-300 bg-emerald-50'
                        : checked
                        ? 'border-teal-400 bg-teal-50'
                        : 'border-border'
                    }`}
                  >
                    <span className="flex items-start gap-2 min-w-0">
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={checked}
                        disabled={alreadyCompleted}
                        onChange={() =>
                          setSelectedServiceIds((prev) =>
                            prev.includes(service.serviceId)
                              ? prev.filter((id) => id !== service.serviceId)
                              : [...prev, service.serviceId]
                          )
                        }
                      />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
                          <span>{service.serviceName}</span>
                          {suggested && (
                            <span className="rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800">
                              Suggested
                            </span>
                          )}
                          {alreadyCompleted && (
                            <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              Completed
                            </span>
                          )}
                        </span>
                        {service.departmentName && (
                          <span className="block text-[10px] text-muted-foreground">
                            {service.departmentName}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="font-semibold text-muted-foreground shrink-0">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                        service.price
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Services ordered for this visit, with doctor confirmation controls */}
      {existingRecordId && (
        <OrderedServicesPanel
          recordId={existingRecordId}
          recordStatus={isCompleted ? 'CONFIRMED' : 'DRAFT'}
          onRequestsChange={handleOrderedRequestsChange}
        />
      )}

      {/* Success Modal / Banner */}
      {isCompleted && (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-start sm:items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="font-bold text-sm">Consultation Successfully Completed & Signed</p>
              <p className="text-xs text-muted-foreground">
                Clinical record, hospital services ({selectedServiceIds.length}), and E-Prescription ({prescriptions.length} items) have been saved.
                {savedRecordCode ? ` Medical record ${savedRecordCode} signed and confirmed.` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {(existingRecordId || savedRecordCode) && (
              <Link
                href={existingRecordId ? `/doctor/medical-records/${existingRecordId}` : '/doctor/medical-records'}
                className="flex-1 sm:flex-none text-center px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-700 text-xs font-bold hover:bg-emerald-50 transition-colors"
              >
                Open Medical Record
              </Link>
            )}
            <Link
              href="/doctor/queue"
              className="flex-1 sm:flex-none text-center px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors"
            >
              Back to Live Queue
            </Link>
          </div>
        </div>
      )}

      {/* Active Patient Profile Banner */}
      <div className="rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
            <img
              src={patient.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
              alt={patient.patientName}
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-primary/20 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-base sm:text-lg font-bold text-foreground truncate">{patient.patientName}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                  {patient.ticketNumber}
                </span>
                <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">({patient.patientId})</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {patient.patientGender}, {patient.patientAge} years old • Blood: <span className="font-bold text-foreground">{patient.bloodType || 'O+'}</span> • Tel: {patient.patientPhone}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {patient.preExistingConditions.map((cond, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                    {cond}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Allergy Alert Area */}
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-400 w-full md:w-auto md:min-w-[260px]">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>Known Allergies:</span>
            </div>
            {patient.allergies.length > 0 ? (
              <div className="space-y-1">
                {patient.allergies.map((alg) => (
                  <div key={alg.id} className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-rose-600 dark:text-rose-400">⚠️ {alg.allergen}</span>
                    <span className="text-muted-foreground">({alg.reaction})</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">No known drug allergies reported.</p>
            )}
          </div>
        </div>
      </div>

      {/* Clinical Workspace Tabs */}
      <div className="flex items-center gap-2 border-b border-border overflow-x-auto pb-2 text-xs font-semibold -mx-1 px-1">
        <button
          onClick={() => setActiveTab('vitals')}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'vitals'
              ? 'bg-primary text-primary-foreground shadow-sm font-bold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>1. Vitals & Triage</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'history'
              ? 'bg-primary text-primary-foreground shadow-sm font-bold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>2. History & Exam</span>
        </button>

        <button
          onClick={() => setActiveTab('diagnosis')}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'diagnosis'
              ? 'bg-primary text-primary-foreground shadow-sm font-bold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          <span>3. ICD-10 Diagnosis</span>
          {primaryDiagnosis && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('prescription')}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'prescription'
              ? 'bg-primary text-primary-foreground shadow-sm font-bold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
        >
          <Pill className="w-3.5 h-3.5" />
          <span>4. E-Prescription</span>
          {prescriptions.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-primary-foreground/20 text-[10px]">
              {prescriptions.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('summary')}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl whitespace-nowrap shrink-0 transition-all ${
            activeTab === 'summary'
              ? 'bg-primary text-primary-foreground shadow-sm font-bold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>5. Summary & Advice</span>
        </button>
      </div>

      {/* Tab 1: Vitals */}
      {activeTab === 'vitals' && (
        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">Clinical Vital Signs Recorder</h3>
            <span className="text-xs text-muted-foreground">Recorded at: {vitals.recordedAt}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Blood Pressure */}
            <div className="p-4 rounded-2xl bg-muted/50 border border-border">
              <label className="text-xs font-semibold text-muted-foreground">Blood Pressure (mmHg)</label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="number"
                  value={vitals.systolicBp}
                  onChange={(e) => handleVitalsChange('systolicBp', Number(e.target.value))}
                  className="w-20 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
                />
                <span className="text-muted-foreground">/</span>
                <input
                  type="number"
                  value={vitals.diastolicBp}
                  onChange={(e) => handleVitalsChange('diastolicBp', Number(e.target.value))}
                  className="w-20 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
                />
              </div>
              <span className={`text-[11px] font-medium mt-1.5 inline-block ${
                vitals.systolicBp > 140 ? 'text-rose-500' : 'text-emerald-600'
              }`}>
                {vitals.systolicBp > 140 ? '⚠️ High (Stage 1-2)' : 'Normal Range'}
              </span>
            </div>

            {/* Heart Rate */}
            <div className="p-4 rounded-2xl bg-muted/50 border border-border">
              <label className="text-xs font-semibold text-muted-foreground">Heart Rate (bpm)</label>
              <input
                type="number"
                value={vitals.heartRate}
                onChange={(e) => handleVitalsChange('heartRate', Number(e.target.value))}
                className="w-full mt-2 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
              />
              <span className="text-[11px] text-emerald-600 font-medium mt-1.5 inline-block">Normal (60-100)</span>
            </div>

            {/* Temperature */}
            <div className="p-4 rounded-2xl bg-muted/50 border border-border">
              <label className="text-xs font-semibold text-muted-foreground">Temperature (°C)</label>
              <input
                type="number"
                step="0.1"
                value={vitals.temperature}
                onChange={(e) => handleVitalsChange('temperature', Number(e.target.value))}
                className="w-full mt-2 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
              />
              <span className="text-[11px] text-muted-foreground mt-1.5 inline-block">Afebrile (36.5-37.5)</span>
            </div>

            {/* SpO2 */}
            <div className="p-4 rounded-2xl bg-muted/50 border border-border">
              <label className="text-xs font-semibold text-muted-foreground">SpO2 Oxygen (%)</label>
              <input
                type="number"
                value={vitals.spO2}
                onChange={(e) => handleVitalsChange('spO2', Number(e.target.value))}
                className="w-full mt-2 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
              />
              <span className="text-[11px] text-emerald-600 font-medium mt-1.5 inline-block">Optimal (&gt;95%)</span>
            </div>

            {/* Height & Weight */}
            <div className="p-4 rounded-2xl bg-muted/50 border border-border">
              <label className="text-xs font-semibold text-muted-foreground">Height (cm)</label>
              <input
                type="number"
                value={vitals.heightCm}
                onChange={(e) => handleVitalsChange('heightCm', Number(e.target.value))}
                className="w-full mt-2 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
              />
            </div>

            <div className="p-4 rounded-2xl bg-muted/50 border border-border">
              <label className="text-xs font-semibold text-muted-foreground">Weight (kg)</label>
              <input
                type="number"
                value={vitals.weightKg}
                onChange={(e) => handleVitalsChange('weightKg', Number(e.target.value))}
                className="w-full mt-2 px-3 py-1.5 text-sm font-bold rounded-xl bg-background border border-border text-foreground"
              />
            </div>

            {/* Calculated BMI */}
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20">
              <label className="text-xs font-semibold text-primary">Body Mass Index (BMI)</label>
              <div className="text-2xl font-bold text-foreground mt-1">{vitals.bmi} kg/m²</div>
              <span className="text-[11px] text-primary font-medium">Normal weight range</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: History & Exam */}
      {activeTab === 'history' && (
        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-foreground">Medical History & Physical Examination</h3>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Chief Complaint</label>
            <input
              type="text"
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">History of Present Illness (HPI)</label>
            <textarea
              rows={3}
              value={symptomsHistory}
              onChange={(e) => setSymptomsHistory(e.target.value)}
              placeholder="Describe symptom onset, duration, character, aggravating and relieving factors..."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Physical Examination Findings</label>
            <textarea
              rows={3}
              value={physicalExam}
              onChange={(e) => setPhysicalExam(e.target.value)}
              placeholder="Cardiovascular, Respiratory, Abdominal, Neurological exam notes..."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>
        </div>
      )}

      {/* Tab 3: ICD-10 Diagnosis */}
      {activeTab === 'diagnosis' && (
        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">ICD-10 Diagnostic Classification</h3>
            <span className="text-xs text-muted-foreground">International Standard</span>
          </div>

          {/* Primary Diagnosis Selected */}
          <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20">
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Primary Diagnosis (Main Reason)</p>
            {primaryDiagnosis ? (
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-base text-foreground mr-3">{primaryDiagnosis.code}</span>
                  <span className="font-medium text-sm text-foreground">{primaryDiagnosis.description}</span>
                  <span className="ml-2 text-xs text-muted-foreground">({primaryDiagnosis.category})</span>
                </div>
                <button
                  onClick={() => setPrimaryDiagnosis(null)}
                  className="text-xs text-rose-500 hover:underline font-medium"
                >
                  Change
                </button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">No primary diagnosis selected yet. Search below.</p>
            )}
          </div>

          {/* Search ICD-10 */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search ICD-10 by code or disease name (e.g. Hypertension, Diabetes, J06.9)..."
                value={icdSearch}
                onChange={(e) => setIcdSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {icdCatalog
                .filter(
                  (code) =>
                    code.code.toLowerCase().includes(icdSearch.toLowerCase()) ||
                    code.description.toLowerCase().includes(icdSearch.toLowerCase())
                )
                .map((code) => (
                  <div
                    key={code.code}
                    onClick={() => setPrimaryDiagnosis(code)}
                    className="p-3 rounded-xl border border-border hover:border-primary/40 hover:bg-muted/40 cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div>
                      <span className="font-mono font-bold text-xs text-primary mr-2">{code.code}</span>
                      <span className="text-xs text-foreground">{code.description}</span>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: E-Prescription */}
      {activeTab === 'prescription' && (
        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-foreground">E-Prescription</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Optional — leave empty if no medication is required for this visit.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-muted text-muted-foreground border border-border">
              Optional • Free-text Entry
            </span>
          </div>

          {/* Add Medicine Box */}
          <div className="p-4 rounded-2xl bg-muted/40 border border-border space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Add Prescription Item (Optional)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Medicine Name (free text) */}
              <div className="lg:col-span-2">
                <label className="text-[11px] font-semibold text-muted-foreground">
                  Medicine Name
                </label>
                <input
                  type="text"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && medName.trim()) {
                      e.preventDefault();
                      handleAddMedication();
                    }
                  }}
                  placeholder="Enter medicine name (e.g. Paracetamol, Amoxicillin...)"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>

              {/* Dosage / Strength */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">
                  Strength / Dosage (Optional)
                </label>
                <input
                  type="text"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  placeholder="e.g. 500mg, 10ml"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>

              {/* Frequency */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">
                  Frequency / Instructions
                </label>
                <input
                  type="text"
                  value={medFrequency}
                  onChange={(e) => setMedFrequency(e.target.value)}
                  placeholder="e.g. 1 tablet twice daily"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>

              {/* Timing */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Administration Timing</label>
                <select
                  value={medTiming}
                  onChange={(e) =>
                    setMedTiming(
                      e.target.value as 'after_meals' | 'before_meals' | 'with_meals' | 'as_needed'
                    )
                  }
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                >
                  <option value="after_meals">After Meals (Sau ăn)</option>
                  <option value="before_meals">Before Meals (Trước ăn)</option>
                  <option value="with_meals">With Meals (Trong bữa ăn)</option>
                  <option value="as_needed">As Needed (Khi cần)</option>
                </select>
              </div>

              {/* Unit */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">
                  Unit (Optional)
                </label>
                <input
                  type="text"
                  value={medUnit}
                  onChange={(e) => setMedUnit(e.target.value)}
                  placeholder="e.g. tablets, capsules, bottle"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>

              {/* Duration */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Duration (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={medDuration}
                  onChange={(e) => {
                    const days = Number(e.target.value);
                    setMedDuration(days);
                    if (days > 0) setMedQuantity(days * 2);
                  }}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>

              {/* Quantity */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Quantity Total</label>
                <input
                  type="number"
                  min={1}
                  value={medQuantity}
                  onChange={(e) => setMedQuantity(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Notes (Optional)</label>
                <input
                  type="text"
                  value={medNotes}
                  onChange={(e) => setMedNotes(e.target.value)}
                  placeholder="Additional notes..."
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
                />
              </div>
            </div>

            {/* ALLERGY WARNING ALERT BANNER */}
            {activeAllergyWarning && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-400 text-xs font-medium flex items-center gap-2.5 animate-in fade-in">
                <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0" />
                <div>
                  <span className="font-bold">CRITICAL ALLERGY CONFLICT DETECTED:</span> Patient is allergic to{' '}
                  <span className="font-bold underline">{activeAllergyWarning.allergen}</span>. Prescribing this drug may cause {activeAllergyWarning.reaction}.
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleAddMedication}
                disabled={!medName.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-all disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Prescription</span>
              </button>
            </div>
          </div>

          {/* Prescription List Table */}
          <div>
            <h4 className="text-xs font-bold text-foreground mb-3">Prescribed Items ({prescriptions.length})</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="pb-3 font-semibold">Medicine Name</th>
                    <th className="pb-3 font-semibold">Dosage & Frequency</th>
                    <th className="pb-3 font-semibold">Duration</th>
                    <th className="pb-3 font-semibold">Qty</th>
                    <th className="pb-3 font-semibold text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {prescriptions.map((rx) => (
                    <tr key={rx.id} className="hover:bg-muted/30">
                      <td className="py-3 font-bold text-foreground">{rx.name}</td>
                      <td className="py-3 text-muted-foreground">
                        {rx.frequency} • <span className="capitalize">{rx.timing.replace('_', ' ')}</span>
                      </td>
                      <td className="py-3 font-medium">{rx.durationDays} days</td>
                      <td className="py-3 font-mono font-bold">{rx.quantity} {rx.unit}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleRemoveMedication(rx.id)}
                          className="p-1 rounded-lg text-muted-foreground hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {prescriptions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-muted-foreground">
                        No medications added to this prescription yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Summary & Advice */}
      {activeTab === 'summary' && (
        <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-foreground">Consultation Conclusion & Discharge Instructions</h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Doctor&apos;s Clinical Notes &amp; Advice for Patient</label>
              <textarea
                rows={4}
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                placeholder="Dietary advice, lifestyle changes, medication warnings, when to return to the emergency department..."
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
              />
            </div>

            <div className="max-w-xs">
              <label className="text-xs font-semibold text-muted-foreground">Recommended Follow-up Date (Optional)</label>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2 text-xs rounded-xl bg-background border border-border text-foreground"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
