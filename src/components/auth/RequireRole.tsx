"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, getUserRole, type UserRole } from "@/lib/auth-client";

type RequireRoleProps = {
  allowedRoles: readonly UserRole[];
  redirectTo?: string;
  children: React.ReactNode;
};

export function RequireRole({
  allowedRoles,
  redirectTo = "/",
  children,
}: RequireRoleProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user ?? null;
  const role = getUserRole(user);
  const isAllowed = allowedRoles.includes(role);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isAllowed) {
      router.replace(redirectTo);
    }
  }, [isPending, user, isAllowed, redirectTo, router]);

  if (isPending || !user) {
    return (
      <div className="loading-page" aria-live="polite">
        <span className="loading-dot" aria-hidden="true" />
        {isPending ? "Checking session..." : "Redirecting to login..."}
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div className="loading-page" aria-live="polite">
        <span className="loading-dot" aria-hidden="true" />
        Redirecting...
      </div>
    );
  }

  return <>{children}</>;
}
