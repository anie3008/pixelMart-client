"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

function getErrorMessage(error: { message?: string; statusText?: string } | null | undefined) {
  if (!error) return "Something went wrong. Please try again.";
  return error.message || error.statusText || "Something went wrong. Please try again.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const googleError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState(
    googleError === "google"
      ? "Google sign-in did not complete. Please try again."
      : "",
  );
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setFormError("Please enter your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
        callbackURL: "/",
      });

      if (error) {
        setFormError(getErrorMessage(error));
        return;
      }

      setSuccessMessage("Signed in. Redirecting...");
      router.push("/");
      router.refresh();
    } catch {
      setFormError("Could not sign you in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your PixelMart account."
      footer={
        <p>
          New to PixelMart?{" "}
          <Link href="/register" className="auth-inline-link">
            Create an account
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div className="form-feedback form-feedback-error" role="alert">
            {formError}
          </div>
        ) : null}
        {successMessage ? (
          <div className="form-feedback form-feedback-success" role="status" aria-live="polite">
            {successMessage}
          </div>
        ) : null}

        <div className="field">
          <label className="field-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="field-input"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className="field-input"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            required
          />
        </div>

        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Log in"}
        </button>
      </form>

      <div className="auth-divider" aria-hidden="true">
        <span>or</span>
      </div>

      <GoogleSignInButton
        label="Continue with Google"
        onError={(message) => setFormError(message)}
        disabled={isSubmitting}
      />
    </AuthShell>
  );
}
