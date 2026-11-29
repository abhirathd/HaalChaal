import { DEMO_CREDENTIALS } from "@haalchaal/contracts/fixtures";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useStartSession } from "@/hooks/use-session";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { safeNextPath } from "@/lib/session";

/** Signs in as Rohan, who looks after Sunita. Only rendered while mocks are running. */
export function DemoSignInButton() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const startSession = useStartSession();
  const signIn = useApiMutation("auth.signIn", {
    onSuccess: (session) => {
      startSession(session);
      void navigate(safeNextPath(searchParams.get("next")) ?? "/p", { replace: true });
    },
  });

  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        disabled={signIn.isPending}
        onClick={() => signIn.mutate({ body: DEMO_CREDENTIALS })}
      >
        {signIn.isPending ? "Signing in…" : "Use the demo account"}
      </Button>
      {signIn.isError && (
        <p role="alert" className="text-sindoor">
          {describeApiError(signIn.error)}
        </p>
      )}
    </div>
  );
}
