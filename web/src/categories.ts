// The categories of websites. Which site is in which one comes from the extension's list,
// so the website and extension always agree.
import "../../extension/categories.js";

export const categoryOf: (site: string) => string = (globalThis as any).categoryOf;

// The name of each category, with some examples to show in settings.
export const CATEGORIES = [
  ["social media", "reddit, youtube, instagram..."],
  ["productivity", "google, email, school, wikipedia..."],
  ["games", "roblox, chess.com, steam..."],
  ["other", "everything else"],
];
