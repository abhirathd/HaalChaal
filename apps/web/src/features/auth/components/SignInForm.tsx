import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/forms/TextField";
import { useStartSession } from "@/hooks/use-session";
import { ApiRequestError } from "@/lib/api/client";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { safeNextPath } from "@/lib/session";

function describeSignInError(error: unknown): string {
  if (error instanceof ApiRequestError && error.code === "UNAUTHORIZED") {
    return "That email and password do not match. Check them and try again.";
  }
  return describeApiError(error);
}

/** Email and password form. On success it saves the session and opens the page the person asked for. */
export function SignInForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const startSession = useStartSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const signIn = useApiMutation("auth.signIn", {
    onSuccess: (session) => {
      startSession(session);
      void navigate(safeNextPath(searchParams.get("next")) ?? "/p", { replace: true });
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    signIn.mutate({ body: { email: email.trim(), password } });
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <TextField
        id="sign-in-email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField
        id="sign-in-password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signIn.isError && (
        <p role="alert" className="text-sindoor">
          {describeSignInError(signIn.error)}
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={signIn.isPending}>
        {signIn.isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
