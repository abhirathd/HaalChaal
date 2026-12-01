import { landingData } from "../landing-data";

export type TableObjectId =
  | "letter"
  | "phone"
  | "pills"
  | "chai"
  | "stamp"
  | "calendar"
  | "photo"
  | "strip"
  | "diya"
  | "modaks";

export type NoteSide = "left" | "right" | "top";

export interface TableObjectPlacement {
  id: TableObjectId;
  /** What a screen reader hears: the object, then what pressing it does. */
  label: string;
  /** Desktop position as a share of the hero, from its top-left corner. */
  left: string;
  top: string;
  /** Desktop width; phones use `phoneWidth` in a simple grid instead. */
  width: string;
  phoneWidth: string;
  tilt: number;
  /** Where the note opens, so it never covers the headline. */
  noteSide: NoteSide;
  /** Shown only on wide screens; elsewhere the table would be too crowded. */
  isWideOnly?: boolean;
}

const { addressAs, adminName, stories } = landingData;

/** The ten things on Aai's side table, in the order they are laid down. */
export const TABLE_OBJECTS: TableObjectPlacement[] = [
  {
    id: "letter",
    label: `A letter from ${addressAs} to ${adminName}. Open it`,
    left: "3%",
    top: "11%",
    width: "clamp(130px, 11vw, 168px)",
    phoneWidth: "112px",
    tilt: -8,
    noteSide: "right",
  },
  {
    id: "phone",
    label: "Aai's phone. Hear this morning's call",
    left: "5.5%",
    top: "36%",
    width: "clamp(130px, 11.5vw, 178px)",
    phoneWidth: "116px",
    tilt: -4,
    noteSide: "right",
  },
  {
    id: "pills",
    label: "Her pill box. Open today's compartment",
    left: "2%",
    top: "65%",
    width: "clamp(170px, 14vw, 214px)",
    phoneWidth: "150px",
    tilt: 6,
    noteSide: "top",
  },
  {
    id: "chai",
    label: "Her morning chai. See what she ate",
    left: "17.5%",
    top: "76%",
    width: "clamp(80px, 7vw, 108px)",
    phoneWidth: "74px",
    tilt: 0,
    noteSide: "top",
  },
  {
    id: "stamp",
    label: "A block-print stamp. Stamp the name again",
    left: "19%",
    top: "47%",
    width: "clamp(84px, 7.2vw, 112px)",
    phoneWidth: "80px",
    tilt: 8,
    noteSide: "right",
    isWideOnly: true,
  },
  {
    id: "calendar",
    label: "Her wall calendar. Lift the page",
    left: "86%",
    top: "8%",
    width: "clamp(80px, 6.6vw, 104px)",
    phoneWidth: "72px",
    tilt: 3,
    noteSide: "left",
  },
  {
    id: "photo",
    label: "An old photograph of Nashik, where she married. Read the story",
    left: "75.5%",
    top: "28%",
    width: "clamp(110px, 9.5vw, 146px)",
    phoneWidth: "104px",
    tilt: -3,
    noteSide: "top",
  },
  {
    id: "strip",
    label: "Her Metformin strip. See the refill",
    left: "87%",
    top: "47%",
    width: "clamp(120px, 10vw, 156px)",
    phoneWidth: "112px",
    tilt: -10,
    noteSide: "left",
    isWideOnly: true,
  },
  {
    id: "diya",
    label: "A brass diya. Light it to see the evening in San Francisco",
    left: "78%",
    top: "68%",
    width: "clamp(110px, 9.4vw, 142px)",
    phoneWidth: "100px",
    tilt: 0,
    noteSide: "top",
  },
  {
    id: "modaks",
    label: "A plate of modaks. Read the story",
    left: "64%",
    top: "82%",
    width: "clamp(124px, 11vw, 168px)",
    phoneWidth: "124px",
    tilt: 2,
    noteSide: "right",
  },
];

const storyText = (topic: string) => stories.find((story) => story.topic === topic)?.text ?? "";

export interface ObjectNoteContent {
  title: string;
  body: string;
  /** Aai's own words keep their language so screen readers pronounce them. */
  lang?: string;
}

/** What each object says when pressed. The phone and stamp act instead of speaking. */
export const OBJECT_NOTES: Partial<Record<TableObjectId, ObjectNoteContent>> = {
  letter: {
    title: `${addressAs}, for ${adminName}`,
    body: "Rohan ko bolo Diwali pe ghar aana.",
    lang: "hi",
  },
  pills: {
    title: "8:00 am, both taken",
    body: "Metformin and Amlodipine after breakfast. Maya asked gently and she said yes.",
  },
  chai: {
    title: "Breakfast",
    body: "Poha and chai. One rasgulla too, noted kindly for her diabetes.",
  },
  calendar: {
    title: "Tomorrow, 8:05 am",
    body: "Maya calls at the same time every day. If she misses it, Maya tries again at 8:30.",
  },
  photo: { title: "Her wedding, 1975", body: storyText("Her wedding") },
  strip: {
    title: "Three tablets left",
    body: `The Metformin refill waits for ${adminName} to approve. Nothing is ordered without him.`,
  },
  modaks: { title: "Cooking for Ganpati", body: storyText("Cooking for Ganpati") },
};

/** The diya's note depends on whose time of day it is. */
export function diyaNote(isEvening: boolean): ObjectNoteContent {
  return isEvening
    ? {
        title: "6:35 pm, San Francisco",
        body: `${adminName} gets home and reads how her day went.`,
      }
    : { title: "8:05 am, Thane", body: `Morning again. Time for ${addressAs}'s call.` };
}
