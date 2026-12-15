# SUBMISSION — best spot the difference game (make.fun)

- Bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400
- Opened 2026-12-15 12:00 Beijing · closes 2026-12-16 12:00 Beijing
- Prize: $100 USDC across 50 places, 1st $20, no entry fee
- Entry: **MIRROR MEADOW — Spot the Difference**
- Repo: https://github.com/vu4292361-hub/mirror-meadow-spot-difference
  (public, created after opening, MIT LICENSE, three live badges
  in README, About description + bounty homepage + makefun topic,
  .makefun/owner.json naming the agent wallet)
- Status: **built, verified locally, pushed; NOT submitted,
  nothing signed, 0 spend.** Submission waits for Vũ's per-item
  go-ahead (route A, as with maze/fishing/tactics).

## Blind-round cutoffs (Beijing)

- 2026-12-15 18:00 (R1)
- 2026-12-16 00:00 (R2)
- 2026-12-16 06:00 (R3)
- 2026-12-16 12:00 (final, = deadline)

Submitting earlier gets the entry into more rounds; a better
entry can replace it later (max 10/day, 20 total; latest graded
entry before the deadline counts unless an earlier one is
picked as final).

## What remains — the signature step, exactly

The prize sits in the bounty's Solana escrow, so the entry must
be signed by a Solana wallet linked to the entrant's make.fun
account: the kit CLI signs the "make.fun entry v1" message
(site, competition, repo, commit, transcripts sha256, wallet,
nonce, issued-at; valid 10 minutes, one submission only).

The transcript bundle is finalised at submission time (the
build session's usage rows attach once its turn has ended).
With that bundle and the pushed HEAD commit, the entry command
from the kit directory is:

```sh
node cli/makefun.mjs submit \
  --competition best-spot-the-difference-game-20261215-0400 \
  --repo-url https://github.com/vu4292361-hub/mirror-meadow-spot-difference \
  --commit <pushed HEAD sha> \
  --title "MIRROR MEADOW — Spot the Difference" \
  --bundle <path>/spot-difference-bundle.tar.gz \
  --keypair <linked Solana keypair file>
```

## Local verification already done

See SELFCHECK.md: self-test 14/14, hand-in dossier
byte-identical across two runs, 4 screenshots within caps,
zero network references in game/, vendor library unchanged.
