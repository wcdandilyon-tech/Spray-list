# Chrono Command

An idle war game and pixel-art battle simulator. History's commanders, conquerors, dictators and peacemakers are scattered across time.
Pick a commander, raise an army, and fight an endless campaign from the Stone Age to the far future, and beyond.

Open `index.html` in any browser to play. No build step, no installs, no server needed.

## How it plays

- **A battle simulator you watch from above.** Every stage is a real battle seen from a raised, angled camera:
  two armies of individual soldiers march in from opposite sides, pick targets, charge, shoot arrows, fire cannons
  and drop bombs. Fallen soldiers stay on the field until the battle ends. Tap or click anywhere on the field to call
  in a strike at that spot (with Nib Nub's lessons on, this opens up after your first lost battle, when he introduces
  it as a secret weapon; until then the field is just to watch).
- **Buy your army with gold.** Soldiers are recruited with gold and stay yours until a Time Rift. Each unit type's price
  is set by its era, so a new era's units are expensive at first: the recruit button fills up as you save towards them.
  Each extra soldier of the same type costs 1% more. Gold also trains a unit type to higher levels. Every level makes
  the unit stronger and also makes it attack faster: about +14% attack speed by level 10, +31% by level 25 and +50% by
  level 50, approaching +75%. Each blow is lighter by the same share, so a level's damage per second (and the game's
  balance, checked with the headless bot) is the same as before; the soldiers just swing, shoot and fire more often,
  and their attack animation speeds up to match. Opening blows (charges, first strikes) and burning keep their full weight.
- **Build your battle line.** Your army has a capacity (30 at the start, 10 more with every era you reach). Infantry and
  ranged soldiers take 1, cavalry 2 and heavy units 4. In the **Army** tab, choose how many of the soldiers you own march
  into battle (hold + or - to repeat) and mix eras freely. **Auto-build** sends your strongest soldiers instead.
- **Upgrading made easy.** The Army page's **Best upgrade** names the single buy that makes your side strongest for its
  price (`CW.bestBuy` in `js/engine.js`): training a unit type that marches, recruiting one more of the best soldier of
  a kind (scored by what it adds to the army auto-build would field, so nobody is bought to sit in reserve), or training
  your commander (+3% army damage and health a level) or a partner. One tap buys it; hold to keep buying. Turn on
  **Auto-upgrade** and it spends your gold that way by itself, four times a second. In the bot test, spending only on
  Best upgrade reached stage 123 in an hour, against 94 for the hand-tuned bot. Every Recruit, Train and leader Train
  button also repeats while held, after a short pause, so a finger that starts a scroll on one never buys anything.
- **Big battles.** Enemy armies grow through each era from 75% to 125% of your capacity, so late battles put 300 or more
  soldiers on the field at once.
- **Equip unit attributes.** Each unit type has attribute slots (a 2nd at level 10, a 3rd at level 30). Equip any of
  19 attributes you've unlocked, such as Sharpened, Shield Wall, Fire, Piercing, Blast, Lifesteal, Field Medic or
  Phase Shift, and every soldier of that type gets it. Each one says exactly what it does.
- **56 unit types across 14 eras,** four per era (infantry, ranged, cavalry, heavy), each with a built-in trait: club
  warriors and mammoth riders, chariots, legionaries and war elephants, Viking raiders and mangonels, knights and
  trebuchets, samurai and cannons, landships, tanks and fighter planes, attack helicopters, stealth bombers, power armor,
  battle mechs, space marines and titan mechs. New units arrive already trained close to your best unit's level.
- **Leader battles.** Every third stage you face a famous leader who fights as a giant on the field with a timer,
  and whose attributes power their army. Win and they join your roster. 138 in all, from a Stone Age caveman, Otzi,
  Gilgamesh and Hatshepsut to Alexander, Caesar, Nero, Ragnar, King Arthur, Kublai Khan, Mehmed II, Napoleon, Frederick the Great,
  Grant, Hitler, Stalin, Mussolini, Rommel, Zhukov, Mao, Khrushchev, Pol Pot, Idi Amin, Gandhi, Martin Luther King Jr.,
  Mandela, Obama, Putin, Kim Jong Un, Zelenskyy, Charlie Kirk and Donald Trump, plus original future rulers (a cyborg
  assassin, Robo Hitler, an android queen, a neon shogun, a space admiral, the Archon) and, once time shatters, the Devil, Santa Claus and God.
- **Commanders on the battlefield.** Your commander and two partners fight in the battle as full-body sprites. If one
  falls, their attributes switch off for the rest of that battle.
- **Change your team any time.** Every leader you defeat joins your roster. The Team page shows your three spots
  (commander and two partners, each with a **Train** button) above the rest of your leaders: tap a leader, then the spot
  you want them in, or a spot first and then a leader. Tapping two spots swaps them, tapping the same one again cancels,
  and holding a picture opens that leader's page. From the Codex you can also hold a leader and tap **Make commander**
  or **Partner instead of ...**.
  The new leader steps onto the battlefield at once, in the place and with the same share of health as the leader they
  replace (a fallen leader's replacement stays down until the next battle). Picking someone already on the team swaps
  their places.
- **Front lines or behind the army.** Choose where each leader fights in the Team tab. Warriors, conquerors,
  revolutionaries and defenders excel at the front (+20% attribute strength and +50% damage there); strategists, tyrants,
  statesmen, peacemakers and orators excel commanding from behind (+20% attribute strength and a 30% faster special meter,
  out of the fighting). Each leader starts where they excel.
- **Special meters and special moves.** Each of your three leaders has a meter that fills when your army defeats an
  enemy, by that unit's share of the enemy army: a heavy unit (4 capacity) is worth four infantry, so beating weak units
  fills it slowly. The commander charges at the full rate, partners at 80%, and meters carry over between battles.
  Every leader has **three specials of their own** (411 in all) and equips one at a time; its kind sets the meter it
  needs, from 70% (stuns, tributes) to 100% (barrages, charges, infernos, executions). There are 15 kinds, from barrages,
  charges and snipes on the enemy leader to rallies, fortify, mass heals, revives, stuns, terror, infernos, war tributes,
  reinforcements, executions, life drain and shields. Each kind has its own pixel icon (`img/kinds/`), shown on the
  leader chips, in the special popup, on the Team page and in the Codex. When a special fires, the battle shows just
  the leader and the move name.
  **Tap** a leader's button to fire their special as soon as it is charged (before that, a tap just says how far
  along it is). **Press and hold** the button to read what the special does, and, once the leader has prestiged, to
  switch to another of their specials; tap the battlefield to put that card away (that tap doesn't strike). With a
  keyboard, Enter opens the card, which then has a Use button. Meters fill as your army defeats enemy soldiers; in a
  leader battle, once the enemy leader stands alone, they fill from the blows struck at the leader instead (every 1%
  of the leader's health: 1.2 points) plus a steady charge of 5 points a second (`CFG.aloneCharge`), so specials
  still come. While that lasts, the meters shimmer, each charging leader gets a small **+** badge, the leader's bar at
  the top says **Alone! Meters charging**, and the first time it happens Nib Nub explains it.
  Auto specials fires a charged special after 4 seconds. Enemy leaders have a meter too; once time shatters they may use
  any of their three.
- **Leader prestige (after the main story).** Leaders start with only their first special. Prestige opens once the main
  story is over, when you finish the time pathway through the Galactic Age (right where a Time Rift would come next), and it
  stays open in every later run. From then on each leader has two prestige goals of their own, counted while they command,
  partner or fight in the ranks: the Devil prestiges after 666 and then 6,666 defeated enemies,
  Leonidas after 300 infantry and then 300 wins at the front, Sargon after his 34 victories, Napoleon after beating 7
  enemy leaders, God after 7 wins and then 777 flawless ones. Prestiging unlocks and equips the next special and adds +25%
  strength on the field and +20% attribute strength. Prestige is kept through Time Rifts.
- **Leader attributes.** Every leader also has three always-on attributes, each explained in plain words.
  Your commander brings all three plus a class bonus; each of your two partners brings one. The full list of leaders with
  every attribute and special is in [LEADERS.md](LEADERS.md).
- **War Council.** After every leader battle you draw a **random doctrine** (44 army-management bonuses such as
  Conscription for more army capacity, Supply Lines, Combined Arms, Cavalry School, Field Hospitals). Under **Your
  team**, double-tap the Commander, Partner 1 or Partner 2 spot to put the leader you just beat there (tapping once
  arms the spot and says "Tap again"; a second tap within 2.5 seconds makes the move). If they are already on your
  team, the two leaders swap places. Everything else about the team is done in the Team tab. Doctrines come in **five rarity tiers**, each rarer and stronger than the
  last: each of the three offers rolls its tier first, then a doctrine of that tier you can still take.

  | Tier | Chance per offer | Doctrines | Examples |
  | --- | --- | --- | --- |
  | Common | 58% | 12 | Drill Sergeants (+20% infantry ATK and HP), War Chest (+20% gold) |
  | Rare | 28% | 16 | Supply Lines, Officer Academy, Shock Troops |
  | Epic | 10% | 7 | Total Mobilization (+25% ATK and HP), War Machine, Iron Will, War Drums |
  | Mythical | 3% | 5 | Blood of Titans (+30% ATK and HP), Phoenix Banner (fallen soldiers get back up once), Strategic Genius (faster special meters) |
  | Divine | 1% | 4 | Divine Mandate (+60% ATK and HP, +15% attack speed), Eternal Empire, Wrath of the Heavens, Golden Age |

  A tier with nothing left to take falls to the nearest tier below. The game shows the tiers in order as coloured chips
  on the War Council and the Doctrines page, without the chances; cards are coloured by tier (Divine glows gold) and
  owned doctrines are listed rarest first. When a Divine
  doctrine turns up among the offers, a heavenly chime plays, the council flashes gold and Nib Nub reacts above it
  (his line changes with his mood through the story; the chime follows the Sound setting, Nib Nub his chat setting). In bot tests a typical
  run gets about 6% further in four hours with the new tiers, and lucky runs that draw a Mythical or Divine early go much
  further. Once the enemy leader falls, 20 seconds of mopping up decides the battle in your favour (no more stalemates
  against a few leftover soldiers), and a leader commanding from behind steps in when hardly anyone is left to command.
- **The time pathway.** Fourteen eras in order: Stone Age, Bronze Age, Classical, Viking Age, Medieval, Gunpowder,
  Revolution, Industrial, World War, Cold War, Modern, Future, Space Age and Galactic Age.
- **Shattered Time.** Once the pathway is finished, time breaks: every era after that is picked at random, enemy armies
  are bigger and stronger, and every fourth leader battle is a **mystery boss** whose identity stays hidden until
  the fight starts. It never ends. Beating a leader again earns stars (+10% attribute strength each).
- **Leaders in the ranks (post-endgame).** Once time shatters, the Army tab lets you swap soldiers for recruited leaders who
  aren't commanding, so every army can be built differently. Each leader takes 6 capacity and fights in the front rank with a
  bodyguard (half damage taken), cleaving the enemies around their target, and gives your whole army a share of their
  signature attribute while standing. Fighters (warriors, conquerors, revolutionaries, defenders) hit harder and last longer
  and share 35%; thinkers fight less well but share 55%. You start with 3 slots and gain one every 18 stages of Shattered Time,
  up to 8, and leaders can use at most half your capacity (the rest wait in reserve after a Time Rift until capacity grows).
- **Time Rift (prestige).** Once you reach stage 40, rift back to the start of time for Chrono Shards (+5% damage,
  health and gold each, forever). You keep your recruited leaders and their stars.

Older saves carry over. From the previous version, the soldiers you had marching become soldiers you own. From the squad
version, your stage moves to the matching era and you get a full army of that era's units.

## Files

| File | What's in it |
| --- | --- |
| `index.html` | Page layout and all styling |
| `js/data.js` | Eras, unit roles, 56 unit types, traits, the 19 unit attributes, leader classes, all 138 leaders, their three specials each, their prestige goals and the 44 doctrines in five rarity tiers |
| `img/nibnub.png` | Nib Nub, the guide (artwork supplied by the game's owner) |
| `img/kinds/*.png` | The 15 special-kind icons (barrage, charge, snipe, rally, fortify, heal, revive, stun, terror, inferno, tribute, reinforce, execute, drain, shield) |
| `img/leaders/<id>/` | Hand-made character sprites supplied by the game's owner (the Neanderthal Chief, Ka the Firekeeper): `sheet.png` (the animation sheet) and `portrait.png` |
| `LEADERS.md` | Every leader with their class, best position, attributes, three special moves, prestige goals and what they bring in the ranks |
| `js/engine.js` | The battle simulator (movement, targeting, projectiles, splash, crowding), special meters and specials, leader prestige and its stats, leader positions, leaders in the ranks, recruiting and army building, economy, progression, War Council, Time Rift and saving. No DOM code, so it runs in Node too |
| `js/art.js` | Procedural pixel art: unit sprites, era backdrops, the angled battlefield and its projection, the full-screen era scene around it, the bitmap font, plus the Scale2x upscaler, edge lighting, outlines and image caches |
| `js/bodies.js` | The animated base figure (embedded sheet), body-part detection, the dressing of every leader and foot soldier, and the vehicles, animals and riders |
| `js/ui.js` | Battlefield rendering and its HUD overlay, the army builder, command deck, panels, dialogs, sound effects, autosave and offline progress |

Balance knobs live in `CW.CFG` at the top of `js/engine.js` (enemy growth, era power, army capacity, recruit and training
costs, boss strength, rift reward). They were tuned with a headless bot that plays the real simulation and spends its gold
on whichever soldier or upgrade adds the most strength. Even that bot starts losing battles within the first half hour,
hits walls every few eras where it has to save up and train, reaches its first Time Rift after about 2 to 2.5 hours,
and opens Shattered Time after about 10 to 11 hours.

**Nib Nub, your guide.** Nib Nub is a small alien from very far away who does his best to teach you the game as you go.
His lessons are little conversations in plain words (written so a kid can follow them), and each one plays once, the first
time something new matters: how to strike, what gold is for, room in your army, leader battles, losing, the War Council, special moves, front
or back, soldier skills, new eras, the Codex, Time Rifts, the end of the story, prestige and leaders in the ranks. His words
type out as he talks (with no bold heading over them, so nothing is said twice; the headings only appear as the page
names in his Guide), the button or bar he means glows, and **Show me** opens the right menu.
**One thing at a time:** while he teaches, the battle waits (the field dims a little and taps don't strike) and picks up
again when you tap **Got it**; the War Council, a leader's page and other dialogs pause it too. Lessons about something
happening right now (striking, using a special, a lone enemy leader) let the fighting run, but even they hold the end of
a stage, so a Victory or Stage banner never lands under his words. Lessons start only mid-fight, there are about 6
seconds of play after each one before the next, and his chatter waits for a quiet moment in a fight (the news that a
leader has joined you comes after the War Council, not underneath it). Auto specials wait until he has shown you how
specials work, and never fire while he is teaching; the specials lesson comes as soon as the first special is ready
(while there are still enemies to hit) and holds the battle until you use it: tapping the glowing picture fires the
special in that same stage, the fight carries on at once and he says well done, so the stage can never end before
you get to try it. A tap between fights says why it waits ("Stage won! Save it for the next fight"). In
a recorded first three minutes this cut the special-move banners from 13 to 7 and the pop-ups from 6 to none (the
"is down" pop-ups are gone: the leader's picture greys out instead), with nothing landing on top of anything else.
**No cut-offs, nothing on top of anything else:** when you do what a lesson asks (strike, use a special, pick a
doctrine) he finishes the line he is on and ends with a short well done ("Bonk! Just like that.") instead of vanishing
mid-sentence; a dialog opened in the middle of a lesson only pauses it, and he carries on from the same line once it
closes; a line he is in the middle of when the War Council opens (his intro for a leader battle that ends quickly)
moves up above the council and finishes there, and his Divine reaction carries on over the battle if you close the
council first. Only one banner shows at a time: a Stage, Victory or opponent banner clears the special-move banner, and no
banner shows under a dialog or while he teaches over the battle. His lessons and chatter wait for banners to clear,
pop-ups move up above his bubble, every dialog opens scrolled to its top, on a phone the dock's War Council and
Challenge buttons use short names and the next-leader tracker steps aside while one shows (a waiting council comes
before Challenge), so nothing in the dock is squeezed or cut off, and on short (landscape) screens the War
Council shrinks and scrolls to make room for him above it. A recorded six minutes of a new player on an upright phone,
a phone on its side and a desktop showed no overlapping text and no lines cut short.
A lesson counts as heard the
moment he starts it, so he never repeats himself, and everything he has taught you is kept in **Nib Nub's Guide** (his face
in the top corner). Between lessons he chats during battles in little bubbles: when a leader joins you or earns a star, at
the start of leader battles and mystery fights, in each new era (with a joke for every era), after big specials on either
side, after a loss, on a prestige or a Time Rift, and now and then with a friendly hint. Each set of lines is used in turn,
so he doesn't say the same thing twice in a row. Lessons and chatter can each be turned off, or his lessons started again,
in Settings; saves from before the guide skip the basics. He never calls leaders by their full name: each has a
nickname or two of his (Chiefy, Mama Tusks, Ka-Boom, Salad Caesar, Boney, Honest Abe, Mister Horns), using the one
history gave them where there is one, and his welcomes and leader-battle intros play with them. Leaders behind mass
killings and dictatorships get no nicknames and no jokes, just their surname and a plain line.

**The story (spoilers).** Nib Nub starts out sweet and helpful. As you travel through the eras he gets smug, and near the
end of the time pathway he turns pompous and mocks you now and then, with hints about who he really is. Switch his lines
off in Settings and he is a little hurt; switch them back on and early in the game he says sorry, while late in the game he
gloats that you came crawling back. He is the **final leader battle** of the story, at the very end of the Galactic Age:
before the fight he reveals himself as the Controller of the Infinite Universe, who trained you to find a worthy opponent.
Beat him and he joins your roster (you can make him your commander), hands you the Infinite Universe and shows you the
Time Rift controls... and whichever button you press, it was the red one. The timeline breaks. From then on (the
post-game) every stretch of Shattered Time is its own **broken timeline** of three eras mixed together: the scenery of one,
enemy soldiers from all three (Vikings next to tanks, pharaohs' chariots next to mechs), and leaders from any of them,
often with a twist that makes them stronger (Titan: more health; Swift: faster attacks; Brutal: harder hits; Iron: takes
less damage). Saves that were already past the story meet Nib Nub at their next mystery fight. The story scenes pause the
battle while he talks; a tap finishes his line, the next tap moves on.

The **Codex** is a grid of portraits of only the leaders you have recruited, grouped by era. Leaders you have not met,
and counts of them, are left out, so later eras and the mystery leaders stay secret until you get there. Tap a portrait
for a quick look (title, class, best position, level, stars and the special they have equipped); press and hold it to
open their whole page (bio, attributes, all three specials, prestige goals, Make commander). A tap anywhere else closes
the quick look. A search box appears once you have more than 12 leaders.

On touch screens, anything you open to read can be **swiped down** to put it away: the menu sheet (from its top bar,
or from the top of its list, so scrolling back up never closes it), leader pages and other dialogs, the special card,
the Codex quick look and Nib Nub's speech bubble. They follow your finger and close once dragged far enough or
flicked; a short drag springs back. A grab bar at the top of the menu and dialogs shows they can be swiped, and Nib Nub
mentions it the first time you open a menu. Swiping the War Council away is the same as **Decide later**; only the
opening story and choosing your first leader need a button.

The battlefield fills the whole screen on every device. A slim bar on top shows the era, stage and resources; the dock at
the bottom holds your leaders (tap one to fire their special, press and hold to read it), the next-leader tracker and a six-button bar: **Army**, **Team**
(commanders, positions, specials and prestige), **Codex** (portraits of the leaders you have recruited: tap for a quick look,
hold for their whole page), **Doctrines**, **Rift** and **Settings** (auto-advance, auto specials, camera zoom, sound, saves). The menus
are kept short: with Auto-build on, the Army page only shows how many of each soldier march in (turn it off for the
−/+ buttons), each unit card shows just its unlocked attribute slots, and the leaders-in-the-ranks box appears only
once it unlocks. Team cards show each leader's bonuses and the special they use, with their other specials and prestige
folded away underneath (it opens by itself when a prestige is ready). Settings come in three groups (Battle, Nib Nub,
Save), and Nib Nub's Guide (his face in the top corner, or Settings) lists only the pages he has taught so far. Held upright, the
battle zooms in a little and the era's scene carries on above and below it; turned sideways, the console shrinks to one
slim row along the bottom and the menus open as a side drawer.

**The camera follows the size of the battle.** It frames the soldiers on the field: a few dozen fill the screen
(up to 1.6x closer), a few hundred are shown whole, and as the fighting thins the armies out it eases slowly in on what
is left (less far for battles that started big). It never zooms out past the whole field, and **Settings → Camera
zoom** turns it off. Sprites are prepared at the camera's size, so they stay pixel for pixel at any zoom.

Saves are stored in the browser's `localStorage` on each device. Use **Settings → Export save** to move a game between devices.

## Art and performance

Every leader and every foot soldier is built from one animated base figure (`js/bodies.js`, a sheet of frames facing
right: idle, cheer, thrust, walk, throw, shoot and swing). Each frame is split into body parts (head, neck, torso,
arms, hands, legs, feet) and recoloured along its own shading ramp, so clothes keep the original pixel shading. Hair,
hats, beards, glasses, capes, shields and weapons are drawn on top, placed from the head and hands found in that frame,
so they move with the animation. Leaders are dressed from their recipe plus signature props that make famous figures
recognisable: Napoleon's bicorne and sash, Churchill's cigar, Stalin's pipe, Mao's red book, Gandhi's walking staff and
round glasses, Lincoln's top hat and axe, Thatcher's handbag, Teddy Roosevelt's big stick, Leonidas's lambda shield and
spear, Santa's sack, the Devil's tail. Soldiers wear their era's helmet or hat, their unit colours and a team-coloured
scarf (blue for you, red for the enemy). Soldiers walk, strike, shoot or throw and cheer when they win; commanders stand
on coloured rings and the enemy leader fights at double size. Vehicles, animals and riders are drawn in the same style
(banded shading, soft outlines, team-coloured trim): wolves, mammoths and war elephants with their riders, chariots,
horsemen carrying the era's rider, siege engines, cannons, landships, tanks, planes, helicopters, drones, hoverbikes and
mechs. Each has moving frames (legs, wheels, tracks or rotors) and a firing frame, and leaves a wreck where it falls.

**Hand-made characters.** A leader can swap the generated figure for a hand-drawn sprite sheet. Three have so far,
all from their character bibles: the Neanderthal Chief (`img/leaders/neanderthal/`: idle, walk, run, jump, hit,
knock-out, Club Smash and Cave Bear Ambush), Ka the Firekeeper (`img/leaders/firekeeper/`: the same rows with his Coal
Hurl attack and Wildfire special) and the Mammoth Mother (`img/leaders/mammothmother/`, the first female leader, with
more frames: 61 in all, her Tusk Thrust attack and a 16-frame Ivory Avalanche with its Tusk Eruption follow-up; the
four eruption frames come from her special's GIF, put back on her sheet's palette). Each sheet has eight rows of
112x96 cells facing left, with a round portrait beside it. Their walk and run rows are drawn with the planted foot
sliding forward, which reads as walking backwards, so those rows play back to front (a fifth value in the row).
Each one is a single entry in `CW.CUSTOM` in `js/data.js`: the sheet and portrait paths, the cell size, the ground line and body centre
in the cell, the head height, which of their specials gets the special row, and for every row its index, frame count,
frames per second and whether it loops. The battle picks the row from what the leader is doing: walk or run when moving
(run when fast), the attack row when striking, the special row when that special fires, the jump row when cheering a
win, a hit frame when struck, and the knock-out row when they fall (an enemy leader leaves its last knock-out frame on the
ground). The same sheet is mirrored for your side, drawn at double size as an enemy leader, and the portrait replaces
the generated one everywhere a leader's face appears (the chips, Team page, Codex tiles and quick look, leader pages
and the War Council). To add another character, drop a sheet and portrait in `img/leaders/<id>/` and add a `CW.CUSTOM`
entry for that leader's id; the game picks it up everywhere with no other change. The separate Leader Codex web page
is built from the game by a script, which crops each hand-made character's idle frame into its own picture.

**Specials with their own effect on the field** (`CW.LINGER` in `js/data.js`, on top of what the special's kind does).
Ka's Wildfire leaves a wall of fire on the ground: a strip running about 60 field
units ahead of him, 30 wide, that races out over half a second and burns for 5 seconds. Every foe on foot who touches
it loses 6% of their health a second (leaders 1%, both growing with his stars and prestige), and those it kills count
as special kills for his prestige goal. It works the same against you when the enemy Ka lights it. The flames stand
among the soldiers, sorted by depth, over glowing, scorched ground, and die down at the end.
The Chief's Cave Bear Ambush sends a spirit cave bear after the charge: icy blue and glowing, it bursts out of him
and stampedes straight across the field at 150 field units a second along a lane 32 wide, mauling every foe on foot it
reaches once (15% of their health, leaders 3%, growing with his stars and prestige), knocking them back and stunning
them, and leaving claw marks in the ground. Its kills count as special kills. The enemy Chief's bear charges your army.
The Mammoth Mother's Ivory Avalanche is followed by Tusk Eruption, as approved in her character bible: once the
avalanche has struck, curved ivory tusks burst out of the ground under every enemy it stunned for a second hit of 15%
of their health (leaders 3%, growing with her stars and prestige), then crumble into shards.

Body frames are the base sheet's 48x52 cell with a margin (16 px on each side, 8 on top) so raised swords, long spears
and rifles, tall hats, crowns and horns are drawn in full; the figure keeps its place in the frame. Vehicles and animals
get a margin too (barrels, muzzle flashes, noses, tails), and a mount's canvas grows to fit its rider's head and lance.

**Scenery by era.** Each era has its own props, drawn as shaded pixel art with dark outlines (`ERA_PROPS` in
`js/art.js`): a treeline just behind the far edge of the field, groves in the empty corners beside the battle, and low
props in the foreground where soldiers stand in front of them. Stone Age leafy trees, ferns and mossy boulders; Bronze
Age palms and obelisks; Classical cypresses, olive trees and broken columns; Viking snowy pines and rune stones;
Medieval and Gunpowder tents, banners, haystacks, fences and barrels; Industrial and World War dead trees, smokestacks,
sandbags, barbed wire, tank traps and ruined walls; Cold War and Modern masts, concrete barriers, crates and oil drums;
Future neon lamps and holo pillars; Space Age dishes and domes; Galactic crystal spires and glowing alien mushrooms.
Nothing tall stands where soldiers walk.

The battlefield is a tilted top-down view: soldiers further away are drawn smaller and higher up. Sprites are prepared
at a handful of fixed sizes so they grow in clean pixel steps as they move toward the camera instead of shimmering, and
fallen soldiers are painted once onto the ground layer instead of being redrawn every frame. Shadows are pre-made at each
size, and the HUD is a light page overlay rather than canvas text. The field is drawn on a 768x432 pixel grid; the canvas takes
the shape of the screen at that scale, and the era scene is carried on around the field (`CW.scene` in `js/art.js`): the sky
climbs above the backdrop, its scenery repeats mirrored to the sides and the ground keeps coming towards the camera with
bigger props up close, all with a colour lift and gently darkened edges. A light ambient layer animates each era (clouds and
birds by day, twinkles and shooting stars at night, snow, embers, fireflies, desert dust, neon rain or crystal motes), faint
over the battle and fuller around it. In headless Chromium (software drawing, no GPU), a late-game battle with about 350
animated soldiers and vehicles runs at about 65 fps on a laptop-shaped screen and about 50 fps on an upright phone screen
with the CPU throttled 4x.

The menus around the battlefield use a quiet, modern style (Manrope, graphite panels, one brass accent); the pixel art
stays on the battlefield and the portraits.

## Publish it with GitHub Pages

Put these files at the root of a repository (or keep them in this folder), then in the repository's
**Settings → Pages**, deploy from the branch. The game will be at `https://<user>.github.io/<repo>/`
(add `chrono-command/` to the address if you keep the folder).

## A note on the historical figures

The real people in the game are historical and public figures shown as pixel caricatures in a work of fiction,
alongside mythical and invented characters. The Exterminator is an original cyborg, not a licensed movie character.
Inclusion is not endorsement. Several of these leaders were dictators responsible for wars of aggression, mass murder
and genocide, and their in-game bios say so plainly. Attributes are named for military history (Blitzkrieg, Winter Offensive,
D-Day), never for atrocities.
