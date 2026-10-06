import { mockPatientsList, mockPatientDetails } from "@/features/admin/data/mock/patients";
import { PatientListItem, PatientDetail } from "@/features/admin/types/patient";

export async function getPatients(): Promise<PatientListItem[]> {
  return Promise.resolve(mockPatientsList);
}

export async function getPatientById(id: string): Promise<PatientDetail | null> {
  const detail = mockPatientDetails[id];
  if (detail) {
    return Promise.resolve(detail);
  }

  // Fallback generation for patients in list without custom detail block
  const listItem = mockPatientsList.find((p) => p.id === id);
  if (!listItem) {
    return Promise.resolve(null);
  }

  return Promise.resolve({
    id: listItem.id,
    name: listItem.name,
    avatar: listItem.avatar,
    phone: "+62 812-3456-7890",
    email: `${listItem.name.toLowerCase().replace(/\s+/g, ".")}@hospital.com`,
    address: "Jl. Central Hospital No. 12, Indonesia",
    emergencyContact: "+62 812-9999-0000 (Family)",
    age: listItem.age,
    gender: listItem.gender,
    dob: "15 January 1990",
    bloodType: "A+",
    occupation: "Civil Servant",
    status: listItem.status,
    insurance: "BPJS - Class 1",

    memberCard: {
      tier: "Silver",
      cardNumber: `4820 9301 0000 ${listItem.id.slice(-3)}`,
      expiryDate: "12/36",
    },

    vitals: {
      bloodSugar: "110 mg/dL",
      bodyWeight: "65 kg",
      temperature: "36.6 °C",
    },

    bloodPressureData: [
      { month: "Jan", bp: 118, heartRate: 70 },
      { month: "Feb", bp: 120, heartRate: 72 },
      { month: "Mar", bp: 122, heartRate: 74 },
    ],

    conditions: [
      {
        name: listItem.condition,
        note: "Under monitoring",
      },
    ],

    allergies: ["None"],

    medications: [],

    healthReports: [],

    doctorNote: {
      doctorName: listItem.doctorName,
      date: listItem.admissionDate || "12 March 2035",
      content: `Patient ${listItem.name} is currently receiving care for ${listItem.condition} under ${listItem.doctorName} in ${listItem.department}.`,
    },

    appointments: [],
  });
}
