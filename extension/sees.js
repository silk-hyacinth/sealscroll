// Decides which websites sealscroll sees. Anything it doesn't see is never saved.
// People change this on the website, in settings under "extension", and it stays on this computer.

const DEFAULT_SEES = { sees: ["social media", "games"], blacklist: [], whitelist: [] };

const isListed = (site, list) => {
  const domain = site.split("/")[0];
  return list.some((name) => domain === name || domain.endsWith(`.${name}`));
};

// The blacklist wins, then the whitelist, then the ticked categories.
function canSee(site, { sees, blacklist, whitelist }) {
  if (isListed(site, blacklist)) return false;
  if (isListed(site, whitelist)) return true;
  return sees.includes(categoryOf(site));
}

async function getSees() {
  return { ...(await chrome.storage.local.get(DEFAULT_SEES)), scroll: (await allowedScrollSites()).length > 0 };
}

function setSees({ sees, blacklist, whitelist }) {
  return chrome.storage.local.set({ sees, blacklist, whitelist });
}

// Measuring scrolling means running scroll.js on these sites, which Chrome only allows once someone
// turns it on in settings and says yes. The list is in manifest.json.
const SCROLL_SITES = chrome.runtime.getManifest().optional_host_permissions;

async function allowedScrollSites() {
  const { origins } = await chrome.permissions.getAll();
  return SCROLL_SITES.filter((site) => origins.includes(site));
}

// Turns scroll.js on or off to match what's allowed.
function updateScrollScript() {
  return inOrder(async () => {
    const matches = await allowedScrollSites();
    const [running] = await chrome.scripting.getRegisteredContentScripts({ ids: ["scroll"] });
    if (running) await chrome.scripting.unregisterContentScripts({ ids: ["scroll"] });
    if (matches.length) await chrome.scripting.registerContentScripts([{ id: "scroll", js: ["scroll.js"], matches }]);
  });
}
chrome.permissions.onAdded.addListener(updateScrollScript);
chrome.permissions.onRemoved.addListener(updateScrollScript);
chrome.runtime.onInstalled.addListener(updateScrollScript);
