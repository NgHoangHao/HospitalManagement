import { DoctorListItem, DoctorDetail } from "@/features/admin/types/doctor";
import { MOCK_DOCTORS, MOCK_DOCTOR_DETAILS } from "@/features/admin/data/mock/doctors";

// In-memory store for dynamic additions
let doctorsStore: DoctorListItem[] = [...MOCK_DOCTORS];

export async function getDoctors(): Promise<DoctorListItem[]> {
  // Simulate lightweight async delay for service abstraction
  await new Promise((resolve) => setTimeout(resolve, 150));
  return [...doctorsStore];
}

export async function getDoctorById(id: string): Promise<DoctorDetail | null> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  
  if (MOCK_DOCTOR_DETAILS[id]) {
    return { ...MOCK_DOCTOR_DETAILS[id] };
  }

  // Fallback generation for other mock doctor IDs in dataset
  const doctorItem = doctorsStore.find((d) => d.id.toLowerCase() === id.toLowerCase());
  if (!doctorItem) {
    return null;
  }

  return {
    id: doctorItem.id,
    name: doctorItem.name,
    avatar: doctorItem.avatar,
    department: doctorItem.department,
    specialty: doctorItem.specialty,
    experienceYears: doctorItem.experienceYears,
    status: doctorItem.status,
    bio: `${doctorItem.name} is an experienced specialist in ${doctorItem.department} focusing on comprehensive patient care and modern treatments.`,
    roomNumber: `Room 20${doctorItem.id.slice(-1)}, Block A`,
    phone: "+1 (555) 345-6789",
    email: `${doctorItem.name.toLowerCase().replace(/[^a-z]/g, "")}@medlink.org`,
    dob: "10 May 1988",
    emergencyContact: "+1 (555) 876-5432",
    address: "123 Healthcare Way, Medical Center Suite 100",
    performance: {
      satisfactionRate: 92,
      changeRate: "+4.5%",
      satisfiedPatientsCount: 1420,
    },
    stats: {
      totalAppointments: 540,
      appointmentsChange: "+5%",
      totalPatients: 380,
      patientsChange: "+4%",
    },
    todaySchedule: [
      {
        id: "sch-101",
        patientName: "Erica Smith",
        avatarInitial: "ES",
        type: "Follow-up",
        time: "09:00 - 09:30",
      },
      {
        id: "sch-102",
        patientName: "Johan Greece",
        avatarInitial: "JG",
        type: "Consultation",
        time: "10:00 - 10:30",
      },
    ],
    patientOverviewChart: [
      { day: "Mon", inpatient: 20, outpatient: 35 },
      { day: "Tue", inpatient: 25, outpatient: 40 },
      { day: "Wed", inpatient: 15, outpatient: 30 },
      { day: "Thu", inpatient: 30, outpatient: 45 },
      { day: "Fri", inpatient: 22, outpatient: 38 },
      { day: "Sat", inpatient: 12, outpatient: 20 },
      { day: "Sun", inpatient: 8, outpatient: 15 },
    ],
    assignedPatients: [
      {
        id: "pat-101",
        name: "Erica Smith",
        patientId: "PT-2035-091",
        avatarInitial: "ES",
        checkInDate: "12 March 2035",
        condition: "General Checkup",
        treatment: "Routine Observation",
      },
    ],
    feedback: [
      {
        id: "fb-101",
        patientName: "Erica Smith",
        avatarInitial: "ES",
        rating: 5.0,
        date: "13 March 2035",
        comment: `Excellent care provided by ${doctorItem.name}.`,
      },
    ],
  };
}

export async function addDoctor(doctor: Omit<DoctorListItem, "id">): Promise<DoctorListItem> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  const newId = `DR-${1021 + doctorsStore.length}`;
  const newDoctor: DoctorListItem = {
    ...doctor,
    id: newId,
  };
  doctorsStore = [newDoctor, ...doctorsStore];
  return newDoctor;
}
