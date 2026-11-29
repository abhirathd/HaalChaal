import { NotBuiltYet } from "@/features/placeholder/NotBuiltYet";

export function SignUpPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <NotBuiltYet screen="Create your account" endpoint="auth.signUp" />
    </main>
  );
}
