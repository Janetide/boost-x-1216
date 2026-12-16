# REVISION.md — Boost X 1216

## v1 (first draft)
- `main.ts`: copies `POSTS.json` from the repo root to `/output`, clearing stale
  entries inside `/output` first (never `/output` itself), chmod'ing everything
  writable bottom-up before deletion, creating `/output` if missing, exit 0.
- `POSTS.json`: the 4 verified @wangbigzai quote posts (each quoting a distinct
  @makefunai pool post, each carrying @makefunai + make.fun + play code
  `makefun-flamingo-firefly-cruiser`); the 4 originals are liked by the same
  account (likes predate the quotes, from the previous day's work — still valid).
- `README.md`: official `readme_template` from the live requirements endpoint,
  substitutions only (`{repo}` → boost-x-1216, `{owner}` → Janetide,
  `{referral_code}` → trfjt22d, `{description}` → competition summary paragraph,
  `{run}` → local run command). Verified by byte-exact diff against the
  template: identical. 3 badge URLs correct, 0 `/c/` links.
- `LICENSE`: MIT, kit copy.

Local tests on v1 (all passed): clean run exit 0, `out/POSTS.json` byte-identical;
stale read-only nested tree cleared cleanly; missing `/output` auto-created;
two consecutive runs byte-identical (deterministic).

## Review of v1 (what I checked, and the flaw I found)
- Clearing order is right: children chmod'd before their parent directory, so a
  555 directory does not block deleting its contents.
- Flaw: `makeWritableDeep` used `statSync`, which follows symlinks. A symlink
  inside `/output` pointing at a read-only directory outside it would have its
  target tree chmod'd — touching files outside `/output`, which the program
  must never do. The grader's `/output` starts empty, so this would likely
  never trigger, but the code was wrong on principle.

## v2 (current)
- `makeWritableDeep` now uses `lstatSync`: a symlink is returned from
  immediately (never followed, never chmod'd) and `rmSync` removes the link
  itself. Directories and files are handled exactly as before.
- Re-tested: clean run, stale read-only nested tree, symlink to a read-only
  directory outside `/output` (link removed, target file untouched, target
  permissions untouched), missing `/output`, determinism — all passed.

## The posts (verified live via FxTwitter, 2026-12-16)
- https://x.com/wangbigzai/status/2133099783363711191 — quotes @makefunai
  2132629919830274265 (token launch radar leaderboard, Dec 15)
- https://x.com/wangbigzai/status/2133100033969209842 — quotes @makefunai
  2131609664681083027 (Jacob Pegs / Swipefast)
- https://x.com/wangbigzai/status/2133100228974920189 — quotes @makefunai
  2131489503575740727 (Phil Harrison / WalletFeed)
- https://x.com/wangbigzai/status/2133100434235802050 — quotes @makefunai
  2130763312912814529 (floor post, Eduardo Orellana / Shelf-Made Tycoon)

Each carries @makefunai + make.fun + `makefun-flamingo-firefly-cruiser`.
