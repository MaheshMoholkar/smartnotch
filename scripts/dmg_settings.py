# dmgbuild settings for the SmartNotch installer window.
# The background (Assets/dmg/background.html, rendered by scripts/make-dmg-background.sh)
# draws the arrow between these two icon positions and the first-launch steps below them.
app = defines["app"]  # noqa: F821 (dmgbuild injects `defines`)
background = defines["background"]  # noqa: F821

format = "UDZO"
filesystem = "HFS+"
files = [app]
symlinks = {"Applications": "/Applications"}
icon_locations = {"SmartNotch.app": (170, 200), "Applications": (490, 200)}
window_rect = ((200, 140), (660, 420))
default_view = "icon-view"
icon_size = 96
text_size = 13
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
