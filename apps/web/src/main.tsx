import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { apiConfig } from "@/lib/api/config";
import "@/styles/globals.css";

async function bootstrap() {
  // Mocks load lazily, so a live build never ships MSW or the seed data.
  if (apiConfig.mode !== "live") {
    const { startMocks } = await import("@/mocks/browser");
    await startMocks();
  }

  const root = document.getElementById("root");
  if (!root) throw new Error("index.html is missing #root");

  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
