// src/lib/auth.ts — sign in / sign up by phone. The session is a JWT in localStorage
// (read by apiFetch); the user object is cached for the header and the admin panel.
import { apiFetch } from "@/lib/api";

export interface SessionUser {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  is_admin: boolean;
}

interface AuthResponse {
  success: boolean;
  token: string;
  user: SessionUser;
  claimedOrders?: number;
}

/** `phone` is E.164 ("+998901234567"); staff and older accounts may sign in with `email`. */
export function loginRequest(input: { phone?: string; email?: string; password: string; claimToken?: string }) {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** `claimToken` (from a guest checkout) moves that order into the new account. */
export function registerRequest(input: {
  name: string;
  phone: string;
  password: string;
  claimToken?: string;
}) {
  return apiFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function saveSession(token: string, user: SessionUser) {
  localStorage.setItem("authToken", token);
  localStorage.setItem("user", JSON.stringify(user));
}

/** Name, phone and address of the last guest order: they fill in the next one. */
export const GUEST_CONTACT_KEY = "checkoutContact";

/** Signs out on this device. The next person must not see the contacts of this one. */
export function clearSession() {
  for (const key of ["authToken", "user", "adminUser", GUEST_CONTACT_KEY]) localStorage.removeItem(key);
}

export function hasSession(): boolean {
  try {
    return Boolean(localStorage.getItem("authToken"));
  } catch {
    return false;
  }
}

/** Only same-site paths, so a crafted ?redirect= cannot send people to another site. */
export function safeRedirect(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  return value;
}
