# ---- edits4: Realmstead online, on its own site (see docs/superpowers/plans/2026-12-17-realmstead-online.md) ----
# the link to a shared world (parts/online.js) goes in right before the game's own script
r('@@PACK@@\n<script>\n', '@@PACK@@\n<script id="online">'+rd('online.js')+'</script>\n<script>\n')
