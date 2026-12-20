// The categories of websites. Which site is in which one comes from the extension's list,
// so the website and extension always agree.
import "../../extension/categories.js";

// The name of each category, with some examples to show in settings.
export const CATEGORIES = [
  ["social media", "reddit, youtube, instagram..."],
  ["games", "wordle, roblox, chess.com, steam..."],
  ["productivity", "google, email, school, wikipedia..."],
  ["other", "everything else"],
];

// On other people's pages, some categories are one total instead of a list of sites. That total is named
// after its category, so "productivity" is in productivity.
export function categoryOf(site: string): string {
  return CATEGORIES.some(([name]) => name === site) ? site : (globalThis as any).categoryOf(site);
}
