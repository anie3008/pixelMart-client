"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type GuestOnlyProps = {
  children: React.ReactNode;
};

export function GuestOnly({ children }: GuestOnlyProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/");
    }
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <div className="loading-page" aria-live="polite">
        <span className="loading-dot" aria-hidden="true" />
        Loading...
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="loading-page" aria-live="polite">
        <span className="loading-dot" aria-hidden="true" />
        Redirecting...
      </div>
    );
  }

  return <>{children}</>;
}
