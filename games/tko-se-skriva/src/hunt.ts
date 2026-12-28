import { shuffled } from "#shared/engine/shuffle";

export const names = {
  owl: ["Sova", "sovu"],
  fox: ["Lisica", "lisicu"],
  frog: ["Žaba", "žabu"],
  mouse: ["Miš", "miša"],
  bird: ["Ptica", "pticu"],
  wolf: ["Vuk", "vuka"],
};

export type Animal = keyof typeof names;
const animals = Object.keys(names) as Animal[];

export function newHunt(random = Math.random) {
  return shuffled(animals, random).map((target, round) => {
    const count = Math.min(animals.length, 3 + round);
    const others = shuffled(
      animals.filter((animal) => animal !== target),
      random,
    );
    // Start the lamp on a friend. The player still has to look for the requested animal.
    const first = round === 0 ? 1 : 0;
    const spots = shuffled([...others.slice(first, count - 1), target], random);
    if (round === 0) spots.unshift(others[0]!);
    return { target, spots };
  });
}
