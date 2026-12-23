// The levels of 'courier' (core/deep/courier.js, ui/deep/courier.js): node --test tests/game_courier.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/courier.js';
import { deepGame } from '../src/ui/deep/courier.js';

test('courier: a stub until the levels are written', () => { assert.deepEqual(S.LEVELS, []); assert.equal(deepGame, null); });
