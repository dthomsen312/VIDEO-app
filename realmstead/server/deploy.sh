#!/usr/bin/env bash
# Publishes the live site: uploads public/ to KV under a new version, then deploys the Worker pointing at it.
# Needs a Cloudflare API token (Edit Cloudflare Workers) in CLOUDFLARE_API_TOKEN, or injected by the network.
set -euo pipefail
cd "$(dirname "$0")"
: "${CLOUDFLARE_ACCOUNT_ID:=4e5dd7e5a5fb156b1cf547852d64824b}"; export CLOUDFLARE_ACCOUNT_ID WRANGLER_HIDE_BANNER=true
NS=871d3dd9c7174d019495940d6acfc740
# (only files git knows: art still being made in public/ stays at home)
files(){ (cd ../public && git ls-files -- . | sort); }
VER=$(cd ../public && files | tr '\n' '\0' | xargs -0 sha256sum | sha256sum | cut -c1-12)
# the version the site serves now: its files are kept until the next deploy, since for a few seconds after a deploy
# some places still run the old Worker (a page loaded there got a 404 for a picture). The pictures carry it as their
# tag (the page itself reaches the browser without one), so it is read from the first picture that answers.
PREV=""
for f in $(cd ../public && ls art/*.jpg art/*.webp art/*.png 2>/dev/null | head -5 || true); do
  PREV=$(curl -sI --max-time 20 "https://realmstead.realmstead-server.workers.dev/$f" | tr -d '\r' | awk -F'"' 'tolower($0) ~ /^etag:/ {print $2}' || true)
  [ -n "$PREV" ] && break
done
echo "version $VER (live now: ${PREV:-unknown})"
files | while read -r f; do
  echo "  upload $f"
  npx wrangler kv key put --namespace-id "$NS" --remote "$VER/$f" --path "../public/$f" >/dev/null
done
npx wrangler deploy -c wrangler.live.jsonc --var "SITE_VER:$VER" --var "SITE_TIME:$(date +%s)"
# the Worker now reads only this version (pages loaded earlier fetch their files by path, so they get this one too):
# every other version's files are removed, but for the one that was live until now. If that one could not be read,
# nothing is removed this time (the next deploy that can read it clears the rest).
[ -n "$PREV" ] || { echo "live version unknown: older files kept"; echo "live: version $VER"; exit 0; }
OLD=$(npx wrangler kv key list --namespace-id "$NS" --remote | node -e '
  const ks=JSON.parse(require("fs").readFileSync(0,"utf8")).map(k=>k.name), cur=process.argv[1], prev=process.argv[2]||"";
  console.log(ks.filter(k=>{ const v=k.split("/")[0]; return v!==cur&&v!==prev; }).join("\n"));' "$VER" "$PREV")
for k in $OLD; do npx wrangler kv key delete --namespace-id "$NS" --remote "$k" >/dev/null || true; done
echo "live: version $VER"
