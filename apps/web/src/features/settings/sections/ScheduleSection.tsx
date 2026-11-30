import type { Parent } from "@haalchaal/contracts";
import { useMemo, useState, type FormEvent } from "react";
import { SchedulePlanner } from "@/components/ui/schedule-planner";
import { Input } from "@/components/ui/input";
import { formatClock } from "@/lib/format";
import { FormField } from "../components/FormField";
import { ListEditor } from "../components/ListEditor";
import { SaveButton } from "../components/SaveButton";
import { SettingsSection } from "../components/SettingsSection";
import { useUpdateParent } from "../components/useUpdateParent";
import { isFormEqual } from "../logic/form";
import {
  buildCallTasks,
  toLocalDate,
  scheduleToBody,
  scheduleToForm,
  validateSchedule,
  type ScheduleForm,
} from "../logic/scheduleForm";

const PREVIEW_DAYS = 7;

/** When Maya calls each day, and how long a call may last. */
export function ScheduleSection({ parent }: { parent: Parent }) {
  const { save, isSaving } = useUpdateParent(parent.id);
  const [form, setForm] = useState<ScheduleForm>(() => scheduleToForm(parent));
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? validateSchedule(form) : {};
  // One date for both the tasks and the planner, so the preview opens on the week it was built for.
  const [today] = useState(() => new Date());
  const minutes = Number(form.maxCallMinutes);
  const tasks = useMemo(
    () =>
      buildCallTasks(
        form.callTimes,
        today,
        PREVIEW_DAYS,
        Number.isFinite(minutes) && minutes > 0 ? minutes : 10,
        `Call with ${parent.addressAs}`,
      ),
    [today, form.callTimes, minutes, parent.addressAs],
  );
  const change = (patch: Partial<ScheduleForm>) => setForm((current) => ({ ...current, ...patch }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setShowErrors(true);
    if (Object.keys(validateSchedule(form)).length > 0) return;
    save(scheduleToBody(form), "Schedule saved.");
  }

  return (
    <SettingsSection
      id="schedule"
      title="Call schedule"
      description={`Maya calls ${parent.addressAs} at these times every day, in her local time.`}
    >
      <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
        <ListEditor
          id="schedule-times"
          label="Call times"
          items={form.callTimes}
          inputType="time"
          itemNoun="time"
          addLabel="Add time"
          emptyText="No call times yet."
          error={errors.callTimes}
          formatItem={formatClock}
          onChange={(callTimes) => change({ callTimes })}
        />
        <FormField
          id="schedule-max-minutes"
          label="Longest call, in minutes"
          hint="Maya ends the call politely once it reaches this length. Choose 3 to 30."
          error={errors.maxCallMinutes}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="numeric"
              className="h-11 max-w-32"
              value={form.maxCallMinutes}
              onChange={(event) => change({ maxCallMinutes: event.target.value })}
            />
          )}
        </FormField>
        <SaveButton
          label="Save schedule"
          isDirty={!isFormEqual(form, scheduleToForm(parent))}
          isSaving={isSaving}
        />
      </form>
      <div className="space-y-2">
        <h3 className="text-lg font-bold">The coming week</h3>
        <p className="max-w-prose text-ink-soft">
          A preview of the calls with the times above. Change the times in the list, then save.
        </p>
        <div inert className="overflow-x-auto rounded-card border border-line bg-paper">
          <SchedulePlanner tasks={tasks} initialView="week" initialDate={toLocalDate(today)} />
        </div>
      </div>
    </SettingsSection>
  );
}
