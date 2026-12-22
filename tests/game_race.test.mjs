// The deeper race (core/deep/race.js, ui/deep/race.js): node --test tests/game_race.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/core/deep/race.js';

test('race: without levels the game of today runs', () => { assert.deepEqual(G.LEVELS, []); assert.equal(G.WORDS, ''); assert.deepEqual(G.NAMES, []); });
