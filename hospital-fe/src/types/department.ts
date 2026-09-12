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
  description: string;
  image: string;
  avatars?: StaffAvatar[];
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
