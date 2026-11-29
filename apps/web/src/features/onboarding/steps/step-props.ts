import type { Dispatch } from "react";
import type { StepErrors, WizardAction, WizardState } from "../wizard-state";

/** What every wizard step receives: the answers so far, a way to change them, and what to fix. */
export interface StepProps {
  state: WizardState;
  dispatch: Dispatch<WizardAction>;
  errors: StepErrors;
}
