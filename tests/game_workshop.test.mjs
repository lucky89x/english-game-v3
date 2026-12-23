// The levels of 'workshop' (core/deep/workshop.js, ui/deep/workshop.js): node --test tests/game_workshop.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/workshop.js';
import { deepGame } from '../src/ui/deep/workshop.js';

test('workshop: a stub until the levels are written', () => { assert.deepEqual(S.LEVELS, []); assert.equal(deepGame, null); });
