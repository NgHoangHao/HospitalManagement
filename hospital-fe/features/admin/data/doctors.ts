import { Doctor, DoctorScheduleSummary } from "@/features/admin/types";

export const doctors: Doctor[] = [
  {
    id: "1",
    name: "Dr. Amelia Hart",
    specialty: "Cardiology",
    startTime: "08:00",
    endTime: "12:00",
    status: "available",
    avatar: "AH",
  },
  {
    id: "2",
    name: "Dr. Rizky Pratama",
    specialty: "General Medicine",
    startTime: "14:00",
    endTime: "20:00",
    status: "unavailable",
    avatar: "RP",
  },
  {
    id: "3",
    name: "Dr. Sophia Liang",
    specialty: "Pediatrics",
    startTime: "13:00",
    endTime: "17:00",
    status: "available",
    avatar: "SL",
  },
  {
    id: "4",
    name: "Dr. Daniel Obeng",
    specialty: "Orthopedics",
    startTime: "09:00",
    endTime: "15:00",
    status: "unavailable",
    avatar: "DO",
  },
  {
    id: "5",
    name: "Dr. Nina Alvarez",
    specialty: "Dermatology",
    startTime: "16:00",
    endTime: "20:00",
    status: "available",
    avatar: "NA",
  },
  {
    id: "6",
    name: "Dr. Rudy Writes",
    specialty: "Cardiology",
    startTime: "08:00",
    endTime: "12:00",
    status: "available",
    avatar: "RW",
  },
];

export const doctorScheduleSummary: DoctorScheduleSummary = {
  allDoctors: 35,
  available: 24,
  unavailable: 11,
};