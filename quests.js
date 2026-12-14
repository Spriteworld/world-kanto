/**
 * Kanto's quests (character docs/Quests.md). Each is plain data: who gives it and where, its stages and their
 * objectives, and what it gives on completion. The map scripts move a quest on with `quest_start` /
 * `quest_advance` / `quest_complete` and read it with `if_quest` or the `quest:<id>` derived flag.
 *
 * `giver` / `receiver` scenes are where the QUEST LOG's Town Map marks them: a town or route, so a quest whose NPC
 * stands in a shared interior (the POKé MART) is marked at the town it is in.
 */
export default [
  {
    id: 'oaks_parcel',
    name: "OAK's Parcel",
    category: 'story',
    summary: 'The VIRIDIAN CITY POKé MART clerk asked you to take PROF. OAK the parcel he ordered.',
    giver:    { name: 'POKé MART clerk', scene: 'KantoViridianCity' },
    receiver: { name: 'PROF. OAK', scene: 'KantoPalletTown' },
    stages: [
      {
        text: "Take OAK's Parcel to PROF. OAK's lab in PALLET TOWN.",
        objectives: [{ kind: 'deliver', item: 'oaks_parcel', to: 'PROF. OAK' }],
      },
    ],
    // The lab's script gives the POKéDEX and POKé BALLS itself (map-settings script, variant oak_gives_dex).
  },
];
