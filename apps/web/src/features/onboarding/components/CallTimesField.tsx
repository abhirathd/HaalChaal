import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CallTimesFieldProps {
  times: string[];
  error?: string;
  onChange: (times: string[]) => void;
}

/** The times of day Maya calls. At least one is needed; each can be changed or removed. */
export function CallTimesField({ times, error, onChange }: CallTimesFieldProps) {
  const changeTime = (index: number, value: string) =>
    onChange(times.map((time, position) => (position === index ? value : time)));

  return (
    <fieldset className="space-y-3" aria-describedby={error ? "call-times-error" : undefined}>
      <legend className="mb-1 text-base font-medium">When should Maya call?</legend>
      <ul className="space-y-2">
        {times.map((time, index) => (
          <li key={index} className="flex items-center gap-2">
            <Label htmlFor={`call-time-${index}`} className="sr-only">
              Call time {index + 1}
            </Label>
            <Input
              id={`call-time-${index}`}
              type="time"
              className="h-11 w-40"
              value={time}
              onChange={(event) => changeTime(index, event.target.value)}
            />
            {times.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={`Remove call time ${index + 1}`}
                onClick={() => onChange(times.filter((_, position) => position !== index))}
              >
                <XIcon aria-hidden />
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        className="h-11"
        onClick={() => onChange([...times, "12:00"])}
      >
        Add another time
      </Button>
      {error && (
        <p id="call-times-error" role="alert" className="text-base text-sindoor">
          {error}
        </p>
      )}
    </fieldset>
  );
}
