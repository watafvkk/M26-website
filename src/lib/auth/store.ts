import { readJsonFile, writeJsonFile } from "@/lib/store/json-file";
import { hashPassword, verifyPassword } from "./password";
import type { PublicUser, User } from "./types";
import { toPublicUser } from "./types";

const FILE = "users.json";

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function getUsers(): User[] {
  return readJsonFile<User[]>(FILE, []);
}

function saveUsers(users: User[]) {
  writeJsonFile(FILE, users);
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getUserByPhone(phone: string): User | undefined {
  const normalized = normalizePhone(phone);
  return getUsers().find((u) => u.phone === normalized);
}

export function getUserByEmail(email: string): User | undefined {
  const normalized = normalizeEmail(email);
  return getUsers().find((u) => u.email?.toLowerCase() === normalized);
}

export function getUserByIdentifier(identifier: string): User | undefined {
  const trimmed = identifier.trim();
  if (trimmed.includes("@")) {
    return getUserByEmail(trimmed);
  }
  return getUserByPhone(trimmed);
}

export function registerUser(input: {
  name: string;
  phone: string;
  email: string;
  password: string;
}): PublicUser {
  const phone = normalizePhone(input.phone);
  const email = normalizeEmail(input.email);

  if (phone.length < 10) {
    throw new Error("Nomor telepon tidak valid");
  }
  if (!email || !isValidEmail(email)) {
    throw new Error("Email tidak valid");
  }
  if (input.password.length < 6) {
    throw new Error("Password minimal 6 karakter");
  }
  if (getUserByPhone(phone)) {
    throw new Error("Nomor telepon sudah terdaftar");
  }
  if (getUserByEmail(email)) {
    throw new Error("Email sudah terdaftar");
  }

  const user: User = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    phone,
    email,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };

  const users = getUsers();
  users.unshift(user);
  saveUsers(users);
  return toPublicUser(user);
}

export function authenticateUser(
  identifier: string,
  password: string,
): PublicUser | null {
  const user = getUserByIdentifier(identifier);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }
  return toPublicUser(user);
}

export function updateUserProfile(
  userId: string,
  input: { name?: string; phone?: string; email?: string },
): PublicUser {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index < 0) throw new Error("Pengguna tidak ditemukan");

  const user = users[index];
  const name = input.name?.trim() || user.name;
  const phone = input.phone ? normalizePhone(input.phone) : user.phone;
  const email = input.email ? normalizeEmail(input.email) : user.email ?? "";

  if (phone.length < 10) throw new Error("Nomor telepon tidak valid");
  if (!email || !isValidEmail(email)) throw new Error("Email tidak valid");

  const phoneTaken = users.some((u) => u.id !== userId && u.phone === phone);
  if (phoneTaken) throw new Error("Nomor telepon sudah digunakan");

  const emailTaken = users.some(
    (u) => u.id !== userId && u.email?.toLowerCase() === email,
  );
  if (emailTaken) throw new Error("Email sudah digunakan");

  users[index] = { ...user, name, phone, email };
  saveUsers(users);
  return toPublicUser(users[index]);
}

export function resetUserPassword(
  identifier: string,
  newPassword: string,
): PublicUser {
  if (newPassword.length < 6) {
    throw new Error("Password minimal 6 karakter");
  }
  const user = getUserByIdentifier(identifier);
  if (!user) throw new Error("Akun tidak ditemukan");

  const users = getUsers();
  const index = users.findIndex((u) => u.id === user.id);
  users[index] = { ...user, passwordHash: hashPassword(newPassword) };
  saveUsers(users);
  return toPublicUser(users[index]);
}

export function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): PublicUser {
  if (newPassword.length < 6) {
    throw new Error("Password baru minimal 6 karakter");
  }
  const user = getUserById(userId);
  if (!user) throw new Error("Pengguna tidak ditemukan");
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    throw new Error("Password lama tidak benar");
  }

  const users = getUsers();
  const index = users.findIndex((u) => u.id === userId);
  users[index] = { ...user, passwordHash: hashPassword(newPassword) };
  saveUsers(users);
  return toPublicUser(users[index]);
}

export { normalizePhone, normalizeEmail };
