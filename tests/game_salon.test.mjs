// The deeper salon (core/deep/salon.js, ui/deep/salon.js): node --test tests/game_salon.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/core/deep/salon.js';

test('salon: without levels the game of today runs', () => { assert.deepEqual(G.LEVELS, []); assert.equal(G.WORDS, ''); assert.deepEqual(G.NAMES, []); });
