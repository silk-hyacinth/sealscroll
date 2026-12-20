// What people see when they don't have the extension and aren't logged in.

export function Welcome() {
  return (
    <main className="welcome">
      {/* this link doesn't go anywhere until the extension is in the store */}
      <p className="big">Install the <a href="https://chromewebstore.google.com/detail/sealscroll/hhpfpjomiggapchdobjlaiakjomimmlj" target="_blank">sealscroll extension</a> to get started!</p>
      <p>
        or <button className="link" popoverTarget="login">log in</button> to save and share your scroll history with your friends, or check out the
        dev's public sealscroll at <a href="/phyr">sealscroll.com/phyr</a>
      </p>
    </main>
  );
}
