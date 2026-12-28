export function shuffled<T>(pool: readonly T[], random = Math.random) {
  const result = pool.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const index = Math.floor(random() * (i + 1));
    [result[i], result[index]] = [result[index]!, result[i]!];
  }
  return result;
}
