const fruit = ["jagoda", "banana", "borovnica"] as const;
const vegetables = ["gljiva", "rajčica", "maslina"] as const;
export type Topping = (typeof fruit)[number] | (typeof vegetables)[number];
export interface Order {
  pizza: boolean;
  choices: readonly Topping[];
  request: Topping[];
}

export function newOrders(random = Math.random): Order[] {
  return [2, 3, 4, 5].map((count, index) => {
    const pizza = index % 2 === 1;
    const choices = pizza ? vegetables : fruit;
    const first = Math.floor(random() * choices.length);
    const second = (first + 1 + Math.floor(random() * 2)) % choices.length;
    const request = Array.from({ length: count }, (_, n) => choices[index < 2 || n < count - 2 ? first : second]!);
    return { pizza, choices, request };
  });
}

export function remaining(order: Order, placed: Topping[]) {
  const missing = order.request.slice();
  for (const topping of placed) {
    const index = missing.indexOf(topping);
    if (index >= 0) missing.splice(index, 1);
  }
  return missing;
}

export function describe(request: Topping[]) {
  const numbers = ["", "Jednu", "Dvije", "Tri"];
  return (
    [...new Set(request)]
      .map((food, i) => {
        const count = request.filter((item) => item === food).length;
        const number = numbers[count]!;
        return `${i ? number.toLowerCase() : number} ${food.slice(0, -1)}${count === 1 ? "u" : "e"}`;
      })
      .join(" i ") + ", molim!"
  );
}
