#!/bin/zsh
set -eu
cd "${0:A:h}/.."

export SMARTNOTCH_DISTRIBUTION=1
./scripts/build.sh "$@"
codesign --verify --strict dist/SmartNotch.app

staging=$(mktemp -d "${TMPDIR:-/tmp}/smartnotch-dmg.XXXXXX")
trap 'rm -rf -- "$staging"' EXIT
mkdir "$staging/volume"
ditto dist/SmartNotch.app "$staging/volume/SmartNotch.app"
ln -s /Applications "$staging/volume/Applications"

# hdiutil create keeps the bundle byte-identical; makehybrid added FinderInfo
# attributes that fail strict code-signature checks once the app is copied out.
hdiutil create -volname SmartNotch -srcfolder "$staging/volume" -fs HFS+ \
    -format UDZO -ov "$staging/SmartNotch.dmg"
hdiutil verify "$staging/SmartNotch.dmg"
mount=$(hdiutil attach -nobrowse -readonly "$staging/SmartNotch.dmg" | grep -o '/Volumes/.*' | head -1)
codesign --verify --deep --strict "$mount/SmartNotch.app" || { hdiutil detach "$mount" -quiet; echo 'App inside the DMG fails strict verification.' >&2; exit 1; }
hdiutil detach "$mount" -quiet
mv -f "$staging/SmartNotch.dmg" dist/SmartNotch.dmg
echo "Packaged $PWD/dist/SmartNotch.dmg"
