"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { serviceService } from "@/features/admin/services/service.service";
import { HospitalService } from "@/features/admin/types/service";
import { invoiceService } from "@/features/cashier/services/invoice.service";
import { getPatientsPage } from "@/features/cashier/services/patient.service";
import { PatientListItem } from "@/features/cashier/types/patient";

export interface InvoiceLineDraft {
  key: string;
  serviceId: string;
  name: string;
  price: number;
}

function toLine(service: HospitalService): InvoiceLineDraft {
  return {
    key: `${service.serviceId}-${Date.now()}`,
    serviceId: service.serviceId,
    name: service.serviceName,
    price: Number(service.price ?? 0),
  };
}

/**
 * State and API orchestration for the create-invoice screen.
 *
 * The server recomputes the totals, so `subtotal`/`grandTotal` are only used
 * for the live preview shown to the cashier.
 */
export function useCreateInvoice() {
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [services, setServices] = useState<HospitalService[]>([]);
  const [patientId, setPatientId] = useState("");
  const [appointmentId, setAppointmentId] = useState("");
  const [discount, setDiscount] = useState("0");
  const [vat, setVat] = useState("0");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<InvoiceLineDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [patientPage, serviceList] = await Promise.all([
          getPatientsPage({ page: 1, size: 100 }),
          serviceService.getAllServices(),
        ]);
        if (cancelled) return;

        const patientItems = patientPage.data ?? [];
        setPatients(patientItems);
        setServices(serviceList ?? []);
        if (patientItems.length > 0) {
          setPatientId(patientItems[0].id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load patients and services"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + (Number.isFinite(line.price) ? line.price : 0), 0),
    [lines]
  );

  const grandTotal = subtotal - Number(discount || 0) + Number(vat || 0);

  const addLine = useCallback(() => {
    setLines((prev) => {
      const available = services.find(
        (service) => !prev.some((line) => line.serviceId === service.serviceId)
      );
      return available ? [...prev, toLine(available)] : prev;
    });
  }, [services]);

  const changeService = useCallback(
    (key: string, serviceId: string) => {
      const service = services.find((item) => item.serviceId === serviceId);
      if (!service) return;

      setLines((prev) =>
        prev.map((line) =>
          line.key === key
            ? {
                ...line,
                serviceId,
                name: service.serviceName,
                price: Number(service.price ?? 0),
              }
            : line
        )
      );
    },
    [services]
  );

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((line) => line.key !== key));
  }, []);

  const submit = useCallback(async () => {
    setError(null);

    if (!patientId) {
      setError("Select a patient.");
      return;
    }
    if (lines.length === 0) {
      setError("Add at least one service.");
      return;
    }

    setSaving(true);
    try {
      const invoice = await invoiceService.create({
        patientId,
        appointmentId: appointmentId.trim() || undefined,
        serviceIds: lines.map((line) => line.serviceId),
        discountAmount: Number(discount || 0),
        vat: Number(vat || 0),
        note: note.trim() || undefined,
      });
      setCreatedCode(invoice.invoiceCode ?? invoice.invoiceId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create the invoice");
    } finally {
      setSaving(false);
    }
  }, [appointmentId, discount, lines, note, patientId, vat]);

  return {
    patients,
    services,
    patientId,
    setPatientId,
    appointmentId,
    setAppointmentId,
    discount,
    setDiscount,
    vat,
    setVat,
    note,
    setNote,
    lines,
    loading,
    saving,
    error,
    createdCode,
    subtotal,
    grandTotal,
    addLine,
    changeService,
    removeLine,
    submit,
  };
}
