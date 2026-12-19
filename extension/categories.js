// Sorts websites into categories. Anything that isn't listed here counts as "other".
// A name also covers everything under it, so "google.com" includes docs.google.com,
// and "edu" includes every school site. The longest name that fits wins.

const CATEGORIES = {
  "social media": `
    facebook.com instagram.com threads.com threads.net x.com twitter.com tiktok.com youtube.com youtu.be
    reddit.com snapchat.com pinterest.com tumblr.com linkedin.com bsky.app mastodon.social twitch.tv kick.com
    quora.com news.ycombinator.com lobste.rs lemmy.world 4chan.org 4channel.org 9gag.com imgur.com ifunny.co
    vk.com ok.ru weibo.com douyin.com xiaohongshu.com rednote.com bilibili.com zhihu.com kuaishou.com
    douban.com lemon8-app.com truthsocial.com gab.com rumble.com dailymotion.com vimeo.com flickr.com
    deviantart.com pixiv.net letterboxd.com nextdoor.com bereal.com yikyak.com digg.com
  `,
  productivity: `
    google.com google.ca google.co.uk google.co.in google.com.au google.de google.fr google.co.jp gmail.com
    bing.com duckduckgo.com search.yahoo.com ecosia.org search.brave.com startpage.com kagi.com baidu.com yandex.com
    mail.yahoo.com proton.me protonmail.com icloud.com zoho.com fastmail.com mail.aol.com gmx.com hey.com tuta.com
    microsoft.com office.com office365.com live.com outlook.com sharepoint.com onedrive.com microsoftonline.com
    cloud.microsoft
    slack.com discord.com zoom.us webex.com whatsapp.com messenger.com telegram.org signal.org groupme.com
    openai.com chatgpt.com claude.ai anthropic.com perplexity.ai grok.com deepseek.com mistral.ai poe.com
    huggingface.co cursor.com
    edu ac.uk edu.au instructure.com powerschool.com blackboard.com schoology.com brightspace.com moodlecloud.com
    gradescope.com piazza.com edstem.org turnitin.com webassign.net zybooks.com mheducation.com pearson.com
    cengage.com collegeboard.org commonapp.org quizlet.com khanacademy.org coursera.org edx.org udemy.com
    duolingo.com brilliant.org chegg.com kahoot.it kahoot.com ankiweb.net overleaf.com wolframalpha.com desmos.com
    jstor.org arxiv.org nih.gov sciencedirect.com springer.com ieee.org acm.org researchgate.net zotero.org
    wikipedia.org wiktionary.org wikimedia.org wikibooks.org merriam-webster.com dictionary.com
    notion.so notion.com notion.site trello.com asana.com atlassian.com atlassian.net monday.com airtable.com
    clickup.com linear.app todoist.com evernote.com miro.com figma.com canva.com adobe.com lucid.app
    dropbox.com box.com grammarly.com deepl.com docusign.com calendly.com doodle.com when2meet.com
    salesforce.com hubspot.com myworkday.com joinhandshake.com indeed.com glassdoor.com
    github.com gitlab.com bitbucket.org stackoverflow.com stackexchange.com leetcode.com codeforces.com
    hackerrank.com kaggle.com replit.com codepen.io w3schools.com developer.mozilla.org npmjs.com pypi.org
    vercel.com netlify.com digitalocean.com cloudflare.com aws.amazon.com squarespace.com localhost
  `,
  games: `
    steampowered.com steamcommunity.com epicgames.com gog.com itch.io battle.net blizzard.com ea.com ubisoft.com
    xbox.com playstation.com nintendo.com now.gg geforcenow.com humblebundle.com
    roblox.com minecraft.net hypixel.net curseforge.com modrinth.com nexusmods.com
    riotgames.com leagueoflegends.com playvalorant.com teamfighttactics.com op.gg u.gg blitz.gg tracker.gg
    hoyoverse.com hoyolab.com mihoyo.com osu.ppy.sh dota2.com bungie.net warframe.com pathofexile.com
    runescape.com worldofwarcraft.com finalfantasyxiv.com maplestory.nexon.net fortnite.com
    chess.com lichess.org pokemonshowdown.com boardgamearena.com colonist.io jackbox.tv codenames.game
    skribbl.io gartic.io garticphone.com agar.io slither.io krunker.io shellshock.io diep.io tetr.io jstris.jezevec10.com
    poki.com crazygames.com coolmathgames.com miniclip.com kongregate.com armorgames.com newgrounds.com
    addictinggames.com y8.com friv.com cardgames.io solitaired.com sudoku.com websudoku.com
    geoguessr.com sporcle.com jetpunk.com worldle.teuteuf.fr neal.fun monkeytype.com typeracer.com nitrotype.com
    ign.com gamespot.com game8.co liquipedia.net hltv.org vlr.gg faceit.com fandom.com
  `,
};

const categoryByName = new Map(
  Object.entries(CATEGORIES).flatMap(([category, names]) => names.trim().split(/\s+/).map((name) => [name, category])),
);

// "docs.google.com" is looked up as itself, then "google.com", then "com".
function categoryOf(site) {
  const parts = site.split("/")[0].split(".");
  for (let i = 0; i < parts.length; i++) {
    const category = categoryByName.get(parts.slice(i).join("."));
    if (category) return category;
  }
  return "other";
}

globalThis.categoryOf = categoryOf; // lets the website use this file too
