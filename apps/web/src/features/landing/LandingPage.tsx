import { Link } from "react-router";

/** Placeholder until the demo landing page is built (docs/design/EFFECTS_PLAYBOOK.md). */
export function LandingPage() {
  return (
    <main className="mx-auto max-w-prose space-y-4 px-5 py-16">
      <h1 className="text-4xl font-bold text-neel">HaalChaal</h1>
      <p className="text-ink-soft">A daily call for your parent, and a calm page for you.</p>
      <p className="flex gap-4">
        <Link to="/sign-in" className="font-medium text-neel underline underline-offset-4">
          Sign in
        </Link>
        <Link to="/sign-up" className="font-medium text-neel underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </main>
  );
}
