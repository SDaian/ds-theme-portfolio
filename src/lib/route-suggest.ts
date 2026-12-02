// Powers the 404 page's "did you mean" line: given the path someone asked
// for, find the real route they most likely meant, or nothing.

export type RouteCandidate = {
  /** Where the suggestion links to, e.g. "/blog" or "/#about". */
  path: string;
  /** What a person calls it, e.g. a post's title. */
  label: string;
};

/** A suggestion has to be at least this close (0 = identical, 1 = unrelated). */
const MAX_SCORE = 0.4;

function normalize(path: string): string {
  let decoded = path;

  try {
    decoded = decodeURIComponent(path);
  } catch {
    // A malformed escape is still worth matching as typed.
  }

  return decoded.toLowerCase().replace(/\/+$/, '') || '/';
}

/** Edit distance where swapping two neighbouring letters ("blgo") costs one edit, not two. */
function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);

  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }

  return d[a.length][b.length];
}

const words = (path: string) => path.split(/[/#\-_.\s]+/).filter(Boolean);

/**
 * Scores a candidate two ways and keeps the better one: spelling (for typos
 * like "/blgo") and shared words (for half-remembered slugs like
 * "/blog/nextjs-16", which is far from the real slug letter by letter).
 * Spelling also breaks ties, so "/BLOG" picks "/blog" over a post about blogs.
 */
function score(target: string, candidate: string): [number, number] {
  const spelling = editDistance(target, candidate) / Math.max(target.length, candidate.length);
  const targetWords = words(target);

  if (targetWords.length === 0) return [spelling, spelling];

  const candidateWords = new Set(words(candidate));
  const shared = targetWords.filter((word) => candidateWords.has(word)).length;

  return [Math.min(spelling, 1 - shared / targetWords.length), spelling];
}

export function suggestRoute(path: string, candidates: RouteCandidate[]): RouteCandidate | null {
  const target = normalize(path);
  let best: RouteCandidate | null = null;
  let bestScore: [number, number] = [MAX_SCORE, Infinity];

  for (const candidate of candidates) {
    const s = score(target, normalize(candidate.path));

    if (s[0] < bestScore[0] || (s[0] === bestScore[0] && s[1] < bestScore[1])) {
      best = candidate;
      bestScore = s;
    }
  }

  return best;
}
