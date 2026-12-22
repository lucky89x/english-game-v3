// The deeper robot (core/deep/robot.js, ui/deep/robot.js): node --test tests/game_robot.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/core/deep/robot.js';

test('robot: without levels the game of today runs', () => { assert.deepEqual(G.LEVELS, []); assert.equal(G.WORDS, ''); assert.deepEqual(G.NAMES, []); });
