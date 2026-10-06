import { Room, ScheduleItem } from "@/features/admin/types/calendar";

export const mockRooms: Room[] = [
  { id: "room-101", name: "Room 101", location: "1st Floor · General Wing" },
  { id: "room-102", name: "Room 102", location: "1st Floor · Pediatrics Wing" },
  { id: "room-103", name: "Room 103", location: "2nd Floor · Cardiology Wing" },
  { id: "room-104", name: "Room 104", location: "3rd Floor · Orthopedics Wing" },
  { id: "room-105", name: "Room 105", location: "4th Floor · Neurology Wing" },
];

export const mockSchedules: ScheduleItem[] = [
  // Monday — March 17, 2035 (2 slots)
  {
    id: "sch-001",
    roomId: "room-103",
    doctorName: "Dr. Amelia Hart",
    department: "Cardiology",
    date: "2035-03-17",
    startTime: "08:00",
    endTime: "12:00",
    notes: "Morning consultation & ECG review",
  },
  {
    id: "sch-002",
    roomId: "room-103",
    doctorName: "Dr. Kevin Lim",
    department: "Cardiology",
    date: "2035-03-17",
    startTime: "13:00",
    endTime: "17:00",
    notes: "Afternoon outpatient reviews",
  },

  // Tuesday — March 18, 2035 (2 slots)
  {
    id: "sch-003",
    roomId: "room-103",
    doctorName: "Dr. Amelia Hart",
    department: "Cardiology",
    date: "2035-03-18",
    startTime: "07:30",
    endTime: "11:30",
    notes: "Early cardiac evaluation rounds",
  },
  {
    id: "sch-004",
    roomId: "room-103",
    doctorName: "Dr. Kevin Lim",
    department: "Cardiology",
    date: "2035-03-18",
    startTime: "14:00",
    endTime: "18:00",
    notes: "Post-surgery recovery assessments",
  },

  // Wednesday — March 19, 2035 (1 slot)
  {
    id: "sch-005",
    roomId: "room-103",
    doctorName: "Dr. Nina Alvarez",
    department: "Cardiology",
    date: "2035-03-19",
    startTime: "08:30",
    endTime: "12:30",
    notes: "Echocardiogram testing clinic",
  },

  // Thursday — March 20, 2035 (2 slots)
  {
    id: "sch-006",
    roomId: "room-103",
    doctorName: "Dr. Amelia Hart",
    department: "Cardiology",
    date: "2035-03-20",
    startTime: "09:00",
    endTime: "13:00",
    notes: "Heart failure follow-up clinic",
  },
  {
    id: "sch-007",
    roomId: "room-103",
    doctorName: "Dr. Kevin Lim",
    department: "Cardiology",
    date: "2035-03-20",
    startTime: "13:30",
    endTime: "17:30",
    notes: "Pacemaker checkups",
  },

  // Friday — March 21, 2035 (1 slot)
  {
    id: "sch-008",
    roomId: "room-103",
    doctorName: "Dr. Nina Alvarez",
    department: "Cardiology",
    date: "2035-03-21",
    startTime: "08:00",
    endTime: "12:00",
    notes: "Hypertension & lipid consultations",
  },

  // Saturday — March 22, 2035 (0 slots)

  // Sunday — March 23, 2035 (1 slot)
  {
    id: "sch-009",
    roomId: "room-103",
    doctorName: "Dr. Amelia Hart",
    department: "Cardiology",
    date: "2035-03-23",
    startTime: "10:00",
    endTime: "13:00",
    notes: "Emergency weekend cardiology rounds",
  },

  // Additional mock data for other rooms
  {
    id: "sch-010",
    roomId: "room-101",
    doctorName: "Dr. Rizky Pratama",
    department: "General Medicine",
    date: "2035-03-17",
    startTime: "09:00",
    endTime: "12:00",
    notes: "General OPD",
  },
  {
    id: "sch-011",
    roomId: "room-102",
    doctorName: "Dr. Sophia Liang",
    department: "Pediatrics",
    date: "2035-03-17",
    startTime: "10:00",
    endTime: "14:00",
    notes: "Pediatric vaccinations",
  },
];
