// Asks Chrome for permission to measure scrolling. It has to be a click on one of the extension's own pages.
document.getElementById("allow").addEventListener("click", async () => {
  const origins = chrome.runtime.getManifest().optional_host_permissions;
  if (await chrome.permissions.request({ origins })) window.close();
});
