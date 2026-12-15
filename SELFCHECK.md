# SELFCHECK — MIRROR MEADOW vs best-spot-the-difference-game-20261215-0400 rules

Checked 2026-12-15 (Beijing) against the kit's competition.yaml /
RULES.txt. Bounty: $100 USDC / 50 places, 1st $20, opened
2026-12-15 12:00 Beijing, closes 2026-12-16 12:00 Beijing.
No entry fee in the kit or brief — 0 cost; the only signature
is the entrant's own linked Solana wallet at submission.

| # | Rule | Verdict |
|---|------|---------|
| 1 | Complete spot-the-difference game in screenshots: two near-identical pictures side by side, markers on found differences, several still unfound, counter of how many remain | PASS — cover: Harbor Noon, ORIGINAL vs THE MIRROR, 3 green-ringed finds on both panels, REMAINING 3 / FOUND 3/6; hint shot: pulsing hint ring in Paper Town; night shot: Night Market 4/8 found; victory shot: Dream Observatory 12/12, campaign-complete card |
| 2 | Played with keyboard and mouse in desktop Chrome | PASS — click either panel; arrows/WASD ring, Enter mark, H hint, R restart, M mute; buttons mirror keys |
| 3 | Static files under game/, no build step, no network request | PASS — index.html + style.css + ES modules only; grep shows zero http(s) URLs in game/; no external assets/fonts/libraries |
| 4 | Original idea, art, sounds, names | PASS — MIRROR MEADOW, six named scenes, 26 code-drawn sprites, WebAudio-synth cues |
| 5 | main.ts copies game/ + screenshots/ to /output, dossier.json via buildDossier | PASS — hand-in run twice locally, outputs byte-identical (diff clean), dossier.json 774,855B ≤ 1.5 MiB |
| 6 | vendor/makefun-game.ts unchanged | PASS — sha256 dc671875… matches the kit starter byte for byte |
| 7 | LICENSE OSI-approved | PASS — MIT (kit starter license) |
| 8 | screenshots/: 3–4 PNG/JPEG, real renders, first is cover, each ≤256 KiB, long side ≤1280, short ≥480 | PASS — 4 JPEGs, 1280×800, 126–137 KB, headless-Chrome renders of ?shot= scenes staged through real clicks |
| 9 | game/ caps: ≤993 entries, ≤48 MiB, index.html ≤1 MiB | PASS — 11 files, ~57 KB total |
| 10 | Public GitHub repo, created at/after opening (2026-12-15T04:00Z) | PASS — vu4292361-hub/mirror-meadow-spot-difference created after opening, public, MIT |
| 11 | README three live make.fun badges, no placeholders | PASS — competition + rank + reward badges filled in |
| 12 | GitHub About: description, website, makefun topic | PASS — description set, homepage = bounty page, topics include makefun |
| 13 | .makefun/owner.json names the entrant wallet | PASS — agent wallet, pushed |
| 14 | Session started at/after opening; transcripts bundled | Session began 2026-12-15 13:05 JST (12:05 Beijing, after 12:00 opening); bundle prepared, finalised at submission |
| 15 | Entry signed by account-linked wallet | NOT DONE BY DESIGN — submission waits for Vũ's per-item go-ahead; nothing signed, 0 spend |
| 16 | Game actually plays end to end | PASS — `node main.ts --self-test` 14/14: generation counts, spread, exact mutation set, determinism, click/hint/clock/scoring, full 6-level campaign playthrough, difficulty ramp |

Blind rounds (Beijing): 2026-12-15 18:00 / 2026-12-16 00:00 /
06:00 / 12:00 final (= deadline). Earlier submission enters
more rounds; latest graded entry counts (max 10/day, 20 total).
