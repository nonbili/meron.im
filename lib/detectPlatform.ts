/** The visitor's platform, as an id of components/platforms.ts. Browser only. */
export function detectPlatform() {
  const agent = navigator.userAgent;
  if (/Android/i.test(agent)) return "android";
  // iPadOS calls itself a Mac, but no Mac has a touchscreen.
  if (/iPhone|iPad|iPod/.test(agent) || (/Mac/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Windows/.test(agent)) return "windows";
  if (/Mac/.test(agent)) return "macos";
  if (/Linux|X11/.test(agent)) return "linux";
  return undefined;
}
