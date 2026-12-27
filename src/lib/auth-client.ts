import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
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

