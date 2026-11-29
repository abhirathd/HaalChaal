import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { ChoiceCard } from "../components/ChoiceCard";
import { StepHeading } from "../components/StepHeading";
import { TextField } from "@/components/forms/TextField";
import type { AdminRelation } from "../wizard-state";
import type { StepProps } from "./step-props";

const RELATIONS: { value: AdminRelation; title: string }[] = [
  { value: "son", title: "Son" },
  { value: "daughter", title: "Daughter" },
  { value: "other", title: "Someone else" },
];

/** Step 1: who the parent is and who is setting this up. */
export function AboutStep({ state, dispatch, errors }: StepProps) {
  return (
    <section>
      <StepHeading title="About your parent">
        Maya calls them every day. Tell us who they are and what to call them.
      </StepHeading>
      <div className="space-y-5">
        <TextField
          id="parent-name"
          label="Their full name"
          autoComplete="off"
          value={state.name}
          error={errors.name}
          onChange={(event) => dispatch({ type: "set", field: "name", value: event.target.value })}
        />
        <TextField
          id="parent-address-as"
          label="What Maya should call them"
          hint="The word you use at home, such as Aai, Papa or Ammi."
          autoComplete="off"
          value={state.addressAs}
          error={errors.addressAs}
          onChange={(event) =>
            dispatch({ type: "set", field: "addressAs", value: event.target.value })
          }
        />
        <TextField
          id="parent-city"
          label="The city they live in"
          autoComplete="off"
          value={state.city}
          error={errors.city}
          onChange={(event) => dispatch({ type: "set", field: "city", value: event.target.value })}
        />
        <fieldset className="space-y-2">
          <Label asChild>
            <legend>How are you related?</legend>
          </Label>
          <RadioGroup
            className="grid gap-3 sm:grid-cols-3"
            value={state.adminRelation}
            aria-describedby={errors.adminRelation ? "admin-relation-error" : undefined}
            onValueChange={(value) =>
              dispatch({ type: "set", field: "adminRelation", value: value as AdminRelation })
            }
          >
            {RELATIONS.map(({ value, title }) => (
              <ChoiceCard key={value} id={`relation-${value}`} value={value} title={title} />
            ))}
          </RadioGroup>
          {errors.adminRelation && (
            <p id="admin-relation-error" role="alert" className="text-sm text-sindoor">
              {errors.adminRelation}
            </p>
          )}
        </fieldset>
        <TextField
          id="admin-city"
          label="The city you live in"
          autoComplete="address-level2"
          value={state.adminCity}
          error={errors.adminCity}
          onChange={(event) =>
            dispatch({ type: "set", field: "adminCity", value: event.target.value })
          }
        />
      </div>
    </section>
  );
}
