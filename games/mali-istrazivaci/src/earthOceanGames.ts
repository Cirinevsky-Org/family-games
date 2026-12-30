import { glide, type Game } from "./activity";
import { at, move, oval, path, repeat, sky, sparkle, symbol } from "./sceneArt";
import { map, pin } from "./earthScenes";
import { instructions } from "./prompts";

function ship(angle = 0) {
  const sail = path("M0 -36V-3H-25Z", "white", "#184474") + path("M4 -24V-3H22Z", "#ffdf43", "#184474");
  return path("M-26 0H26L15 15H-18Z", "#fc5546", "#184474") + `<g transform="rotate(${angle})">${sail}</g>`;
}

const atlantic: Game = () => {
  const plane = path("M-27 0L-16 -6L-2 -7L12 -26L20 -26L13 -6L26 -4L30 -12H34V12H30L26 4L13 6L20 26L12 26L-2 7L-16 6Z", "white", "#244279");
  const route = ["276 85"];
  const waypoints = [
    [226, [47, 112]],
    [161, [59, 144]],
    [68, [71, 126]],
  ] as const;
  return {
    choose(index) {
      const [x, ys] = waypoints[route.length - 1]!;
      route.push(x + " " + ys[index]);
    },
    round() {
      const done = route.length === 4;
      const [x, ys] = waypoints[route.length - 1] ?? waypoints[2];
      const last = route.at(-1)!;
      const previous = route.at(-2) ?? last;
      return {
        art:
          map(-37, 39, 2.1) +
          pin(276, 85) +
          path("M" + route.join("L"), "none", "#fff998", 5) +
          glide(at(0, 0, plane, 0.73), previous + ";" + last),
        choices: ys.map((y, i) => ({ x, y, icon: "←", label: i ? "Južnije" : "Sjevernije" })),
        done,
        prompt: done ? "Preletjeli smo Atlantski ocean!" : instructions.atlantic,
      };
    },
  };
};

const pacific: Game = () => {
  let distance = 0,
    previous = 0;
  return {
    choose(index) {
      previous = distance;
      distance = Math.max(0, distance + (index === 0 ? 1 : -1));
    },
    round() {
      const done = distance === 3;
      const diagram = at(-180, -108, map(182, 6, 2.05) + map(-178, 6, 2.05) + at(180, 108, ship(), 0.22));
      return {
        art:
          at(180, 108, glide(diagram, `${2 ** (3 - previous)};${2 ** (3 - distance)}`, 0.72, "scale")) +
          (done ? pin(63, 66) + pin(333, 89) : ""),
        choices: distance === 0 ? [{ label: "− Udalji" }] : [{ label: "− Udalji" }, { label: "+ Približi" }],
        done,
        prompt: done ? "Pogledaj kako je sada brod sićušan!" : instructions.pacific,
      };
    },
  };
};

const indian: Game = () => {
  const winds = [2, 0, 1];
  const directions = ["↖", "↑", "↗"];
  const steps = ["112 129", "165 147", "212 150", "248 145"];
  let step = 0,
    angle = 0,
    stalled = false;
  return {
    choose(index) {
      angle = (index - 1) * 31;
      stalled = index !== winds[step];
      if (!stalled) step++;
    },
    round() {
      const done = step === winds.length;
      const wind = winds[step] ?? 1;
      const icon = path("M0 22V-20M-13 -7L0 -20L13 -7", "none", "#ffffb1", 7);
      const start = steps[stalled ? step : Math.max(0, step - 1)]!;
      return {
        art:
          map(78, -9, 2.1) +
          pin(93, 103) +
          pin(292, 143) +
          glide(ship(angle), start + ";" + steps[step]) +
          (done
            ? at(268, 71, sparkle, 2)
            : at(
                180,
                44,
                oval(0, 0, 35, 35, "#123877db") + `<g transform="rotate(${(wind - 1) * 37})">${move(icon, "0 5;0 -5;0 5", 1.3)}</g>`,
              )),
        choices: directions.map((label) => ({ label })),
        hint: wind,
        done,
        prompt: done ? "Stigli smo do Australije!" : stalled ? "Pokušaj u smjeru strelice!" : instructions.indian,
      };
    },
  };
};

const arctic: Game = () => {
  let depth = 0,
    captured = false;
  const fish = oval(0, 0, 27, 15, "#ffbb34") + path("M-14 0L-40 -16V16Z", "#ff8133") + oval(14, -3, 3, 3, "#132851");
  const camera = path("M-22 -13H-7L-4 -21H9L13 -13H23V14H-22Z", "#274374", "white", 3) + oval(3, 0, 10, 10, "#6afaff");
  return {
    choose() {
      if (depth === 3) captured = true;
      else depth++;
    },
    round() {
      const y = 33 + depth * 47;
      const slab = path("M0 38H131L108 96L69 76L36 110L0 81ZM360 38H231L254 87L291 70L347 109L360 85Z", "#98eeff", "#dfffff", 5);
      return {
        art:
          sky("#43cff1", "#122354") +
          slab +
          repeat(6, (i) => move(oval(32 + i * 55, 0, 4, 4, "#fff8"), "0 216;0 55", 2 + i * 0.34)) +
          glide(path("M0 -227V0", "none", "#365080", 4) + camera, `180 ${Math.max(33, y - 47)};180 ${y}`) +
          (captured
            ? glide(at(0, 0, path("M-78 -47H78V47H-78Z", "#1a7ec9", "white", 7) + at(3, 0, fish, 1.56)), "278 163;180 108")
            : depth >= 2
              ? move(at(266, 168, fish), "-24 0;24 -15;-24 0", 3)
              : ""),
        choices: [{ label: depth < 3 ? "↓ Spusti" : "Snimi ribu" }],
        done: captured,
        prompt: captured ? "U moru pod ledom pliva riba!" : depth === 3 ? "Brzo, snimi ribu!" : instructions.arctic,
      };
    },
  };
};

const southern: Game = () => {
  const icebergs = [1, 0, 0, 1, 0];
  const point = (i: number, lane: number) => {
    const angle = (Math.PI * i) / 3;
    return Math.round(180 + Math.sin(angle) * (95 + lane * 55)) + " " + Math.round(108 - Math.cos(angle) * (58 + lane * 34));
  };
  const course = [point(0, 0)];
  let blocked = false;
  return {
    choose(index) {
      const next = course.length;
      blocked = index === icebergs[next - 1];
      if (!blocked) course.push(point(next, next === 6 ? 0 : index));
    },
    round() {
      const next = course.length;
      const done = next === 7;
      const target = 1 - (icebergs[next - 1] ?? 1);
      const reached = course.at(-1)!;
      const from = blocked ? reached : (course.at(-2) ?? reached);
      const choice = next < 6 ? [{ label: "Uz obalu" }, { label: "Na pučinu" }] : [{ label: "Završi krug" }];
      return {
        art:
          sky("#1a82d1", "#124287") +
          repeat(
            2,
            (i) =>
              `<ellipse cx="180" cy="108" rx="${95 + i * 55}" ry="${58 + i * 34}" fill="none" stroke="#77edf9" stroke-width="2" stroke-dasharray="4 7"/>`,
          ) +
          path("M138 93L158 74L183 87L201 76L230 89L224 110L202 130L171 139L159 129L144 134L149 114L130 98L115 95Z", "#e4faff") +
          symbol("ice", 185, 104, 49) +
          icebergs.map((lane, i) => `<g transform="translate(${point(i + 1, lane)})">${symbol("ice", 0, 0, 42)}</g>`).join("") +
          path("M" + course.join("L"), "none", "#ffe958", 4) +
          glide(at(0, 0, ship(), 0.68), from + ";" + reached) +
          (done ? "" : `<g transform="translate(${point(next, target)})">${move(sparkle, ".9;1.4;.9", 1.15, "scale")}</g>`),
        choices: choice,
        hint: target,
        done,
        prompt: done ? "Oplovili smo Antarktiku!" : blocked ? "Tu je santa! Kreni prema zvjezdici." : instructions.southern,
      };
    },
  };
};

const water: Game = () => {
  // Select known points along the equator instead of sampling the decoded Earth texture.
  const places = [
    [-150, true],
    [-64, false],
    [85, true],
    [-20, true],
    [20, false],
    [-120, true],
    [61, true],
  ] as const;
  let spinning = false;
  const marks: number[] = [];
  return {
    choose(_, strength) {
      if (spinning) marks.push((marks.length * 2 + Math.round(strength * 2)) % places.length);
      spinning = !spinning;
    },
    round() {
      const done = marks.length === 5;
      const [lon, ocean] = places[marks.at(-1) ?? 0]!;
      const oceans = marks.filter((i) => places[i]![1]).length;
      const chart = map(lon, 0, 1.15) + map(lon - 360, 0, 1.15) + map(lon + 360, 0, 1.15);
      return {
        art:
          sky("#122451", "#3269a7", true) +
          '<defs><clipPath id="seaGlobe"><circle cx="180" cy="108" r="95"/></clipPath></defs>' +
          oval(180, 108, 99, 99, "#bafaff") +
          `<g clip-path="url(#seaGlobe)">${spinning ? move(chart, "0 0;-414 0", 1.55) : chart}</g>` +
          pin(180, 108) +
          marks.map((index, i) => oval(30, 36 + i * 36, 13, 13, places[index]![1] ? "#42caff" : "#8cdd55")).join(""),
        choices: [spinning ? { label: "Zaustavi", hold: true } : { label: "Zavrti" }],
        done,
        prompt: done
          ? `Voda ${oceans}, kopno ${marks.length - oceans}. Probaj opet!`
          : spinning
            ? "Zaustavi globus i pogledaj gdje si!"
            : marks.length
              ? (ocean ? "Voda!" : "Kopno!") + " Zavrti opet."
              : instructions.water,
      };
    },
  };
};

export const oceanGames = { atlantic, pacific, indian, arctic, southern, water };
