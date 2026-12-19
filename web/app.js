const $ = (id) => document.getElementById(id);

function post(path, body) {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

$("login").onclick = async () => { // login button
  const res = await post("/api/auth/sign-in/social", { provider: "google", callbackURL: "/" });
  const { url } = await res.json();
  location.href = url; // off to Google, which sends you back here
};

$("logout").onclick = async () => { // logout button
  await post("/api/auth/sign-out", {});
  location.reload();
};

async function start() { // when opening the page, detects signed in or not
  const session = await (await fetch("/api/auth/get-session")).json();
  if (!session) {
    $("status").textContent = "You're not signed in.";
    $("login").hidden = false;
    return;
  }
  $("status").textContent = `Signed in as ${session.user.name}`;
  $("logout").hidden = false;

  const days = await (await fetch("/api/usage")).json();
  $("usage").textContent = JSON.stringify(days, null, 2);
}

start().catch(() => {
  $("status").textContent = "Could not reach the API.";
});