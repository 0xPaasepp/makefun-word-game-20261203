// The game's state and its rules, with no screen in it: the screens are title, play, paused
// and over; the play state is a prompt (clue word + required first letter), the words forged
// for it, the score, the streak and the seconds left. Time is advanced by tick(dt), never by
// the wall clock, so a staged screenshot and a test can drive it exactly.
import { GAME_SECONDS, scoreFor, tierForSolved } from './score.js';
import { checkAnswer, pickPrompt, reasonText } from './rhyme.js';

export const EVENT_FORGED = 1;
export const EVENT_WRONG = 2;
export const EVENT_OVER = 4;

/** A fresh state, before any game has started. */
export function createWorld(rng) {
  return {
    rng,
    screen: 'title',
    score: 0,
    best: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    forged: [],
    prompt: null,
    promptAge: 0,
    timeLeft: GAME_SECONDS,
    feedback: null,
    muted: false,
    over: null,
  };
}

/** Start a new 90-second game and deal its first prompt. */
export function startGame(world) {
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.solved = 0;
  world.forged = [];
  world.timeLeft = GAME_SECONDS;
  world.feedback = null;
  world.over = null;
  world.screen = 'play';
  dealPrompt(world);
}

/** Deal the next prompt for the tier the player has reached. */
export function dealPrompt(world) {
  world.prompt = pickPrompt(world.rng, tierForSolved(world.solved));
  world.promptAge = 0;
  world.promptForged = [];
}

/**
 * Forge one typed word. Returns an event mask and, on a forge, the points and their pieces.
 * A forged word stays on the same prompt (find another answer for an echo); a wrong word
 * costs the streak. A skip deals a fresh prompt and also costs the streak.
 */
export function submitWord(world, raw) {
  if (world.screen !== 'play' || world.prompt === null) return { events: 0 };
  const checked = checkAnswer(world.prompt.clue, world.prompt.letter, raw, world.promptForged);
  if (!checked.ok) {
    world.streak = 0;
    world.feedback = { kind: 'bad', text: reasonText(checked.reason, world.prompt.clue, world.prompt.letter) };
    return { events: EVENT_WRONG, reason: checked.reason, word: checked.word };
  }
  const scored = scoreFor(checked.word, world.promptAge, world.streak, world.promptForged.length);
  world.score += scored.points;
  world.streak += 1;
  world.bestStreak = Math.max(world.bestStreak, world.streak);
  world.solved += 1;
  world.promptForged.push(checked.word);
  world.forged.push({ word: checked.word, points: scored.points, echo: world.promptForged.length - 1 });
  const echo = world.promptForged.length > 1;
  const cleared = world.promptForged.length >= world.prompt.answers.length;
  let text = echo
    ? `ECHO! ${checked.word.toUpperCase()} forged again — +${scored.points}.`
    : `${checked.word.toUpperCase()} forged! +${scored.points}${scored.heavy ? ' — a heavy word, double base!' : '.'}`;
  if (cleared) {
    // Every answer found: a clearing bonus, and a fresh prompt, streak unbroken.
    world.score += 15;
    scored.points += 15;
    text = `CLEARED! Every answer found — +15. A fresh prompt is dealt.`;
    dealPrompt(world);
  }
  world.feedback = { kind: 'good', text };
  return { events: EVENT_FORGED, word: checked.word, ...scored, echo, cleared };
}

/** Skip the prompt: a fresh one is dealt and the streak is lost. */
export function skipPrompt(world) {
  if (world.screen !== 'play') return;
  world.streak = 0;
  world.feedback = { kind: 'info', text: `Skipped ${world.prompt.clue.toUpperCase()} — a fresh prompt is dealt.` };
  dealPrompt(world);
}

/** Advance the clock; when it runs out the game ends and the results are tallied. */
export function tick(world, dt) {
  if (world.screen !== 'play') return { events: 0 };
  world.timeLeft -= dt;
  world.promptAge += dt;
  if (world.timeLeft > 0) return { events: 0 };
  world.timeLeft = 0;
  world.screen = 'over';
  const bestWord = world.forged.reduce((best, entry) => (best === null || entry.points > best.points ? entry : best), null);
  const longest = world.forged.reduce((best, entry) => (best === null || entry.word.length > best.word.length ? entry : best), null);
  world.over = {
    score: world.score,
    words: world.forged.length,
    bestStreak: world.bestStreak,
    bestWord: bestWord === null ? null : bestWord.word,
    bestPoints: bestWord === null ? 0 : bestWord.points,
    longest: longest === null ? null : longest.word,
  };
  if (world.score > world.best) world.best = world.score;
  return { events: EVENT_OVER };
}
