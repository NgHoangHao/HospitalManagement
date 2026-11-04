import { PatientDetailPage } from "@/features/cashier/components/patients/PatientDetailPage";

interface PatientDetailRouteProps {
  params: Promise<{ id: string }>;
}

export default async function PatientDetailRoute({ params }: PatientDetailRouteProps) {
  const { id } = await params;

  return <PatientDetailPage patientId={id} />;
}
