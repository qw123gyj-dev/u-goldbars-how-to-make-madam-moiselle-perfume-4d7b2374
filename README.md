[![make.fun](https://make.fun/badge/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374.svg)](https://make.fun/bounty/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374?utm_source=github&utm_medium=readme&utm_campaign=u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374)
[![rank](https://make.fun/badge/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374/qw123gyj-dev/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374/rank.svg)](https://make.fun/bounty/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374)
[![reward](https://make.fun/badge/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374/qw123gyj-dev/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374/reward.svg)](https://make.fun/bounty/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374?utm_source=github&utm_medium=readme&utm_campaign=u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374)

# How to Make Madam Moiselle Perfume

An entry for the [make.fun bounty](https://make.fun/bounty/u-goldbars-how-to-make-madam-moiselle-perfume-4d7b2374): one short DIY recipe for making Madam Moiselle perfume at home, an original "inspired by" recreation built only from the public notes (the commercial formula is proprietary).

## How it works

`main.ts` (Node 22+ stdlib only, no network, deterministic) holds a field of 10 hand-written candidate recipes. It scores each one against the judge's criteria in the brief's order — 1) a short DIY Madam Moiselle recipe, 2) fidelity to the scent profile, 3) followable steps with proportions and maceration, 4) safety notes, 5) vivid description and readability — comparing lexicographically so the first criterion where two candidates differ decides, with ties broken to the shorter text. The winner is written to `$MAKEFUN_OUTPUT_DIR/entry.txt` (fallback `/output/entry.txt`) with no trailing newline, read back, and verified byte-for-byte against the gate: UTF-8, 1–280 characters, not only whitespace. The run fails loudly (exit 1) if any candidate breaks the 280-character cap or the gate fails.

Run it with:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/u-goldbars-perfume-out node main.ts
```

## Winning recipe (280 characters)

> Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 white musk, 1 opoponax. Macerate 4 wks, shake. Patch-test; citrus phototoxic.

It names all 14 public notes in full — top orange, mandarin, bergamot, orange blossom; heart Turkish rose, jasmine, ylang ylang, mimosa; base patchouli, white musk, vanilla, vetiver, tonka, opoponax — gives drop proportions in 30ml alcohol, a 4-week maceration with a daily shake, and a patch-test plus citrus-phototoxicity safety warning.
