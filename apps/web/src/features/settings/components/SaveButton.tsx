import { Button } from "@/components/ui/button";

interface SaveButtonProps {
  /** Says exactly what is saved: "Save profile". */
  label: string;
  isDirty: boolean;
  isSaving: boolean;
}

/** Submit button for a section's form. Stays disabled until something has changed. */
export function SaveButton({ label, isDirty, isSaving }: SaveButtonProps) {
  return (
    <Button type="submit" className="h-11 px-6" disabled={!isDirty || isSaving}>
      {isSaving ? "Saving" : label}
    </Button>
  );
}
