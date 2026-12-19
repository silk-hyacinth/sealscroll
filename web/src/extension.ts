// Sends messages to the extension. The other end is at the bottom of extension/background.js.

// Copy this from chrome://extensions
const EXTENSION_ID = "mapgkfdaidfajdedehgfcgcbbpnghmpg";

// Returns the extension's reply, or null if the extension isn't there.
export async function askExtension(message: { type: string; [key: string]: string | string[] }): Promise<any> {
  try {
    return (await (window as any).chrome.runtime.sendMessage(EXTENSION_ID, message)) ?? null;
  } catch {
    return null;
  }
}
