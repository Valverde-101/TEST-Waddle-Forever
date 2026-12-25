// Run with NODE_ENV=dev node --import tsx scripts/waddle-prehistoric-2016-test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { GameData } = require('../src/server/timelines/game-data.ts');
const { PREHISTORIC_2016 } = require('../src/server/updates/prehistoric-2016.ts');
const { getMediaFilePath } = require('../src/server/game-data/files.ts');
const { ROOMS } = require('../src/server/game-data/rooms.ts');
const { PartyProgressStore } = require('../src/server/game-logic/party-progress.ts');
const { createDinoBoard, digDinoBoard, DINO_TURNS } = require('../src/server/game-logic/dino-dig.ts');
const { getGamesJson } = require('../src/server/file-generators/games.json.ts');
const { getGeneratorsMap } = require('../src/server/file-generators/index.ts');
const { getGeneralJson } = require('../src/server/file-generators/general.json.ts');
const { handleRetrievePartyCookie } = require('../src/server/socket-server/handlers/party.ts');
const { handleDinoJoin, handleDinoDig, handleDinoAbort } = require('../src/server/socket-server/handlers/dino-dig.ts');

async function main() {
  const settings = { settings: { version: '2016-01-12' }, addListener() {},
    getVirtualDate() { return new Date(this.settings.version + 'T12:00:00'); } };
  const data = new GameData(settings);
  const date = d => { settings.settings.version = d; data.update(d); };
  for (const d of ['2015-10-25', '2015-11-05', '2015-12-20', '2016-01-12', '2016-02-04']) {
    date(d);
    assert.notEqual(data.getPartyProgress()?.id, 'prehistoric-2016', d);
    assert.equal(JSON.parse(getGamesJson(data)).dinodig, undefined, d);
  }
  date('2016-01-13');
  assert.equal(data.getPartyProgress()?.id, undefined);
  assert.match(data.lookupFile('play/v2/content/global/rooms/dock.swf'), /RoomsDock-January2016_2/);
  date('2016-01-20');
  const config = data.getPartyProgress();
  assert.equal(config.id, 'prehistoric-2016');
  assert.equal(data.getActiveFeatures(), '20151100');
  assert.equal(JSON.parse(getGamesJson(data)).dinodig.room_id, '961');
  for (const name of ['dock', 'party1', 'party3', 'partysolo1', 'partysolo2', 'ufo', ...Array.from({length: 8}, (_, i) => 'party' + (i + 5)), ...Array.from({length: 14}, (_, i) => 'party' + (i + 13))]) {
    assert.ok(ROOMS[name], name);
    const ref = data.lookupFile('play/v2/content/global/rooms/' + name + '.swf');
    assert.equal(typeof ref, 'string', name);
    assert.ok(fs.existsSync(path.join('media', ref)), ref);
  }
  assert.equal(ROOMS.partysolo2.id, 892);
  assert.equal(ROOMS.party13.id, 863);
  assert.equal(data.getMapNote(), true);
  assert.equal(JSON.parse(getGeneralJson(data)).party_options.party_icon_active, true);
  const generator = getGeneratorsMap().get('play/en/web_service/game_configs/rooms.json');
  const roomJson = JSON.parse(generator(data, { settings, mods: { getMusic: () => new Map() } }));
  assert.equal(roomJson['891'].room_key, 'partysolo1');
  assert.equal(roomJson['892'].room_key, 'partysolo2');
  assert.equal(roomJson['892'].path, 'partysolo2.swf');
  for (const id of [1765, 1767, 1771, 6152, 5401, 5199, 4778, 5403, 5404, 1532, 5405, 5406, 24355, 5407, 1871, 24093]) {
    assert.ok(data.getItem(id), 'Missing item ' + id);
  }
  const routes = PREHISTORIC_2016.flatMap(update => {
    const party = update.temp?.party || update.temp?.party2;
    if (!party) return [];
    const collect = obj => typeof obj === 'string' ? [obj] :
      obj && typeof obj === 'object' ? Object.values(obj).flatMap(collect) : [];
    return collect(party).filter(s => /^prehistoric2016:/.test(s));
  });
  for (const ref of routes) assert.ok(fs.existsSync(path.join('media', getMediaFilePath(ref))), ref);
  for (const [day, expected] of [['2016-01-20', 63], ['2016-01-21', 64], ['2016-01-23', 66],
    ['2016-01-25', 68], ['2016-01-27', 70], ['2016-01-29', 72], ['2016-01-30', 73], ['2016-02-03', 77]]) {
    date(day);
    const packets = [];
    const penguin = { partyProgress: new PartyProgressStore() };
    await handleRetrievePartyCookie({ data, settings, penguin, msg: { send: async (_, ...args) => packets.push(args) } });
    assert.deepEqual(packets.map(p => p[0]), ['activefeatures', 'partycookie', 'partyservice']);
    assert.equal(JSON.parse(packets[2][1]).partySettings.unlockDayIndex, expected, day);
    assert.equal(JSON.parse(packets[1][1]).questTaskStatus.length, 16);
  }
  const store = new PartyProgressStore();
  assert.equal(store.setTaskComplete(config, 5), true);
  assert.equal(store.setTaskComplete(config, 16), false);
  assert.equal(store.setTaskComplete(config, 11), true);
  assert.equal(store.getCookie(config).questTaskStatus[11], 1);
  assert.equal(store.getCookie({ ...config, id: 'holiday-2015' }).questTaskStatus[11], 0);
  assert.equal(store.setMessageViewed(config, -1), false);
  assert.equal(store.getCookie({ ...config, id: 'holiday-2015' }).questTaskStatus[5], 0);
  const restored = new PartyProgressStore(JSON.parse(JSON.stringify(store._states)));
  assert.equal(restored.getCookie(config).questTaskStatus[5], 1);

  for (let i = 0; i < 100; i++) {
    const board = createDinoBoard();
    assert.equal(board.cells.filter(c => c === 1).length, 34);
    assert.equal(board.cells.filter(c => c === 100).length, 1);
    assert.equal(digDinoBoard(board, 'downbutton0_mc', 'down', 0), false);
    const r = board.crystalRow, c = board.crystalColumn;
    for (const [dir, n] of [['right', r], ['down', c], ['right', r + 1], ['down', c + 1]]) {
      assert.equal(digDinoBoard(board, dir + 'button' + n + '_mc', dir, n), true);
    }
    assert.equal(board.crystalFound, true);
    assert.equal(digDinoBoard(board, 'rightbutton' + r + '_mc', 'right', r), false);
  }
  date('2016-01-21');
  const packets = [];
  let balance = 0, saved = 0;
  const penguin = { name: 'Test', currency: { add(n) { balance += n; return balance; } } };
  const ctx = { penguin, msg: { send: async (_, ...args) => packets.push(args) }, prst: () => saved++ };
  await handleDinoJoin(ctx);
  assert.deepEqual(packets[0], ['jz', 961, 0]);
  assert.equal(packets[1][0], 'sz');
  assert.equal(packets[1][12].split(',').length, 100);
  for (let i = 0; i < DINO_TURNS; i++) {
    const dir = i % 2 === 0 ? 'right' : 'down', n = Math.floor(i / 2);
    await handleDinoDig(ctx, dir + 'button' + n + '_mc', dir, n);
  }
  assert.equal(packets.filter(p => p[0] === 'dzo').length, 1);
  assert.equal(saved, 1);
  await handleDinoDig(ctx, 'rightbutton0_mc', 'right', 0);
  assert.equal(saved, 1);
  await handleDinoJoin(ctx);
  handleDinoAbort(ctx);
  await handleDinoDig(ctx, 'rightbutton0_mc', 'right', 0);
  assert.equal(saved, 1);
  console.log('WADDLE_PREHISTORIC_2016_RUNTIME=PASS timeline=true routes=true progress=true dino_dig=true');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
