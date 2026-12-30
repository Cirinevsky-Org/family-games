import { glide, type Game } from "./activity";
import { at, ground, move, oval, path, repeat, sky, sparkle, symbol } from "./sceneArt";
import { bear, day, earthScenes, kangaroo, map, pin, snow } from "./earthScenes";
import { oceanGames } from "./earthOceanGames";
import { gardenGames } from "./earthGardenGames";
import { instructions } from "./prompts";

const europe: Game = () => {
  const boot = path("M103 89L145 90L161 135L224 166L214 182L202 169L180 192L169 180L177 167L133 135Z", "#ffcb4570", "#fff977", 5);
  const places = [
    [68, 91],
    [157, 127],
    [280, 138],
  ] as const;
  let attempt: number | undefined;
  return {
    choose(index) {
      attempt = index;
    },
    round() {
      const done = attempt === 1;
      const [x, y] = places[attempt ?? 0]!;
      const outline = done ? glide(boot, "-89 -36;0 0") : at(x - 157, y - 127, boot);
      return {
        art:
          map(13, 44, 13) +
          outline +
          (done
            ? pin(213, 86) +
              path("M226 81L256 55H339", "none", "white", 3) +
              '<text x="256" y="46" font-size="18" stroke="#174078" paint-order="stroke" stroke-width="5" fill="white">Hrvatska</text>'
            : ""),
        choices: places.map(([x, y], i) => ({ label: "Obala " + (i + 1), x, y, icon: "?" })),
        hint: 1,
        done,
        prompt: done
          ? "Bravo! Preko Jadrana svijetli Hrvatska."
          : attempt === undefined
            ? instructions.europe
            : "Čizma tu ne pristaje. Probaj drugu obalu!",
      };
    },
  };
};

const africa: Game = () => {
  const stops = [2, 1, 3];
  let cloud = 0,
    from = 0,
    shaded = 0;
  const x = (n: number) => 45 + 90 * n;
  const caravan =
    path("M-26 8Q-28 -18 -14 -15Q-7 -33 5 -10L13 -12L15 -32L26 -34L31 -28L24 -24L20 6H14V24H8L5 7H-12L-17 24H-22Z", "#993a24") +
    oval(22, -30, 2, 2, "white") +
    path("M-15 -11H5V0H-15Z", "#18baca", "#ffed80");
  return {
    choose(index) {
      from = cloud;
      cloud = Math.max(0, Math.min(3, cloud + (index === 0 ? -1 : 1)));
      if (cloud === stops[shaded]) shaded++;
    },
    round() {
      const done = shaded === stops.length;
      const target = stops[shaded] ?? cloud;

      return {
        art:
          sky("#258be3", "#ffee91") +
          oval(302, 34, 21, 21, "#fff494") +
          ground("#ffd466", "#eda34a") +
          symbol("dunes", 95, 91, 178) +
          symbol("dunes", 260, 86, 191) +
          repeat(3, (i) => at(x(stops[i]!), 140, caravan, 0.74) + (shaded > i ? at(x(stops[i]!), 165, sparkle) : "")) +
          glide(symbol("cloud", 0, 45, 114) + oval(0, 151, 43, 17, "#523a763f"), `${x(from)} 0;${x(cloud)} 0`) +
          (done ? "" : move(path(`M${x(target) - 10} 89l10 10 10 -10`, "none", "white", 6), "0 0;0 -8;0 0", 1.3)),
        prompt: done ? "Sve tri deve dobile su malo hlada!" : "Vodi sjenu oblaka do označene deve!",
        choices: [{ label: "← Lijevo" }, { label: "Desno →" }],
        hint: Number(target > cloud),
        done,
      };
    },
  };
};

const asia: Game = () => {
  const pieces = [
    {
      label: "Afrika",
      x: 123,
      y: 108,
      d: "M-37 -72H-2L3 -59L50 -51L70 -10L83 -13L61 10L63 43L36 79L19 79L8 42L14 12L4 2L-46 -3L-60 -29Z",
      color: "#ffbf3b",
    },
    { label: "Australija", x: 245, y: 79, d: "M-45 0L-30 -9L-22 -19L-5 -23L6 -16L14 -29L37 -3L30 21L15 29L2 15L-38 23Z", color: "#fa86a3" },
  ];
  const placed = new Set<number>();
  return {
    choose(index) {
      placed.add(index);
    },
    round() {
      const done = placed.size === 2;
      const art = pieces
        .map(({ x, y, d, color }, i) => {
          const shape = path(d, color + "c9", "white", 3);
          return placed.has(i) ? glide(shape, `${i ? 300 : 54} 143;${x} ${y}`) : at(i ? 300 : 54, 150, shape, 0.65);
        })
        .join("");
      return {
        art: map(94, 38, 2) + art,
        choices: pieces.map(({ label }) => ({ label })),
        hint: placed.has(0) ? 1 : 0,
        done,
        prompt: done ? "Azija je veća i od Afrike i od Australije!" : placed.size ? "Dodaj i drugi obris!" : instructions.asia,
      };
    },
  };
};

const northAmerica: Game = () => {
  const little = [1, 0, 1];
  let step = 0,
    big = false;
  const paw = oval(0, 3, 14, 10, "#5483b8") + repeat(4, (i) => oval(-14 + 9 * i, i === 0 || i === 3 ? -6 : -12, 3, 5, "#5483b8"));
  return {
    choose(index) {
      big = index !== little[step];
      if (!big) step++;
    },
    round() {
      const done = step === 3;
      const art = day() + ground("#c6f4ff", "#76cffa") + symbol("ice", 28, 91, 87) + symbol("ice", 339, 84, 105) + snow();
      const tracks = repeat(2, (i) =>
        repeat(3, (j) => at(105 + i * 150 + (j % 2 ? 7 : -7), 171 - j * 48, paw, (i === little[step] ? 0.64 : 1.28) * (1 - j * 0.1))),
      );
      return {
        art:
          art +
          (done ? glide(at(144, 124, bear()) + at(244, 152, bear(), 0.52), "0 85;0 0") : tracks) +
          repeat(step, (i) => at(153 + 27 * i, 26, sparkle)),
        choices: [{ label: "Lijevi trag" }, { label: "Desni trag" }],
        hint: little[step] ?? 0,
        done,
        prompt: done ? "Tu su mama i medvjedić!" : big ? "To su mamine šape. Gdje su manje?" : instructions.northAmerica,
      };
    },
  };
};

const southAmerica: Game = () => {
  let bend = 0,
    wrong = false;
  const turns = [0, 1, 1];
  const boat = path("M-22 -4H22L14 8H-16Z", "#ff642f", "#fff4a8", 3) + path("M0 -25V-9H17Z", "white");
  return {
    choose(index) {
      wrong = index !== turns[bend];
      if (!wrong) bend++;
    },
    round() {
      const done = bend === 3;
      const dy = turns[bend] ? 1 : -1;
      const previousY = turns[bend - 1] ? 162 : 54;
      const motion = wrong
        ? `148 108;192 ${108 - 27 * dy};148 108`
        : bend === 0
          ? "10 108;148 108"
          : `148 108;211 ${previousY};393 ${previousY};-30 108;148 108`;
      const arrows = repeat(2, (i) => {
        const forward = i === turns[bend];
        return at(
          231,
          i ? 161 : 55,
          move(
            path(forward ? "M-14 0H14L3 -10M14 0L3 10" : "M14 0H-14L-3 -10M-14 0L-3 10", "none", "white", 5),
            forward ? "-14 0;14 0;-14 0" : "14 0;-14 0;14 0",
            1.5,
          ),
        );
      });
      return {
        art:
          sky("#238958", "#71bb43") +
          repeat(10, (i) => symbol("tree", (i * 81) % 365, i % 2 ? 179 : 44, 102)) +
          path("M-10 108H154Q205 108 212 54H370M154 108Q205 108 212 162H370", "none", "#1ecbe8", 42) +
          (done
            ? path("M235 0Q180 80 239 122T218 216H360V0Z", "#1c99de", "#89faff", 6) + glide(boat, "24 106;160 106;215 162;305 162", 1.35)
            : arrows +
              (bend && !wrong
                ? `<g><animateTransform attributeName="transform" type="translate" values="${motion}" keyTimes="0;.32;.59;.59;1" dur="1.25s" fill="freeze"/>${boat}</g>`
                : glide(boat, motion))) +
          repeat(bend, (i) => at(32 + i * 28, 25, sparkle)),
        choices: [{ label: "↑ Gore" }, { label: "↓ Dolje" }],
        hint: turns[bend] ?? 0,
        done,
        prompt: done ? "Stigli smo do Atlantskog oceana!" : wrong ? "Voda nas vraća. Kamo pokazuje strelica →?" : instructions.southAmerica,
      };
    },
  };
};

const australia: Game = () => {
  let jumps = 0,
    misses = 0;
  let start = 0,
    height = 0;
  const x = [46, 126, 244, 319];
  return {
    choose(_, strength) {
      start = jumps;
      height = 27 + strength * 52;
      if (strength >= [0.2, 0.6, 0.25][jumps]! || misses >= 2) {
        jumps++;
        height = Math.max(height, 60);
        misses = 0;
      } else misses++;
    },
    round() {
      const done = jumps === 3;
      const from = x[start]!,
        to = x[jumps]!;
      const mid = misses ? from + 18 : (from + to) / 2;
      const joey =
        oval(15, -13, 10, 9, "#ffc379") + oval(10, -22, 3, 7, "#ffbf6f") + oval(19, -22, 3, 7, "#ffbf6f") + oval(20, -14, 2, 2, "#362853");
      const pouch = path("M4 -9Q15 -4 23 -10Q23 6 6 7Z", "#e98b39");
      const animal = at(0, 0, kangaroo(), 0.6) + (done ? glide(joey, "0;0;1", 1.25, "scale") + pouch : "");
      return {
        art:
          day() +
          ground("#ffd788", "#dc7433") +
          [87, 181, 281].map((cx, i) => symbol("tree", cx, i === 1 ? 138 : 149, i === 1 ? 54 : 31)).join("") +
          glide(animal, `${from} 148;${mid} ${148 - height};${to} 148`, 0.68),
        choices: [{ label: "Drži i pusti", hold: true }],
        done,
        prompt: done ? "I mali klokan provirio je iz tobolca!" : misses ? "Drži malo dulje za veći skok!" : instructions.australia,
      };
    },
  };
};

const antarctica: Game = () => {
  let planted = false;
  let direction: number | undefined;
  const points = [
    [180, 39],
    [280, 108],
    [180, 177],
    [80, 108],
  ] as const;
  return {
    choose(index) {
      if (planted) direction = index;
      planted = true;
    },
    round() {
      const done = direction !== undefined;
      const flag =
        path("M180 110V58", "none", "#25437e", 5) +
        at(182, 59, move(path("M0 0Q20 10 47 1V28Q24 36 0 26Z", "#fa4c4e"), "1 1;.85 1;1 1", 1.4, "scale"));
      const [x, y] = points[direction ?? 0]!;
      return {
        art:
          sky("#78cfe6", "#e3f8fd") +
          symbol("ice", 39, 142, 88) +
          symbol("ice", 326, 101, 83) +
          oval(180, 108, 129, 95, "#ffffff9e") +
          snow() +
          (planted ? flag : pin(180, 108)) +
          (done ? path(`M180 108L${x} ${y}`, "none", "#f85348", 5) + glide(symbol("foot", 0, 0, 35), `180 108;${x} ${y}`) : ""),
        choices: planted
          ? points.map(([x, y], i) => ({ label: "Smjer " + (i + 1), x, y, icon: ["↑", "→", "↓", "←"][i] }))
          : [{ label: "Zastava", x: 180, y: 108 }],
        prompt: done ? "S Južnog pola svaki korak vodi na sjever!" : planted ? "Kamo ćeš zakoračiti?" : instructions.antarctica,
        done,
      };
    },
  };
};

export const earthGames = {
  europe,
  africa,
  asia,
  northAmerica,
  southAmerica,
  australia,
  antarctica,
  ...oceanGames,
  ...gardenGames,
} satisfies Record<keyof typeof earthScenes, Game>;
