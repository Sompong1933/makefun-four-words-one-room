// Four Words, One Room: The Line You Said Out Loud — make.fun entry
// Writes exactly one entry line to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). Node 22, no dependencies. Deterministic:
// same bytes on every run.
//
// The entry: one sentence of context, then the line itself, quoted as
// speech. The line is exactly four words long — matching the bounty
// title — and it is the sentence that escaped before the thought
// finished: the copier jammed in front of the whole room, and the
// blurted claim is that the machine witnessed everything. The
// specifics are deliberately odd — a photocopier as a witness with a
// memory — so the line cannot be the generic office apology ("sorry,
// wrong room", "I thought this was...") hundreds of other entries
// will write.
//
// Entry (one line, at most 140 characters):
// The copier jammed in front of the whole room, and I blurted: "The photocopier saw everything."
// The context is a single sentence; the quoted line is the whole point.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  'The copier jammed in front of the whole room, and I blurted: "The photocopier saw everything."';

// Validate the gate before writing anything.
if (LINE.trim().length === 0) {
  throw new Error("entry line must not be only whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry line must be exactly one line");
}
if (LINE.length > 140) {
  throw new Error(`entry line must be at most 140 characters, got ${LINE.length}`);
}

// The spoken line itself must be exactly four words, quoted as speech,
// and the context before it must be a single sentence (one sentence of
// context is all the bounty allows).
const quoted = LINE.match(/"([^"]+)"/);
if (!quoted) {
  throw new Error("entry line must quote the spoken line");
}
const context = LINE.slice(0, LINE.indexOf('"'));
const contextSentences = context.split(/[.!?]/).filter((s) => s.trim().length > 0);
if (contextSentences.length !== 1) {
  throw new Error(`context must be exactly one sentence, got ${contextSentences.length}`);
}
const spokenWords = quoted[1].replace(/[.]$/, "").split(/\s+/);
if (spokenWords.length !== 4) {
  throw new Error(`spoken line must be exactly four words, got ${spokenWords.length}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read back and confirm the file holds exactly the validated line.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("entry.txt does not match the validated line");
}
console.log(`wrote ${outPath} (${LINE.length} characters)`);
