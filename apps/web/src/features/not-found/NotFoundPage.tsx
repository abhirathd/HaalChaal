import type { ComponentProps } from "react";
import { Link } from "react-router";
import { NotFound } from "@/components/ui/not-found";

/** The library passes `href`; React Router's Link wants `to`, so navigation stays in the app. */
function RouterLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "to"> & { href: string }) {
  return <Link to={href} {...props} />;
}

/** Any address the app does not know: say so plainly and offer the way back. */
export function NotFoundPage() {
  return (
    <main className="min-h-dvh bg-wall px-5 py-10 md:px-10">
      <NotFound
        title="We could not find that page"
        description="The link may be old or mistyped. Your parent's dashboard is one click away."
        homeHref="/p"
        homeLabel="Go to the dashboard"
        showBack
        backLabel="Go back"
        LinkComponent={RouterLink}
        documentTitle="Page not found · HaalChaal"
        suggestions={[
          { label: "Today", href: "/p", description: "How she is doing today" },
          { label: "Sign in", href: "/sign-in", description: "If you were signed out" },
          { label: "Home", href: "/", description: "About HaalChaal" },
        ]}
      />
    </main>
  );
}
