export const CODE_LENGTH = 4;
export const MAX_TURNS = 10;

// A refreshed palette: brighter, easier to tell apart on a dark board.
const ALL_COLORS = [
  { id: 0, color: '#ff7eb6', name: 'pink' },
  { id: 1, color: '#ef3b4f', name: 'red' },
  { id: 2, color: '#4cc9f0', name: 'cyan' },
  { id: 3, color: '#ffd23f', name: 'yellow' },
  { id: 4, color: '#3ddc97', name: 'green' },
  { id: 5, color: '#ff8c2e', name: 'orange' },
  { id: 6, color: '#f4f1ea', name: 'white' },
  { id: 7, color: '#9b5de5', name: 'purple' },
  { id: 8, color: '#2b2d3a', name: 'black' },
  { id: 9, color: '#9aa0b4', name: 'gray' },
];

export const LEVELS = [
  { id: 0, key: 'easy', colors: 6 },
  { id: 1, key: 'medium', colors: 8 },
  { id: 2, key: 'high', colors: 10 },
];

export const colorsForLevel = (level) => ALL_COLORS.slice(0, LEVELS[level].colors);

export const Results = { Empty: 0, Hit: 1, Bull: 2 };

/** Four different random colors. */
export function generateSecret(colors) {
  const pool = [...colors];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, CODE_LENGTH).map((c) => c.id);
}

/** Bulls first, then hits, then empties — same as the original sorted pins. */
export function scoreGuess(guess, secret) {
  const pins = [];
  guess.forEach((id, i) => {
    if (id === secret[i]) pins.push(Results.Bull);
    else if (secret.includes(id)) pins.push(Results.Hit);
  });
  while (pins.length < CODE_LENGTH) pins.push(Results.Empty);
  return pins.sort((a, b) => b - a);
}

export const emptyRow = () => Array(CODE_LENGTH).fill(null);
