import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { createBrowserRouter, Navigate } from "react-router";
import { AppShell } from "@/components/layout/AppShell";
import { NotBuiltYet } from "@/features/placeholder/NotBuiltYet";
import { TodayPage } from "@/features/today/TodayPage";

/** Until sign-in exists, the app opens on the demo parent. */
const DEFAULT_PARENT_ID = SUNITA_ID;

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to={`/p/${DEFAULT_PARENT_ID}/today`} replace /> },
  {
    path: "/p/:parentId",
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="today" replace /> },
      { path: "today", element: <TodayPage /> },
      { path: "trends", element: <NotBuiltYet screen="Trends" endpoint="trends.get" /> },
      { path: "alerts", element: <NotBuiltYet screen="Alerts" endpoint="alerts.list" /> },
      { path: "orders", element: <NotBuiltYet screen="Orders" endpoint="orders.list" /> },
      { path: "memories", element: <NotBuiltYet screen="Memories" endpoint="stories.list" /> },
      { path: "calls", element: <NotBuiltYet screen="Calls" endpoint="calls.list" /> },
      { path: "settings", element: <NotBuiltYet screen="Settings" endpoint="parents.get" /> },
    ],
  },
]);
