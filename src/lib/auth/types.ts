export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

export interface SessionPayload {
  userId: string;
  exp: number;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
  };
}
