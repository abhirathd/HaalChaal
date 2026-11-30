import type { AgentContext, LanguageCode, OrderMode } from "@haalchaal/contracts";

/**
 * Builds the CALL BRIEF that goes after the static master prompt
 * (`apps/voice/prompts/master-prompt.md`):
 * system prompt = master prompt + "\n\n" + buildCallBrief(context, options).
 * The master prompt never changes per call, so it can be cached; only this part changes.
 * It never sets the script: the master prompt owns how every word is written.
 */

export interface BriefOptions {
  /** Custom tasks the child added on the dashboard, e.g. "Ask if the plumber came". */
  extraTasks?: string[];
  /** For callback and inbound calls: has today's check-in already been completed? */
  checkinDoneToday?: boolean;
  /** For a retry after a dropped call: the task that was in progress. */
  resumeFrom?: string | null;
  /** For a reminder call: what to remind about, e.g. "evening Metformin 500". */
  reminderFor?: string | null;
  /** Next scheduled call, spoken in the recap, e.g. "19:30". */
  nextCallTime?: string | null;
  /** About how long the call should run, in minutes. */
  maxCallMinutes?: number;
  /**
   * Whether the voice agent can call tools (log_medicine, create_order, save_story, save_fact).
   * Default true. False for HollrAI, which has none: the brief then never mentions a tool, a
   * medicine id or an order that goes through.
   */
  hasTools?: boolean;
}

/** Pilot languages: Hindi and English only. More languages come later. */
const PILOT_LANGUAGES: readonly LanguageCode[] = ["hi", "en"];

const LANGUAGE_NAME: Record<LanguageCode, string> = {
  hi: "Hindi",
  en: "English",
  mr: "Marathi",
  gu: "Gujarati",
  ta: "Tamil",
  kn: "Kannada",
  te: "Telugu",
  ml: "Malayalam",
  bn: "Bengali",
};

const ORDER_MODE: Record<OrderMode, string> = {
  approve_each: "the order waits until the family approves it",
  buffer: "the order goes through after a 10-minute window in which the family can cancel it",
  auto: "the order goes through automatically within the spend limit",
};

const rupees = (paise: number) => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
const list = (items: string[], empty = "none yet") => (items.length ? items.join("; ") : empty);

function mealForTime(localTime: string): string {
  const hour = Number(localTime.slice(0, 2));
  if (hour < 11) return "breakfast";
  if (hour < 16) return "lunch";
  return "dinner (or the evening snack if dinner isn't done yet)";
}

/** Low mood for the last three calls (score 2 or below), spec §6.3 step 6. */
function moodIsLow(recent: number[]): boolean {
  const lastThree = recent.slice(-3);
  return lastThree.length === 3 && lastThree.every((score) => score <= 2);
}

/** Where the memory question comes from: what is known about her, or her own past if nothing is. */
function memoryQuestionSource(ctx: AgentContext): string {
  const hasSomethingToAskAbout = ctx.topicsToAsk.length > 0 || ctx.knownStories.length > 0;
  return hasSomethingToAskAbout
    ? "from the topics or stories above"
    : "about their childhood or a festival they love";
}

function dailyTasks(ctx: AgentContext, opts: BriefOptions): string[] {
  const tasks = [
    "Greet them and ask how they are feeling today. If they mention anything from the last call, follow up on it.",
    ctx.medicinesDue.length
      ? "Ask about each medicine due (listed above), one at a time. If one was missed, gently suggest taking it now and offer to wait."
      : "No medicines are due on this call; skip medicines.",
    `Ask what they had for ${mealForTime(ctx.localTime)} and roughly how much. Nudge gently only if it clashes with their conditions.`,
    "Ask simply about their body today: any pain, how they slept, whether they went for a walk.",
    `Ask one memory question, out of curiosity, ${memoryQuestionSource(ctx)}.${opts.hasTools === false ? "" : " Save any story they tell."}`,
    "Ask how their mind and mood are today.",
  ];
  if (ctx.features.moodRemedies && moodIsLow(ctx.recentMood)) {
    tasks.push(
      "Their mood has been low for the last few days. If they still sound low, gently suggest a short walk or a few slow breaths together, and offer to stay on the line.",
    );
  }
  if (ctx.features.affirmations) {
    tasks.push(
      "If the mood allows, say three short positive affirmations together, for example: I am healthy, I like my life, I want to live more. Skip this if they are upset.",
    );
  }
  tasks.push(
    opts.hasTools === false
      ? `Check whether any medicine is running low. If so, confirm the name and quantity and say you will tell ${ctx.admin.name}.`
      : "Check whether any medicine is running low. If so, confirm the name and quantity, then create the order.",
    ...(opts.extraTasks ?? []).map((task) => `From the family: ${task}`),
    `Ask if they'd like to pass a message to ${ctx.admin.name}.`,
    "Close with a one-line recap and the next call time, then end the call.",
  );
  return tasks;
}

function onboardingFocus(ctx: AgentContext, callNumber: number, hasTools: boolean): string {
  if (callNumber === 2) {
    return "Learn their daily routine: waking time, prayers, meals, walk, TV shows, sleep.";
  }
  if (callNumber === 3) {
    return `Learn which medicines they take and when, in their own words, and what they enjoy: songs, food, festivals, topics.${hasTools ? " Save anything that doesn't match the medicine list above as a fact." : ""}`;
  }
  return `Introduce yourself honestly: an AI helper set up by their ${ctx.admin.relation} ${ctx.admin.name}, who will call every day, and whose family can see short summaries of the calls. Ask whether that is all right. Then ask about their family: names, relations, where they live.`;
}

function onboardingTasks(ctx: AgentContext, hasTools: boolean): string[] {
  const callNumber = ctx.onboardingCallNumber ?? 1;
  return [
    `This is onboarding call ${callNumber} of 3. ${onboardingFocus(ctx, callNumber, hasTools)}`,
    ...(hasTools ? ["Save every new fact with save_fact as you hear it."] : []),
    "Keep the rest of the call light: ask about medicines due (listed above), today's food, and how they are feeling.",
    "Close warmly, say when you'll call next, and end the call.",
  ];
}

function tasksFor(ctx: AgentContext, opts: BriefOptions): string[] {
  switch (ctx.callType) {
    case "onboarding":
      return onboardingTasks(ctx, opts.hasTools !== false);
    case "reminder":
      return [
        `This is a short reminder call about: ${opts.reminderFor ?? "the medicine due now (listed above)"}.`,
        "Greet them briefly, give the reminder, and confirm whether it is done. If not, offer to wait while they do it.",
        "Say goodbye warmly and end the call. Don't start a full check-in.",
      ];
    case "callback":
    case "inbound": {
      const how =
        ctx.callType === "callback"
          ? "gave a missed call and you are calling back"
          : "have called you";
      return opts.checkinDoneToday
        ? [
            `They ${how}. Open warmly and let them lead.`,
            opts.hasTools === false
              ? "Have an open, friendly conversation. Notice anything about health, medicines or meals that comes up."
              : "Have an open, friendly conversation. Log anything about health, medicines or meals that comes up.",
            "If they want company on a walk, stay with them and keep the talk light.",
          ]
        : [
            `They ${how}. Open warmly and ask what they wanted to talk about first.`,
            "Today's check-in isn't done yet. Once they've said what they wanted to, cover it:",
            ...dailyTasks(ctx, opts).slice(1),
          ];
    }
    case "retry":
      return [
        opts.resumeFrom
          ? `The last call dropped during: ${opts.resumeFrom}. Briefly say you were cut off and continue from there.`
          : "The last attempt failed. Greet them as usual.",
        ...dailyTasks(ctx, opts).slice(1),
      ];
    default:
      return dailyTasks(ctx, opts);
  }
}

export function buildCallBrief(ctx: AgentContext, opts: BriefOptions = {}): string {
  // Any language outside the pilot falls back to Hindi, since parents with another mother tongue
  // usually also speak Hindi.
  const start = PILOT_LANGUAGES.includes(ctx.parent.primaryLanguage)
    ? ctx.parent.primaryLanguage
    : "hi";
  const languages =
    start === "hi"
      ? "start in Hindi; switch to English or a Hindi-English mix if they do"
      : "start in English; switch to Hindi or a Hindi-English mix if they do";
  const unsupported = [ctx.parent.primaryLanguage, ...ctx.parent.otherLanguages].filter(
    (code) => !PILOT_LANGUAGES.includes(code),
  );
  const hasTools = opts.hasTools !== false;
  const medicines = ctx.medicinesDue.length
    ? ctx.medicinesDue
        .map((m) => `${m.name} at ${m.time}${hasTools ? ` (medicine_id ${m.medicineId})` : ""}`)
        .join("; ")
    : "none on this call";
  const ordering = !hasTools
    ? `you cannot place orders. If a medicine is running out, confirm the name and amount and say you will tell ${ctx.admin.name}`
    : ctx.features.ordering === "auto" || ctx.features.ordering === "buffer"
      ? `${ORDER_MODE[ctx.features.ordering]}, weekly limit ${rupees(ctx.spendLimitPaise)}`
      : ORDER_MODE[ctx.features.ordering];

  const lines = [
    "# CALL BRIEF",
    `You are ${ctx.persona.name}, speaking as a ${ctx.persona.gender}. Tone: ${ctx.persona.tone}.`,
    `You are calling ${ctx.parent.name}. Address them as "${ctx.parent.addressAs}". You call on behalf of their ${ctx.admin.relation} ${ctx.admin.name}, who lives in ${ctx.admin.city}.`,
    `Languages: ${languages}.`,
    unsupported.length
      ? `Their profile also lists a language you can't speak yet (${unsupported.map((code) => LANGUAGE_NAME[code]).join(", ")}). If they use it, reply in simple Hindi.`
      : "",
    `Health conditions: ${list(ctx.parent.conditions, "none recorded")}. Memory-loss flag: ${ctx.parent.dementiaFlag ? "ON" : "off"}.`,
    `Today: ${ctx.date}, local time ${ctx.localTime}${ctx.festivalToday ? `, festival: ${ctx.festivalToday}` : ""}.`,
    `Call type: ${ctx.callType}. Aim for about ${opts.maxCallMinutes ?? 6} minutes.`,
    "",
    `Medicines due: ${medicines}.`,
    `Medicine orders: ${ordering}.`,
    `Last call: ${(ctx.recentSummary ?? "no previous call").replace(/\.$/, "")}.`,
    `Recent mood scores, oldest to newest (1 low, 5 high): ${list(ctx.recentMood.map(String), "none yet")}.`,
    `Family: ${list(ctx.familyFacts)}.`,
    `Routine: ${list(ctx.routine)}.`,
    `Topics the family wants you to ask about: ${list(ctx.topicsToAsk)}.`,
    `Stories they have told before (use these for gentle recall; never quiz): ${list(ctx.knownStories)}.`,
    opts.nextCallTime ? `Next call: ${opts.nextCallTime}.` : "",
    "",
    "## Today's tasks, in order",
    ...tasksFor(ctx, opts).map((task, i) => `${i + 1}. ${task}`),
  ];
  return lines.filter((line, i, all) => !(line === "" && all[i - 1] === "")).join("\n");
}
