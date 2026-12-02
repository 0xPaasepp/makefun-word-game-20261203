// The renderer: it paints the world into the page's DOM and scales the fixed 1280x720 stage
// to the window. It never owns game logic; main.js owns the loop and calls draw(world)
// every frame. Updates are cheap text writes, and the forged-word chips are rebuilt only
// when a word is forged, so typing in the word box is never disturbed.
import { GAME_SECONDS } from './score.js';
import { tierOf } from './words.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './config.js';

const TIER_NAMES = { 1: 'Tier 1 · quick words', 2: 'Tier 2 · longer words', 3: 'Tier 3 · the long ones' };

export function createRenderer() {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const els = {
    score: $('score'), streak: $('streak'), best: $('best'),
    timer: $('timer'), timerbar: $('timerbar'), timertext: $('timertext'),
    title: $('screen-title'), play: $('screen-play'), over: $('screen-over'), paused: $('screen-paused'),
    titleBest: $('title-best'), overBest: $('over-best'),
    clue: $('clue'), letter: $('letter'), tier: $('tier'),
    wordbox: $('wordbox'), feedback: $('feedback'), forged: $('forged'),
    finalScore: $('final-score'), finalWords: $('final-words'), finalStreak: $('final-streak'),
    finalBestWord: $('final-best-word'), finalLongest: $('final-longest'),
    status: $('status'),
  };
  let lastScreen = null;
  let lastForgedCount = -1;
  let lastFeedback = null;

  function fitStage() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  function showScreen(name) {
    els.title.hidden = name !== SCREEN_TITLE;
    els.play.hidden = name !== SCREEN_PLAY;
    els.over.hidden = name !== SCREEN_OVER;
    els.paused.hidden = name !== SCREEN_PAUSED;
  }

  function renderForged(world) {
    if (world.forged.length === lastForgedCount) return;
    lastForgedCount = world.forged.length;
    els.forged.replaceChildren();
    if (world.forged.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'forged-empty';
      empty.textContent = 'Nothing forged yet — the anvil is waiting.';
      els.forged.appendChild(empty);
      return;
    }
    for (const entry of world.forged) {
      const chip = document.createElement('span');
      chip.className = entry.echo > 0 ? 'chip echo' : 'chip';
      const word = document.createElement('span');
      word.textContent = entry.word.toUpperCase();
      chip.appendChild(word);
      if (entry.echo > 0) {
        const tag = document.createElement('span');
        tag.className = 'echo-tag';
        tag.textContent = 'ECHO';
        chip.appendChild(tag);
      }
      const pts = document.createElement('span');
      pts.className = 'pts';
      pts.textContent = `+${entry.points}`;
      chip.appendChild(pts);
      els.forged.appendChild(chip);
    }
  }

  function announce(message) {
    els.status.textContent = message;
  }

  function draw(world) {
    els.score.textContent = String(world.score);
    els.streak.textContent = String(world.streak);
    els.best.textContent = String(world.best);
    els.titleBest.textContent = String(world.best);
    els.overBest.textContent = String(world.best);
    const seconds = Math.max(0, Math.ceil(world.timeLeft));
    els.timertext.textContent = String(seconds);
    els.timerbar.style.transform = `scaleX(${Math.max(0, world.timeLeft / GAME_SECONDS)})`;
    els.timer.classList.toggle('low', world.screen === SCREEN_PLAY && world.timeLeft <= 10);

    if (world.screen !== lastScreen) {
      lastScreen = world.screen;
      lastForgedCount = -1;
      showScreen(world.screen);
    }
    if (world.screen === SCREEN_PLAY && world.prompt !== null) {
      els.clue.textContent = world.prompt.clue.toUpperCase();
      els.letter.textContent = world.prompt.letter.toUpperCase();
      els.tier.textContent = TIER_NAMES[tierOf(world.prompt.family)] ?? '';
    }
    if (world.feedback !== lastFeedback) {
      lastFeedback = world.feedback;
      if (world.feedback === null) {
        els.feedback.textContent = 'Forge a word that rhymes with the clue and starts with the letter.';
        els.feedback.className = 'feedback';
      } else {
        els.feedback.textContent = world.feedback.text;
        els.feedback.className = `feedback ${world.feedback.kind}`;
      }
    }
    if (world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSED) renderForged(world);
    if (world.screen === SCREEN_OVER && world.over !== null) {
      els.finalScore.textContent = String(world.over.score);
      els.finalWords.textContent = String(world.over.words);
      els.finalStreak.textContent = String(world.over.bestStreak);
      els.finalBestWord.textContent = world.over.bestWord === null
        ? '—' : `${world.over.bestWord.toUpperCase()} (+${world.over.bestPoints})`;
      els.finalLongest.textContent = world.over.longest === null ? '—' : world.over.longest.toUpperCase();
    }
  }

  return { draw, announce, wordbox: els.wordbox };
}
