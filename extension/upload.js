// Uploads your data to your account every 5 minutes, but only while you're logged in on the website.
// It uses the website's login cookie, which Chrome allows because of "host_permissions" in manifest.json.
//
// These are kept in chrome.storage.local next to the data:
//   uploadTo    the website you're logged in on, such as "https://sealscroll.com", or null if you aren't
//   uploadedTo  the website your data was last sent to
//   unsent      the hours that changed since then, such as ["2026-12-18T14"]
//   deviceId    a random ID, so two computers on one account are added up instead of overwriting each other

const ROWS_PER_UPLOAD = 5000; // the most the API accepts at once

const isData = (key) => /^\d{4}-\d{2}-\d{2}(T\d{2})?$/.test(key);

// Returns true if everything was saved. If an upload is already running, this waits for that one.
let running = null;
function upload() {
  running ??= sendUnsent()
    .catch(() => false) // offline, or the website is down, so it tries again next time
    .finally(() => (running = null));
  return running;
}

async function sendUnsent() {
  const saved = await chrome.storage.local.get(null);
  const site = saved.uploadTo;
  if (!site) return false;

  // A website that has never had your data gets all of it.
  const hours = Object.keys(saved).filter(
    (key) => isData(key) && (saved.uploadedTo !== site || saved.unsent?.includes(key)),
  );
  const deviceId = saved.deviceId ?? crypto.randomUUID();
  if (!saved.deviceId) await chrome.storage.local.set({ deviceId });

  const rows = hours.flatMap((key) =>
    Object.entries(saved[key]).map(([domain, t]) => ({
      day: key.slice(0, 10),
      hour: key.includes("T") ? Number(key.slice(11)) : -1, // the first version only saved whole days
      domain,
      seconds: t.time,
      scrollPx: t.scroll,
      backgroundSeconds: t.background ?? 0,
    })),
  );

  for (let i = 0; i < rows.length; i += ROWS_PER_UPLOAD) {
    const res = await fetch(`${site}/api/usage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, rows: rows.slice(i, i + ROWS_PER_UPLOAD) }),
      credentials: "include",
      signal: AbortSignal.timeout(20_000),
    });
    if (res.status === 401) await chrome.storage.local.set({ uploadTo: null }); // not logged in anymore
    if (!res.ok) return false;
  }

  // Anything that changed while this was sending still has to go next time.
  await inOrder(async () => {
    const now = await chrome.storage.local.get(null);
    const unsent = Object.keys(now).filter(
      (key) => isData(key) && JSON.stringify(now[key]) !== JSON.stringify(saved[key]),
    );
    await chrome.storage.local.set({ uploadedTo: site, unsent });
  });
  return true;
}

// Deletes everything saved on this computer. It gets a new ID too, because otherwise the next upload
// for this hour would replace what the account already has for it.
async function deleteLocal() {
  await running;
  await inOrder(async () => {
    const keys = Object.keys(await chrome.storage.local.get(null)).filter(isData);
    await chrome.storage.local.remove([...keys, "deviceId"]);
    await chrome.storage.local.set({ unsent: [] });
  });
}

// Before the account's history is deleted, this drops whatever would be uploaded again afterwards.
// That includes the current hour, because an upload always sends the whole hour.
async function forgetUnsent() {
  await running;
  await inOrder(async () => {
    const { unsent = [] } = await chrome.storage.local.get("unsent");
    await chrome.storage.local.remove([...unsent, thisHour()]);
    await chrome.storage.local.set({ unsent: [] });
  });
}

// Creating an alarm again restarts its countdown, so this only does it if there isn't one yet.
chrome.alarms.get("upload").then((alarm) => {
  if (!alarm) chrome.alarms.create("upload", { periodInMinutes: 5 });
});
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "upload") upload();
});
