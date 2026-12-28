export const worlds = [
  {
    name: "Mjesec",
    lane: [24, 66, 24],
    sky: "#2a5da5",
    color: "#b3c9e6",
    highlight: "#fffbe5",
    shadow: "#647da7",
    stops: [
      { item: "crater", name: "Krater", fact: "Kad kamen iz svemira udari u Mjesec, ostane rupa. To je krater!" },
      { item: "foot", name: "Trag", fact: "Na Mjesecu nema vjetra koji bi otpuhao tragove astronauta." },
      { item: "earth", name: "Zemlja", fact: "S Mjeseca se vidi naša Zemlja. Mjesec putuje oko nje!" },
    ],
  },
  {
    name: "Mars",
    lane: [31, 52, 73],
    sky: "#de6954",
    color: "#ff8457",
    highlight: "#ffd584",
    shadow: "#aa354a",
    stops: [
      { item: "stones", name: "Kamenje", fact: "Mars je crven zbog hrđe u prašini i kamenju." },
      { item: "mountain", name: "Vulkan", fact: "Na Marsu je vulkan Olimp. Viši je od svih planina na Zemlji!" },
      { item: "ice", name: "Led", fact: "I na Marsu ima vode. Na njegovim polovima ima leda!" },
    ],
  },
  {
    name: "Zemlja",
    lane: [70, 28, 63],
    sky: "#43c0dc",
    color: "#35cce8",
    highlight: "#bbfff4",
    shadow: "#1660b6",
    stops: [
      { item: "water", name: "More", fact: "Zemlja iz svemira izgleda plavo jer je većina njezine površine pod vodom." },
      { item: "tree", name: "Stablo", fact: "Stabla nam daju kisik koji dišemo." },
      { item: "cloud", name: "Oblak", fact: "U oblaku se skrivaju sitne kapljice vode ili kristalići leda." },
    ],
  },
] as const;

export type World = (typeof worlds)[number];
export type Item = World["stops"][number]["item"];

export class Expedition {
  phase: "flight" | "landing" | "driving" | "complete" = "flight";
  visited = new Set<number>();
  private target: number | undefined;

  get moving() {
    return this.target !== undefined;
  }

  depart(index: number) {
    if (this.moving || this.phase === "complete") return false;
    if (this.phase === "landing") {
      if (index !== 3) return false;
    } else if (![0, 1, 2].includes(index) || this.visited.has(index)) return false;
    this.target = index;
    return true;
  }

  arrive() {
    if (this.target === undefined) return;
    if (this.phase === "landing") {
      this.phase = "driving";
      this.visited.clear();
    } else {
      this.visited.add(this.target);
      if (this.visited.size === 3) this.phase = this.phase === "flight" ? "landing" : "complete";
    }
    this.target = undefined;
  }
}
