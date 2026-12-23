# Pictures of the mini games made in Blender (turn 150)

The father of the two players looked at the flat drawings of the mini games and asked: "redo the graphics, draw them again with Blender so that they look good".
Target: a polished toy world, as in a good commercial game for children: rounded, chunky shapes, clay / vinyl / painted wood materials, clear silhouettes, rich colours, a readable picture at 40 px.

- `b3d.py`: the shapes, materials, light and camera (read its docstrings). Units and positions are those of the old flat drawing in `src/ui/art/kit.js`: a thing in a box of 100 round (0, 0); z = -y. A picture must cover the same place
  and size as the old one (things stand on y = 45, so z = -45), because the games put hands, shadows and labels by those numbers.
- `<group>.py`: one function for each picture; at the end `if __name__ == '__main__'`: renders the names given on the command line, or all, into a folder: `python tools/boards/food.py <folder> [name,…]`.
- `pack.py <folder> <group>`: the atlas `assets/ui/boards/<group>.webp/.json`. `src/ui/art/pics.js` loads it; `kit.js item()/animal()/person()` draw it.
- Colours chosen by the game (`o.col`, `o.roof`…): `B.tint('col', '#default')` as the material of that part, same names and defaults as the options in the flat drawing.
- States and movement (chest open, candle lit, coin that turns, flag, steam): separate pictures named `chest~open`, put together in `src/ui/art/live/<group>.js`; steam, sparks, flames, water that moves are drawn over the picture with the canvas
  (soft shapes with a gradient, no thick outline).
- Python: `/workspace/.bpyenv/bin/python`. Quick look: `SAMPLES=10 PX=1.5` (2 seconds a picture); final: the defaults. `B.look(folder, names, 'sheet.jpg')` makes a sheet to look at; `node tests/art_sheet.mjs <folder> things,small,animals` shows them as the game draws them.

## Rebuilding an atlas: what is easy to forget
- `pack.py` writes the whole atlas from ONE folder: the folder must hold all pictures of that atlas (run its `b_*.py` completely first), or the missing ones drop out of the game.
- `b_dreamland`: `dl_cross` is not made by `b_dreamland.py`. It is the clear render `fairy_cross` of `scenes_dreamland.py`, saved as `dl_cross.png` with the json `{"box":[-280,-84,280,0],"px":2,"zones":[],"tints":{}}`; then `pack.py <folder> b_dreamland 2048 .85`.
- `b_robot`: seven figures of the old robot board come from `scenes_works3.py parts <folder>`; put them into the same folder.
- If a fish changes its shape, set `LONG3` in `src/ui/deep/fishing_art.js` again (nose and tail for the ruler).
- `b_blocks` gets bigger, not smaller, when it is packed with a scale below 1.
