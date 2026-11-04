"use client";

import { useCallback, useEffect, useState } from "react";

import { getPatientById } from "@/features/cashier/services/patient.service";
import { PatientDetail } from "@/features/cashier/types/patient";

/** Loads a single patient record for the cashier patient overview screen. */
export function usePatientDetail(patientId: string) {
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!patientId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      setPatient(await getPatientById(patientId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load the patient record");
      setPatient(null);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    // State is only set inside the async callback, never synchronously in this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { patient, loading, error, refresh: load };
}
