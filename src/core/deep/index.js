// (22/12, turn 141) Every deeper mini game once: DEEP[id] = { LEVELS, WORDS, NAMES, … } (everything core/deep/<id>.js exports).
// core/explain.js takes the WORDS and NAMES from here, so a deep file must not import explain.js or tasks.js.
import * as shroom from './shroom.js';
import * as apple from './apple.js';
import * as candy from './candy.js';
import * as blocks from './blocks.js';
import * as sling from './sling.js';
import * as rescue from './rescue.js';
import * as dream from './dream.js';
import * as fairygames from './fairygames.js';
import * as style from './style.js';
import * as cafe from './cafe.js';
import * as salon from './salon.js';
import * as slide from './slide.js';
import * as rune from './rune.js';
import * as bazaar from './bazaar.js';
import * as balloon from './balloon.js';
import * as mine from './mine.js';
import * as robot from './robot.js';
import * as chest from './chest.js';
import * as race from './race.js';
import * as fishing from './fishing.js';
import * as workshop from './workshop.js';
import * as courier from './courier.js';
import * as vault from './vault.js';
import * as fireflies from './fireflies.js';
import * as crane from './crane.js';
import * as torch from './torch.js';
import * as camels from './camels.js';

export const DEEP = { shroom, apple, candy, blocks, sling, rescue, dream, fairygames, style, cafe, salon, slide, rune, bazaar, balloon, mine, robot, chest, race, fishing, workshop, courier, vault, fireflies, crane, torch, camels };
export const DEEP_IDS = Object.keys(DEEP);
/** All words of the deep games as one 'word:nghĩa|…' text, and all their names. */
export const deepWords = () => DEEP_IDS.map((id) => DEEP[id].WORDS || '').filter(Boolean).join('|');
export const deepNames = () => DEEP_IDS.flatMap((id) => DEEP[id].NAMES || []);
