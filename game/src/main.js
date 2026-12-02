// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between four screens:
// title, play, paused and game over.
//
// ?seed=N fixes the dealt prompts. ?shot=howto|play|echo|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { BEST_KEY, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_FORGED, EVENT_OVER, EVENT_WRONG, skipPrompt, startGame, submitWord, tick } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_SKIP, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const world = createWorld(createRandom(seed));
const renderer = createRenderer();
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

world.best = readBest();

function runShot(name) {
  const scene = stageShot(name, world);
  renderer.wordbox.value = scene.wordbox;
  let painted = 0;
  function paint() {
    renderer.draw(world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(renderer.wordbox);
  let last = performance.now();
  let accumulator = 0;
  let lastTickSecond = -1;

  function begin() {
    startGame(world);
    input.focusWord();
    renderer.announce('Playing. Ninety seconds. Forge a word that rhymes with the clue and starts with the letter.');
  }

  function endGame() {
    sound.over();
    saveBest(world.best);
    renderer.announce(`Time is up. Score ${world.score}. ${world.over.words} words forged.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      sound.setMuted(!sound.isMuted());
      world.muted = sound.isMuted();
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) begin();
      else if (world.screen === SCREEN_PLAY) {
        const result = submitWord(world, input.takeWord());
        if (result.events & EVENT_FORGED) sound.forged(result.echo);
        else if (result.events & EVENT_WRONG) sound.wrong();
        input.focusWord();
      } else if (world.screen === SCREEN_PAUSED) {
        world.screen = SCREEN_PLAY;
        renderer.announce('Playing.');
      }
    }
    if (actions & ACTION_SKIP && world.screen === SCREEN_PLAY) {
      skipPrompt(world);
      input.focusWord();
    }
    if (actions & ACTION_PAUSE) {
      if (world.screen === SCREEN_PLAY) {
        world.screen = SCREEN_PAUSED;
        renderer.announce('Paused.');
      } else if (world.screen === SCREEN_PAUSED) {
        world.screen = SCREEN_PLAY;
        renderer.announce('Playing.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (world.screen === SCREEN_PLAY) {
      while (accumulator >= STEP && world.screen === SCREEN_PLAY) {
        const result = tick(world, STEP);
        accumulator -= STEP;
        if (result.events & EVENT_OVER) endGame();
      }
      const second = Math.ceil(world.timeLeft);
      if (world.timeLeft <= 10 && second !== lastTickSecond) {
        lastTickSecond = second;
        sound.tick();
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.screen === SCREEN_PLAY) {
      world.screen = SCREEN_PAUSED;
      renderer.announce('Paused.');
    }
  });

  // The buttons do the same work as the keys, for the mouse.
  document.getElementById('start-btn').addEventListener('click', begin);
  document.getElementById('again-btn').addEventListener('click', begin);
  document.getElementById('resume-btn').addEventListener('click', () => {
    world.screen = SCREEN_PLAY;
    input.focusWord();
  });
  document.getElementById('forge-btn').addEventListener('click', () => {
    if (world.screen !== SCREEN_PLAY) return;
    const result = submitWord(world, input.takeWord());
    if (result.events & EVENT_FORGED) sound.forged(result.echo);
    else if (result.events & EVENT_WRONG) sound.wrong();
    input.focusWord();
  });
  document.getElementById('skip-btn').addEventListener('click', () => {
    if (world.screen !== SCREEN_PLAY) return;
    skipPrompt(world);
    input.focusWord();
  });

  renderer.announce('Rhyme Smith. Press Space or click Start Forging to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
