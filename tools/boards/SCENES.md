# Backgrounds and figures of one board, made in Blender (turn 150, second part)

The things, animals and people of all boards already come from Blender (README.md). This part gives each board its own place: a small toy world behind the game, and the figures that only this board has.

- `scene.py`: stage, light, camera and the things that stand in many places (houses, palm, tree, pine, bush, cloud, hill, rock, crate, fence). Read all of it. `scenes_desert.py` is the example (Bazaar): one file for each group of boards.
- A background is ONE picture without transparency: `S.scene(name, fn, w, h, pitch)` writes `assets/ui/boards/scenes/<name>.webp` (2 pixels a unit). Units are the units of the board (560 wide); heights are counted from the lower edge.
- In the art file of the board: `import * as P from '../art/pics.js'` and at the start of the function that paints the old background: `if (P.scene(c, 'name', x, y, w, h)) return;`. The old drawing stays below it: it is shown until the picture has arrived, and in node.
  Everything that stands still must be inside a `K.layer(…)`: a layer paints itself again when a picture arrives. A picture may be larger than the part that is seen (one town for the play, the map and the night).
- The game lies on the picture: every number the old drawing gave (where feet stand, where a shelf, a window, a pier, a rope is, where buttons and texts are) must be true in the new one. Take the old picture and the new one, look at both, one beside the other.
  Behind words, buttons and small figures the picture is calm (little contrast, no small things); the detail is at the edges and far away. The background is a little paler and softer than the figures, so that these stand out.
- Things of this board that move, are pressed or change (robot parts, dishes, clothes, a boat, a lift, a door that opens): transparent pictures with `b3d.py` (`B.render`), packed with `pack.py <folder> b_<board>`; `P.want('b_<board>')` at the start of the painter,
  `if (!P.pic(c, name, x, y, s, { zone: colour })) { …the old drawing… }`. Colours that the game chooses are zones (`B.tint`).
- Panels, cards and buttons stay canvas drawings (they carry words) but must fit: soft, no thick black outline, a small shadow; use the ones of the kit.
- Always start Blender through `tools/boards/blend.sh <script> …` (at most three at a time on the machine). Preview: `SAMPLES=10 PX=1`; final: `SAMPLES=40` and the default size.
- Look: `node tests/boards_look.mjs <folder> <id,…>` (ids with a number are levels: cafe3), then the Read tool.
