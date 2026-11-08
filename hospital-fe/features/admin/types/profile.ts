export type AdminGender = "MALE" | "FEMALE" | "OTHER";

/** Profile shape returned by GET /api/v1/user/getme for an ADMIN account. */
export interface AdminProfile {
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: AdminGender | null;
  address: string | null;
  avatar: string | null;
  roles: string[];
}

/** Editable fields accepted by PUT /api/v1/user/profile. */
export interface UpdateAdminProfileInput {
  fullName: string;
  phone: string;
  /** ISO date (`yyyy-MM-dd`); the service converts it to LocalDateTime. */
  dateOfBirth: string;
  gender: AdminGender;
  address: string;
  avatar?: File | null;
}
