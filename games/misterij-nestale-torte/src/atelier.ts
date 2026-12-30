import type { Mystery } from "./case";
import { button, cue, describe, itemNames, panel, retry, scene, type Finish } from "./ui";

const paints = ["crvena", "bijela", "plava", "žuta"];

export function paint(mystery: Mystery, finish: Finish) {
  scene("paint", 3, "Oboji šal po brojevima");
  const scarf = mystery.clues[2]!;
  const base = scarf === 2 ? 0 : 2;
  const order = [0, 1, 1, 0, 0, 1, 1, 0].map((n) => n + base);
  const canvas = panel("studio", '<div class="scarf"><div class="stitches"></div></div><div class="paints"></div>');
  const rack = canvas.querySelector<HTMLElement>(".stitches")!;
  const palette = canvas.querySelector<HTMLElement>(".paints")!;
  const fields = order.map((n) => {
    const field = document.createElement("span");
    field.textContent = String(n + 1);
    field.className = "patch";
    rack.append(field);
    return field;
  });
  let field = 0,
    misses = 0;
  const pots = paints.map((paint, i) => button(palette, `${i + 1}, ${paint} boja`, String(i + 1), () => color(i), `pot color${i}`));
  function color(i: number) {
    const current = fields[field]!;
    if (i !== order[field]) {
      retry(pots[i]!, "Pronađi isti broj na bojama.");
      if (++misses >= 2) pots[order[field]!]!.classList.add("hint");
      return;
    }
    misses = 0;
    current.textContent = "";
    current.className = `patch color${i}`;
    pots[i]!.classList.remove("hint");
    if (++field === fields.length) {
      finish(itemNames[scarf]!, "Imamo sva tri traga! Vratimo stvari na policu prije nego potražimo goste.", scarf);
      return;
    }
    cue("good");
    fields[field]!.classList.add("active");
  }
  fields[0]!.classList.add("active");
  pots[0]!.focus();
  describe("Pogledaj broj na osvijetljenom dijelu šala. Odaberi boju s istim brojem.");
}
