#!/bin/zsh
set -eu
cd "${0:A:h}/.."

export SMARTNOTCH_DISTRIBUTION=1
./scripts/build.sh "$@"
codesign --verify --strict dist/SmartNotch.app

dmgbuild=.venv/bin/dmgbuild
[[ -x "$dmgbuild" ]] || { echo 'Install the DMG builder first: python3 -m venv .venv && .venv/bin/pip install dmgbuild' >&2; exit 1; }
[[ -f Assets/dmg/background.tiff ]] || ./scripts/make-dmg-background.sh
staging=$(mktemp -d "${TMPDIR:-/tmp}/smartnotch-dmg.XXXXXX")
trap 'rm -rf -- "$staging"' EXIT

# dmgbuild writes the installer window (background with first-launch steps, icon
# positions) without scripting Finder, and copies the bundle byte-for-byte.
# (hdiutil makehybrid added FinderInfo attributes that broke strict code-signature checks.)
"$dmgbuild" -s scripts/dmg_settings.py -D app=dist/SmartNotch.app \
    -D background=Assets/dmg/background.tiff SmartNotch "$staging/SmartNotch.dmg"
hdiutil verify "$staging/SmartNotch.dmg"
mount=$(hdiutil attach -nobrowse -readonly "$staging/SmartNotch.dmg" | grep -o '/Volumes/.*' | head -1)
codesign --verify --deep --strict "$mount/SmartNotch.app" || { hdiutil detach "$mount" -quiet; echo 'App inside the DMG fails strict verification.' >&2; exit 1; }
hdiutil detach "$mount" -quiet
mv -f "$staging/SmartNotch.dmg" dist/SmartNotch.dmg
echo "Packaged $PWD/dist/SmartNotch.dmg"
