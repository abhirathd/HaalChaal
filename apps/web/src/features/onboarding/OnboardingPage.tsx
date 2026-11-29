import type { Parent } from "@haalchaal/contracts";
import { MotionConfig } from "motion/react";
import { useReducer, useState } from "react";
import { Button } from "@/components/ui/button";
import { StepPanels, Stepper } from "@/components/ui/stepper";
import { describeApiError } from "@/lib/api/error-message";
import { useApiMutation } from "@/lib/api/hooks";
import { STEP_REVIEW, WIZARD_STEPS } from "./constants";
import { DoneStep } from "./steps/DoneStep";
import { AboutStep } from "./steps/AboutStep";
import { LanguageStep } from "./steps/LanguageStep";
import { MedicinesStep } from "./steps/MedicinesStep";
import { PersonaStep } from "./steps/PersonaStep";
import { PhoneStep } from "./steps/PhoneStep";
import { ReviewStep } from "./steps/ReviewStep";
import {
  firstInvalidStep,
  initialWizardState,
  toCreateParentBody,
  validateStep,
  wizardReducer,
} from "./wizard-state";

/** The add-a-parent wizard. Answers live here; nothing is sent until the review step. */
export function OnboardingPage() {
  const [state, dispatch] = useReducer(wizardReducer, initialWizardState);
  const [isShowingErrors, setIsShowingErrors] = useState(false);
  const [createdParent, setCreatedParent] = useState<Parent | null>(null);
  const createParent = useApiMutation("parents.create", {
    invalidates: ["parents.list"],
    onSuccess: setCreatedParent,
  });

  const errors = isShowingErrors ? validateStep(state, state.step) : {};
  const isReviewStep = state.step === STEP_REVIEW;

  const goTo = (step: number) => {
    setIsShowingErrors(false);
    dispatch({ type: "goTo", step });
  };

  const goNext = () => {
    if (Object.keys(validateStep(state, state.step)).length > 0) {
      setIsShowingErrors(true);
      return;
    }
    goTo(state.step + 1);
  };

  const addParent = () => {
    const invalidStep = firstInvalidStep(state);
    if (invalidStep !== null) {
      dispatch({ type: "goTo", step: invalidStep });
      setIsShowingErrors(true);
      return;
    }
    createParent.mutate({ body: toCreateParentBody(state) });
  };

  const stepProps = { state, dispatch, errors };

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-dvh bg-wall px-5 py-10">
        <div className="mx-auto max-w-2xl space-y-8">
          <p className="font-display text-2xl font-bold text-neel">HaalChaal</p>
          {createdParent ? (
            <div className="rounded-xl border border-line bg-paper p-6 sm:p-8">
              <DoneStep parent={createdParent} />
            </div>
          ) : (
            <>
              <Stepper steps={WIZARD_STEPS} current={state.step} onStepChange={goTo} />
              <form
                className="rounded-xl border border-line bg-paper p-6 sm:p-8"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  if (isReviewStep) addParent();
                  else goNext();
                }}
              >
                <StepPanels current={state.step}>
                  <AboutStep {...stepProps} />
                  <PhoneStep {...stepProps} />
                  <LanguageStep {...stepProps} />
                  <MedicinesStep {...stepProps} />
                  <PersonaStep {...stepProps} />
                  <ReviewStep state={state} onEdit={goTo} />
                </StepPanels>
                {createParent.isError && (
                  <p role="alert" className="mt-6 text-sindoor">
                    {describeApiError(createParent.error)}
                  </p>
                )}
                <div className="mt-8 flex items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-11 px-5"
                    disabled={state.step === 0 || createParent.isPending}
                    onClick={() => goTo(state.step - 1)}
                  >
                    Back
                  </Button>
                  <Button type="submit" className="h-11 px-6" disabled={createParent.isPending}>
                    {isReviewStep ? submitLabel(state.name, createParent) : "Continue"}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

function submitLabel(name: string, createParent: { isPending: boolean; isError: boolean }): string {
  if (createParent.isPending) return "Adding…";
  if (createParent.isError) return "Try again";
  return `Add ${name}`;
}
