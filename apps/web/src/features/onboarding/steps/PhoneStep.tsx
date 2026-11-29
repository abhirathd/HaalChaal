import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { OTPInput } from "@/components/ui/otp-input";
import { StepHeading } from "../components/StepHeading";
import { TextField } from "@/components/forms/TextField";
import { CODE_LENGTH, DEMO_VERIFICATION_CODE } from "../constants";
import type { StepProps } from "./step-props";

/** Step 2: the parent's phone number, confirmed with a code. In this demo nothing is sent. */
export function PhoneStep({ state, dispatch, errors }: StepProps) {
  const [code, setCode] = useState("");
  const [isCodeWrong, setIsCodeWrong] = useState(false);
  const isNumberComplete = /^\d{10}$/.test(state.phoneDigits);

  const checkCode = (entered: string) => {
    if (entered === DEMO_VERIFICATION_CODE) {
      setIsCodeWrong(false);
      dispatch({ type: "verifyPhone" });
      return;
    }
    setIsCodeWrong(true);
  };

  return (
    <section>
      <StepHeading title="Their phone number">
        Maya will call this number. We check it first so the calls reach the right person.
      </StepHeading>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end gap-3">
          <TextField
            id="parent-phone"
            label="Mobile number"
            className="min-w-48 flex-1"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            hint="Ten digits. We add +91."
            value={state.phoneDigits}
            error={errors.phoneDigits}
            onChange={(event) => {
              setCode("");
              setIsCodeWrong(false);
              dispatch({ type: "changePhone", phoneDigits: event.target.value.replace(/\D/g, "") });
            }}
          />
          <Button
            type="button"
            variant="secondary"
            className="h-11"
            disabled={!isNumberComplete}
            onClick={() => dispatch({ type: "sendCode" })}
          >
            {state.isCodeSent ? "Send the code again" : "Send code"}
          </Button>
        </div>

        {state.isCodeSent && !state.isPhoneVerified && (
          <div className="space-y-3" aria-live="polite">
            <p>We sent a 6-digit code to +91 {state.phoneDigits}.</p>
            <p className="text-sm font-medium">Enter the code</p>
            <OTPInput
              length={CODE_LENGTH}
              value={code}
              aria-label="6-digit code"
              onChange={(value) => {
                setCode(value);
                setIsCodeWrong(false);
              }}
              onComplete={checkCode}
            />
            <p className="text-sm text-ink-soft">
              This is a demo, so nothing is sent. Use {DEMO_VERIFICATION_CODE}.
            </p>
            {(isCodeWrong || errors.code) && (
              <p role="alert" className="text-sm text-sindoor">
                {isCodeWrong
                  ? "That code is not right. Check the message and try again."
                  : errors.code}
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={code.length < CODE_LENGTH}
              onClick={() => checkCode(code)}
            >
              Check code
            </Button>
          </div>
        )}

        {state.isPhoneVerified && (
          <p className="flex items-center gap-2 font-medium text-tulsi" role="status">
            <CheckIcon aria-hidden className="size-5" />
            Number confirmed: +91 {state.phoneDigits}
          </p>
        )}

        {!state.isCodeSent && errors.code && (
          <p role="alert" className="text-sm text-sindoor">
            {errors.code}
          </p>
        )}
      </div>
    </section>
  );
}
