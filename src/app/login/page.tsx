import { Suspense } from "react";
import { GuestOnly } from "@/components/auth/GuestOnly";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <GuestOnly>
      <Suspense
        fallback={
          <div className="loading-page" aria-live="polite">
            <span className="loading-dot" aria-hidden="true" />
            Loading...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </GuestOnly>
  );
}
