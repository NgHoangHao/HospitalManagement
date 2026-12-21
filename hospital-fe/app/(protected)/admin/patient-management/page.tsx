import { redirect } from "next/navigation";

export default function PatientManagementRedirectPage() {
  redirect("/admin/user-management?role=PATIENT");
}
