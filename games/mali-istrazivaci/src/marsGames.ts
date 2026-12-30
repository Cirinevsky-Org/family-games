import { glide, type Game, type Round } from "./activity";
import { at, ground, move, oval, path, repeat, sky, sparkle, sphere, symbol } from "./sceneArt";
import { explanations } from "./prompts";

function horizon() {
  return (
    sky("#692952", "#ffae6c") +
    oval(293, 40, 22, 22, "#ffe7a4") +
    path("M0 112L36 90L82 118L105 108L153 132L259 98L295 112L336 83L360 95V216H0Z", "#a84047")
  );
}

function volcano(step: number) {
  const count = Math.min(3, Math.ceil(step / 2));
  const hot = step < 6 && step % 2 === 1;
  const summit = 145 - 34 * count;
  const profile = (n: number) => {
    const y = 145 - n * 34;
    const slope = 145 - Math.max(0, n - 1) * 16;
    return `M10 145Q107 ${slope} 166 ${y}H194Q253 ${slope} 350 145`;
  };
  const layer = (i: number) => {
    const color = ["#632943", "#9a4140", "#c65b3b"][i]!;
    const edge = profile(i + 1);
    if (i + 1 !== count || step > 6) return path(edge + "Z", color, "#f18c50", 2);
    if (!hot)
      return `<path d="${edge}Z" fill="${color}" stroke="#f18c50">
      <animate attributeName="fill" values="#ff5926;#e44223;${color}" dur="1.25s" fill="freeze"/></path>`;
    const low = profile(i);
    return `<path d="${low}Z" fill="#ff5426" stroke="#ffb331" stroke-width="4">
      <animate attributeName="d" values="${low}Z;${low}Z;${edge}Z" dur="1.4s" fill="freeze"/></path>
      <path d="${edge}" fill="none" stroke="#ffdd4e" stroke-width="5" pathLength="100" stroke-dasharray="0 100">
        <animate attributeName="stroke-dasharray" values="0 100;0 100;100 0" dur="2.55s" fill="freeze"/>
        <animate attributeName="stroke-dashoffset" values="-50;-50;0" dur="2.55s" fill="freeze"/></path>`;
  };
  const balloon =
    oval(0, 0, 15, 18, "#f94935") +
    oval(0, 0, 7, 18, "#ffe058") +
    path("M-9 13L-4 23H4L9 13", "none", "#fff8d7") +
    path("M-6 22H6L4 29H-4Z", "#693449");
  const heights = [109, 72, 21];
  const altitude = step - 6;
  return (
    horizon() +
    path("M0 145H360V216H0Z", "#48213b") +
    path("M0 145H360", "none", "#f09253", 4) +
    path("M2 189L56 175L125 184M241 183L289 161L358 170", "none", "#70304b", 7) +
    repeat(count, (i) => layer(count - i - 1)) +
    path(`M180 190V${summit + (hot ? 34 : 0)}`, "none", "#601d39", 17) +
    oval(180, 188, 51, 17, "#ee3820") +
    oval(180, 186, 37, 11, "#ffab25") +
    move(oval(173, 184, 9, 3, "#fff67b"), "-9 3;14 -2;-9 3", 2) +
    (hot
      ? `<path d="M180 184V${summit}" pathLength="100" stroke="#ffaf1e" stroke-width="10" stroke-dasharray="100 100">
      <animate attributeName="stroke-dashoffset" values="100;0" dur="1s" fill="freeze"/></path>
      <g><animate attributeName="opacity" values="0;1;1;0" dur="1.95s" fill="freeze"/>` +
        repeat(6, (i) =>
          glide(
            oval(0, 0, 3, 4, "#fff171"),
            `180 182;180 ${summit};${151 + i * 11} ${summit - 14 - (i % 2) * 13};${129 + i * 20} ${summit + 16}`,
            1.5,
          ),
        ) +
        "</g>"
      : oval(180, summit, 14, 4, "#572040")) +
    (step < 6
      ? ""
      : symbol("peaks", 48, 120, 59) +
        `<path d="M11 97H340" stroke="#fffacc" stroke-width="2" stroke-dasharray="6 6"/><text x="12" y="89" font-size="13" fill="white">Everest</text>` +
        glide(balloon, `318 ${heights[Math.max(0, altitude - 1)]};${step === 8 ? 245 : 318} ${heights[altitude]}`, 1.25))
  );
}

const eruption: { prompt: string; label?: string; voice?: Round["voice"] }[] = [
  { prompt: "Potisni magmu iz dubine prema površini!", label: "Podigni magmu" },
  { prompt: explanations.lava, voice: "lava", label: "Ohladi lavu" },
  { prompt: explanations.cooling, voice: "cooling", label: "Novi izljev" },
  { prompt: "Lava se razlila. Pusti je da se ohladi.", label: "Ohladi lavu" },
  { prompt: "Dva sloja! Dodaj još jedan.", label: "Novi izljev" },
  { prompt: "Kako ćemo dobiti novi sloj stijene?", label: "Ohladi lavu" },
  { prompt: explanations.layers, voice: "layers", label: "Poleti balonom" },
  { prompt: "Već smo iznad Everesta! Možeš li do vrha?", label: "Poleti više" },
  { prompt: "Olimp je rastao sloj po sloj. Stigli smo na vrh!" },
];

function mountain(): ReturnType<Game> {
  let step = 0;
  return {
    round(): Round {
      const { prompt, label, voice } = eruption[step]!;
      return { art: volcano(step), prompt, voice, choices: label ? [{ label }] : [], done: !label };
    },
    choose() {
      step++;
    },
  };
}

function stones(): ReturnType<Game> {
  const patches = [
    [116, 126],
    [176, 87],
    [226, 123],
  ] as const;
  const dust = new Set([0, 1, 2]);
  let last: number | undefined;
  let magnified = false;
  return {
    round() {
      const remaining = [...dust];
      let art = horizon() + ground("#f5965c", "#ca4f3c") + symbol("stones", 172, 111, 200);
      for (const i of remaining) {
        const [x, y] = patches[i]!;
        art += at(
          x,
          y,
          repeat(8, (j) => oval(-25 + j * 7, ((j * 17) % 19) - 8, 15, 14, j % 2 ? "#f07a39" : "#ff9858")),
        );
      }
      if (last !== undefined) {
        const [x, y] = patches[last]!;
        const brush = path("M-6 -4L16 -47L29 -39L4 1Z", "#ffdb69") + path("M-15 -11L17 4L6 22L-25 7Z", "#ffedcd", "#d98a62");
        art += glide(brush, `${x - 13} ${y};${x + 24} ${y};290 150`);
      }
      if (magnified)
        art +=
          path("M212 140L293 207", "none", "#1d2247", 22) +
          oval(168, 99, 81, 81, "#d4fcff") +
          oval(168, 99, 73, 73, "#60253b") +
          repeat(19, (i) => symbol("stones", 127 + ((i * 29) % 89), 57 + ((i * 39) % 87), 20 + (i % 3) * 8)) +
          at(128, 74, sparkle);
      return {
        art,
        prompt: magnified
          ? "U prašini se vide sitna crvena zrnca hrđe!"
          : dust.size
            ? "Očisti prašinu sa stijene."
            : "Pogledaj što je ostalo na četkici.",
        done: magnified,
        choices: magnified
          ? []
          : dust.size
            ? remaining.map((i) => ({ x: patches[i]![0], y: patches[i]![1], label: "Očisti", icon: "✦" }))
            : [{ label: "Povećalo" }],
      };
    },
    choose(index) {
      if (!dust.size) magnified = true;
      else {
        last = [...dust][index]!;
        dust.delete(last);
      }
    },
  };
}

function ice(): ReturnType<Game> {
  let angle = 0,
    previous = 0;
  const found = new Set<number>();
  return {
    round() {
      const pole = angle % 2 !== 0;
      const detail = path("M-68 -21H-26L-4 -46L42 -38L11 -11L-15 4H-69ZM6 32L44 8H67L41 49H-16Z", "#b83939");
      const caps = repeat(2, (i) => oval(0, i === 0 ? -65 : 65, 36, 9, found.has(i) ? "#55efff" : "#fff7dd"));
      const art =
        sky("#08143d", "#503a85", true) +
        at(180, 108, glide(sphere(0, 0, 76, "#f08248", detail + caps), previous + ";" + angle * 90, 0.58, "rotate")) +
        repeat(found.size, (i) => symbol("ice", 42 + i * 276, 169, 57));
      const done = found.size === 2;
      return {
        art,
        prompt: done ? "Led na oba pola!" : pole ? "Označi bijelu kapu na desnoj strani." : "Zavrti Mars da bijela kapa dođe zdesna.",
        done,
        choices: done ? [] : pole ? [{ label: "Pronađi led", x: 246, y: 108, icon: "❄" }] : [{ label: "Okreni ↻" }],
      };
    },
    choose() {
      previous = angle * 90;
      if (angle % 2) found.add((angle - 1) / 2);
      angle++;
    },
  };
}

function canyon(): ReturnType<Game> {
  const route = [
    [180, 188],
    [102, 145],
    [236, 99],
    [140, 55],
    [180, 22],
  ] as const;
  let leg = 0,
    show = false,
    bump = false;
  let from: readonly [number, number] = route[0];
  return {
    round() {
      const [x, y] = route[leg]!;
      const done = leg === 4;
      const hint = leg % 2 ? 2 : 0;
      const trail = route
        .slice(0, leg + 1)
        .map((pair) => pair.join(" "))
        .join("L");
      const drone =
        path("M-18 2L18 2", "none", "#1a294b", 5) +
        oval(-18, -1, 10, 3, "#fff") +
        oval(18, -1, 10, 3, "#fff") +
        oval(0, 0, 11, 8, "#ffce36") +
        oval(0, 0, 6, 5, "#164569");
      const art =
        sky("#ffce78", "#e16b37") +
        repeat(15, (i) => oval((i * 67) % 362, (i * i * 17) % 216, 14, 5, "#a444342e")) +
        [
          ["#ef8540", 89],
          ["#a54435", 67],
          ["#622441", 47],
        ]
          .map(([color, width]) => path("M187 220L180 188L102 145L236 99L140 55L180 22L189 -20", "none", String(color), Number(width)))
          .join("") +
        path("M" + trail, "none", "#ffe054", 5) +
        at(180, 22, sparkle, 1.3) +
        (!done && show ? path(`M${x} ${y}L${route[leg + 1]!.join(" ")}`, "none", "#8afde4", 4) : "") +
        glide(drone, bump ? `${x} ${y};${x + (hint === 0 ? 21 : -21)} ${y - 6};${x} ${y}` : `${from.join(" ")};${x} ${y}`, 0.6);
      return {
        art,
        done,
        hint,
        prompt: done ? "Dron je prošao cijeli kanjon!" : bump ? "Tu je stijena! Pokušaj drugim putem." : "Prati zavoj prema zvijezdi.",
        choices: done ? [] : [{ label: "↖ Lijevo" }, { label: "Put" }, { label: "Desno ↗" }],
      };
    },
    choose(i) {
      from = route[leg]!;
      show = i === 1;
      bump = !show && i !== (leg % 2 ? 2 : 0);
      if (!show && !bump) leg++;
    },
  };
}

function dunes(): ReturnType<Game> {
  let wind = 0;
  const sizes = [0, 0];
  return {
    round() {
      const done = sizes.every((n) => n > 0);
      let art = horizon() + ground("#ef904c", "#c04635") + symbol("stones", 178, 139, 92);
      sizes.forEach((size, i) => {
        if (size) art += at(i ? 250 : 104, 177, glide(symbol("dunes", 0, -60, 145), `1 .15;1 ${0.5 + size * 0.22}`, 1.1, "scale"));
      });
      if (wind)
        art +=
          repeat(14, (i) =>
            move(
              oval(0, 0, 3, 2, "#ffe788"),
              `${180 - 202 * wind} ${84 + i * 5};178 ${74 + i * 2};${180 + wind * (63 + i * 3)} ${137 + (i % 5) * 6}`,
              1.1 + i * 0.06,
            ),
          ) + at(180, 36, glide(path("M-37 0H35M22 -13L35 0L22 13", "none", "#fff2b0", 7), wind < 0 ? "0;180" : "180;360", 0.35, "rotate"));
      return {
        art,
        prompt: done ? "Pijesak se skupio u dine!" : wind ? "Promijeni smjer vjetra." : "Kamo će vjetar nositi pijesak?",
        hint: sizes[0] ? 1 : 0,
        done,
        choices: done ? [] : [{ label: "← Lijevo" }, { label: "Desno →" }],
      };
    },
    choose(i) {
      wind = i === 0 ? -1 : 1;
      sizes[i] = Math.min(3, sizes[i]! + 1);
    },
  };
}

export const marsGames = { stones, mountain, ice, canyon, dunes } satisfies Record<string, Game>;
