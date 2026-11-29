import type { Parent } from "@haalchaal/contracts";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { requestTour } from "@/lib/tour";
import { StepHeading } from "../components/StepHeading";
import { formatClock } from "../wizard-state";

interface DoneStepProps {
  parent: Parent;
}

/** The last screen: the parent is set up, and the first call can start right away. */
export function DoneStep({ parent }: DoneStepProps) {
  const navigate = useNavigate();
  const todayPath = `/p/${parent.id}/today`;
  const startCall = useApiMutation("calls.start", {
    onSuccess: () => {
      requestTour();
      void navigate(todayPath);
    },
  });
  const firstCallTime = [...parent.callTimes].sort()[0];

  return (
    <section>
      <StepHeading title={`${parent.name} is set up`}>
        {parent.persona.name} will call {parent.addressAs}
        {firstCallTime ? ` at ${formatClock(firstCallTime)}` : ""}. You can also start the first
        call now and watch how it goes.
      </StepHeading>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button
          type="button"
          className="h-11 px-6"
          disabled={startCall.isPending}
          onClick={() => startCall.mutate({ params: { parentId: parent.id } })}
        >
          {startCall.isPending
            ? "Starting the call…"
            : startCall.isError
              ? "Try again"
              : "Start first call"}
        </Button>
        <Link
          to={todayPath}
          className="inline-flex min-h-11 items-center text-neel underline underline-offset-4"
        >
          Go to the dashboard
        </Link>
      </div>
      {startCall.isError && (
        <p role="alert" className="mt-4 text-sindoor">
          {describeApiError(startCall.error)}
        </p>
      )}
    </section>
  );
}
