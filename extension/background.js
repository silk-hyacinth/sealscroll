// sealscroll background: every 15s, credit the site you're looking at.
// Data lives in chrome.storage.local, one key per hour (local time):
//   "2026-12-18T14": { "reddit.com": { time: 1230, scroll: 48211, background: 0 }, ... }
// time = seconds looking at it, scroll = CSS pixels scrolled (social sites only),
// background = seconds it played sound while you weren't looking at it.

importScripts("categories.js", "sees.js", "upload.js");

const HEARTBEAT_SECONDS = 15;

function thisHour() {
  const now = new Date();
  const day = now.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
  return `${day}T${String(now.getHours()).padStart(2, "0")}`;
}

// Parts of a website that are saved as their own "site", apart from the rest of it.
// If one belongs in a different category than its website, list it in categories.js too.
const PARTS = [
  ["youtube.com", /^\/shorts(\/|$)/, "youtube.com/shorts"],
  ["instagram.com", /^\/reels?(\/|$)/, "instagram.com/reels"],
  ["facebook.com", /^\/reels?(\/|$)/, "facebook.com/reel"],
  ["nytimes.com", /^\/(games|crosswords|puzzles)(\/|$)/, "nytimes.com/games"], // wordle, connections, the mini...
  ["linkedin.com", /^\/games(\/|$)/, "linkedin.com/games"], // queens, tango...
  ["merriam-webster.com", /^\/games(\/|$)/, "merriam-webster.com/games"], // quordle and octordle
  ["theatlantic.com", /^\/games(\/|$)/, "theatlantic.com/games"], // bracket city
  ["sports-reference.com", /^\/immaculate-grid(\/|$)/, "sports-reference.com/immaculate-grid"],
];

// The name a page is saved under: its domain, or one of the parts above. Never the full URL.
function siteOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const domain = u.hostname.replace(/^(www|m|mobile)\./, "");
    const part = PARTS.find(([d, path]) => d === domain && path.test(u.pathname));
    return part ? part[2] : domain;
  } catch {
    return null;
  }
}

// Writes go through one queue so a heartbeat and a scroll report
// can't read the same hour at once and overwrite each other.
let queue = Promise.resolve();
function inOrder(job) {
  queue = queue.then(job).catch(console.error);
  return queue;
}

function add(domain, field, amount) {
  return inOrder(async () => {
    const hour = thisHour();
    const saved = await chrome.storage.local.get({ ...DEFAULT_SEES, [hour]: {}, unsent: [] });
    if (!canSee(domain, saved)) return;
    const { [hour]: data, unsent } = saved;
    const entry = (data[domain] ??= { time: 0, scroll: 0, background: 0 });
    entry[field] = (entry[field] ?? 0) + amount; // older entries have no background
    if (!unsent.includes(hour)) unsent.push(hour); // tells upload.js to send this hour
    await chrome.storage.local.set({ [hour]: data, unsent });
  });
}

// The tab you're looking at, or undefined if Chrome isn't the app in front.
async function frontTab() {
  const win = await chrome.windows.getLastFocused().catch(() => null);
  if (!win?.focused) return;
  const [tab] = await chrome.tabs.query({ active: true, windowId: win.id });
  return tab;
}

async function heartbeat() {
  const state = await chrome.idle.queryState(60);
  if (state === "locked") return;

  // Away from the keyboard doesn't count, unless something is playing (videos).
  const front = await frontTab();
  const domain = front && siteOf(front.url);
  if (domain && (state === "active" || front.audible)) add(domain, "time", HEARTBEAT_SECONDS);

  // Every other tab playing sound. Two tabs of the same site count once.
  const playing = await chrome.tabs.query({ audible: true, muted: false });
  const sites = new Set(playing.filter((t) => t.id !== front?.id).map((t) => siteOf(t.url)));
  for (const site of sites) if (site) add(site, "background", HEARTBEAT_SECONDS);
}

setInterval(heartbeat, HEARTBEAT_SECONDS * 1000);

// Chrome can unload this worker when it's quiet. The alarm wakes it back up,
// which re-runs this file and restarts the interval above.
chrome.alarms.create("wake", { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener(() => {});

// Scroll distance reported by scroll.js, if it's turned on.
chrome.runtime.onMessage.addListener((msg) => {
  const domain = siteOf(msg?.url);
  const px = Number(msg?.scroll);
  if (domain && px > 0 && px < 1e7) add(domain, "scroll", Math.round(px));
});

// New people start at the settings, where they can choose what sealscroll sees.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") chrome.tabs.create({ url: "https://sealscroll.com/settings#extension" });
});

// Messages from the website, which reads your data for the heatmap, sends its theme over for the
// popup, changes what sealscroll sees, deletes history, and says when you log in or out.
// Only the addresses under "externally_connectable" in manifest.json can send these.
chrome.runtime.onMessageExternal.addListener((msg, sender, reply) => {
  if (msg?.type === "getUsage") chrome.storage.local.get(null).then(reply);
  else if (msg?.type === "setTheme") {
    const { theme, color, ink } = msg; // color and ink are the background and text colors of the flat theme
    chrome.storage.local.set({ theme, color, ink }).then(() => reply(true));
  } else if (msg?.type === "loggedIn") {
    chrome.storage.local.set({ uploadTo: sender.origin }).then(upload).then(reply);
  } else if (msg?.type === "loggedOut") chrome.storage.local.set({ uploadTo: null }).then(() => reply(true));
  // Whether Chrome lets the extension upload to the website, which people can turn off in Chrome's menus.
  else if (msg?.type === "isAllowed") chrome.permissions.contains({ origins: [`${sender.origin}/*`] }).then(reply);
  else if (msg?.type === "allow") {
    chrome.permissions.request({ origins: [`${sender.origin}/*`] }).then(reply, () => reply(false));
  } else if (msg?.type === "getSees") getSees().then(reply);
  else if (msg?.type === "setSees") setSees(msg).then(() => reply(true));
  // Chrome only shows its question if this came from a click on the website.
  else if (msg?.type === "scrollOn") chrome.permissions.request({ origins: SCROLL_SITES }).then(reply, () => reply(false));
  else if (msg?.type === "scrollOff") chrome.permissions.remove({ origins: SCROLL_SITES }).then(reply);
  else if (msg?.type === "deleteLocal") deleteLocal().then(() => reply(true));
  else if (msg?.type === "deletingAccountHistory") forgetUnsent().then(() => reply(true));
  else return;
  return true; // keeps the line open until reply is called
});
