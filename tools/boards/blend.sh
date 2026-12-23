#!/bin/bash
# Runs one of these scripts with Blender's Python, but never more than three at the same time on this computer (the others wait in a line).
#   tools/boards/blend.sh tools/boards/scenes_desert.py bazaar_town
PY=${PY:-/workspace/.bpyenv/bin/python}; D=${TMPDIR:-/tmp}/eq-blend; mkdir -p "$D"
while true; do for i in 1 2 3; do exec 9>"$D/slot$i"; if flock -n 9; then "$PY" "$@" 2>&1 | grep -vE '^Fra:|^Saved:|^ Time:|^$'; exit "${PIPESTATUS[0]}"; fi; done; sleep 1; done
