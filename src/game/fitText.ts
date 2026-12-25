const CHAR = 0.8; // average width of a capital in the display font, in ems
const LINE = 1.12;

function lines(words: string[], perLine: number) {
  let count = 1;
  let used = 0;
  for (const w of words) {
    if (used && used + 1 + w.length > perLine) {
      count++;
      used = w.length;
    } else used += (used ? 1 : 0) + w.length;
  }
  return count;
}

/** Largest font size at which the text fits the box without breaking a word. */
export function fitText(text: string, width: number, height: number, max = 150, min = 20): number {
  const words = text.split(/\s+/);
  const longest = Math.max(...words.map((w) => w.length));
  for (let size = max; size > min; size -= 2) {
    const perLine = Math.floor(width / (size * CHAR));
    if (perLine >= longest && lines(words, perLine) * size * LINE <= height) return size;
  }
  return min;
}
