import { NotBuiltYet } from "@/features/placeholder/NotBuiltYet";

export function OnboardingPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <NotBuiltYet screen="Add a parent" endpoint="parents.create" />
    </main>
  );
}
