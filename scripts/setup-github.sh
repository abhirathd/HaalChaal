#!/usr/bin/env bash
# One-time GitHub setup for the HaalChaal repo. Needs the GitHub CLI (gh) and admin rights.
# Usage: scripts/setup-github.sh <web-username> <api-username> <voice-username>
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "Usage: $0 <web-username> <api-username> <voice-username>"
  exit 1
fi

WEB="$1"
API="$2"
VOICE="$3"
REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
echo "Setting up $REPO"

echo "1/5 CODEOWNERS"
cat > .github/CODEOWNERS <<EOF
# Who reviews what. Re-run scripts/setup-github.sh to change.
/apps/web/              @$WEB
/docs/design/           @$WEB
/apps/api/              @$API
/apps/voice/            @$VOICE
/packages/contracts/    @$WEB @$API @$VOICE
EOF

echo "2/5 Labels"
label() { gh label create "$1" --color "$2" --description "$3" --force >/dev/null; }
label "lane:web" "2b3f7a" "Web dashboard"
label "lane:api" "2f7350" "API and data"
label "lane:voice" "d99a1e" "Voice agent"
label "contracts" "6b7280" "Shared API contract"
label "api-request" "b8382a" "Web needs an endpoint built"
label "decision" "8b5cf6" "Needs a team decision"
label "task" "c9d6cf" "Planned work"
label "team-feed" "0e8a16" "Merged-PR feed"

echo "3/5 Milestones M0 to M10"
for m in M0 M1 M2 M3 M4 M5 M6 M7 M8 M9 M10; do
  gh api "repos/$REPO/milestones" -f title="$m" >/dev/null 2>&1 || true
done

echo "4/5 Team feed issue"
if [ -z "$(gh issue list --label team-feed --state open --json number --jq '.[0].number')" ]; then
  url=$(gh issue create --title "Team feed" --label team-feed \
    --body "Every merged PR is posted here automatically. Subscribe to this issue.")
  gh issue pin "$url" || true
fi

echo "5/5 Protect main (PR + green CI required)"
gh api -X PUT "repos/$REPO/branches/main/protection" --input - >/dev/null <<'JSON' || echo "Could not protect main (needs admin or a paid plan for private repos). Set it in Settings > Branches."
{
  "required_status_checks": { "strict": true, "contexts": ["check"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0, "require_code_owner_reviews": false },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON

echo "Done. Commit .github/CODEOWNERS: git add .github/CODEOWNERS && git commit -m 'chore(repo): set code owners'"
