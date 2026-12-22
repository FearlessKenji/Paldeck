# Paldeck Patch Notes

These notes are written for server owners and moderators. They include changes
that affect setup, day-to-day use, or visible bot behavior. For the full
developer history, see [CHANGELOG.md](https://github.com/FearlessKenji/Paldeck/blob/main/CHANGELOG.md).

## v1.13.1 - 2026-12-22 - Performance and Reliability Improvements

- **Faster lookups and smoother uploads.** Pal, item, journal, breeding, and encounter commands now acknowledge interactions before uploading images and maps so slow connections do not time out, and autocomplete and repeated lookups respond faster.
- **Breeding navigation fixes.** Long-named Pals such as **Jormuntide Ignis** no longer fail when opening **View Mutated Egg Parents** on later pages, and breeding buttons now distinguish expired lists from controls owned by another user.
- **Update subscriptions and server reliability.** Temporary Discord server outages no longer clear a server's `/updates` subscription or stored server settings.
- **Suggestions configuration and error handling.** Bot administrators can now configure the `/suggest` destination channel via `suggestionsChannelId` in `config/config.json` (falling back to an existing database record), and failed `/suggest` deliveries now report a clear private error message instead of leaving a loading placeholder.

## v1.13.0 - 2026-12-15 - Palworld Side by Side

- **Extreme bosses.** Use `/tower extreme` or `/raid extreme` for Panthalus and Zenara & Astralym. Both commands show how to unlock each fight, suggested teams, rewards, and how boss HP scales with player count.
- **Tower rewards.** Tower cards show the updated 10-minute limits and outfit rewards. Hard Axel lists **Ancient Helm Schematic 4** at **10%**, and its item card shows Axel as a source.
- **Breeding.** `/breed` now accounts for eight new fixed pairs, including Mossanda + Beakon → Grizzbolt. The mutation view shows the selected pair's Radiant Egg chance after a successful Ancient Hatchery mutation. It also shows the **1.89%** chance of hatching Golden Chikipi from a Radiant egg.
- **Pal lookup.** Astralym's card explains how to get its quest egg and shows its companion moves and Anagenesis Partner Skill. Searching for Golden Chikipi opens Chikipi's card with its Golden Egg Ranch skill. Celesdir and Celesdir Noct's cards reflect their updated Partner Skills.
- **Items and drops.** `/item` can find Tower Boss outfits, Golden Egg, Astralym Egg, and Large and Huge Radiant Mutated Eggs. It also shows recipes for Pal-themed accessories and lists Polapup Terra Saddle as Uncommon. Pal and item cards show updated World Tree sources for Radiant Gems, Ancient Relics, and Holy Water, along with updated Treasure Map loot on item cards.

## v1.12.2 - 2026-12-04 - Restriction Enforcement and Data Refresh

- User and server restrictions now block commands, autocomplete, message controls, direct messages, and suggestion replies. Paldeck also leaves servers owned by restricted users and leaves again if a server is re-invited while its owner remains restricted.
- In the configured direct-message inbox, the bot owner can reply to a forwarded report to contact its original sender as Paldeck. Paldeck confirms delivery or reports why the reply could not be sent.
- Expired Pal search sessions are now removed on a schedule instead of waiting for another search request.
- Pal, item, journal, map, encounter, and breeding data were refreshed against Palworld build **25246127**. Journal text and source-map presentation include the latest verified corrections while existing recipes, legality, Pal facts, and encounter recommendations remain consistent with the installed game.
- Command help, setup requirements, and legal documentation now reflect the current Pal, item, breeding, journal, encounter, and update commands.

## v1.12.1 - 2026-09-08 - Palworld v1.0.4 Data Update

- Every tower and raid now presents food first in one **Strategy** section, followed by relevant team, Palbox, and level-appropriate Base Pal research guidance.
- Corrected level-70 Radiant Gem sources for ordinary World Tree Pals and their Alpha variants: **Petallia Ignis: Fire to Grass; Majex: Dark to Fire; Wistella, Venusa, and Roujay: Electric to Dark; Mycora: Ground to Grass**.
- Corrected these additional ordinary level-70 World Tree sources: **Shaolong: Electric to Dragon; Knocklem: Electric to Ground; Faleris: Electric to Fire; Faleris Aqua and Solmora Lux: Electric to Water; Lyleen and Lyleen Noct: Electric to Grass; Selyne: Electric to Dark; Whalaska Ignis: Fire to Ice**. Level-70 **Alpha Univolt Cryst** now lists **Ice** instead of Water Radiant Gems.
- Added level-70 World Tree **Snock Terra's Ground Radiant Gem** and **Orserk's Dragon Radiant Gem** drops, each **1–3 at 50%**, alongside their existing Electric Radiant Gem drops. The corrected drops above retain **1–3 at 50%** for ordinary variants and **1–3 at 100%** for Alphas.
- Removed obsolete level-70 item-source entries for ordinary World Tree and Alpha **Smokie Cryst, Nitemary Botan, Polapup Terra, Elgrove, Pierdon Cryst, Carnibora, Snugloo**, and **Alpha Eidrolon**. This removes their old level-70 Radiant Gem, World Tree Holy Water, Ancient Relic, and other drop listings; their other source records, including ordinary Elgrove's level-80 drops, remain.
- Recommendations use the labels **Active sustain** and **Party support**; general attacker suggestions show only the Pal's name.
- Hard Astralym now recommends Felbat, Gobfin, Gobfin Ignis, Solenne, and Xenogard for a Plasma Rifle or other eligible energy-weapon setup.
- Xenogard's **Unknown Intruder** Partner Skill now shows its current energy-weapon damage bonus instead of the obsolete Meteorite Fragment and Pure Quartz effect.
- **Snock Lux** has been corrected to **Snock Terra** throughout Paldeck and item drop sources.

## v1.12.0 - 2026-08-27 - Encounter Recommendations and Source Maps

- Single-region Supply Drops now name their region directly. Items available from multiple Supply Drop regions list them under **Source Details**, including when their chances are equal; Sunreach is no longer incorrectly labeled Skymarch.
- Regional chest maps now distinguish **Gold Chests** from **Gold Key Chests** in their legends.
- Pal searches filtered by an item, including **View Dropping Pals**, append each drop chance to the matching Pal's name.
- Items obtained from elemental chests show **Elemental Treasure Chests** on their source maps, including eight dedicated Sunreach locations and all 38 World Tree locations that can randomly spawn regular, electric, fire, or water chests.
- `/raid normal`, `/raid hard`, `/tower normal`, and `/tower hard` provide encounter recommendations, calculated HP, damage reduction, time limits, and percentage-based completion rewards from current encounter data. Tower results display the recommendation, location map, and rewards in that order. Raid autocomplete uses plain boss names, and Hard Astralym returns the same result through `/tower` and `/raid`.
- Normal raids give flexible recommendations, while Ultra raids recommend sustained mixed-group pressure where appropriate. Player-reported tactics are clearly labeled, including Hartalis withdrawal timing and Hard Astralym's five-at-a-time Necromus strategy.
- The eight standard Hard towers now list their guaranteed Training Crystals, repeatable boss hats, Large Lotus rewards, and schematic rewards. World Tree Hard lists its guaranteed Zenara Hat and Psycho Gravity Skill Fruit.
- Raid eggs are shown as one guaranteed egg with its Alpha chance. Mutually exclusive handbook rewards show their individual quantities and chances without a redundant one-of label.
- Astralym no longer appears in breeding searches or displays unavailable generic drops. Panthalus can still be used as one parent, but Paldeck no longer claims that an impossible Panthalus + Panthalus pairing can produce it.
- Item cards now distinguish **Fishing Spots** from **Fishing Ponds**, and items obtained from natural fishing spots show their eligible common and rare locations on source maps.
- Server administrators can use `/updates send-latest force:true` to resend the current patch notes, including when testing or repairing an updates channel.
- Source Details no longer repeats a single location's item-card summary and now distinguishes the east Lv. 55 and southwest Lv. 60 Oil Rig rates when both apply.
- Item-source maps identify the Small, east Lv. 55, and southwest Lv. 60 Oil Rigs with distinct pins and legend entries, including maps containing only one rig.

## v1.11.0 - 2026-08-20 - Mutation Lookup and Item Improvements

- Every implant card now names the passive it grants, such as **Disposable Implant: Skymarcher** granting **Sky Strider**.
- Seven Legendary schematics now show their extremely rare Decayed Ancient Relic source as **<0.001%** instead of listing it without a chance.
- Breeding-parent results now provide **View Mutated Egg Parents** when applicable, listing every pair that can produce the selected Pal from a mutated egg and each pair's conditional chance.
- Item source lists now show the quantity acquired from every source, including **×1** for single-item results.

## v1.10.2 - 2026-08-16 - Breeding and Map Improvements

- Breeding results now support mutated children, showing each possible Alpha child and its percentage from direct results, parent-pair lists, and partner lists. Results also use current game-file combinations and eligibility, including gender-dependent Katress/Wixen children and breeding-item bonuses, with contextual navigation between views.
- Pal descriptions retain corrected grammar, and Partner Skill names now match the game, including **Too Cool to be Seen**, **Grenadier Panda**, **Gloomhowl**, **Unknown Invader**, and **Unknown Intruder**.
- **View Dropping Pals** now prefixes special drop results with their variant, such as **Rampaging Gorirat**, **Alpha Smokie Cryst**, or **World Tree Aegidron**; regular drops retain the plain Pal name.
- Ancient Ruin locations now use larger, emphasized map pins for easier identification.

## v1.10.1 - 2026-08-12 - Palworld v1.0.3 Data Update

- Paldeck's item and journal catalogs now match Palworld v1.0.3, including the lighter World Tree Holy Water, its increased Pal drops, fishing, Large Fishing Pond and expedition rewards, and a fixed reward of **30 Holy Water per Teafant Spring**; revised Jetragon and Aquatic Construction Kit recipes and unlock levels; corrected Moon Lord rewards; and searchable **Dark Skill Fruit: Psycho Gravity**.
- When patch notes cannot reach a configured updates channel, Paldeck now shows a clearly labeled private reminder to members with **Manage Server** permission during later command use instead of directly messaging the server owner. Reminders name missing permissions and are limited to three per server per 24-hour period.

## v1.10.0 - 2026-08-11 - Learned Moves and Item Source Improvements

- Legendary Meowmere now lists **Moon Lord: 22.22%** instead of a generic Pal Drops source and no longer shows an empty **View Dropping Pals** result.
- Pal cards now include **Learned Moves**, showing each species' moves and unlock levels. Learned Moves and breeding-parent results provide **Back to Pal** and remain in the same message.
- `/item name:<name>` directly looks up an item, with rarity selecting the matching schematic or equipment variant. Matching item and schematic cards link to each other.
- `/item source:<source>` browses items from sources such as Gold Chests, Towers, Dungeons, Meteorite Events, and Fishing with deduplicated, paginated results.
- Item, merchant, Pal-drop, breeding, and related-item controls now replace the current message and provide contextual Back buttons instead of creating a trail of responses.
- **Source Chances** provides concise, paginated location-specific probabilities and no longer shows unnecessary `Page 1 of 1` labels or an unclear inferred region map.
- Item cards retain every known acquisition pathway, quantity, and chance without repeating equivalent sources. Broad salvage, Ancient Relics found on the ground, player-built Fishing Ponds, and ordinary Supply Drops remain listed without misleading pins.
- Item maps now use consistent legends and direct-source markers, including the correct chest tiers, Oil Rigs, towers, camps, dungeons, fishing spots, and Ancient Ruins. Single Ancient Ruins use outlined pins for visibility.
- Reward-item maps no longer show locations that merely provide a Treasure Map. Treasure Map cards show where the maps are obtained, while reward cards show only their direct physical sources.
- Normal first-clear Key Sphere rewards and Hard-mode schematic drops now show their exact quantities and chances. Applicable cards include their tower and World Tree locations.
- Eidrolon's card now includes both its World Tree Alpha encounter and its Sunreach Skies dungeon availability.
- Bounty Officer and Arena Merchant location views now focus on the relevant map without repeating merchant names already shown by the button.

## v1.9.2 - 2026-08-04

- Restored Effigies to `/item` search.
- Added source maps to 67 items that previously listed mappable Enemy Camps, Oil Rigs, dungeons, fishing spots, World Tree sources, or Sakurajima chests without showing their locations.
- Item cards are wider and easier to scan: Maximum Stack has been removed, Category/Weight and Buy/Sell remain aligned, and maps now appear directly beneath the card with the same rarity color. Pal habitat cards retain their existing layout.
- Item Sources now use concise player-facing names, consistent location details, and predictable ordering. Chest and Treasure Map tiers follow progression order, comparable chances appear highest first, and regional details remain on maps instead of cluttering cards.
- Pal Reverser now maps its Enemy Camp locations, Ancient Relic Recycler rewards show the overall chance for each relic tier, and Pal drop tables list higher chances first with alphabetical tie-breaking.

## v1.9.1 - 2026-08-04

- `/journal` is available again for reading all 64 journals and notes, and each result now shows the selected journal's exact individual location map instead of the regional all-journals map.
- Fixed merchant item cards now use the general NPC types **Wandering Merchant** and **Weapons Merchant** instead of settlement-specific names. Their maps retain every applicable location and distinguish the two merchant types with red and green pins, while redundant Caravan and Dungeon Merchant source lines are omitted when a fixed merchant map is available.
- Item cards now list Medal Merchants, Bounty Shops, the Arena Merchant, Caravan Merchants, Dungeon Merchants, and Wandering Merchants. Special shops show their real currency costs, fixed merchants have location maps, randomized merchants do not receive misleading pins, and internal/test shop names remain hidden.
- Ordinary map pins now use smaller dots, making clustered habitats and item-source maps easier to read.
- Map previews now use 3 px standard pins, 4 px diamonds, and 5 px emphasized pins. Treasure chests have distinct colors for all six chest grades.
- Compact dungeon and event diamonds have a stronger white outline for visibility.
- Only Xenovader, Xenogard, and Selyne maps show supply-drop/meteorite locations. Chest legends use concise names such as **Purple Chests** and **Silver Chests**.
- Treasure-chest item maps color their locations by the actual eligible chest tier recorded in the game loot tables.
- Item Sources now show only each required chest type, such as **Purple Chests**.
- Every map now follows one consistent legend and pin-size system. Pal maps distinguish day/night, Alphas, Meteorite Events, dungeons, and the Sealed Realm of Terraria; item maps consistently distinguish ruins, camps, chests, oil rigs, fishing, treasure maps, junk, and resource clusters.
- Items available from Common through Legendary Treasure Maps now list their per-opening drop chances and show where the corresponding Treasure Maps can be obtained.
- Silvance and Dandilord now show `Alpha Only` on their Pal cards.
- Special Pal cards now use short, consistent spawn footers and corrected red map pins. Panthalus and the Terraria realm use their actual named markers, Astralym uses the World Tree map, Meteor Event maps show eligible regions, and maps now include legends.
- All non-summoned Pals now have availability maps. The eleven Terraria Pals share the Sealed Realm entrance at `(-422, -796)`, while Mau and Katress Ignis show their eligible dungeon entrances.
- Xenovader and Xenogard now show their random Meteor Event availability; Xenogard is identified as an Alpha encounter, while Xenovader can appear in normal or Alpha groups and through Factions. Silvance, Dandilord, Panthalus, and Astralym now have accurate encounter labels and maps.
- Seven special raid rewards now list the correct Summoning Altar boss, level, quantity, and drop chance, including the Moon Lord Statue Schematic.
- Craftable schematics now show one clear **Schematic Recipe (Drafting Table)** field, unavailable game-disabled schematics are hidden, and missing loot/shop and Ancient Relic sources are restored. Supply Drops and broad salvage pools remain textual as their pins would overwhelm the map. Gold Coin, Medical Supplies, Training Manual (L), and High Quality Bait now map their eligible Junk and chest sources.
- Item cards now use the clearer **Enemy Camps** source label and names such as **Cherry Blossom Caves Dungeon**. Five slab-fragment maps also include their verified enemy-camp and dungeon entrances.
- Item cards now show Tech Level separately from Crafting Materials and list output quantities for recipes that produce multiple items.
- Source listings are concise inline entries without redundant placeholders, and schematic maps now point to verified Treasure Map chest and camp sources instead of Treasure Map destinations. Oil Rig and single-source map legends are also clearer.
- Musket Schematic 3's map now includes its Treasure Chest locations in addition to the Ancient Ruin.
- The Legendary Treasure Map now lists its current loot sources and maps 136 confirmed locations across sea bases, enemy camps, Dark/Sky Island chests, and Feybreak Caverns.
- Common through Epic Treasure Maps now show where each tier can drop instead of showing treasure destinations. Grenade Launcher Schematics 2-4 also include every mapped Epic Treasure Map source.
- The Beginner Fishing Rod (Gumoss) Schematic map now includes all 233 eligible natural fishing spots across Grasslands, Forest, Desert, and Volcano. Player-built Fishing Ponds remain listed without fixed pins.
- Item source maps now use one **Oil Rig** legend entry instead of listing each Oil Rig level with the same marker color.
- All 17 unused legendary-headwear blueprints are excluded from item lookup. They remain unchanged in the underlying catalog.
- Every available schematic combination recipe now shows the **Drafting Table**. Cards show the five-copy lower-tier recipes, armor upgrade materials stay out of schematic recipes, and cards without verified loot information clearly say their non-crafting source is not yet recorded.
- Item descriptions now remove stray spaces around punctuation and possessives, repair split plurals, and place equipment effects on separate lines for easier reading.
- Equipment bonuses such as elemental resistances, carrying capacity, and attack modifiers now appear under a dedicated **Perks** field instead of running into the item description.
- Equipment unlocked by schematics now shows its actual crafting station, including **Ancient Workbench** for every Lightweight Ancient Armor tier.

## v1.9.0 - 2026-08-02

- Journal item cards now omit inventory fields and the generic **Locations** label that do not add useful information.
- World Tree treasure-chest pins now appear at their proper locations instead of outside the island map.
- Items obtainable from Sunreach or World Tree treasure chests now consistently include those chests in **Sources** and on applicable location maps.
- Pal habitat maps now consistently show wild distributions and fixed Alpha encounters. Caged Pal locations are not mapped.
- Item **Sources** now reflect all verified obtainable loot categories, including chests, fishing, expeditions, enemy camps, salvage, oil rigs, and ground spawns where applicable.
- **Training Manual (M)** no longer shows Desert elemental chests, where it cannot be obtained.
- **Ancient Sphere** now shows its eligible Sunreach and World Tree treasure chests in addition to its other World Tree sources.
- `/item` can now look up each journal with its in-game artwork and location map, or **Palpagos Journals** and **World Tree Journals** for regional overviews.

## v1.8.0 - 2026-08-01

- Item cards now use a consistent summary layout, combine acquisition information under **Sources**, show every applicable recipe, and identify the minimum required **Workbench** for crafted items.
- Item lookups now include maps for verified regional and limited-location sources, including Pal Spheres, slabs and slab fragments, Ominous Eggs, Ancient Ruin schematics, Treasure Maps, Kinship Peaches, resource nodes, Skill Fruit trees, fishing and chest rewards, Effigies, journals, and diaries. Supply Drops and Salvage remain listed under **Sources** without map pins.
- Items sold by known permanent merchants include a **Merchant Locations** button with the applicable merchants and a map. Dog Coin includes a dedicated **Medal Merchants** button covering all four permanent Medal Merchants.
- Obtainable slabs and slab fragments show their current acquisition sources, while Ultra slab lookups identify their Summoning Altar rewards.
- Radar Sphere, Silicon, and other unavailable, unfinished, or superseded definitions are excluded from item lookup.
- Key Sphere and legendary headwear schematic descriptions display without stray formatting characters.
- Paldeck commands now appear only in servers where Paldeck is installed, preventing Discord from offering commands in unsupported DM and user-installed contexts.

## v1.7.1 - 2026-07-29

- Pal cards now organize loot under Normal, Alpha, World Tree, Story Boss, Rampaging, or level-specific Summoning Altar headings and show quantities with drop chances. Alpha sections include the complete loot table, Ancient Relic tiers remain separate when chances differ, and five Raid Pal lookups show complete base and Ultra Summoning Altar rewards with guaranteed eggs.
- Selecting another suitability after a comma in `/paldeck search` now keeps the previously selected suitabilities in the command field.
- Direct messages sent to Paldeck can be routed to a privately configured support inbox with sender and owned-server context.
- Configuring an updates channel warns immediately when Paldeck cannot view it or send messages there. If a later update cannot be delivered, the server owner receives one direct warning until the channel configuration changes or succeeds.
- Long patch-note announcements continue naturally across messages without pagination labels.

## v1.7.0 - 2026-07-27

### Paldeck Data

- The `/help` support section includes the community Discord, Ko-fi page, and `/suggest` command.
- Item panels opened from `/paldeck name` include a persistent **Back to Pal** button, and `/help` explains the Pal and item lookup controls.
- Item cards avoid repeating an effect when it is identical to the item description.
- Added `/item` for public item lookups. Items with known Pal drop sources include an owner-only **View Dropping Pals** button that opens familiar paginated Paldeck results.
- `/item` autocomplete shows only item names. Its optional rarity choice selects a matching variant when available and otherwise shows the basic item.
- Item stats use a stable three-column embed layout, keeping Maximum Stack and both price fields aligned.
- Item lookups show Ammo Type for applicable weapons, useful performance stats, and dedicated Medicine Effect or Accessory Effect sections where appropriate.
- Applicable items show combat or equipment stats and the materials needed to craft them.
- Work-in-progress items such as Ballistic Shield stay hidden from `/item` until their data is finalized.
- Individual Pal results include an owner-only **Look Up Drops** control. Choosing a drop posts a public item embed with its local icon, rarity, stats, drop chance, and quantity.
- Other users who try to use someone else's drop controls receive a private ownership message, while successful item lookups remain visible to the channel.
- Item cards keep the same local presentation style as Pal cards and do not display PalDB links or internal item codes.
- Item drop sources use regular Pal names while preserving meaningful Alpha, Rampaging, World Tree, and level distinctions.
- `/paldeck search` suitability now accepts a comma-separated list and returns only Pals with every listed suitability; autocomplete preserves earlier selections as more are added.
- Individual `/paldeck` results now include a button to find breeding parents for the displayed Pal.
- `/breed` results now show plain Pal names without Paldeck number prefixes.
- `/breed` results no longer show internal breeding method or rank details.
- Removed the `/vote` command.

## v1.6.0 - 2026-07-21

### Paldeck Data

- Added missing Ancient Civilization Core drops for raid and summoning Pals.
- Removed stray `Technology N` text from Partner Skill descriptions when the same unlock already appears in the Tech field.
- Cleaned up typo and wording artifacts in several Pal descriptions and Partner Skill descriptions.
- Selyne now shows both World Tree day/night timing and Sakurajima meteorite-event availability.
- Alpha-only Pals such as Renjishi now show `Alpha only` instead of normal day/night spawn timing.
- `/breed` autocomplete now shows plain Pal names instead of number-prefixed labels.
- `/breed` now handles gender-specific Katress/Wixen outcomes for Katress Ignis and Wixen Noct.

## v1.5.0 - 2026-07-18

### Paldeck Data

- `/paldeck search` can now filter by farmable Ranch-produced materials.
- Updated ranch/farmable Pal entries so farmable Pals now show the item they
  can produce.
- Updated Pal food and rarity values to match the current game data.
- Expanded Pal descriptions with full Paldeck entry text where available.
- Filled more Pal descriptions where available, with current game summaries
  used for the newest Pals that still need full entries.
- Updated partner skill names and descriptions for many Paldeck entries.
- Replaced the remaining unknown Pal thumbnails with local images.
- Updated Pal drops and spawn times with the latest available game data.
- Added a separate World Tree Drops section to Paldeck entries, with Ancient
  Relics grouped together for readability.
- Filled the last missing Paldeck title prefixes from local Palworld text data.
- Updated Panthalus with its current partner skill and story-boss spawn details.
- Updated Astralym to show as typeless with its current game data instead of
  using a temporary unknown placeholder.
- Updated Necromus to show the same habitat map as Paladius for their paired
  alpha encounter.
- Typeless Pals can now be searched with the `None` element filter.

## v1.4.0 - 2026-07-16

### Paldeck Data

- Updated Pal Gear information shown in `/paldeck` so tech names and unlock
  levels match the current game data.
- Removed obsolete Tech fields for Pal Gear that no longer exists, including
  Celaray's Gloves.
- Updated Pal drop and farmable item names to current item names.
  `Pal Fluids` now appears as `Aquatic Pal Fluids`.
- Normalized a few stale item names and typos, including Katress Hair, Medium
  Pal Soul, High Quality Pal Oil, and Carrot Seeds.
- Added local item icon data for future item-related displays, reducing
  reliance on external image URLs.

### Paldeck Updates

- Server admins can subscribe a channel to Paldeck Updates with
  `/updates channel`.
- Server admins can unsubscribe with `/updates clear`.
- Server admins can send the latest local patch notes to their configured
  channel with `/updates send-latest`.

## v1.3.0 - 2026-07-13

### Paldeck

- Rebuilt habitat maps using the latest available map data.
- Added updated World Tree location coverage where available.
- Replaced old/stale habitat images across the Paldeck with freshly generated maps.
- Added combined habitat maps for Pals that appear in multiple regions.
- Added day/night habitat coloring:
  - Red: appears during both day and night
  - Orange: day-only
  - Purple: night-only
- Improved handling for unavailable habitat data so Pals without confirmed map data use the unknown habitat image instead of an empty map.
- Added local thumbnails for Clovee, Amione, and Panthalus.
- Corrected Relaxaurus Lux work suitabilities to Generating Electricity 4 and Transporting 3.
- Updated the app version to 1.3.0.
