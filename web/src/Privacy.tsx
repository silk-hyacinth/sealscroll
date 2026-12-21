// The privacy policy, linked at the bottom of every page. Keep it matching what sealscroll really does.

export function Privacy() {
  return (
    <main className="page fills scrolls privacy">
      <h2>privacy</h2>
      <p>
        sealscroll shows you how much time you spend doomscrolling on websites and how far you doomscroll.
      </p>
      <p>
        We save the name of sites (only the site names with no paths, e.g. sealscroll.com, except that YouTube Shorts,
        Instagram Reels, Facebook Reels and game pages like NYT Games are counted as their own sites), duration spent on sites, duration of songs
        and other sound playing in background, and scroll distance on social media and Wikipedia. Full addresses, page
        contents, searches, and user typing are never saved. All features can be opted out of
        in <a href="/settings#extension">sealscroll.com/settings</a>.
      </p>
      <p>
        All data is stored locally, unless logged in, after which it will be stored in a user's account for them to see
        across devices. Accounts store only the Google account information that Better Auth saves by default, the
        individual users' customization settings, and their friends.
      </p>
      <p>
        Only individual users can see their own data, unless they add friends or decide to make their profile public.
        Other people can only see the names of websites in the categories that a user chooses to show, which are social
        media and games by default (can be changed in <a href="/settings#account">settings</a>). All other websites are
        only seen as total time, such as time spent on "productivity" and "other".
      </p>
      <p>
        Account data is stored on sealscroll databases. All data can be deleted on request; go to the delete buttons
        at <a href="/settings#account">sealscroll.com/settings</a>. "Delete account" deletes all data associated with a
        user's account including Google information and scrolling data. "Delete local history" deletes local data from
        the extension. "Delete account history" will delete all stored scrolling history on our servers. Server backups
        are deleted within about a month. In cases of abuse, sealscroll reserves the right to remove problematic content
        and/or ban accounts. Data of banned accounts will be deleted off of our servers, but you will still be able to
        use the extension locally.
      </p>
      <p>
        sealscroll's use of data follows the Chrome Web Store User Data Policy, including the Limited Use requirements.
        Nothing is monetized.
      </p>
      <p>
        if you have feedback or questions, please email <a href="mailto:seal@sealscroll.com">seal@sealscroll.com</a>!
      </p>
    </main>
  );
}
