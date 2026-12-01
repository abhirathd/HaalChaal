import calendar from "../photos/calendar.webp";
import chai from "../photos/chai.webp";
import diyaLit from "../photos/diya-lit.webp";
import diyaUnlit from "../photos/diya-unlit.webp";
import garland from "../photos/garland.webp";
import letter from "../photos/letter.webp";
import modaks from "../photos/modaks.webp";
import phone from "../photos/phone.webp";
import photo from "../photos/photo.webp";
import pillbox from "../photos/pillbox.webp";
import stamp from "../photos/stamp.webp";
import strip from "../photos/strip.webp";

export interface PhotoSource {
  src: string;
  /** Pixel size of the file, so the browser reserves the space before it loads. */
  width: number;
  height: number;
}

/**
 * Photographs of the things on Aai's side table, cut out of a white background. Generated with an
 * image model in one matching style; no people appear in any of them.
 */
export const PHOTOS = {
  phone: { src: phone, width: 560, height: 456 },
  pillbox: { src: pillbox, width: 560, height: 263 },
  chai: { src: chai, width: 506, height: 560 },
  diyaUnlit: { src: diyaUnlit, width: 560, height: 430 },
  diyaLit: { src: diyaLit, width: 560, height: 430 },
  modaks: { src: modaks, width: 560, height: 458 },
  stamp: { src: stamp, width: 560, height: 510 },
  letter: { src: letter, width: 560, height: 343 },
  strip: { src: strip, width: 560, height: 295 },
  calendar: { src: calendar, width: 323, height: 560 },
  photo: { src: photo, width: 539, height: 560 },
  garland: { src: garland, width: 1400, height: 550 },
} satisfies Record<string, PhotoSource>;
