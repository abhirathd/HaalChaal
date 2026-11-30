export interface HollrConfig {
  apiKey: string;
  campaignId: string;
  baseUrl: string;
}

export interface ApiConfig {
  /** null until both HOLLR_API_KEY and HOLLR_CAMPAIGN_ID are set, so calling stays switched off. */
  hollr: HollrConfig | null;
  /** The demo parent's real number, so the placeholder in the fixtures is never dialled. */
  demoParentPhone: string | null;
  /** Supabase's Session pooler string. null keeps everything in memory (lost on restart). */
  databaseUrl: string | null;
  isSchedulerEnabled: boolean;
}

const DEFAULT_HOLLR_URL = "https://api.hollr.ai";

const clean = (value: string | undefined): string | undefined => value?.trim() || undefined;

/** Reads the API's settings from the environment (the `.env` file at the repo root). */
export function readConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const apiKey = clean(env.HOLLR_API_KEY);
  const campaignId = clean(env.HOLLR_CAMPAIGN_ID);

  return {
    hollr:
      apiKey && campaignId
        ? {
            apiKey,
            campaignId,
            baseUrl: (clean(env.HOLLR_BASE_URL) ?? DEFAULT_HOLLR_URL).replace(/\/$/, ""),
          }
        : null,
    demoParentPhone: clean(env.DEMO_PARENT_PHONE) ?? null,
    databaseUrl: clean(env.DATABASE_URL) ?? null,
    isSchedulerEnabled: clean(env.SCHEDULER) !== "off",
  };
}
