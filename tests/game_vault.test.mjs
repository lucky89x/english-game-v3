// The levels of 'vault' (core/deep/vault.js, ui/deep/vault.js): node --test tests/game_vault.test.mjs   Pattern: tests/game_shroom.test.mjs, helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/vault.js';
import { deepGame } from '../src/ui/deep/vault.js';

test('vault: a stub until the levels are written', () => { assert.deepEqual(S.LEVELS, []); assert.equal(deepGame, null); });
