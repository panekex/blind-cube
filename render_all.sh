#!/bin/zsh
# Renders every still into renders/. Skips files that already exist.
cd "$(dirname "$0")"
R="--res 1600x900 --samples 128"
r() { out="renders/$1.png"; shift; [[ -f $out ]] && return; blender -b -P blind_cube.py -- "$@" $=R --out "$out" > /dev/null 2>&1 && echo "done $out"; }
r 01_slat50_light-inside        --slat 50 --light inside
r 02_slat25_light-inside        --slat 25 --light inside
r 03_slat80_light-inside        --slat 80 --light inside
r 04_slat50_light-top           --slat 50 --light top
r 05_slat50_light-back          --slat 50 --light back
r 06_slat50_light-side          --slat 50 --light side
r 07_slat50_light-front         --slat 50 --light front
r 08_slat50_light-floor         --slat 50 --light floor
r 09_slat50_closed              --slat 50 --light inside --tilt -82
r 10_slat50_open-flat           --slat 50 --light inside --tilt 0
r 11_slat50_raised-half         --slat 50 --light inside+top --raise 0.5 --tilt 0
r 12_slat50_raised-full         --slat 50 --light inside+top --raise 1
r 13_slat50_mixed-faces         --slat 50 --light inside+back --tilt -82 --faces "front:tilt=-30,raise=0.35;right:tilt=20"
r 14_slat25_closeup             --slat 25 --light inside+front --camera close
r 15_slat50_closeup             --slat 50 --light inside+front --camera close
r 16_slat80_closeup             --slat 80 --light inside+front --camera close
blender -b -P blind_cube.py -- --slat 50 --light inside --blend blind_cube_slat50.blend > /dev/null 2>&1 && echo "done blend"
