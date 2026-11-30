import { toast } from "sonner";
import { Switch } from "@/components/animate-ui/components/radix/switch";
import { Label } from "@/components/ui/label";
import { playToggle, useSoundsOn } from "@/lib/sound";
import { SettingsSection } from "../components/SettingsSection";

/** Opt-in interface sounds. Kept in this browser only, so it saves the moment it is flipped. */
export function SoundsSection() {
  const [areSoundsOn, setAreSoundsOn] = useSoundsOn();

  function flip(isOn: boolean) {
    const isSaved = setAreSoundsOn(isOn);
    if (!isSaved) {
      toast.error("We could not save this. Allow site storage in your browser, then try again.");
      return;
    }
    playToggle();
    toast.success(isOn ? "Soft sounds are on." : "Soft sounds are off.");
  }

  return (
    <SettingsSection
      id="sounds"
      title="Sounds"
      description="Off by default. This choice is kept on this device only."
    >
      <div className="flex min-h-11 max-w-xl items-start gap-4 rounded-card border border-line bg-paper p-4">
        <div className="flex-1 space-y-0.5">
          <Label htmlFor="sounds-on" className="text-base">
            Play soft sounds when you approve an order or call
          </Label>
          <p id="sounds-on-hint" className="text-ink-soft">
            A quiet click when you press a button. Nothing plays on its own.
          </p>
        </div>
        <Switch
          id="sounds-on"
          aria-describedby="sounds-on-hint"
          checked={areSoundsOn}
          onCheckedChange={flip}
        />
      </div>
    </SettingsSection>
  );
}
