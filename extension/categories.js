// Sorts websites into categories. Anything that isn't listed here counts as "other".
// A name also covers everything under it, so "google.com" includes docs.google.com,
// and "edu" includes every school site. The longest name that fits wins.
// Names with a "/" are the parts of a website listed in background.js, like the New York Times games.

// Small daily games like Wordle. Most of them are from the list at dles.aukspot.com.
const DAILY_GAMES = `
  64ordle.au 7littlewords.com aceattorneydle.fr actorle.tv alphalockgame.net amountle.dev angle.wtf anidle.net
  aniguessr.com animdle.com anthropeum.com antiwordle.com archiguesser.com avatardle.com azgames.io
  babelle.terrylaire.fr badlydrawn.com balatrodle.com ballotblocks.com basketball-5.com batter-up.app bazaardb.gg
  beatmeatboggle.com bibdle.com birdiegame.net blockle.au booksleuth.club bopmatch.com borderguesser.com
  brainbashers.com breadle.us brickdle.com cabletwo.net cadgy.net calclegame.com cancelwise.com
  cardle.boxbox.autos carguesser.com cartoonguesser.pythonanywhere.com cascadle.xyz categories.clevergoat.com
  catfishing.net centroidgame.com centumth.com chainle.io chartle.cc chemdle.com chessguessr.com chiddle.net
  chrono.quest cinenerdle.app circle9puzzle.com clasherdle.pixelcrux.com clickword.org clueraider.com
  coffeefirst.games collagedle.com colordle.ryantanen.com colorfle.com colorguesser.com combinations.org conexo.ws
  cosmeredle.net countryle.com couples.game craftconnections.net craftword.game cramdle.com crayondle.com
  cropple.app crosshare.org crossherd.clevergoat.com crosstune.io crosswordclub.com crosswordle.org
  crosswordle.vercel.app crowdle.gg cryptle.xyz cyphrgame.com daily-headlines.com daily.gametje.com dailyakari.com
  dailyanalogy.com dailybaffle.com dailycrypticle.com dailydozentrivia.com dailyfactorfiction.com
  dailyfastgames.com dailygogen.com dailyjingle.me dailyorbs.com dailyrinds.com dailysalami.com dailytens.com
  dailywalkoff.com daydle.com daydoku.com decipher.wiki decipher.wtf dentotino.com dialed.gg dimensionflux.com
  disordle.com doctordle.org dodeku.com dogdle.org doggle.app dominofit.isotropic.us dooplepuzzle.com
  dothopper.com dowsle.com dungleon.com duolockgame.net echochess.com eightile.com electle.fun elemingle.com
  enchantworldle.com energle.org equations-game.com estimania.app estimatle.com exodle.astrelion.com facedle.app
  faceguesser.com faces.wtf faroutquiz.com faustdle.com fermi.gg fibble.xyz figure.game filmlink.io fivefold.ca
  flagdle.org flagdoku.com flagsgame.net flashpoptiles.com flickle.app flipple.clevergoat.com flipsies.dev
  forgeous.fun fortnitedle.net foximax.com framedle.com framedle.org freehand.fun fridgle.net frognoggin.com
  fromthethink.com fun.chicagotribune.com fusele.netlify.app futbol11.com gamebunny.app games.usatoday.com
  gaps.wtf gauntle.com geoconnections.net geodle.me geonections.com geoquest.gg georankle.io geozee.earth
  gerrymandle.com giffle.com gisnep.com globehoppr.com globeiku.com globle-capitals.com glyph.today gnarlyq.com
  gramjam.app griddable.co.uk griddlegame.io gridogram.com guessdash.com guessthe.house guesstheangle.wtf
  guessthebook.app guessthechain.com guessthelogo.wtf guessthemovie.name guessthephrase.xyz haggle.gg halfsies.dev
  harmonies.io harrypotterdle.com headline.fromthethink.com heardle.info hellowordl.net hexcodle.com
  hidden-mirrors.com histordle.com hoopgrids.com hotsdle.zgame.studio howlongtobeat.com huedle.uk
  huewords.snellman.net icalledgame.hoopgrids.com imsqueezy.com inkwellgames.com isaacle.net isaaconnect.com
  jeopardiem.com jigsawexplorer.com jigsy.app jingle.rs jinxed.party jojodle.app jumblie.com karat.auronymous.com
  kendisc.com kickoffleague.com kindahardgolf.com knotil.us krillion.dev krillion.game krillion.io krillion.org
  landmarkdgame.com landmarkr.app langle.uk languagetree.app lessgames.com letroso.com letterboxdle.net
  lettered.io letterinth.com letteripher.com letterrankd.com lex.games lexagon.com lexicle.com lingule.xyz
  linxicon.com lirdle.com locatle.strct.net lockle.app logiquiz.com loopy.wtf lostintranslationdaily.com
  luckle.org lyricle.app magicalferry.com magnitudle.com mahjong-handle.update.sh mapgame.net maplewordle.com
  marathondle.com mathdle.app mathler.com matle.io mazele.io mazetangle.com mcdle.net meloguessr.com mentle.gg
  mineswifter.com minigolfle.com mirrormirrorgame.com mlbpickle.com moneyline.fromthethink.com
  monster-hunter-dle.akato.fr morsle.fun motionpath.app moviedle.xyz moviegrid.io moviepyramid.io moviereveal.io
  moviesnake.io movietimeliner.com movietomovie.com mowkoban.com muhashi.com murdle.com musicle.app
  musictimeliner.com musicvidle.com neighborle.com neograms.app nerdcube.games nibble.games nodes-game.com
  nonodaily.com nookle.net numbercrunch.fun numberisland.com numbersalad.com numble.wtf numbobulate.com odle.app
  omiword.com oneuppuzzle.com ordeno.ws originle.io owdle.guessing.day packle.top padlockgame.net pairdown.com
  palwordle.net panigma.fr parlorbox.com passportle.lordos.tech pastpuzzle.de patchdle.com pell.achromath.com
  perceptle.com perfectpitchpuzzle.com pernight.app petalgrams.com petguessr.com phrasle.com picsey.io
  pikadoku.dentotino.com pivotthegame.com pixletters.com planespottle.net platedle.day plausiblegame.com
  play-birdle.com play-wordfall.com play.songswipe.fun play.timeswipe.fun play.treasureguessr.com playcineline.com
  playdecodex.com playdisorderly.com playfactual.com playfliplist.com playfreestyle.co playkrillion.com
  playlinkr.net playorbits.com playpicklechess.com playpivots.com playpocketpuzzles.com playqueensweep.com
  playscramble.vercel.app playsillylittlegames.com playspindle.com playtimelines.com playwordlink.com
  playwordsmyth.com playworpel.com playzaggle.com plotwords.com poemdle.org pokecryptic.com pokedle.com
  pokedoku.com pokegrid.net pokerating.com poklegame.com polygonle.com ponderclub.co poopguessr.com poople.io
  powerscadle.com princechazz.com puckdoku.com pufferdle.com putt.day puttsies.dev puzzletrail.games puzzlist.com
  puzzmallow.com pyralinks.com pzlgames.com quintalist.com quintessential.fun quiple.xyz quizl.io quizmoji.com
  quolture.com quotadle.com quotesed.com r6dle.net rackdle.fun radiordle.org rankle.app realbirdfakebird.com
  realflagfakeflag.com regexle.com regexle.ithea.de reheardle.com relatle.io retrotrivia.games reversle.net
  rewordio.com rhymetime.co riddl.ing ripplegame.app rngdle.com rogule.com rotaboxes.com royaledle.com runedle.com
  satle.ca satpixel.com scrandle.com scrokkle.io seadle.muhashi.com searchle.net seedle.io semantle.pimanrul.es
  setfury.com shikakuofthe.day showdle.com shrinkle.org silksongdle.com smixed.com sortdle.com soundofsliver.com
  spaceword.org spectrle.games spell-bee.com spelliegame.com spellsbee.com spiredle.com spiredle.net
  spongedle.onrender.com spot-differences.com squares.org squareword.org squigdle.com squishybilliards.com
  stackdle.dev stacked.clevergoat.com stackle.fun stardewdle.com statpadgame.com statt-land-song.ch steamdle.com
  steppedupdle.com stepwords.xyz storylines.redividers.app streetfighterdle.net sudoker.io summit-puzzle.me
  summitgame.io summle.net sumplete.com symble.app synthia.space synthmaze.heliante.io takes.clevergoat.com
  talldle.com tally-game.com techyonic.co terradle.com terrariadle.com tf2dle.com tftdle.gg the-daily-spell.com
  thechnlnk.com thecluetube.com thedailyburgle.app thehexhunt.com theletterloop.com thewikigamedaily.com
  thingdle.app thinkygames.com thirdle.org threemagicwords.app throughword.app tictacword.com tiledwords.com
  tileknight.com tilt.day tiltanic.com timdle.com timecube.in timeline.fromthethink.com timingle.danielbrandao.dev
  toddle-puzzle.web.app topfivetrivia.com towerofquestions.com tracellgame.com traindle.io travelguessr.com
  tripletgame.com truncate.town tumblecricket.net tuneguessr.net tv.heardledecades.xyz typecircuit.com umadle.net
  umpscount.com uncrossy.com unlabeled.dev valodle.eu verticle.netlify.app vexle.org vgbandle.app videopuzzle.org
  viewdle.org vocalstim.app vole.wtf vtuble.moe w2ym.org wallstreetle.com wantedle.com wardlegame.com
  weakdoku.dentotino.com weatherdarts.com weavergame.org weighsies.dev wfhgames.com whereabouts.earth whichyr.com
  whodle.dixonary.co.uk wikirng.com wikitrivia.tomjwatson.com worchle.com word-loop.com word.golf word500.com
  wordall.xyz wordamid.com wordbox.game wordcrux.com wordga.com wordgrid.clevergoat.com wordgy.com wordistance.com
  wordladder.com wordnerd.co wordsalad.online wordsfordays.com wordwaffle.org wordwavr.app wormle.com wowdle.app
  wrdlink.io wrestleplay.com wrodeo.com yeartobeat.com yellowyellow.xyz ygodle.net zakuchess.com zebrapuzzles.com
  zeldadle.net zeldle.xyz zonday.app zoomout.videoludid.com zoomzoo.org
`;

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
  games: `${DAILY_GAMES}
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
    sealscroll.com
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
