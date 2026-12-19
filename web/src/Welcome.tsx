// What people see when they don't have the extension and aren't logged in.

export function Welcome() {
  return (
    <main className="welcome">
      {/* these two links don't go anywhere until the store page and public profiles exist */}
      <p className="big">Install the <a href="#">sealscroll extension</a> to get started!</p>
      <p>
        or <button className="link" popoverTarget="login">log in</button> to see your scroll history, or check out the
        dev's sealscroll at <a href="#">sealscroll.com/phyr</a>
      </p>
    </main>
  );
}
