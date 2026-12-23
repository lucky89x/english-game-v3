// The levels of 'fireflies' (core/deep/fireflies.js, ui/deep/fireflies.js): node --test tests/game_fireflies.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/fireflies.js';
import { deepGame } from '../src/ui/deep/fireflies.js';

test('fireflies: a stub until the levels are written', () => { assert.deepEqual(S.LEVELS, []); assert.equal(deepGame, null); });
