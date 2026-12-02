// Every tuning number and colour in one place. The stage is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const STAGE = { width: 1280, height: 720 };

export const PALETTE = {
  backdrop: '#171009',
  ember: '#ff8c2e',
  gold: '#ffc94d',
  cream: '#f5ead6',
  muted: '#b8a88f',
  panel: '#241a10',
  panelEdge: '#4a3419',
  steel: '#8f9bb0',
  good: '#7ddc7d',
  bad: '#ff6b5e',
  ink: '#1c130a',
};

export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_WORD = 'Georgia, "Times New Roman", serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'rhyme-smith.best';

/** The screens the game moves between. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
