// Counts how far you scroll on social sites and Wikipedia, once you've turned that on.
// Listens to scroll events (passive, so it never slows the page) and
// reports the total to the background every 15 seconds.

let pending = 0;
const lastTop = new WeakMap();

document.addEventListener(
  "scroll",
  (e) => {
    // Feeds scroll either the whole page or an inner container (TikTok, Reels).
    const el = e.target === document ? document.scrollingElement : e.target;
    if (!el) return;
    const top = el.scrollTop;
    const prev = lastTop.get(el);
    if (prev !== undefined) pending += Math.abs(top - prev);
    lastTop.set(el, top);
  },
  { capture: true, passive: true }
);

function flush() {
  if (pending < 1) return;
  const px = pending;
  pending = 0;
  try {
    chrome.runtime.sendMessage({ scroll: px, url: location.href }).catch(() => {});
  } catch {
    // extension was reloaded; this old copy of the script can't talk to it anymore
  }
}

setInterval(flush, 15000);
addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flush();
});
