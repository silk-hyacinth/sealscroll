// sealscroll background: every 15s, credit the site you're looking at.
// Data lives in chrome.storage.local, one key per hour (local time):
//   "2026-12-18T14": { "reddit.com": { time: 1230, scroll: 48211, background: 0 }, ... }
// time = seconds looking at it, scroll = CSS pixels scrolled (social sites only),
// background = seconds it played sound while you weren't looking at it.

importScripts("upload.js");

const HEARTBEAT_SECONDS = 15;

function thisHour() {
  const now = new Date();
  const day = now.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
  return `${day}T${String(now.getHours()).padStart(2, "0")}`;
}

// Short-video feeds are saved as their own "site", apart from the rest of it.
const FEEDS = [
  ["youtube.com", /^\/shorts(\/|$)/, "youtube.com/shorts"],
  ["instagram.com", /^\/reels?(\/|$)/, "instagram.com/reels"],
  ["facebook.com", /^\/reels?(\/|$)/, "facebook.com/reel"],
];

// The name a page is saved under: its domain, or one of the feeds above. Never the full URL.
function siteOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const domain = u.hostname.replace(/^(www|m|mobile)\./, "");
    const feed = FEEDS.find(([d, path]) => d === domain && path.test(u.pathname));
    return feed ? feed[2] : domain;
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
    const { [hour]: data = {}, unsent = [] } = await chrome.storage.local.get([hour, "unsent"]);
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

// Scroll distance reported by scroll.js on social sites.
chrome.runtime.onMessage.addListener((msg) => {
  const domain = siteOf(msg?.url);
  const px = Number(msg?.scroll);
  if (domain && px > 0 && px < 1e7) add(domain, "scroll", Math.round(px));
});

// Messages from the website, which reads your data for the heatmap, sends its theme over for the
// popup, and says when you log in or out. Only the addresses under "externally_connectable" in manifest.json can send these.
chrome.runtime.onMessageExternal.addListener((msg, sender, reply) => {
  if (msg?.type === "getUsage") chrome.storage.local.get(null).then(reply);
  else if (msg?.type === "setTheme") {
    const { theme, color, ink } = msg; // color and ink are the background and text colors of the flat theme
    chrome.storage.local.set({ theme, color, ink }).then(() => reply(true));
  } else if (msg?.type === "loggedIn") {
    chrome.storage.local.set({ uploadTo: sender.origin }).then(upload).then(reply);
  } else if (msg?.type === "loggedOut") chrome.storage.local.set({ uploadTo: null }).then(() => reply(true));
  else return;
  return true; // keeps the line open until reply is called
});
