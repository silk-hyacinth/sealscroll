// Sends messages to the extension. The other end is at the bottom of extension/background.js.

// The extension's ID in the Chrome Web Store. The "key" in extension/manifest.json gives your own copy the same ID.
const EXTENSION_ID = "hhpfpjomiggapchdobjlaiakjomimmlj";
export const STORE_URL = `https://chromewebstore.google.com/detail/sealscroll/${EXTENSION_ID}`;

// Returns the extension's reply, or null if the extension isn't there.
export async function askExtension(message: { type: string; [key: string]: string | string[] }): Promise<any> {
  try {
    return (await (window as any).chrome.runtime.sendMessage(EXTENSION_ID, message)) ?? null;
  } catch {
    return null;
  }
}
