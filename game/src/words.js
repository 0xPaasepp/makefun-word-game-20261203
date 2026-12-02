// The smithy's word book: every rhyme family in the game. Each family is one ending sound
// (its "rime") with the common words that share it, all plain everyday words, each word in
// exactly one family. A prompt picks one family, shows one of its words as the clue, and asks
// for another word from the same family that starts with a given letter.
//
// The lists are hand-picked, not generated: every word here was checked to rhyme with its
// family's sound and to be a word most players know. Keep it that way when adding words:
// no proper names, no plurals of a word already listed, no word in two families.

export const FAMILIES = [
  { rime: 'at', words: ['cat', 'hat', 'bat', 'mat', 'rat', 'pat', 'sat', 'fat', 'chat', 'flat', 'brat', 'spat'] },
  { rime: 'an', words: ['man', 'can', 'pan', 'fan', 'ran', 'tan', 'van', 'ban', 'plan', 'scan', 'clan', 'span'] },
  { rime: 'ap', words: ['cap', 'map', 'tap', 'nap', 'lap', 'sap', 'gap', 'clap', 'trap', 'snap', 'flap'] },
  { rime: 'ay', words: ['day', 'say', 'way', 'pay', 'lay', 'may', 'bay', 'hay', 'play', 'stay', 'gray', 'tray', 'clay', 'spray'] },
  { rime: 'ake', words: ['cake', 'lake', 'make', 'take', 'bake', 'rake', 'fake', 'snake', 'shake', 'wake', 'brake'] },
  { rime: 'ail', words: ['mail', 'sail', 'tail', 'nail', 'fail', 'rail', 'pail', 'snail', 'trail', 'hail', 'jail'] },
  { rime: 'ain', words: ['rain', 'pain', 'main', 'train', 'brain', 'plain', 'chain', 'gain', 'stain', 'vain'] },
  { rime: 'air', words: ['hair', 'fair', 'pair', 'chair', 'stair', 'air', 'flair', 'lair'] },
  { rime: 'all', words: ['ball', 'call', 'fall', 'hall', 'tall', 'wall', 'small', 'mall', 'stall'] },
  { rime: 'am', words: ['ham', 'jam', 'dam', 'ram', 'clam', 'slam', 'tram', 'yam', 'swam'] },
  { rime: 'and', words: ['hand', 'land', 'sand', 'band', 'stand', 'grand', 'brand', 'gland'] },
  { rime: 'ank', words: ['bank', 'tank', 'rank', 'sank', 'blank', 'plank', 'thank', 'drank', 'flank'] },
  { rime: 'ar', words: ['car', 'star', 'far', 'bar', 'jar', 'scar', 'tar', 'mar', 'spar'] },
  { rime: 'ark', words: ['park', 'dark', 'mark', 'shark', 'bark', 'lark', 'stark', 'spark'] },
  { rime: 'art', words: ['art', 'part', 'cart', 'dart', 'smart', 'start', 'heart', 'tart'] },
  { rime: 'ash', words: ['cash', 'flash', 'crash', 'mash', 'dash', 'rash', 'smash', 'trash', 'stash'] },
  { rime: 'ate', words: ['gate', 'late', 'mate', 'date', 'hate', 'fate', 'rate', 'skate', 'plate', 'state', 'crate'] },
  { rime: 'eam', words: ['team', 'dream', 'steam', 'beam', 'cream', 'seam', 'stream', 'gleam'] },
  { rime: 'eep', words: ['deep', 'sleep', 'keep', 'sheep', 'creep', 'sweep', 'steep', 'weep', 'cheap'] },
  { rime: 'eet', words: ['feet', 'meet', 'sweet', 'street', 'sheet', 'fleet', 'greet', 'neat', 'heat', 'beet', 'sleet'] },
  { rime: 'ell', words: ['bell', 'tell', 'sell', 'well', 'shell', 'smell', 'spell', 'fell', 'hell', 'yell'] },
  { rime: 'end', words: ['end', 'send', 'bend', 'lend', 'friend', 'spend', 'trend', 'mend', 'blend'] },
  { rime: 'est', words: ['best', 'nest', 'test', 'rest', 'west', 'chest', 'pest', 'guest', 'vest', 'breast', 'crest', 'arrest', 'contest', 'jest', 'quest', 'lest', 'zest'] },
  { rime: 'ice', words: ['ice', 'mice', 'rice', 'nice', 'price', 'slice', 'twice', 'spice', 'dice'] },
  { rime: 'ick', words: ['kick', 'sick', 'pick', 'trick', 'brick', 'stick', 'quick', 'chick', 'lick', 'thick'] },
  { rime: 'ight', words: ['light', 'night', 'right', 'fight', 'bright', 'sight', 'flight', 'tight', 'knight', 'might', 'white', 'height'] },
  { rime: 'ill', words: ['hill', 'bill', 'will', 'still', 'fill', 'chill', 'mill', 'pill', 'spill', 'drill', 'skill', 'thrill'] },
  { rime: 'in', words: ['pin', 'win', 'tin', 'bin', 'chin', 'skin', 'spin', 'twin', 'grin', 'thin', 'fin'] },
  { rime: 'ing', words: ['king', 'sing', 'ring', 'wing', 'spring', 'thing', 'bring', 'sting', 'swing', 'string'] },
  { rime: 'ip', words: ['ship', 'trip', 'lip', 'hip', 'dip', 'clip', 'flip', 'slip', 'grip', 'chip', 'skip'] },
  { rime: 'it', words: ['hit', 'sit', 'bit', 'fit', 'kit', 'pit', 'split', 'wit', 'lit', 'knit'] },
  { rime: 'ock', words: ['rock', 'sock', 'lock', 'clock', 'block', 'shock', 'stock', 'flock', 'knock', 'mock'] },
  { rime: 'og', words: ['dog', 'fog', 'log', 'hog', 'jog', 'frog', 'blog', 'clog'] },
  { rime: 'ook', words: ['book', 'look', 'cook', 'hook', 'took', 'shook', 'brook', 'crook'] },
  { rime: 'ool', words: ['cool', 'pool', 'school', 'tool', 'fool', 'wool', 'stool'] },
  { rime: 'oom', words: ['room', 'broom', 'groom', 'zoom', 'bloom', 'doom'] },
  { rime: 'oon', words: ['moon', 'noon', 'soon', 'spoon', 'balloon', 'cartoon', 'cocoon', 'maroon'] },
  { rime: 'op', words: ['top', 'hop', 'pop', 'stop', 'shop', 'cop', 'drop', 'crop', 'flop', 'mop'] },
  { rime: 'ore', words: ['more', 'core', 'sore', 'store', 'shore', 'bore', 'fore', 'wore', 'chore', 'score', 'snore'] },
  { rime: 'ot', words: ['hot', 'pot', 'dot', 'lot', 'spot', 'shot', 'rot', 'cot', 'plot', 'knot', 'not', 'got'] },
  { rime: 'out', words: ['out', 'shout', 'trout', 'doubt', 'scout', 'sprout', 'clout'] },
  { rime: 'ow', words: ['low', 'show', 'grow', 'blow', 'snow', 'slow', 'flow', 'glow', 'crow', 'throw'] },
  { rime: 'own', words: ['town', 'down', 'brown', 'clown', 'crown', 'gown', 'frown', 'drown'] },
  { rime: 'oy', words: ['boy', 'toy', 'joy', 'enjoy', 'coy', 'soy', 'ploy', 'annoy', 'alloy', 'destroy', 'decoy', 'employ'] },
  { rime: 'ug', words: ['bug', 'hug', 'rug', 'mug', 'tug', 'drug', 'plug', 'slug', 'snug'] },
  { rime: 'ump', words: ['jump', 'bump', 'dump', 'pump', 'lump', 'stump', 'hump', 'plump'] },
  { rime: 'un', words: ['sun', 'fun', 'run', 'gun', 'bun', 'pun', 'spun', 'stun', 'nun', 'begun'] },
  { rime: 'ush', words: ['bush', 'push', 'rush', 'hush', 'brush', 'crush', 'blush', 'flush'] },
  { rime: 'ust', words: ['just', 'dust', 'must', 'rust', 'bust', 'trust', 'gust', 'crust', 'disgust', 'robust', 'adjust', 'unjust'] },
  { rime: 'ee', words: ['bee', 'see', 'tree', 'free', 'three', 'knee', 'fee', 'sea', 'tea', 'flea', 'pea', 'key', 'glee'] },
  { rime: 'ed', words: ['red', 'bed', 'fed', 'led', 'dead', 'head', 'bread', 'dread', 'sled', 'shed', 'wed'] },
  { rime: 'et', words: ['pet', 'set', 'get', 'wet', 'net', 'jet', 'bet', 'let', 'met', 'vet', 'fret', 'forget', 'planet', 'sunset', 'pocket', 'upset', 'reset', 'tablet'] },
  { rime: 'ab', words: ['cab', 'lab', 'crab', 'grab', 'slab', 'tab'] },
  { rime: 'ob', words: ['job', 'mob', 'rob', 'cob', 'sob', 'knob', 'blob', 'corncob', 'doorknob', 'throb'] },
  { rime: 'ub', words: ['tub', 'cub', 'rub', 'hub', 'club', 'snub', 'grub'] },
  { rime: 'um', words: ['gum', 'hum', 'drum', 'plum', 'sum', 'mum', 'yum', 'glum', 'slum'] },
  { rime: 'ad', words: ['bad', 'sad', 'mad', 'dad', 'pad', 'glad', 'had', 'lad', 'plaid', 'nomad', 'comrade', 'tad'] },
];

/** How many words the book holds, across every family. */
export const WORD_COUNT = FAMILIES.reduce((sum, family) => sum + family.words.length, 0);

/**
 * A family's difficulty tier, from the length of its words: 1 for the short, quick ones
 * (mostly three letters), 2 for the middle, 3 for the long ones. The game deals tier 1
 * first and lets harder families in as the player forges more words.
 */
export function tierOf(family) {
  const average = family.words.reduce((sum, word) => sum + word.length, 0) / family.words.length;
  if (average <= 3.5) return 1;
  if (average <= 4.6) return 2;
  return 3;
}

/** The families of one tier, in book order. */
export function familiesOfTier(tier) {
  return FAMILIES.filter((family) => tierOf(family) === tier);
}
