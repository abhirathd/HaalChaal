import { useState } from "react";
import { Link, Navigate } from "react-router";
import { useSessionToken } from "@/hooks/use-session";
import { AuthCard } from "./components/AuthCard";
import { SignUpForm } from "./components/SignUpForm";

/** Create an account, then go on to add the first parent. */
export function SignUpPage() {
  const sessionToken = useSessionToken();
  const [isJustSignedUp, setIsJustSignedUp] = useState(false);
  if (sessionToken && !isJustSignedUp) return <Navigate to="/p" replace />;

  return (
    <AuthCard
      title="Create your account"
      description="It takes a minute. Next you will add your parent."
    >
      <SignUpForm onSignedUp={() => setIsJustSignedUp(true)} />
      <p className="text-ink-soft">
        Already have an account?{" "}
        <Link
          to="/sign-in"
          className="inline-flex min-h-11 items-center text-neel underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
