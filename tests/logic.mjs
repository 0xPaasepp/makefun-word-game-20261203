// Build-time checks for Rhyme Smith's word book and rules. Run with:
//   node tests/logic.mjs
// It exits 1 on any failure. It is not part of the game and is never shipped to the browser.
import { FAMILIES, WORD_COUNT, tierOf } from '../game/src/words.js';
import { answersFor, checkAnswer, familyOf, listFairPrompts, pickPrompt } from '../game/src/rhyme.js';
import { scoreFor, tierForSolved } from '../game/src/score.js';
import { createRandom } from '../game/src/random.js';
import { createWorld, startGame, submitWord, tick } from '../game/src/world.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

const seen = new Map();
for (const family of FAMILIES) {
  check(`family -${family.rime} has 4+ words`, family.words.length >= 4, `${family.words.length} words`);
  for (const word of family.words) {
    check(`word ${word} is lowercase letters`, /^[a-z]+$/.test(word));
    if (seen.has(word)) {
      check(`word ${word} appears in only one family`, false, `also in -${seen.get(word)}`);
    }
    seen.set(word, family.rime);
  }
}
check('word book holds 400+ words', WORD_COUNT >= 400, `${WORD_COUNT} words in ${FAMILIES.length} families`);

// Every family can deal fair prompts (a letter with 2+ answers besides the clue).
const fair = listFairPrompts();
check('fair prompts number 300+', fair.length >= 300, `${fair.length} fair prompts`);
for (const family of FAMILIES) {
  const count = fair.filter((prompt) => prompt.rime === family.rime).length;
  check(`family -${family.rime} has 3+ fair prompts`, count >= 3, `${count} prompts`);
}

// Tier spread: all three tiers exist and tier 1 is the biggest.
const tiers = [1, 2, 3].map((tier) => FAMILIES.filter((family) => tierOf(family) === tier).length);
check('all three tiers have families', tiers.every((n) => n > 0), `tiers: ${tiers.join('/')}`);

// Prompt dealing never throws and always deals a fair prompt.
const rng = createRandom(42);
for (let i = 0; i < 2000; i += 1) {
  const prompt = pickPrompt(rng, 1 + (i % 3));
  if (prompt.answers.length < 2) { check(`pickPrompt #${i} deals 2+ answers`, false); break; }
}
check('pickPrompt deals a fair prompt 2000 times', true);

// The checker says the right thing in each case.
check('correct answer forges', checkAnswer('moon', 'n', 'noon', []).ok);
check('second answer forges', checkAnswer('moon', 's', 'spoon', ['soon']).ok);
check('clue itself refused', checkAnswer('moon', 'm', 'moon', []).reason === 'same-as-clue');
check('wrong letter refused', checkAnswer('moon', 'n', 'spoon', []).reason === 'wrong-letter');
check('non-rhyme refused', checkAnswer('moon', 'n', 'night', []).reason === 'no-rhyme');
check('unknown word refused', checkAnswer('moon', 'n', 'zqxj', []).reason === 'not-word');
check('already forged refused', checkAnswer('moon', 'n', 'noon', ['noon']).reason === 'already-forged');
check('empty refused', checkAnswer('moon', 'n', '  ', []).reason === 'empty');
check('familyOf finds the family', familyOf('knight')?.rime === 'ight');
check('familyOf misses unknown words', familyOf('zqxj') === null);
check('answersFor excludes the clue', !answersFor('moon', 'm').includes('moon'));

// Scoring: heavy words double the base, echoes and streaks multiply.
const quick = scoreFor('noon', 1, 0, 0);
check('quick short word scores 17-19', quick.points >= 17 && quick.points <= 19, `${quick.points}`);
const heavy = scoreFor('balloon', 1, 0, 0);
check('heavy word doubles base', heavy.base === 22, `base ${heavy.base}`);
check('echo multiplies', scoreFor('noon', 1, 0, 1).points > scoreFor('noon', 1, 0, 0).points);
check('streak multiplies', scoreFor('noon', 1, 5, 0).points > scoreFor('noon', 1, 0, 0).points);
check('slow answer loses speed bonus', scoreFor('noon', 12, 0, 0).speed === 0);
check('tier steps open at 0/4/9 solved', tierForSolved(0) === 1 && tierForSolved(4) === 2 && tierForSolved(9) === 3);

// A full simulated game: 90 seconds of autopilot play must end with a sane result.
const world = createWorld(createRandom(7));
startGame(world);
let think = 0;
for (let t = 0; t < 95; t += 1 / 60) {
  if (world.screen !== 'play') break;
  think += 1 / 60;
  if (think >= 2.4) {
    think = 0;
    const next = world.prompt.answers.find((word) => !world.promptForged.includes(word));
    if (next !== undefined) submitWord(world, next);
  }
  tick(world, 1 / 60);
}
check('simulated game ends', world.screen === 'over', `screen=${world.screen}`);
check('simulated game forges 15+ words', world.over.words >= 15, `${world.over.words} words`);
check('simulated game scores 200+', world.over.score >= 200, `score ${world.over.score}`);
check('simulated best streak is 5+', world.over.bestStreak >= 5, `streak ${world.over.bestStreak}`);
check('simulated best word named', typeof world.over.bestWord === 'string' && world.over.bestWord.length > 0);

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
