export interface StaffAvatar {
  initials: string;
  bgColor: string;
  textColor: string;
}

export interface Department {
  id: string;
  name: string;
  location: string;
  staffCount: number;
  image: string;
  avatars?: StaffAvatar[];
  departmentId: string;
  departmentName: string;
  description: string;
  status: "ACTIVE" | "INACTIVE";
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffBreakdown {
  department: string;
  supportStaff: number;
  specialists: number;
  nurses: number;
  doctors: number;
}

export interface DepartmentStat {
  title: string;
  value: string | number;
  subtext: string;
  iconName: "building" | "specialty" | "users";
  trend?: string;
}

export interface DepartmentRequest {
  departmentName: string;
  description: string;
  status: "ACTIVE" | "INACTIVE";
  imageUrl: File | null;
}