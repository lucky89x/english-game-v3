// The deeper rune (core/deep/rune.js, ui/deep/rune.js): node --test tests/game_rune.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/core/deep/rune.js';

test('rune: without levels the game of today runs', () => { assert.deepEqual(G.LEVELS, []); assert.equal(G.WORDS, ''); assert.deepEqual(G.NAMES, []); });
