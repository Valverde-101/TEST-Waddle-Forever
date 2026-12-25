import { CPUpdate, Update } from '.';

const asset = (path: string) => 'prehistoric2016:' + path;
const original = (folder: string, name: string) => asset(folder + '/' + name + '-PrehistoricParty2016.swf');
const room = (name: string) => original('rooms', 'Rooms' + name);
const ui = (name: string) => original('close_ups', name);
const content = (name: string) => original('content', 'Content' + name);
const crustacean = (folder: string, name: string) =>
  asset('related/operation-crustacean/' + folder + '/' + name + '-OperationCrustacean.swf');
const roomDialogues = [
  ['room2', 'Close_upsCharacter_dialogue_herbert_JPG_party1'],
  ['room3.1', 'Close_upsCharacter_dialogue_spacehub_JPG2'],
  ['room3.2', 'Close_upsCharacter_dialogue_spacehub_herbert2'],
  ['room3.3', 'Close_upsCharacter_dialogue_spacehub_herbert3'],
  ['room3.4', 'Close_upsCharacter_dialogue_spacehub_herbert4']
] as const;

const rooms: NonNullable<CPUpdate['rooms']> = {
  dock: room('Dock'),
  party1: room('Party1'),
  party3: room('Party3'),
  partysolo1: room('Party1'),
  partysolo2: room('Party3')
};
for (const n of [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]) {
  rooms[('party' + n) as keyof typeof rooms] = room('Party' + n);
}
// The January UFO hub links to these concurrent Operation: Crustacean rooms.
for (const n of [5, 6, 7, 8, 9, 10, 11, 12]) {
  rooms[('party' + n) as keyof typeof rooms] = [5, 6, 7, 9, 11].includes(n)
    ? asset('compat/CrustaceanRoom' + n + '-January2016.swf')
    : crustacean('rooms', 'RoomsParty' + n);
}
const crustaceanDialogs = [
  ['room4', 'Close_upsCharacter_dialogue_JPG_maze_entrance'],
  ['task1', 'Close_upsCharacter_dialogue_JPG_congrats_maze1'],
  ['task2', 'Close_upsCharacter_dialogue_JPG_congrats_maze2'],
  ['task3', 'Close_upsCharacter_dialogue_JPG_congrats_maze3'],
  ['task4', 'Close_upsCharacter_dialogue_JPG_congrats_maze4'],
  ['questcomplete', 'Close_upsCharacter_dialogue_director_final_congrats']
] as const;

// The January client uses the shared 2016 automated party runtime. Its
// archived Features file contains a different party's four-maze payload.
// The compatibility file supplies January's own quest definitions from the
// archived JanuaryParty constants, retaining the original transform list.
const files: Record<string, string> = {
  'play/v2/content/global/content/party.swf': asset('compat/ClientParty-January2016.swf'),
  'play/v2/client/party.swf': asset('compat/ClientParty-January2016.swf'),
  'play/v2/client/interface.swf': original('client', 'ClientInterface'),
  'play/v2/content/global/content/interface.swf': original('client', 'ClientInterface'),
  'play/v2/content/global/content/features.swf': asset('compat/ContentFeatures-January2016.swf'),
  'play/v2/content/global/content/party_icon.swf': content('Party_icon'),
  'play/v2/content/global/logo/logo.swf': content('Logo'),
  'play/v2/content/global/rooms/effects/avatar.swf': original('effects', 'RoomsEffectsAvatar'),
  'play/v2/client/shell.swf': 'svanilla:media/play/v2/client/shell.swf',
  'play/v2/client/QuestCommunicator.swf': 'party2015:client/QuestCommunicator.swf',
  'play/v2/games/dinodig/main.swf': original('minigame', 'GamesTreasureHuntMain'),
  'play/v2/games/dinodig/TreasureHunt.swf': original('minigame', 'GamesTreasureHuntMain'),
  ...Object.fromEntries(['en', 'es', 'fr', 'pt'].map(lang => [
    'play/v2/games/dinodig/lang/' + lang + '/locale.swf',
    asset('minigame/GamesTreasureHuntLang' + lang.toUpperCase() + 'Locale-PrehistoricParty2016.swf')
  ]))
};

const translations = ['EN', 'ES', 'FR', 'PT'] as const;
for (const lang of translations) {
  for (const kind of ['map', 'map_note']) {
    files['play/v2/content/local/' + lang.toLowerCase() + '/close_ups/party_' + kind + '.swf'] =
      ui(lang + 'Close_upsParty_' + kind);
  }
}
for (const [n, sprite, token] of [
  [1000, 'TriceratopsBrown', 'triceratopsBrown'],
  [1001, 'PteranodonBlue', 'pteranodonBlue'],
  [1002, 'StegosaurusPurple', 'stegosaurusPurple'],
  [1003, 'RaptorBlack', 'ratporBlack'],
  [1004, 'TrexBrown', 'trexRed']
] as const) {
  const file = asset('avatar/AvatarSprites' + sprite + '.swf');
  files['play/v2/content/global/avatar/sprites/' + n + '.swf'] = file;
}
for (const [id, color] of ['black', 'purple', 'red', 'blue', 'yellow', 'pink'].entries()) {
  const name = 'puffle_' + color + (1000 + id) + '_paper.swf';
  files['play/v2/content/global/puffle/paper/' + name] =
    'svanilla:media/play/v2/content/global/puffle/paper/' + name;
}

export const PREHISTORIC_2016: Update[] = [
  {
    date: '2016-01-13',
    temp: { party2: {
      partyName: 'Prehistoric Party 2016 preparation',
      rooms: {
        dock: asset('rooms/RoomsDock-January2016_2.swf'),
        party19: asset('rooms/RoomsParty19-January2016.swf'),
        partysolo1: asset('rooms/RoomsParty1-January2016.swf')
      }
    } }
  },
  {
    date: '2016-01-20',
    end: ['party2'],
    temp: { party: {
      partyName: 'Prehistoric Party 2016',
      activeFeatures: '20151100',
      partyProgress: {
        id: 'prehistoric-2016', messageCount: 14, communicatorMessageCount: 5,
        // 0..10 are January tasks. 11..15 preserve the concurrent UFO mazes.
        taskCount: 16, maxCoinUpdate: 10,
        // JanuaryParty compares the day index against 64, 66, 68, 70,
        // 72 and 73. Nov 18 is the epoch implied by Jan 21 = day 64.
        service: {
          partyStartDate: '2016-01-20 00:00:00',
          dayIndexEpoch: '2015-11-18T00:00:00Z',
          partyEndDate: '2016-02-04 00:00:00',
          unlockDayIndex: 78, numOfDaysInParty: 79
        }
      },
      clientFiles: [1765, 1767, 1771, 6152, 5401, 5199, 4778, 5403, 5404, 1532, 5405, 5406, 24355, 5407, 1871, 24093],
      map: asset('compat/JanuaryIslandMap.swf'),
      mapNote: ui('ENClose_upsParty_map_note'),
      rooms: { ...rooms, ufo: room('Party3') },
      memberRooms: {
        party1: false, party3: false, party5: false, party6: false,
        party7: false, party8: false, party9: false, party10: false,
        party11: false, party12: false, party13: false, party14: false,
        party15: false, party16: false, party17: false, party18: false,
        party19: false, party20: false, party21: false, party22: false,
        party23: false, party24: false, party25: false, party26: false,
        partysolo1: false, partysolo2: false
      },
      fileChanges: files,
      globalChanges: {
        'content/party_icon.swf': [content('Party_icon'), 'party_icon', 'scavenger_hunt_icon'],
        'close_ups/quest_interface.swf': [ui('Close_upsQuest_interface'), 'w.app.generic.partyinterface'],
        'close_ups/party_map.swf': [ui('ENClose_upsParty_map'), 'w.p2016.january.partymap', 'w.party.map', 'party_map'],
        'close_ups/party_map_note.swf': [ui('ENClose_upsParty_map_note'), 'party_map_note'],
        'close_ups/dialogue_party_login.swf': [ui('Close_ups160120_character_dialogue_party_login'), 'w.app.dialogueprompt.january.party.login'],
        'close_ups/dialogue_login4.swf': [ui('Close_ups160130_character_dialogue_login4'), 'w.app.dialogueprompt.party.login4'],
        'close_ups/dialogue_login3.swf': [ui('Close_ups160130_character_dialogue_login3'), 'w.app.dialogueprompt.party.login3'],
        ...Object.fromEntries(roomDialogues.map(([name, file]) => [
          'close_ups/dialogue_' + name + '.swf',
          [crustacean('close_ups', file), 'w.app.generic.dialogueprompt.message.' + name]
        ])),
        ...Object.fromEntries(crustaceanDialogs.map(([name, file]) => [
          'close_ups/dialogue_' + name + '.swf',
          [crustacean('close_ups', file), 'w.app.generic.dialogueprompt.message.' + name]
        ])),
        'avatar/sprites/triceratops.swf': [asset('avatar/AvatarSpritesTriceratopsBrown.swf'), 'w.p2015.prehistoric.avatarSprite.triceratopsBrown'],
        'avatar/sprites/pteranodon.swf': [asset('avatar/AvatarSpritesPteranodonBlue.swf'), 'w.p2015.prehistoric.avatarSprite.pteranodonBlue'],
        'avatar/sprites/stegosaurus.swf': [asset('avatar/AvatarSpritesStegosaurusPurple.swf'), 'w.p2015.prehistoric.avatarSprite.stegosaurusPurple'],
        'avatar/sprites/raptor.swf': [asset('avatar/AvatarSpritesRaptorBlack.swf'), 'w.p2015.prehistoric.avatarSprite.ratporBlack'],
        'avatar/sprites/trex.swf': [asset('avatar/AvatarSpritesTrexBrown.swf'), 'w.p2015.prehistoric.avatarSprite.trexRed']
      },
      localChanges: {
        'close_ups/quest_interface.swf': { en: [ui('Close_upsQuest_interface'), 'w.app.generic.partyinterface'] },
        'close_ups/party_map.swf': { en: [ui('ENClose_upsParty_map'), 'w.p2016.january.partymap', 'w.party.map'] },
        'close_ups/party_map_note.swf': { en: [ui('ENClose_upsParty_map_note'), 'party_map_note'] },
        ...Object.fromEntries(roomDialogues.map(([name, file]) => [
          'close_ups/dialogue_' + name + '.swf',
          { en: [crustacean('close_ups', file), 'w.app.generic.dialogueprompt.message.' + name] }
        ])),
        ...Object.fromEntries(crustaceanDialogs.map(([name, file]) => [
          'close_ups/dialogue_' + name + '.swf',
          { en: [crustacean('close_ups', file), 'w.app.generic.dialogueprompt.message.' + name] }
        ])),
        'close_ups/dialogue_party_login.swf': {
          en: [ui('Close_ups160120_character_dialogue_party_login'), 'w.app.dialogueprompt.january.party.login']
        },
        'close_ups/dialogue_login3.swf': {
          en: [ui('Close_ups160130_character_dialogue_login3'), 'w.app.dialogueprompt.party.login3']
        },
        'close_ups/dialogue_login4.swf': {
          en: [ui('Close_ups160130_character_dialogue_login4'), 'w.app.dialogueprompt.party.login4']
        },
        'close_ups/choose_puffle_color_alien.swf': {
          en: [asset('compat/DinoPuffleSelector-January2016.swf'), 'w.puffle.adopt.choosecolor.alien']
        },
        'membership/party1.swf': { en: original('membership', 'MembershipParty1') },
        'membership/party2.swf': { en: original('membership', 'MembershipParty2') },
        'membership/party3.swf': { en: original('membership', 'MembershipParty3') }
      },
      gameStringChanges: {
        'w.app.january2016.login1': 'A prehistoric world has appeared on the island!',
        'w.app.january2016.login2': 'Visit the Dock to explore the time machine and the UFO.',
        'w.app.january2016.script.login3': 'The crystals have supplied power to the UFO.',
        'w.app.january2016.script.login4': 'Collect your reward for finding enough power.',
        'w.app.november2015.script.Herbert1': 'The UFO has lost power. I know what happened!',
        'w.app.november2015.script.JPG1': 'Let us investigate the UFO and its power systems.',
        'w.app.november2015.script.JPG2': 'The engine room is this way.',
        'w.app.november2015.script.Herbert2': 'The power systems need attention.',
        'w.app.november2015.script.Herbert3': 'Check the ship for the source of the problem.',
        'w.app.november2015.script.Herbert4': 'There is still work to do on the UFO.',
        'w.app.november2015.script.JPG3': 'Navigate the maze to restore the engine power.',
        'w.app.november2015.script.JPG4': 'Well done! Collect your reward for completing the maze.',
        'w.app.november2015.congrats.director': 'All four power systems are back online. Great work!',
        'w.app.generic.january2016.paneldescription1': 'Collect the hard hat.',
        'w.app.generic.january2016.paneldescription5': 'Collect the prehistoric hat.',
        'w.app.generic.january2016.paneldescription6': 'Dig for fragments at Hunting Spot.',
        'w.app.generic.january2016.paneldescription7': 'Collect the shield.',
        'w.app.generic.january2016.paneldescription8': 'Dig for fragments at Ptero Town.',
        'w.app.generic.january2016.paneldescription9': 'Collect the stone hair dryer.',
        'w.app.generic.january2016.paneldescription10': 'Dig for fragments at Tricera Town.',
        'w.app.generic.january2016.paneldescription11': 'Collect the stone hatchet.',
        'w.app.generic.january2016.paneldescription12': 'Dig for fragments at Tyranno Town.',
        'w.app.generic.january2016.paneldescription13': 'Collect the prehistoric kite.',
        'w.app.generic.january2016.paneldescription14': 'Find enough power for the UFO.'
      }
    } }
  },
  { date: '2016-02-04', end: ['party'] }
];
