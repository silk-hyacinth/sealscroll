// The privacy policy, linked at the bottom of every page. Keep it matching what sealscroll really does.

export function Privacy() {
  return (
    <main className="page privacy">
      <h2>privacy</h2>
      <p>
        sealscroll shows you how much time you spend doomscrolling on websites and how far you doomscroll.
      </p>
      <p>
        We save the name of sites (only the site names with no paths, e.g. sealscroll.com, except that YouTube Shorts,
        Instagram Reels and Facebook Reels are counted as their own sites), duration spent on sites, duration of songs
        and other sound playing in background, and scroll distance on social media and Wikipedia. Full addresses, page
        contents, searches, and user typing are never saved. All features can be opted out of
        in <a href="/settings#extension">sealscroll.com/settings</a>.
      </p>
      <p>
        All data is stored locally, unless logged in, after which it will be stored in a user's account for them to see
        across devices. Accounts store only the Google account information that Better Auth saves by default, and the
        individual users' customization settings.
      </p>
      <p>
        Only individual users can see their own data, unless they add friends who can see the scrolling history that they
        decide to allow friends to see (can be customized in friends settings), or if a user decides to make their
        profile public. No individual website names that are not social media, productivity, or game websites will be
        visible to other people even if shared; they will only be seen as time spent scrolling "other".
      </p>
      <p>
        All data can be deleted on request; go to the delete buttons
        at <a href="/settings#account">sealscroll.com/settings</a>. "Delete account" deletes all data associated with a
        user's account including Google information and scrolling data. "Delete local history" deletes local data from
        the extension. "Delete account history" will delete all stored scrolling history on our servers. Server backups
        are deleted within about a month.
      </p>
      <p>
        sealscroll's use of data follows the Chrome Web Store User Data Policy, including the Limited Use requirements.
        Nothing is monetized.
      </p>
    </main>
  );
}
