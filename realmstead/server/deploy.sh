#!/usr/bin/env bash
# Publishes the live site: uploads public/ to KV under a new version, then deploys the Worker pointing at it.
# Needs a Cloudflare API token (Edit Cloudflare Workers) in CLOUDFLARE_API_TOKEN, or injected by the network.
set -euo pipefail
cd "$(dirname "$0")"
: "${CLOUDFLARE_ACCOUNT_ID:=4e5dd7e5a5fb156b1cf547852d64824b}"; export CLOUDFLARE_ACCOUNT_ID WRANGLER_HIDE_BANNER=true
NS=871d3dd9c7174d019495940d6acfc740
VER=$(cd ../public && find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-12)
echo "version $VER"
(cd ../public && find . -type f | sed 's#^\./##' | sort) | while read -r f; do
  echo "  upload $f"
  npx wrangler kv key put --namespace-id "$NS" --remote "$VER/$f" --path "../public/$f" >/dev/null
done
npx wrangler deploy -c wrangler.live.jsonc --var "SITE_VER:$VER"
# keep this version and the two before it; older files are removed
OLD=$(npx wrangler kv key list --namespace-id "$NS" --remote | node -e '
  const ks=JSON.parse(require("fs").readFileSync(0,"utf8")).map(k=>k.name), cur=process.argv[1];
  const vers=[...new Set(ks.map(k=>k.split("/")[0]))].filter(v=>v!==cur);
  const keep=new Set(vers.slice(-2)); console.log(ks.filter(k=>{const v=k.split("/")[0]; return v!==cur&&!keep.has(v);}).join("\n"));' "$VER")
for k in $OLD; do npx wrangler kv key delete --namespace-id "$NS" --remote "$k" >/dev/null || true; done
echo "live: version $VER"
