// (23/12, turn 150) Things of the kit that are more than one still Blender picture, by group (tools/boards/<group>.py makes the pictures).
import { LIVE as food } from './live/food.js';
import { LIVE as tools } from './live/tools.js';
import { LIVE as nature } from './live/nature.js';
import { LIVE as places } from './live/places.js';
export const LIVE = { ...food, ...tools, ...nature, ...places };
