import { Link, Navigate, useSearchParams } from "react-router";
import { Separator } from "@/components/ui/separator";
import { useSessionToken } from "@/hooks/use-session";
import { apiConfig } from "@/lib/api/config";
import { safeNextPath } from "@/lib/session";
import { AuthCard } from "./components/AuthCard";
import { DemoSignInButton } from "./components/DemoSignInButton";
import { SignInForm } from "./components/SignInForm";

/** Sign in with email and password; while mocks run, also offers Rohan's demo account. */
export function SignInPage() {
  const sessionToken = useSessionToken();
  const [searchParams] = useSearchParams();
  if (sessionToken) {
    return <Navigate to={safeNextPath(searchParams.get("next")) ?? "/p"} replace />;
  }

  return (
    <AuthCard title="Sign in" description="See how your parent is doing today.">
      <SignInForm />
      <p className="text-ink-soft">
        New here?{" "}
        <Link
          to="/sign-up"
          className="inline-flex min-h-11 items-center text-neel underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
      {apiConfig.mode !== "live" && (
        <>
          <Separator />
          <div className="space-y-3">
            <p className="text-ink-soft">
              Exploring? Use Rohan&apos;s demo account. He looks after his mother, Sunita, in Thane.
            </p>
            <DemoSignInButton />
          </div>
        </>
      )}
    </AuthCard>
  );
}
