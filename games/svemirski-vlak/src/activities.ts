import { shuffled } from "#shared/engine/shuffle";
export const ids = [0, 1, 2] as const;
export const names = ["Zelenko", "Plavko", "Ružica"] as const;
export const dest = ["Planet krafni", "Planet lizalica", "Planet bombona", "Planet vještica"] as const;
export function doughnuts() {
  return shuffled([0, 1, 2, 3, 4, 5]);
}
export function lollipops() {
  const firstThree = shuffled(ids);
  const other = ids.filter((id) => id !== firstThree[2]);
  return [...firstThree, shuffled(other)[0]!];
}
export function candyPairs() {
  return shuffled([...ids, ...ids]);
}
// Rotate the row so no child starts directly below their mother.
export function motherOrder() {
  return Math.random() < 0.5 ? [2, 0, 1] : [1, 2, 0];
}
