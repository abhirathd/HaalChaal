import type { DotMetric } from "@/components/signature/DotTracker";
import type { NavSectionItem } from "@/components/ui/scroll-progress-nav";
import { landingData } from "./landing-data";
import { languageName } from "./landing-format";

const { transcript, alerts } = landingData;

export interface Greeting {
  text: string;
  /** BCP 47 tag so screen readers pronounce the script correctly. */
  lang: string;
  language: string;
}

export const GREETINGS: Greeting[] = [
  { text: "कैसी हो?", lang: "hi", language: "Hindi" },
  { text: "कशी आहेस?", lang: "mr", language: "Marathi" },
  { text: "કેમ છો?", lang: "gu", language: "Gujarati" },
  { text: "எப்படி இருக்கீங்க?", lang: "ta", language: "Tamil" },
  { text: "How are you?", lang: "en", language: "English" },
];

export interface CallStep {
  id: string;
  title: string;
  /** What was really said, taken from the seed call. */
  line: string;
  lang: string;
  language: string;
  speaker: string;
  logged: string;
  tone: "tulsi" | "haldi" | "neel";
}

function turnAt(index: number) {
  const turn = transcript[index];
  return {
    line: turn?.text ?? "",
    lang: turn?.language ?? "mr",
    language: languageName(turn?.language ?? "mr"),
    speaker: turn?.speaker === "assistant" ? landingData.persona : landingData.addressAs,
  };
}

export const CALL_STEPS: CallStep[] = [
  {
    id: "greeting",
    title: "A greeting in her language",
    ...turnAt(0),
    logged: "Call answered, 8:05 am, in Marathi",
    tone: "tulsi",
  },
  {
    id: "medicines",
    title: "Tablets, checked gently",
    ...turnAt(3),
    logged: "Metformin 500 mg and Amlodipine 5 mg taken, 8:00 am",
    tone: "tulsi",
  },
  {
    id: "meals",
    title: "What she ate",
    ...turnAt(5),
    logged: "Breakfast poha and chai; one rasgulla, flagged gently for diabetes",
    tone: "haldi",
  },
  {
    id: "memory",
    title: "A story worth keeping",
    line: "Married in Nashik in 1975. The baraat came by bullock cart.",
    lang: "en",
    language: "English, from the seed story",
    speaker: landingData.addressAs,
    logged: "Saved to memories: Her wedding, 1975",
    tone: "neel",
  },
  {
    id: "mood",
    title: "How she sounds",
    ...turnAt(1),
    logged: "Mood: a little tired. Knee pain since yesterday",
    tone: "haldi",
  },
  {
    id: "refill",
    title: "A refill before it runs out",
    line: alerts.find((alert) => alert.type === "order_pending")?.snippet ?? "",
    lang: "hi",
    language: "Hindi",
    speaker: landingData.addressAs,
    logged: "Metformin refill waiting for Rohan to approve",
    tone: "haldi",
  },
  {
    id: "recap",
    title: `A message for ${landingData.adminName}`,
    ...turnAt(7),
    logged: `A one-line summary and Aai's message sent to ${landingData.adminName}`,
    tone: "neel",
  },
];

export const PILOT_METRICS: DotMetric[] = [
  { label: "Calls answered", value: 75, previous: null, tone: "neel" },
  { label: "Families paying after 3 months", value: 60, previous: null, tone: "neel" },
  { label: "Children opening the dashboard weekly", value: 70, previous: null, tone: "neel" },
  { label: "Parents who look forward to the call", value: 80, previous: null, tone: "neel" },
];

export const SAFETY_ITEMS = [
  {
    id: "otp",
    title: "Will Maya ever ask for an OTP or bank details?",
    answer:
      "No, never. Maya does not ask for OTPs, PINs, passwords, card or bank numbers, and she does not ask for money. If Aai starts to share one, Maya stops her kindly, and nothing like it is saved from the call.",
  },
  {
    id: "emergency",
    title: "What happens in an emergency?",
    answer:
      "If Aai says she has fallen, has chest pain or needs help, Maya keeps her calm and on the line and sends you an urgent alert straight away. It is the first thing you see on the dashboard.",
  },
  {
    id: "diagnosis",
    title: "Is this a diagnosis?",
    answer:
      "No. Maya is an AI, not a doctor, and she says so if Aai asks. Mood and memory are shown as trends so you can notice a change, never as a verdict. If you are worried, call her doctor.",
  },
  {
    id: "payment",
    title: "Does Aai ever pay for the calls?",
    answer:
      "No. Calls never cost her anything, not even a recharge. A refill order comes to you first, with a short wait to cancel it, and you set the weekly limit.",
  },
  {
    id: "privacy",
    title: "Who sees what she says?",
    answer:
      "Only the family she agreed to. Maya tells her she is a helper set up by her son or daughter, and you can hide transcripts at any time in Settings.",
  },
];

export const BUILT_WITH = ["Sarvam", "Wispr Flow", "Holler", "Oruk"];

export const NAV_SECTIONS: NavSectionItem[] = [
  { id: "two-places", label: "Two places", index: "01" },
  { id: "how-a-call-goes", label: "How a call goes", index: "02" },
  { id: "what-rohan-sees", label: "What Rohan sees", index: "03" },
  { id: "memories", label: "Memories", index: "04" },
  { id: "pilot-targets", label: "Pilot targets", index: "05" },
  { id: "scale", label: "Scale", index: "06" },
  { id: "safety", label: "Safety", index: "07" },
];
