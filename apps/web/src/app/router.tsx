import type { ComponentType } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { AppShell } from "@/components/layout/AppShell";
import { PageSkeleton } from "@/components/states/PageSkeleton";
import { ParentHomeRedirect } from "./ParentHomeRedirect";
import { RequireSession } from "./RequireSession";

/**
 * Each page loads on demand, so the landing page's shaders, the charts on Trends and the
 * wizard never weigh on the first dashboard load. `lazy` returns the page as `Component`.
 */
const page =
  <Name extends string>(load: () => Promise<Record<Name, ComponentType>>, name: Name) =>
  async () => ({ Component: (await load())[name] });

/**
 * Every route in the app. Screen agents own their feature folder, not this file;
 * ask the web lane for a new route in your handoff note.
 */
/** Shown while the first page of a visit loads its code. */
function FirstLoad() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-10">
      <PageSkeleton label="Loading HaalChaal" />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    HydrateFallback: FirstLoad,
    children: [
      { path: "/", lazy: page(() => import("@/features/landing/LandingPage"), "LandingPage") },
      { path: "/sign-in", lazy: page(() => import("@/features/auth/SignInPage"), "SignInPage") },
      { path: "/sign-up", lazy: page(() => import("@/features/auth/SignUpPage"), "SignUpPage") },
      {
        element: <RequireSession />,
        children: [
          {
            path: "/onboarding",
            lazy: page(() => import("@/features/onboarding/OnboardingPage"), "OnboardingPage"),
          },
          { path: "/p", element: <ParentHomeRedirect /> },
          {
            path: "/p/:parentId",
            element: <AppShell />,
            children: [
              { index: true, element: <Navigate to="today" replace /> },
              {
                path: "today",
                lazy: page(() => import("@/features/today/TodayPage"), "TodayPage"),
              },
              {
                path: "trends",
                lazy: page(() => import("@/features/trends/TrendsPage"), "TrendsPage"),
              },
              {
                path: "alerts",
                lazy: page(() => import("@/features/alerts/AlertsPage"), "AlertsPage"),
              },
              {
                path: "orders",
                lazy: page(() => import("@/features/orders/OrdersPage"), "OrdersPage"),
              },
              {
                path: "memories",
                lazy: page(() => import("@/features/memories/MemoriesPage"), "MemoriesPage"),
              },
              {
                path: "memories/:storyId",
                lazy: page(() => import("@/features/memories/StoryPage"), "StoryPage"),
              },
              {
                path: "calls",
                lazy: page(() => import("@/features/calls/CallsPage"), "CallsPage"),
              },
              {
                path: "calls/:callId",
                lazy: page(() => import("@/features/calls/CallDetailPage"), "CallDetailPage"),
              },
              {
                path: "settings",
                lazy: page(() => import("@/features/settings/SettingsPage"), "SettingsPage"),
              },
            ],
          },
        ],
      },
      { path: "*", lazy: page(() => import("@/features/not-found/NotFoundPage"), "NotFoundPage") },
    ],
  },
]);
