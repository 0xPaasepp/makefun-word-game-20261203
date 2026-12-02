// The rhyme rules, kept pure so they can be tested without a browser: given a clue, a
// required first letter and a typed word, say whether the word is forged and why not when
// it is not. Nothing here touches the screen or the clock.
import { FAMILIES, familiesOfTier } from './words.js';

/** The family a word belongs to, or null when the book does not hold it. */
export function familyOf(word) {
  const clean = String(word ?? '').trim().toLowerCase();
  if (!/^[a-z]+$/.test(clean)) return null;
  for (const family of FAMILIES) {
    if (family.words.includes(clean)) return family;
  }
  return null;
}

/**
 * Every word that answers a prompt: in the clue's family, starting with `letter`, and not
 * the clue itself. Empty when the clue is not in the book.
 */
export function answersFor(clue, letter) {
  const family = familyOf(clue);
  if (family === null) return [];
  const first = String(letter ?? '').toLowerCase();
  return family.words.filter((word) => word !== clue.toLowerCase() && word.startsWith(first));
}

/**
 * Check one typed word against a prompt. Returns { ok: true } when it is forged, else
 * { ok: false, reason } with one of: 'empty', 'not-word', 'no-rhyme', 'wrong-letter',
 * 'same-as-clue', 'already-forged'.
 */
export function checkAnswer(clue, letter, raw, alreadyForged) {
  const word = String(raw ?? '').trim().toLowerCase();
  if (word === '') return { ok: false, reason: 'empty', word };
  const family = familyOf(word);
  if (family === null) return { ok: false, reason: 'not-word', word };
  const clueFamily = familyOf(clue);
  if (clueFamily === null || family !== clueFamily) return { ok: false, reason: 'no-rhyme', word };
  if (word === String(clue).toLowerCase()) return { ok: false, reason: 'same-as-clue', word };
  if (word[0] !== String(letter).toLowerCase()) return { ok: false, reason: 'wrong-letter', word };
  if ((alreadyForged ?? []).includes(word)) return { ok: false, reason: 'already-forged', word };
  return { ok: true, reason: null, word };
}

/** The plain-language feedback for a failed check, naming the clue and the letter. */
export function reasonText(reason, clue, letter) {
  const shown = String(clue).toUpperCase();
  const initial = String(letter).toUpperCase();
  switch (reason) {
    case 'empty': return 'Type a word first, then forge it.';
    case 'not-word': return 'Not in the smithy book — try a real word.';
    case 'no-rhyme': return `That does not rhyme with ${shown}.`;
    case 'wrong-letter': return `It rhymes — but it must start with ${initial}.`;
    case 'same-as-clue': return 'That is the clue itself — forge a different word.';
    case 'already-forged': return 'Already forged — find another one.';
    default: return 'Not forged.';
  }
}

/**
 * Deal a fresh prompt: a family of the given tier (or below), a clue word from it, and a
 * first letter with at least two answers besides the clue, so the prompt is always fair:
 * there is always more than one word to find. Returns { clue, letter, family, answers }.
 * Throws when no fair prompt exists for the tier (the book is checked for this at build time).
 */
export function pickPrompt(rng, maxTier) {
  const tiers = [1, 2, 3].filter((tier) => tier <= maxTier);
  const pool = tiers.flatMap((tier) => familiesOfTier(tier));
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const family = pool[Math.floor(rng() * pool.length)];
    const clue = family.words[Math.floor(rng() * family.words.length)];
    const letters = [...new Set(family.words.map((word) => word[0]))];
    const fair = letters.filter((letter) => answersFor(clue, letter).length >= 2);
    if (fair.length === 0) continue;
    const letter = fair[Math.floor(rng() * fair.length)];
    return { clue, letter, family, answers: answersFor(clue, letter) };
  }
  throw new Error(`no fair prompt in tiers up to ${maxTier}`);
}

/** Every fair prompt the book can deal, for the build-time fairness check. */
export function listFairPrompts() {
  const prompts = [];
  for (const family of FAMILIES) {
    for (const clue of family.words) {
      for (const letter of new Set(family.words.map((word) => word[0]))) {
        const answers = answersFor(clue, letter);
        if (answers.length >= 2) prompts.push({ clue, letter, rime: family.rime, answers });
      }
    }
  }
  return prompts;
}
