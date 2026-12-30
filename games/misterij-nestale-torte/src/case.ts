import { shuffled } from "#shared/engine/shuffle";

export const names = ["Miki", "Zizi", "Lili", "Bruno"] as const;
export const options = [
  [0, 1],
  [4, 5, 6, 7],
  [2, 3],
];
export interface RecordOfCase {
  culprit: number;
  code: number;
}

function pick<T>(items: readonly T[], random: () => number) {
  return items[Math.floor(random() * items.length)]!;
}

export function evidence(code: number) {
  return [code % 2, 4 + (Math.floor(code / 2) % 4), 2 + Math.floor(code / 8)];
}

export function matches(items: number[], clues: number[]) {
  return clues.every((item, i) => items[i] === item);
}

export function newCase(previous?: RecordOfCase, random = Math.random) {
  const ids = names.map((_, i) => i);
  const culprit = pick(
    ids.filter((i) => i !== previous?.culprit),
    random,
  );
  const codes = Array.from({ length: 16 }, (_, i) => i);
  const code = pick(
    codes.filter((i) => i !== previous?.code),
    random,
  );
  const clues = evidence(code);
  const changes = shuffled([0, 1, 2], random);
  // One different item per innocent guest makes all three clues necessary.
  const guests = shuffled(ids, random).map((id) => {
    const items = clues.slice();
    if (id !== culprit) {
      const i = changes.pop()!;
      items[i] = pick(
        options[i]!.filter((value) => value !== items[i]),
        random,
      );
    }
    return { id, items };
  });
  const mittens = options[1]!.flatMap((n) => (n === clues[1] ? [n] : [n, n]));
  const buttonSpot = pick([0, 3, 4, 8, 9, 10, 11], random);
  const targets = [...shuffled([1, 6, 7], random).slice(0, 2), buttonSpot];
  const floors = [pick([3, 4, 5], random), pick([6, 7], random), pick([8, 9, 10], random)].map((sum) => {
    const a = 1 + Math.floor(random() * Math.min(5, sum - 1));
    const wrong = shuffled(
      [sum - 2, sum - 1, sum + 1, sum + 2].filter((n) => n > 0 && n <= 10),
      random,
    );
    return { a, b: sum - a, sum, choices: shuffled([sum, ...wrong.slice(0, 2)], random) };
  });
  const ghosts = [2, 3, 4].map((count) => shuffled([8, 9, 10, 11], random).slice(0, count));
  return { culprit, code, clues, guests, mittens: shuffled(mittens, random), targets, floors, ghosts };
}
export type Mystery = ReturnType<typeof newCase>;
