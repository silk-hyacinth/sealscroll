// sealscroll background: every 15s, credit the site you're looking at.
// Data lives in chrome.storage.local, one key per day:
//   "2026-12-18": { "reddit.com": { time: 1230, scroll: 48211 }, ... }
// time = seconds, scroll = CSS pixels scrolled (social sites only).

const HEARTBEAT_SECONDS = 15;

function today() {
  return new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
}

function domainOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.replace(/^(www|m|mobile)\./, "");
  } catch {
    return null;
  }
}

// Writes go through one queue so a heartbeat and a scroll report
// can't read the same day at once and overwrite each other.
let queue = Promise.resolve();
function add(domain, field, amount) {
  queue = queue
    .then(async () => {
      const day = today();
      const { [day]: data = {} } = await chrome.storage.local.get(day);
      const entry = (data[domain] ??= { time: 0, scroll: 0 });
      entry[field] += amount;
      await chrome.storage.local.set({ [day]: data });
    })
    .catch(console.error);
}

async function heartbeat() {
  const win = await chrome.windows.getLastFocused().catch(() => null);
  if (!win?.focused) return; // Chrome isn't the app in front

  const [tab] = await chrome.tabs.query({ active: true, windowId: win.id });
  const domain = tab && domainOf(tab.url);
  if (!domain) return;

  // Away from the keyboard doesn't count, unless something is playing (videos).
  const state = await chrome.idle.queryState(60);
  if (state === "locked" || (state === "idle" && !tab.audible)) return;

  add(domain, "time", HEARTBEAT_SECONDS);
}

setInterval(heartbeat, HEARTBEAT_SECONDS * 1000);

// Chrome can unload this worker when it's quiet. The alarm wakes it back up,
// which re-runs this file and restarts the interval above.
chrome.alarms.create("wake", { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener(() => {});

// Scroll distance reported by scroll.js on social sites.
chrome.runtime.onMessage.addListener((msg, sender) => {
  const domain = domainOf(sender.url);
  const px = Number(msg?.scroll);
  if (domain && px > 0 && px < 1e7) add(domain, "scroll", Math.round(px));
});
