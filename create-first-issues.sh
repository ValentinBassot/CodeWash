#!/bin/bash
set -e
REPO="EpitechBachelorPromo2028/B-ING-300-LYN-3-1-codewash-19"

gh issue create --repo "$REPO" \
  --title "D30: UI/mob sounds in nested folders, silently 404ing" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 4) — risk 20, effort S.

Sound files sit in `public/assets/sounds/ui/ui/` and `sounds/mob/mob/` (doubled nesting). `soundManager.js` requests the non-doubled path, so every UI/mob sound call 404s silently.

Pinned by a characterization test (011). Fix: move the files up one level, or fix the paths — whichever keeps the test green.
EOF
)"

gh issue create --repo "$REPO" \
  --title "D45: leftover 'Skip / Manual Success' debug button in reading battles" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 1) — risk 12, effort S.

In `SkillCard.jsx`'s generic challenge branch, a button calls `onMathSubmit(challenge?.answer)` during a reading battle: it wins the fight without reading anything. Looks like a leftover debug/dev shortcut. Pinned by test (017). Should not ship to players — remove it.
EOF
)"

gh issue create --repo "$REPO" \
  --title "D42: reading word list has a data error (CROCODILE, I LOVE MOM)" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 4) — risk 10, effort S.

In `gameData.jsx:224`, the 8-letter reading word list contains `CROCODILE` (9 letters) and `I LOVE MOM` (not a single word). Pinned by test (012). One-line data fix.
EOF
)"

gh issue create --repo "$REPO" \
  --title "D12: two dead files never imported" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 1) — risk 10, effort S.

`components/drawers/MenuDrawer_old.jsx` (231 lines) and `constants/assets.js` are never imported anywhere (confirmed by madge, both the baseline and current import graphs list them as orphans). Safe to delete.
EOF
)"

gh issue create --repo "$REPO" \
  --title "D13: dead functions and unreachable branches" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 1) — risk 10, effort S.

Dead code in `gameUtils.js:321`, `gameData.jsx:240,397,408`, `achievements.js:313,316`, `achievementUtils.js:189`, `mobDisplayUtils.js:36`. Cleanup, no behavior change — confirm each with a quick grep for callers before removing.
EOF
)"

gh issue create --repo "$REPO" \
  --title "D07: no branch protection on GitHub" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 1) — risk 12, effort S.

Quality gates (CI, coverage) run but nothing stops a direct push or a merge without a green check. Repo setting, not a code change: enable branch protection on `main` and `develop` (require the `quality` check, no direct push).
EOF
)"

gh issue create --repo "$REPO" \
  --title "D65: 3 eslint-disable-next-line not yet converted into a real fix" \
  --body "$(cat <<'EOF'
From docs/DEBT.md §3 (Phase 3) — risk 6, effort S.

Two `eslint-disable-next-line react-hooks/set-state-in-effect` (`SafeImage.jsx`, `ProfileCard.jsx`) and one `react-hooks/exhaustive-deps` (`App.jsx`, login date) remain, against the team's own rule of fixing the root cause instead of silencing lint. Same family as D43.
EOF
)"
