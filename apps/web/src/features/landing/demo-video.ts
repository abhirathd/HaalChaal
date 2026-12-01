/** The team's demo video on YouTube. It must stay Public or Unlisted to play on the page. */
export const DEMO_VIDEO = {
  youTubeId: "eBA7oZufOw8",
  title: "HaalChaal demo: Maya's daily call home",
  /** Where Maya's call starts in the video, so Aai's phone can jump straight to it. */
  callStartsAtSeconds: 0,
} as const;

/**
 * The privacy-enhanced YouTube player (no tracking cookies until someone presses play), starting
 * at `startSeconds`. It plays at once because it only loads after a click.
 */
export function demoVideoEmbedUrl(startSeconds: number): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    playsinline: "1",
    start: String(Math.max(0, Math.floor(startSeconds))),
  });
  return `https://www.youtube-nocookie.com/embed/${DEMO_VIDEO.youTubeId}?${params.toString()}`;
}
