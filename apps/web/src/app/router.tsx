import { createBrowserRouter, Navigate } from "react-router";
import { AppShell } from "@/components/layout/AppShell";
import { AlertsPage } from "@/features/alerts/AlertsPage";
import { SignInPage } from "@/features/auth/SignInPage";
import { SignUpPage } from "@/features/auth/SignUpPage";
import { CallDetailPage } from "@/features/calls/CallDetailPage";
import { CallsPage } from "@/features/calls/CallsPage";
import { LandingPage } from "@/features/landing/LandingPage";
import { MemoriesPage } from "@/features/memories/MemoriesPage";
import { StoryPage } from "@/features/memories/StoryPage";
import { OnboardingPage } from "@/features/onboarding/OnboardingPage";
import { OrdersPage } from "@/features/orders/OrdersPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { TodayPage } from "@/features/today/TodayPage";
import { TrendsPage } from "@/features/trends/TrendsPage";
import { ParentHomeRedirect } from "./ParentHomeRedirect";
import { RequireSession } from "./RequireSession";

/**
 * Every route in the app. Screen agents own their feature folder, not this file;
 * ask the web lane for a new route in your handoff note.
 */
export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/sign-in", element: <SignInPage /> },
  { path: "/sign-up", element: <SignUpPage /> },
  {
    element: <RequireSession />,
    children: [
      { path: "/onboarding", element: <OnboardingPage /> },
      { path: "/p", element: <ParentHomeRedirect /> },
      {
        path: "/p/:parentId",
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="today" replace /> },
          { path: "today", element: <TodayPage /> },
          { path: "trends", element: <TrendsPage /> },
          { path: "alerts", element: <AlertsPage /> },
          { path: "orders", element: <OrdersPage /> },
          { path: "memories", element: <MemoriesPage /> },
          { path: "memories/:storyId", element: <StoryPage /> },
          { path: "calls", element: <CallsPage /> },
          { path: "calls/:callId", element: <CallDetailPage /> },
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
]);
