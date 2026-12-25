const assert = require('node:assert/strict');
const { WorldTable } = require('../compiled/server/socket-server/world/world-table');
const { parseArgs } = require('../compiled/server/socket-server/arg-parser');

class TestTable extends WorldTable {
  createBoard() {}
  serializeBoard() { return ''; }
}

const table = new TestTable(100);
const first = { id: 1 };
const second = { id: 2 };
const spectator = { id: 3 };
assert.equal(table.hasPlayer(first), false);
assert.equal(table.assignSeatIndex(first), 0);
assert.equal(table.hasPlayer(first), true);
assert.equal(table.hasPlayer(second), false);
assert.equal(table.assignSeatIndex(second), 1);
assert.equal(table.assignSeatIndex(spectator), WorldTable.TABLE_SPECTATOR_SEAT);
assert.equal(table.hasPlayer(spectator), true);
table.removeSpectator(spectator);
assert.equal(table.hasPlayer(spectator), false);

// Legacy igloo joins may carry an optional second numeric field.
assert.deepEqual(parseArgs(['42'], 'number'), [42]);
assert.deepEqual(parseArgs(['42', '1'], 'number'), [42, 1]);
assert.equal(parseArgs(['42', ''], 'number'), null);
console.log('WADDLE_UPSTREAM_REGRESSION=PASS table_membership=true legacy_join_fields=true');
