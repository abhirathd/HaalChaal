import { endpoints, type EndpointId } from "@haalchaal/contracts";

interface NotBuiltYetProps {
  screen: string;
  endpoint: EndpointId;
}

/** Stand-in for screens still to be built. Shows which contract endpoint the screen will read. */
export function NotBuiltYet({ screen, endpoint }: NotBuiltYetProps) {
  const { method, path } = endpoints[endpoint];

  return (
    <section className="max-w-prose">
      <h1 className="text-3xl font-bold">{screen}</h1>
      <p className="mt-3 text-ink-soft">
        This screen is not built yet. Its data is ready: it reads{" "}
        <code className="rounded bg-paper px-1.5 py-0.5 text-sm text-ink">
          {method} {path}
        </code>{" "}
        ({endpoint}), which is mocked until the API lane builds it.
      </p>
    </section>
  );
}
