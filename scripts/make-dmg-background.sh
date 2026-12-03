#!/bin/zsh
# Render Assets/dmg/background.html into a 1x+2x TIFF for the DMG window. Needs Google Chrome.
set -eu
cd "${0:A:h}/../Assets/dmg"
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for scale in 1 2; do
    "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=$scale \
        --window-size=660,420 --screenshot="$PWD/bg-$scale.png" "file://$PWD/background.html" >/dev/null 2>&1
done
tiffutil -cathidpicheck bg-1.png bg-2.png -out background.tiff
rm -f bg-1.png bg-2.png
echo "Rendered $PWD/background.tiff"
