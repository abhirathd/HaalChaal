import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/forms/TextField";
import { useStartSession } from "@/hooks/use-session";
import { ApiRequestError } from "@/lib/api/client";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";

function describeSignUpError(error: unknown): string {
  if (error instanceof ApiRequestError && error.code === "CONFLICT") {
    return "An account with this email already exists. Sign in instead.";
  }
  return describeApiError(error);
}

interface SignUpFormProps {
  /** Called just before the new session is saved, so the page does not redirect to the home screen first. */
  onSignedUp: () => void;
}

/** Name, email and password form. On success it saves the session and starts adding a parent. */
export function SignUpForm({ onSignedUp }: SignUpFormProps) {
  const navigate = useNavigate();
  const startSession = useStartSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const signUp = useApiMutation("auth.signUp", {
    onSuccess: (session) => {
      onSignedUp();
      startSession(session);
      void navigate("/onboarding", { replace: true });
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    signUp.mutate({ body: { name: name.trim(), email: email.trim(), password } });
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <TextField
        id="sign-up-name"
        label="Your name"
        autoComplete="name"
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        id="sign-up-email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField
        id="sign-up-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="At least 8 characters"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signUp.isError && (
        <p role="alert" className="text-sindoor">
          {describeSignUpError(signUp.error)}
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={signUp.isPending}>
        {signUp.isPending ? "Creating your account…" : "Create account"}
      </Button>
    </form>
  );
}
