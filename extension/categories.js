// Sorts websites into categories. Anything that isn't listed here counts as "other".
// A name also covers everything under it, so "google.com" includes docs.google.com,
// and "edu" includes every school site. The longest name that fits wins.
// Names with a "/" are the parts of a website listed in background.js, like the New York Times games.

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
    nytimes.com/games linkedin.com/games merriam-webster.com/games theatlantic.com/games
    sports-reference.com/immaculate-grid puzzmo.com puzzgrid.com minutecryptic.com wordiply.com cluesbysam.com
    raddle.quest parseword.com enclose.horse wordleunlimited.org wordlegame.org wordly.org wordlewebsite.com
    wordhurdle.in dordle.io quordle.com octordle.com sedecordle.com duotrigordle.com kilordle.com xordle.org
    crosswordle.com squaredle.app squaredle.com wafflegame.net nerdlegame.com betweenle.com contexto.me
    semantle.com certitudes.org redactle.net connectionsunlimited.org connectionsgame.org swellgarfo.com
    playqueensgame.com queensgame.vercel.app teuteuf.fr globle-game.com globle.org worldlegame.io travle.earth
    flagle.io flagle-game.com tradle.net geogridgame.com maptap.gg foodguessr.com phoodle.net costcodle.com
    metazooa.com birdle.app timeguessr.com chronophoto.app whentaken.com thrice.geekswhodrink.com framed.wtf
    episode.wtf gamedle.wtf guessthe.game actorle.com cinemadle.com posterdle.com bandle.app spotle.io heardle.fun
    heardledecades.com guesstheaudio.com housle.house listed.fun lordle.com loldle.net pokedle.net
    squirdle.fireblend.com onepiecedle.net narutodle.net smashdle.net dotadle.net overwatchle.com minecraftle.com
    genshindle.com marveldle.com potterdle.com poeltl.nbpa.com weddlegame.com immaculategrid.com aukspot.com
    skribbl.io gartic.io garticphone.com sketchful.io drawize.com drawasaurus.org agar.io agma.io gota.io senpa.io
    alis.io germs.io cellcraft.io slither.io wormate.io worms.zone snake.io snay.io powerline.io
    littlebigsnake.com splix.io hexanaut.io paper.io paper-io.com hole-io.com voodoo.io territorial.io
    openfront.io generals.io kiomet.com hexagor.io hexarena.io diep.io arras.io digdig.io florr.io mope.io
    deeeep.io evoworld.io fly-or-die.io evowars.io brutal.io stabfish.io stabfish2.io yohoho.io moomoo.io
    sploop.io taming.io starve.io devast.io zombs.io lordz.io glor.io stein.world hordes.io zombsroyale.io
    surviv.io survev.io suroi.io 1v1.lol krunker.io shellshock.io ev.io venge.io kirka.io voxiom.io deadshot.io
    cryzen.io miniroyale2.io warbrokers.io poxel.io repuls.io veck.io narrow.one gats.io bloxd.io modd.io
    braains.io blobl.io zlap.io betrayal.io smashkarts.io rocketgoal.io nitroclash.io haxball.com tagpro.gg
    koalabeast.com airma.sh mk48.io starblast.io defly.io wings.io copter.io bumper.io tankionline.com bonk.io
    bonkio.com lolbeans.io ducklings.io gpop.io driftboss.io drivemad.io slowroads.io richup.io papergames.io
    playingcards.io secrethitler.io townofsalem.io spyfall.app spyfall.live jklm.fun tetr.io jstris.jezevec10.com
    tetris.com iogames.space iogames.fun
    poki.com crazygames.com coolmathgames.com miniclip.com kongregate.com armorgames.com newgrounds.com
    addictinggames.com y8.com friv.com kizi.com lagged.com agame.com pogo.com arkadium.com silvergames.com
    kbhgames.com gamepix.com 1001games.com onlinegames.io twoplayergames.org primarygames.com gamejolt.com
    sploder.com ninjakiwi.com gameforge.com abcya.com mathplayground.com hoodamath.com prodigygame.com blooket.com
    gimkit.com pokerogue.net dashnet.org play2048.co 2048game.com suikagame.com minesweeper.online
    minesweeperonline.com chromedino.com slope-game.com retrobowl.me cardgames.io solitaired.com solitaire.com
    solitr.com worldofsolitaire.com 247solitaire.com freecell.net mahjong.com cardzmania.com trickstercards.com
    uno-online.io pokernow.com pokernow.club buddyboardgames.com playok.com online-go.com playstrategy.org
    chesstempo.com warzone.com war.app catanuniverse.com sudoku.com websudoku.com sudoku.coach roll20.net
    dndbeyond.com geoguessr.com openguessr.com worldguessr.com geotastic.net sporcle.com jetpunk.com neal.fun
    thewikigame.com wikispeedruns.com akinator.com monkeytype.com typeracer.com nitrotype.com keymash.io
    10fastfingers.com humanbenchmark.com aimlabs.com speedrun.com
    ign.com gamespot.com game8.co liquipedia.net hltv.org vlr.gg faceit.com fandom.com
  `,
};

const categoryByName = new Map(
  Object.entries(CATEGORIES).flatMap(([category, names]) => names.trim().split(/\s+/).map((name) => [name, category])),
);

// "docs.google.com" is looked up as itself, then "google.com", then "com".
function categoryOf(site) {
  if (categoryByName.has(site)) return categoryByName.get(site);
  const parts = site.split("/")[0].split(".");
  for (let i = 0; i < parts.length; i++) {
    const category = categoryByName.get(parts.slice(i).join("."));
    if (category) return category;
  }
  return "other";
}

globalThis.categoryOf = categoryOf; // lets the website use this file too
