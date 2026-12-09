// How to Make Madam Moiselle Perfume — make.fun bounty entry.
//
// Strategy: hand-write a field of candidate DIY recipes, score each one
// against the judge's criteria IN THE BRIEF'S ORDER (lexicographic: the
// first criterion where two candidates differ decides), and write the
// winner to $MAKEFUN_OUTPUT_DIR/entry.txt.
//
// Judge criteria, most important first:
//   1. A short DIY recipe for making Madam Moiselle perfume at home from
//      its public notes.
//   2. Fidelity to the scent profile: top orange, mandarin, bergamot,
//      orange blossom; heart Turkish rose, jasmine, ylang ylang, mimosa;
//      base patchouli, white musk, vanilla, vetiver, tonka, opoponax.
//   3. Steps followable and clear: usable ingredients, proportions,
//      maceration steps.
//   4. Safety notes and warnings.
//   5. Vivid scent description and readability.
//
// The gate requires 1-280 characters, UTF-8, not only whitespace, and no
// trailing newline is written. Any candidate over 280 characters fails
// the whole run loudly (exit 1) — a candidate that cannot pass the gate
// must never be selectable.

import * as fs from "node:fs";
import * as path from "node:path";

const MAX_CHARS = 280;

// ---------------------------------------------------------------------------
// Candidates. Each one is an original "inspired by" recreation built only
// from the public notes above; the commercial formula is proprietary and
// is not claimed here. Every candidate names notes from all three layers,
// gives a proportion, a maceration time, and a safety note.
// ---------------------------------------------------------------------------

const CANDIDATES: string[] = [
  // A: all notes, "ylang" abbreviated, 4-week maceration, daily shake.
  "DIY Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 white musk, 1 opoponax. Macerate 4 wks, shake. Patch-test; citrus phototoxic.",

  // B: all notes, "musk" abbreviated, full "ylang ylang", 4-week maceration.
  "DIY Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 musk, 1 opoponax. Macerate 4 wks, shake. Patch-test; citrus phototoxic.",

  // C: drops opoponax (13/14 notes) but adds the "avoid sun" safety line.
  "DIY Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 musk. Macerate 4 weeks, shake daily. Patch-test; citrus phototoxic—avoid sun.",

  // D: proportions as percentages of a 20% oil blend instead of drops.
  "DIY Madam Moiselle perfume: 20% oils, alcohol. Top: orange 15, mandarin 10, bergamot 10, blossom 5; Heart: Turkish rose 10, jasmine 10, ylang 5, mimosa 5; Base: patchouli 10, vetiver 5, vanilla 5, tonka 5, white musk 3, opoponax 2. Macerate 4 wks. Patch-test; citrus phototoxic.",

  // E: short 2-week maceration with chill + filter, thin safety note.
  "Madam Moiselle-inspired DIY perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 musk, 1 opoponax. Macerate 2 wks, chill, filter. Patch-test first.",

  // F: safety-heavy (patch-test + phototoxic + avoid sun).
  "DIY Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 musk, 1 opoponax. Macerate 4 wks. Patch-test; citrus phototoxic, avoid sun.",

  // G: vivid-first wording, only a total drop count, two notes dropped.
  "DIY Madam Moiselle perfume: bright top of orange, mandarin, bergamot, orange blossom; velvet heart of Turkish rose, jasmine, ylang ylang; warm base of patchouli, vanilla, vetiver, tonka, white musk. Mix 20 drops in 30ml alcohol, macerate 4 weeks. Patch-test; citrus phototoxic.",

  // H: names the "inspired by, not the original formula" disclaimer.
  "Madam Moiselle-inspired perfume (not the original formula): 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 musk, 1 opoponax. Macerate 4 wks. Patch-test.",

  // I: 6-week maceration.
  "Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang, 1 mimosa; base 2 patchouli, 1 vanilla, 1 vetiver, 1 tonka, 1 musk, 1 opoponax. Macerate 6 wks, shake daily. Patch-test; citrus phototoxic.",

  // K: every one of the 14 notes spelled out in full, 4-week maceration
  // with a shake, patch-test and a phototoxic warning. The most faithful
  // candidate in the field.
  "Madam Moiselle perfume: 30ml alcohol, top 3 orange, 2 mandarin, 2 bergamot, 1 orange blossom; heart 2 Turkish rose, 2 jasmine, 1 ylang ylang, 1 mimosa; base 2 patchouli, 1 vetiver, 1 vanilla, 1 tonka, 1 white musk, 1 opoponax. Macerate 4 wks, shake. Patch-test; citrus phototoxic.",
];

// ---------------------------------------------------------------------------
// Scoring. Each criterion is a number; candidates are compared
// lexicographically in the brief's order, so a lead on an earlier
// criterion always beats any lead on a later one. A tie on all five
// criteria breaks to the shorter text.
// ---------------------------------------------------------------------------

type Scores = {
  recipe: number;
  fidelity: number;
  follow: number;
  safety: number;
  vivid: number;
};

// The 14 public notes, longest names first so "orange" is not counted
// twice inside "orange blossom".
const FULL_NOTES: string[] = [
  "orange blossom",
  "turkish rose",
  "ylang ylang",
  "white musk",
  "patchouli",
  "opoponax",
  "mandarin",
  "bergamot",
  "jasmine",
  "mimosa",
  "vanilla",
  "vetiver",
  "tonka",
  "orange",
];

// Shortened forms that still name the note, worth half a point.
const ABBREVIATIONS: [string, RegExp][] = [
  ["orange blossom", /\bblossom\b/],
  ["turkish rose", /\brose\b/],
  ["ylang ylang", /\bylang\b/],
  ["white musk", /\bmusk\b/],
];

const VIVID_WORDS: string[] = [
  "bright",
  "sparkling",
  "sunlit",
  "velvet",
  "warm",
  "floral",
  "radiant",
  "golden",
  "soft",
  "rich",
  "sensual",
  "bloom",
  "fresh",
  "zesty",
  "creamy",
  "deep",
  "luminous",
  "airy",
  "elegant",
];

function charCount(text: string): number {
  return [...text].length;
}

function score(text: string): Scores {
  const lower = text.toLowerCase();

  // 1. Is it a short DIY Madam Moiselle perfume recipe?
  const recipe =
    /madam mo[i]?selle|moiselle/.test(lower) &&
    /perfume/.test(lower) &&
    /macerat|mix|add|blend|diy|at home/.test(lower)
      ? 1
      : 0;

  // 2. Fidelity: one point per public note named in full, half a point
  //    for a recognisable abbreviation. "orange" is checked after
  //    "orange blossom" has been removed so it is not double-counted.
  let remaining = lower;
  let fidelity = 0;
  for (const note of FULL_NOTES) {
    if (remaining.includes(note)) {
      fidelity += 1;
      remaining = remaining.split(note).join(" ");
    } else {
      const abbr = ABBREVIATIONS.find(([name]) => name === note);
      if (abbr && abbr[1].test(remaining)) fidelity += 0.5;
    }
  }

  // 3. Followability: usable ingredients, proportions, maceration.
  let follow = 0;
  if (/alcohol/.test(lower)) follow += 1; // carrier ingredient
  if (/\d/.test(text)) follow += 1; // proportions given as numbers
  if (/macerat\w*\s+\d/.test(lower)) follow += 1; // maceration with a time
  if (/shake|filter|chill|stir/.test(lower)) follow += 1; // a handling step
  if (/drops|%/.test(lower)) follow += 1; // the numbers carry a unit

  // 4. Safety notes and warnings.
  let safety = 0;
  if (/patch-test|patch test/.test(lower)) safety += 2;
  if (/phototoxic/.test(lower)) safety += 2;
  if (/avoid sun|keep out of (the )?sun/.test(lower)) safety += 1;
  if (/never ingest|do not ingest|24h/.test(lower)) safety += 1;

  // 5. Vivid scent description and readability.
  let vivid = 0;
  for (const word of VIVID_WORDS) {
    if (new RegExp(`\\b${word}`).test(lower)) vivid += 1;
  }
  vivid = Math.min(vivid, 5);

  return { recipe, fidelity, follow, safety, vivid };
}

function compareScores(a: Scores, b: Scores): number {
  const keys: (keyof Scores)[] = [
    "recipe",
    "fidelity",
    "follow",
    "safety",
    "vivid",
  ];
  for (const key of keys) {
    if (a[key] !== b[key]) return a[key] - b[key];
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Gate: 1-280 characters, UTF-8, not only whitespace. No trailing newline.
// ---------------------------------------------------------------------------

function gateCheck(text: string): string | null {
  const n = charCount(text);
  if (n < 1) return "empty entry";
  if (n > MAX_CHARS) return `too long: ${n} characters (max ${MAX_CHARS})`;
  if (text.trim().length === 0) return "only whitespace";
  return null;
}

function main(): void {
  // Fail loudly if ANY candidate breaks the 280-character cap.
  for (let i = 0; i < CANDIDATES.length; i++) {
    const problem = gateCheck(CANDIDATES[i]);
    if (problem) {
      console.error(
        `FAIL: candidate ${i} breaks the gate: ${problem}\n  ${CANDIDATES[i]}`,
      );
      process.exit(1);
    }
  }

  const ranked = CANDIDATES.map((text, index) => ({
    index,
    text,
    chars: charCount(text),
    scores: score(text),
  })).sort((a, b) => {
    const byScore = compareScores(b.scores, a.scores); // best first
    if (byScore !== 0) return byScore;
    if (a.chars !== b.chars) return a.chars - b.chars; // tie: shorter wins
    return a.index - b.index;
  });

  console.log("Ranking (criteria in the brief's order: recipe, fidelity, follow, safety, vivid):");
  for (let rank = 0; rank < ranked.length; rank++) {
    const c = ranked[rank];
    const s = c.scores;
    console.log(
      `  #${rank + 1} candidate ${c.index} (${c.chars} chars) ` +
        `[recipe=${s.recipe} fidelity=${s.fidelity} follow=${s.follow} safety=${s.safety} vivid=${s.vivid}]`,
    );
    console.log(`      ${c.text}`);
  }

  const winner = ranked[0];
  const winnerProblem = gateCheck(winner.text);
  if (winnerProblem) {
    console.error(`FAIL: winner breaks the gate: ${winnerProblem}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output/entry.txt";
  const outPath = outDir.endsWith("entry.txt")
    ? outDir
    : path.join(outDir, "entry.txt");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  // No trailing newline: the file is exactly the winning recipe.
  fs.writeFileSync(outPath, winner.text, "utf8");

  // Read back and verify byte-for-byte.
  const readBack = fs.readFileSync(outPath, "utf8");
  if (readBack !== winner.text) {
    console.error("FAIL: entry.txt read back does not match the winner byte-for-byte");
    process.exit(1);
  }
  const finalProblem = gateCheck(readBack);
  if (finalProblem) {
    console.error(`FAIL: written entry breaks the gate: ${finalProblem}`);
    process.exit(1);
  }

  console.log(`\nWinner: candidate ${winner.index} (${winner.chars} characters)`);
  console.log(winner.text);
  console.log(`Wrote ${outPath} (${Buffer.byteLength(readBack, "utf8")} bytes, no trailing newline)`);
  console.log("Gate: PASS");
}

main();
