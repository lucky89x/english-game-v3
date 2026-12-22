// The deeper slide (core/deep/slide.js, ui/deep/slide.js): node --test tests/game_slide.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/core/deep/slide.js';

test('slide: without levels the game of today runs', () => { assert.deepEqual(G.LEVELS, []); assert.equal(G.WORDS, ''); assert.deepEqual(G.NAMES, []); });
