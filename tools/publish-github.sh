#!/bin/bash
# Puts this project on GitHub, and later sends your changes there.   npm run github   or: npm run github -- "what changed"
# The first time it makes the repository (public). Nothing is sent before you have seen the list of files and said yes.
set -euo pipefail
NAME=stonehenge-explorer
ABOUT="Walk around Stonehenge as it may have looked in 2500 BC, and see which ideas about its purpose hold up."
HOME_PAGE=https://cosmic-watch.com/tools/stonehenge/
cd "$(dirname "${BASH_SOURCE[0]}")/.."
stop() { echo; echo "Stopped: $1"; exit 1; }
ask() { local a; read -r -p "$1 [y/N] " a || a=; [[ $a == [yY]* ]]; }

command -v gh >/dev/null || stop "the GitHub tool is missing. Install it with: brew install gh"
if ! gh auth status --hostname github.com >/dev/null 2>&1; then
  echo "You are not logged in to GitHub yet. Your browser will open for that."
  gh auth login --hostname github.com --git-protocol https --web
fi
login=$(gh api user --jq .login); id=$(gh api user --jq .id)

echo "Running the tests…"
log=$(mktemp); trap 'rm -f "$log"' EXIT
npm test >"$log" 2>&1 || { tail -40 "$log"; stop "a test failed. Nothing was sent."; }

# a repository of its own, also if a folder above is one
[[ -e .git ]] || git init -q -b main
# commits are public for good: sign them with GitHub's private address, not your own
git config --local user.email >/dev/null || git config --local user.email "$id+$login@users.noreply.github.com"

git add -A
if git ls-files | grep -iE '(^|/)(\.env|\.envrc|\.mcp\.json|credentials|\.claude/|process/|site/|node_modules/)|\.(pem|p8|p12|key)$'; then stop "these files should not be public. Add them to .gitignore, then run: git rm --cached <file>"; fi

if ! git diff --cached --quiet; then
  echo; echo "What changes:"; git diff --cached --stat=100 | cat
  echo; ask "Save these changes as a commit?" || stop "nothing was saved or sent."
  first="First version"; git rev-parse -q --verify HEAD >/dev/null && first="Update"
  git commit -q -m "${1:-$first}"
fi

push() { git -c credential.helper= -c credential.helper='!gh auth git-credential' push -u origin HEAD; }
if ! git remote get-url origin >/dev/null 2>&1; then
  echo; echo "New repository: github.com/$login/$NAME"; echo "PUBLIC: everyone can see it, and copies may remain even if you delete it later."
  ask "Publish it?" || stop "the commit is saved on this computer, but nothing was sent."
  gh repo create "$NAME" --public --description "$ABOUT" --homepage "$HOME_PAGE"
  git remote add origin "https://github.com/$login/$NAME.git"
else
  echo; ask "Send to $(git remote get-url origin)?" || stop "nothing was sent."
fi
push
echo; echo "Done: $(git remote get-url origin | sed 's/\.git$//')"
