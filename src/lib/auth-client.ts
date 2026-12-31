import { createAuthClient } from "better-auth/react";
import { API_BASE_URL } from "@/lib/apiConfig";

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, useSession } = authClient;

export type UserRole = "buyer" | "seller" | "admin";

export function getUserRole(user: unknown): UserRole {
  if (
    typeof user === "object" &&
    user !== null &&
    "role" in user &&
    (user.role === "buyer" || user.role === "seller" || user.role === "admin")
  ) {
    return user.role;
  }

  return "buyer";
}

