// The screenshot scenes behind ?shot=howto|play|echo|end. Each one plays the real rules
// forward from a fresh world with a fixed seed, steered by a simple autopilot (answer each
// prompt with its first unused answer, thinking a couple of seconds between forges, skipping
// a prompt it cannot answer), so every frame is what a short game really looks like and the
// same seed always gives the same frame. The scenes drive the same world functions the live
// game uses — nothing is painted by hand.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './config.js';
import { answersFor } from './rhyme.js';
import { FAMILIES } from './words.js';
import { skipPrompt, startGame, submitWord, tick } from './world.js';

const STEP = 1 / 60;
/** Seconds the autopilot "thinks" between forges, like a real player. */
const THINK_SECONDS = 2.4;

function familyOfRime(rime) {
  return FAMILIES.find((family) => family.rime === rime);
}

/** Stage a prompt from the real book: the clue, the letter and its true answers. */
function stagePrompt(world, clue, letter, rime) {
  const family = familyOfRime(rime);
  world.prompt = { clue, letter, family, answers: answersFor(clue, letter) };
  world.promptAge = 0;
  world.promptForged = [];
}

/** Advance the world by `seconds` of play, answering prompts as the autopilot would. */
function autoplay(world, seconds) {
  let think = 0;
  for (let t = 0; t < seconds; t += STEP) {
    if (world.screen !== SCREEN_PLAY) break;
    think += STEP;
    if (think >= THINK_SECONDS) {
      think = 0;
      const prompt = world.prompt;
      const next = prompt.answers.find((word) => !world.promptForged.includes(word));
      if (next !== undefined) submitWord(world, next);
      else skipPrompt(world);
    }
    tick(world, STEP);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it, plus the word to
 * show typed in the word box. Any name other than play, echo or end is the title scene.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    startGame(world);
    // A mid-round frame: one word forged, a second answer half typed, the clock at 63.
    stagePrompt(world, 'deep', 's', 'eep');
    world.promptAge = 2.3;
    world.timeLeft = 63;
    submitWord(world, 'sleep');
    return { screen: SCREEN_PLAY, wordbox: 'she' };
  }
  if (name === 'echo') {
    startGame(world);
    // An echo frame: two answers to the same clue, a streak running, the clock half gone.
    stagePrompt(world, 'day', 's', 'ay');
    world.promptAge = 1.8;
    world.timeLeft = 41;
    world.streak = 3;
    world.bestStreak = 4;
    world.score = 58;
    submitWord(world, 'say');
    submitWord(world, 'stay');
    return { screen: SCREEN_PLAY, wordbox: '' };
  }
  if (name === 'end') {
    startGame(world);
    autoplay(world, 95);
    return { screen: SCREEN_OVER, wordbox: '' };
  }
  return { screen: SCREEN_TITLE, wordbox: '' };
}
