"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useMyMedicalRecord } from "@/features/medical-record/hooks/useMedicalRecords";
import { MedicalRecordDetailView } from "@/features/patient/components/records/MedicalRecordDetailView";

export default function MedicalRecordDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: record, isLoading, isError, error } = useMyMedicalRecord(id);

  return (
    <MedicalRecordDetailView
      record={record}
      isLoading={isLoading}
      isError={isError}
      error={error}
    />
  );
}
