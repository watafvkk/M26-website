export type StaffRole = "owner" | "staff";

export interface Staff {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
}

export interface PublicStaff {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
}

export interface AdminSessionPayload {
  staffId: string;
  exp: number;
}

export function toPublicStaff(staff: Staff): PublicStaff {
  return {
    id: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role,
  };
}
