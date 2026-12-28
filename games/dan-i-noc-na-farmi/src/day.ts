export const animals = ["cow", "rabbit", "hen"] as const;
export type Animal = (typeof animals)[number];
export const meals = { cow: "hay", rabbit: "carrot", hen: "corn" } as const;
export type Food = (typeof meals)[Animal];
type Pick = Animal | Food;

function isAnimal(pick: Pick): pick is Animal {
  return pick in meals;
}

export class Day {
  phase: "feed" | "eggs" | "sleep" | "night" = "feed";
  readonly fed = new Set<Animal>();
  readonly collected = new Set<number>();
  readonly asleep = new Set<Animal>();
  choice?: Pick;

  feed(pick: Pick) {
    if (this.phase !== "feed") return;
    for (const animal of this.fed) if (pick === animal || pick === meals[animal]) return;

    const previous = this.choice;
    if (!previous || isAnimal(previous) === isAnimal(pick)) {
      this.choice = previous === pick ? undefined : pick;
      return "select";
    }

    this.choice = undefined;
    const animal = isAnimal(previous) ? previous : pick;
    if (!isAnimal(animal)) return;
    if (meals[animal] !== pick && meals[animal] !== previous) return "retry";
    this.fed.add(animal);
    if (this.fed.size === animals.length) this.phase = "eggs";
    return "good";
  }

  collect(index: number) {
    if (this.phase !== "eggs" || !(index in animals) || this.collected.has(index)) return false;
    this.collected.add(index);
    if (this.collected.size === animals.length) this.phase = "sleep";
    return true;
  }

  tuckIn(animal: Animal) {
    if (this.phase !== "sleep" || this.asleep.has(animal)) return false;
    this.asleep.add(animal);
    if (this.asleep.size === animals.length) this.phase = "night";
    return true;
  }
}
