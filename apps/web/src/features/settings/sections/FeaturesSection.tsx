import type { Parent } from "@haalchaal/contracts";
import { useState } from "react";
import { Switch } from "@/components/animate-ui/components/radix/switch";
import { Label } from "@/components/ui/label";
import { playToggle } from "@/lib/sound";
import { SettingsSection } from "../components/SettingsSection";
import { useUpdateParent } from "../components/useUpdateParent";
import { FEATURE_ROWS, featureBody, featureValue, type FeatureKey } from "../logic/features";

/** Switches for the optional parts of a call. Each one saves as soon as it is flipped. */
export function FeaturesSection({ parent }: { parent: Parent }) {
  const { save, isSaving } = useUpdateParent(parent.id);
  const [flipped, setFlipped] = useState<{ key: FeatureKey; value: boolean } | null>(null);

  function flip(key: FeatureKey, value: boolean) {
    playToggle();
    setFlipped({ key, value });
    save(featureBody(parent, key, value), "Saved.", { onSettled: () => setFlipped(null) });
  }

  return (
    <SettingsSection
      id="features"
      title="Features"
      description="Switch parts of Maya's calls on or off. Changes apply from the next call."
    >
      <ul className="max-w-xl divide-y divide-line rounded-[14px] border border-line bg-paper">
        {FEATURE_ROWS.map((row) => {
          const checked = flipped?.key === row.key ? flipped.value : featureValue(parent, row.key);
          return (
            <li key={row.key} className="flex min-h-11 items-start gap-4 p-4">
              <div className="flex-1 space-y-0.5">
                <Label htmlFor={`feature-${row.key}`} className="text-base">
                  {row.label}
                </Label>
                <p id={`feature-${row.key}-hint`} className="text-ink-soft">
                  {row.description}
                </p>
              </div>
              <Switch
                id={`feature-${row.key}`}
                aria-describedby={`feature-${row.key}-hint`}
                checked={checked}
                disabled={isSaving}
                onCheckedChange={(value) => flip(row.key, value)}
              />
            </li>
          );
        })}
      </ul>
    </SettingsSection>
  );
}
