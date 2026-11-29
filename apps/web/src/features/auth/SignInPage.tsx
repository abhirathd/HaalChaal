import { NotBuiltYet } from "@/features/placeholder/NotBuiltYet";
import { apiConfig } from "@/lib/api/config";
import { DemoSignInButton } from "./components/DemoSignInButton";

export function SignInPage() {
  return (
    <main className="mx-auto max-w-xl space-y-8 px-5 py-16">
      <NotBuiltYet screen="Sign in" endpoint="auth.signIn" />
      {apiConfig.mode !== "live" && <DemoSignInButton />}
    </main>
  );
}
