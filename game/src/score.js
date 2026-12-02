// The scoring rules, kept pure: one forged word's points, from the word, how fast it came,
// the player's streak, and whether it is another answer to the same clue (an echo).
// A word is "heavy" at six letters or more and its base doubles.

/** Seconds after a prompt appears during which the full speed bonus still pays. */
export const SPEED_WINDOW = 12;
/** The speed bonus at its best, shrinking to zero across the window. */
export const SPEED_MAX = 10;
/** How long the game runs, in seconds. */
export const GAME_SECONDS = 90;
/** How many prompts the player clears before harder families join the deal. */
export const TIER_STEPS = [0, 4, 9];

/** The highest tier the deal may use after `solved` prompts have been cleared. */
export function tierForSolved(solved) {
  if (solved >= TIER_STEPS[2]) return 3;
  if (solved >= TIER_STEPS[1]) return 2;
  return 1;
}

/**
 * Points for one forged word. `echoIndex` is 0 for the first answer to a prompt, 1 for the
 * second, and so on; `streak` counts correct forges in a row before this one. Returns the
 * points and the pieces they came from, for the feedback line.
 */
export function scoreFor(word, secondsSincePrompt, streak, echoIndex) {
  const heavy = word.length >= 6;
  const base = (4 + word.length) * (heavy ? 2 : 1);
  const speed = Math.max(0, Math.round(SPEED_MAX * (1 - secondsSincePrompt / SPEED_WINDOW)));
  const streakMult = 1 + Math.min(streak, 10) * 0.1;
  const echoMult = echoIndex === 0 ? 1 : echoIndex === 1 ? 1.5 : 2;
  const points = Math.round((base + speed) * streakMult * echoMult);
  return { points, base, speed, streakMult, echoMult, heavy };
}
