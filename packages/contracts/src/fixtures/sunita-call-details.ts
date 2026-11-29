import type { CallDetail, CallSummary } from "../schemas/calls";
import { istDateTimeAfter } from "./time";

type At = (clock: string, dayOffset?: number) => string;

const endOf = (call: CallSummary) => istDateTimeAfter(call.startedAt, call.durationSeconds);

/** Sunita's call log, newest first, and the detail page of every call in it. */
export function createSunitaCallFixtures(parentId: string, at: At, todayHeadline: string) {
  const calls: CallSummary[] = [
    {
      id: "cal_today_morning",
      type: "daily_checkin",
      direction: "outbound",
      status: "completed",
      startedAt: at("08:05"),
      durationSeconds: 412,
      languages: ["mr", "hi"],
      summary: todayHeadline,
    },
    {
      id: "cal_yesterday_evening",
      type: "daily_checkin",
      direction: "outbound",
      status: "completed",
      startedAt: at("19:31", -1),
      durationSeconds: 365,
      languages: ["mr"],
      summary: "Evening tablets taken. Knee pain after the temple visit.",
    },
    {
      id: "cal_two_days_missed",
      type: "daily_checkin",
      direction: "outbound",
      status: "no_answer",
      startedAt: at("08:00", -2),
      durationSeconds: 0,
      languages: [],
      summary: null,
    },
  ];

  const [morning, evening, missed] = calls as [CallSummary, CallSummary, CallSummary];

  const callDetails: CallDetail[] = [
    {
      ...morning,
      parentId,
      endedAt: endOf(morning),
      longSummary:
        "Aai took Metformin and Amlodipine after breakfast. She had poha and chai, and one rasgulla later; Maya reminded her gently about sugar. Her knee still hurts since yesterday's temple visit. She asked Rohan to come home for Diwali.",
      familyMessage: "Rohan ko bolo Diwali pe ghar aana.",
      recordingUrl: null,
      transcript: [
        {
          speaker: "assistant",
          text: "Namaskar Aai, Maya boltey. Kashi aahes aaj?",
          offsetSeconds: 0,
        },
        { speaker: "parent", text: "Theek aahe ga. Thoda thakva aahe.", offsetSeconds: 6 },
        { speaker: "assistant", text: "Sakalchya golya ghetlya ka?", offsetSeconds: 14 },
        { speaker: "parent", text: "Haan, naashtyanantar dono ghetlya.", offsetSeconds: 19 },
        { speaker: "assistant", text: "Chhan. Naashtyala kay khalla?", offsetSeconds: 27 },
        {
          speaker: "parent",
          text: "Pohe aani chaha. Nantar ek rasgulla, bas ekach.",
          offsetSeconds: 32,
        },
        {
          speaker: "parent",
          text: "Gudghya madhe ajun dukhtay, kaal mandirat gele hote.",
          offsetSeconds: 96,
        },
        { speaker: "parent", text: "Rohan ko bolo Diwali pe ghar aana.", offsetSeconds: 371 },
      ],
    },
    {
      ...evening,
      parentId,
      endedAt: endOf(evening),
      longSummary:
        "Evening Metformin taken. She walked to the temple and her left knee hurt afterwards. She sounded calm.",
      familyMessage: null,
      recordingUrl: null,
      transcript: [
        { speaker: "assistant", text: "Aai, sandhyakalchi goli ghetli ka?", offsetSeconds: 0 },
        { speaker: "parent", text: "Ho, aattach ghetli.", offsetSeconds: 5 },
        { speaker: "parent", text: "Aaj mandirat gele, gudgha dukhtoy thoda.", offsetSeconds: 41 },
      ],
    },
    {
      ...missed,
      parentId,
      endedAt: null,
      longSummary: null,
      familyMessage: null,
      recordingUrl: null,
      transcript: [],
    },
  ];

  return { calls, callDetails };
}
