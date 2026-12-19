// Google's own login button. It opens a popup and hands the result straight to this page,
// so nobody is sent through a long link that Chrome might mistake for a scam.

// Says which app is asking. It isn't a secret, and it has to match GOOGLE_CLIENT_ID in server/.env.
const CLIENT_ID = "482860866677-mvneto6a8m2oktr92t3a42r24afomumd.apps.googleusercontent.com";

// Loads Google's script the first time it's needed.
let loading: Promise<any> | null = null;
function loadGoogle() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = () => resolve((window as any).google.accounts.id);
    script.onerror = () => {
      loading = null; // so it can be tried again
      reject(new Error("couldn't load Google's login"));
    };
    document.head.append(script);
  });
  return loading;
}

// Puts the button inside an element. After someone logs in, onLogin gets a token that proves who they are.
export async function showGoogleButton(element: HTMLElement, onLogin: (token: string) => void) {
  const google = await loadGoogle();
  google.initialize({
    client_id: CLIENT_ID,
    callback: (reply: { credential: string }) => onLogin(reply.credential),
  });
  google.renderButton(element, { text: "continue_with", shape: "square", width: 220 });
}
