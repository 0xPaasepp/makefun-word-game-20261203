// Keyboard and mouse input: typing goes to the word box, Enter forges, S skips a prompt,
// Space or Enter starts (or restarts) a game, P pauses, M mutes. Buttons do the same work
// for the mouse. Only letters reach the word box; anything else is ignored there.

export const ACTION_CONFIRM = 1;
export const ACTION_SKIP = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

export function createInput(wordBox) {
  let actions = 0;

  function keydown(event) {
    // A button under focus handles Enter and Space itself (its click); never double it.
    if (document.activeElement instanceof HTMLButtonElement) return;
    if (event.key === 'Enter' || event.key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 's') actions |= ACTION_SKIP;
    else if (key === 'p') actions |= ACTION_PAUSE;
    else if (key === 'm') actions |= ACTION_MUTE;
  }

  function onWordInput() {
    // Letters only, at most 12, kept lower-case in the box.
    const clean = wordBox.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12);
    if (wordBox.value !== clean) wordBox.value = clean;
  }

  document.addEventListener('keydown', keydown);
  wordBox.addEventListener('input', onWordInput);

  return {
    /** The actions pressed since the last call, as a bit mask. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The word as typed, and clear the box. */
    takeWord() {
      const word = wordBox.value;
      wordBox.value = '';
      return word;
    },
    focusWord() {
      try { wordBox.focus({ preventScroll: true }); } catch { /* focus is best-effort */ }
    },
  };
}
