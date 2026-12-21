import { redirect } from "next/navigation";

export default function DoctorManagementRedirectPage() {
  redirect("/admin/user-management?role=DOCTOR");
}
