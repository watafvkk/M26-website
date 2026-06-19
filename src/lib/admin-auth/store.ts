import "server-only";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { readJsonFile, writeJsonFile } from "@/lib/store/json-file";
import type { PublicStaff, Staff, StaffRole } from "@/lib/types/staff";
import { toPublicStaff } from "@/lib/types/staff";

const FILE = "staff.json";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function seedOwnerIfEmpty(): Staff[] {
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME?.trim() || "Owner M26";

  if (!email || !password) {
    return [];
  }

  const owner: Staff = {
    id: `staff-${Date.now()}`,
    name,
    email,
    passwordHash: hashPassword(password),
    role: "owner",
    active: true,
    createdAt: new Date().toISOString(),
  };

  writeJsonFile(FILE, [owner]);
  return [owner];
}

export function getStaffList(): Staff[] {
  let staff = readJsonFile<Staff[]>(FILE, []);
  if (staff.length === 0) {
    staff = seedOwnerIfEmpty();
  }
  return staff;
}

function saveStaffList(staff: Staff[]) {
  writeJsonFile(FILE, staff);
}

export function getStaffById(id: string): Staff | undefined {
  return getStaffList().find((s) => s.id === id);
}

export function getStaffByEmail(email: string): Staff | undefined {
  const normalized = normalizeEmail(email);
  return getStaffList().find((s) => s.email === normalized);
}

export function authenticateStaff(
  email: string,
  password: string,
): PublicStaff | null {
  const staff = getStaffByEmail(email);
  if (!staff || !staff.active) return null;
  if (!verifyPassword(password, staff.passwordHash)) return null;
  return toPublicStaff(staff);
}

export function createStaff(input: {
  name: string;
  email: string;
  password: string;
  role?: StaffRole;
}): PublicStaff {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();

  if (!name) throw new Error("Nama wajib diisi");
  if (!isValidEmail(email)) throw new Error("Email tidak valid");
  if (input.password.length < 6) throw new Error("Password minimal 6 karakter");
  if (getStaffByEmail(email)) throw new Error("Email sudah terdaftar");

  const staff: Staff = {
    id: `staff-${Date.now()}`,
    name,
    email,
    passwordHash: hashPassword(input.password),
    role: input.role ?? "staff",
    active: true,
    createdAt: new Date().toISOString(),
  };

  const list = getStaffList();
  list.unshift(staff);
  saveStaffList(list);
  return toPublicStaff(staff);
}

export function updateStaff(
  id: string,
  patch: Partial<Pick<Staff, "name" | "email" | "role" | "active">> & {
    password?: string;
  },
): PublicStaff | null {
  const list = getStaffList();
  const index = list.findIndex((s) => s.id === id);
  if (index === -1) return null;

  const current = list[index];

  if (patch.email) {
    const email = normalizeEmail(patch.email);
    if (!isValidEmail(email)) throw new Error("Email tidak valid");
    const existing = getStaffByEmail(email);
    if (existing && existing.id !== id) throw new Error("Email sudah terdaftar");
    current.email = email;
  }

  if (patch.name !== undefined) {
    if (!patch.name.trim()) throw new Error("Nama wajib diisi");
    current.name = patch.name.trim();
  }

  if (patch.role !== undefined) current.role = patch.role;
  if (patch.active !== undefined) current.active = patch.active;

  if (patch.password) {
    if (patch.password.length < 6) throw new Error("Password minimal 6 karakter");
    current.passwordHash = hashPassword(patch.password);
  }

  list[index] = current;
  saveStaffList(list);
  return toPublicStaff(current);
}

export function listPublicStaff(): PublicStaff[] {
  return getStaffList().map(toPublicStaff);
}

export function listAllStaff(): Staff[] {
  return getStaffList();
}
