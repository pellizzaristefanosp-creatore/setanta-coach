cd "$(dirname "$0")"
r() { SCENA="scena3d-lift.html?cfg=lift-$1.json" VF="scale=720:1280:flags=lanczos" CRF=24 OUT="out/$1-3d.mp4" node r3d.cjs video > "out/$1.log" 2>&1; echo "fatto $1 $?"; }
r girata & r spinta & wait
r strappo & r powersnatch & wait
r powerjerk
