"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type GoogleSignInButtonProps = {
  label: string;
  onError: (message: string) => void;
  disabled?: boolean;
};

function GoogleIcon() {
  return (
    <svg
      className="google-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.36-1.01 2.513-2.152 3.285v2.73h3.48c2.036-1.874 3.212-4.636 3.212-7.91 0-.763-.068-1.497-.197-2.06Z"
      />
      <path
        fill="#34A853"
        d="M12.015 22c2.91 0 5.35-.964 7.133-2.607l-3.48-2.73c-.964.646-2.198 1.028-3.653 1.028-2.81 0-5.19-1.897-6.04-4.447H2.38v2.818A9.996 9.996 0 0 0 12.015 22Z"
      />
      <path
        fill="#FBBC05"
        d="M5.975 13.244A6.01 6.01 0 0 1 5.66 11.3c0-.674.116-1.327.315-1.944V6.538H2.38A9.996 9.996 0 0 0 1.315 11.3c0 1.614.386 3.141 1.065 4.762l3.595-2.818Z"
      />
      <path
        fill="#EA4335"
        d="M12.015 5.909c1.583 0 3.003.544 4.121 1.612l3.09-3.09C17.36 2.676 14.92 1.6 12.015 1.6A9.996 9.996 0 0 0 2.38 6.538l3.595 2.818c.85-2.55 3.23-4.447 6.04-4.447Z"
      />
    </svg>
  );
}

export function GoogleSignInButton({
  label,
  onError,
  disabled = false,
}: GoogleSignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    onError("");
    setIsLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/`,
        errorCallbackURL: `${window.location.origin}/login?error=google`,
      });

      if (error) {
        onError(error.message || "Google sign-in could not be started. Please try again.");
        setIsLoading(false);
      }
      // On success, Better Auth redirects the browser to the provider.
    } catch {
      onError("Google sign-in could not be started. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      className="button-google"
      onClick={handleClick}
      disabled={disabled || isLoading}
    >
      <GoogleIcon />
      <span>{isLoading ? "Connecting to Google..." : label}</span>
    </button>
  );
}
