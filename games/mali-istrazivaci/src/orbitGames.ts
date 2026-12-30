import { glide, type Choice, type Game, type Round } from "./activity";
import { orbitScenes, sun } from "./orbitScenes";
import { instructions } from "./prompts";
import { at, move, oval, path, repeat, sky, space, sparkle, sphere, symbol } from "./sceneArt";

function board(art: string, prompt: string, choices: Choice[] = [], hint = 0): Round {
  return { art, prompt, choices, done: !choices.length, hint };
}

function caption(x: number, y: number, label: string, size = 18) {
  return `<text x="${x}" y="${y}" text-anchor="middle" fill="#fffbed" font-size="${size}" stroke="#131d49" stroke-width="4" paint-order="stroke">${label}</text>`;
}

function drawLine(d: string, color: string, width: number) {
  return `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" pathLength="100" stroke-dasharray="100 102">
    <animate attributeName="stroke-dashoffset" values="101;0" dur=".65s" fill="freeze"/></path>`;
}

function sunspots() {
  const sites = [
    { label: "Svijetli dio", x: 72, y: 79 },
    { label: "Pjega", x: 171, y: 131 },
  ];
  const measured: number[] = [];
  const pending = () => sites.filter((_, i) => !measured.includes(i));
  return {
    round() {
      const art =
        sky("#9e3133", "#ff9c2c") +
        sphere(
          119,
          109,
          101,
          "#ffbf2c",
          oval(52, 22, 34, 32, "#973220") + oval(14, 48, 9, 10, "#bf481a") + oval(-13, -62, 15, 9, "#f58020"),
        ) +
        repeat(2, (i) => {
          const x = 253 + 62 * i;
          const bar = path("M0 0V-116", "none", "#fff3d4", 24) + oval(0, 0, 20, 20, "#fff3d4");
          const level = path("M0 0V" + (i ? -52 : -112), "none", "#ef411c", 14);
          const column = measured.at(-1) === i ? glide(level, "1 .01;1 1", 0.5, "scale") : level;
          return (
            at(x, 147, bar + (measured.includes(i) ? column + oval(0, 0, 14, 14, "#ef411c") : "")) +
            caption(x, 189, i ? "Pjega" : "Sjaj", 16) +
            (measured.includes(i) ? at(sites[i]!.x, sites[i]!.y, sparkle, 1.35) : "")
          );
        });
      return board(
        art,
        measured.length === 2 ? "Na pjegi je hladnije." : measured.length ? "Izmjeri i drugo mjesto." : instructions.sunspots,
        pending(),
      );
    },
    choose(i: number) {
      measured.push(sites.indexOf(pending()[i]!));
    },
  };
}

function loop() {
  let start = 0,
    end = 0,
    earth = false;
  const points = [52, 180, 308];
  const remaining = () => points.filter((x) => x !== start);
  return {
    round() {
      let art = sun() + points.map((x) => oval(x, 153, 16, 16, x === start || x === end ? "#fffac2" : "#ff7728")).join("");
      if (!end)
        return board(
          art,
          start ? "Spoji je s još jednom točkom." : instructions.loop,
          remaining().map((x) => ({ x, y: 153, label: "Točka " + (points.indexOf(x) + 1) })),
        );
      const half = Math.abs(start - end) / 2;
      const arc = `M${start} 153Q${(start + end) / 2} ${115 - half * 1.65} ${end} 153`;
      art += path(arc, "none", "#f85124", 28) + (earth ? path(arc, "none", "#ffeb59", 12) : drawLine(arc, "#ffeb59", 12));
      if (!earth) return board(art, "Stane li Zemlja pod luk?", [{ label: "Dodaj Zemlju" }]);
      return board(art + glide(symbol("earth", (start + end) / 2, 128, 56), "0 110;0 0"), "Čak je i Zemlja manja od ovog luka!");
    },
    choose(i: number) {
      if (!start) start = points[i]!;
      else if (!end) end = remaining()[i]!;
      else earth = true;
    },
  };
}

function light() {
  let minute = 0,
    before = 0;
  return {
    round() {
      const art =
        space() +
        symbol("light", 49, 86, 92) +
        symbol("earth", 312, 86, 96) +
        path("M90 86H274", "none", "#e5eff740", 3) +
        path(`M90 86h${minute * 23}`, "none", "#ffcd38", 5) +
        glide(at(0, 0, sparkle, 1.6), `${90 + before * 23} 86;${90 + minute * 23} 86`) +
        repeat(8, (i) => oval(75 + i * 30, 149, 10, 10, i < minute ? "#fed351" : "#8c93cc")) +
        caption(180, 191, minute + " min", 24);
      if (minute === 8) return board(art + oval(275, 86, 17, 17, "#ffcb2266"), "Sunčeva svjetlost stigla je do Zemlje!");
      return minute
        ? board(art, "Ubrzaj sat. Drži za veći pomak.", [{ label: "Ubrzaj", hold: true }])
        : board(art, instructions.light, [{ x: 49, y: 86, label: "Pošalji", icon: "→" }]);
    },
    choose(_i: number, strength: number) {
      before = minute;
      minute = Math.min(8, minute + (minute ? 1 + Math.round(4 * strength) : 1));
    },
  };
}

function spot() {
  const palette = ["#80f3ff", "#ffed68", "#ff91de"];
  const colors: number[] = [];
  const samples = [
    { x: 52, y: 37, label: "Plava" },
    { x: 180, y: 37, label: "Žuta" },
    { x: 308, y: 37, label: "Ružičasta" },
  ];
  return {
    round() {
      const paint = colors
        .map((color, i) => {
          const radius = 44 + i * 39;
          const d = `M${radius} 0a${radius} ${radius} 0 1 1 -${2 * radius} 0Q${-radius} ${-radius} 0 ${-radius}`;
          const trail = i === colors.length - 1 ? drawLine(d, palette[color]!, 13) : path(d, "none", palette[color]!, 13);
          return trail + oval(radius, 0, 11, 11, "ivory");
        })
        .join("");
      const art =
        sky("#c45537", "#ffd584") +
        repeat(3, (i) => oval(samples[i]!.x, 37, 32, 31, palette[i]!)) +
        oval(180, 135, 157, 74, "#ff8935") +
        oval(180, 135, 142, 66, "#bc361c") +
        `<g transform="translate(180 135) scale(1 .47)">${move(paint, "0;-360", 5, "rotate")}</g>`;
      return board(
        art,
        colors.length === 3 ? "Tvoje boje kruže u Jupiterovoj oluji!" : instructions.spot,
        colors.length === 3 ? [] : samples.filter((_, i) => !colors.includes(i)),
      );
    },
    choose(i: number) {
      colors.push([0, 1, 2].filter((c) => !colors.includes(c))[i]!);
    },
  };
}

function balloon(color: string) {
  return (
    path("M-12 5L-5 24H5L12 5", "none", "#3f3658", 2) +
    oval(0, 0, 18, 21, color) +
    oval(-6, -7, 4, 7, "#fffa") +
    path("M-8 22H8L5 31H-5Z", "#713637")
  );
}

function belts() {
  const released: number[] = [];
  const lanes = () => [0, 1].filter((i) => !released.includes(i));
  return {
    round() {
      const art =
        sky("#feb770", "#8f462e") +
        repeat(2, (i) => {
          const y = 55 + i * 106;
          const dir = i ? 1 : -1;
          const arrows = repeat(7, (j) => at(j * 88 - 84, 0, path("M-17 0H17M4 -10L17 0L4 10", "none", i ? "#fff4c977" : "#bc612c88", 5)));
          const ship = balloon(i ? "#82edfc" : "#ed3268");
          const flight =
            released.at(-1) === i ? glide(ship, `180 ${y};${180 + dir * 137} ${y - 8}`, 1.5) : at(180 + dir * 137, y - 8, ship);
          return (
            at(
              0,
              y,
              path("M0 0H360", "none", i ? "#b75031" : "#ffe6b0", 86) +
                move(`<g transform="translate(${i ? 0 : 360} 0) scale(${dir} 1)">${arrows}</g>`, i ? "-88 0;0 0" : "88 0;0 0", 2),
            ) + (released.includes(i) ? flight : "")
          );
        });
      const choices = lanes().map((i) => ({ x: 180, y: 55 + i * 106, label: i ? "Dolje" : "Gore" }));
      return board(art, choices.length ? instructions.belts : "Vjetrovi su ih odnijeli u suprotnim smjerovima!", choices);
    },
    choose(i: number) {
      released.push(lanes()[i]!);
    },
  };
}

function giant() {
  let depth = 0,
    before = 0;
  return {
    round() {
      const probe =
        path("M-23 -10L-12 -22H12L23 -10V13H-23Z", "#ffcb45", "#522957", 3) +
        oval(0, -4, 12, 12, "white") +
        oval(0, -4, 8, 8, "#28598a") +
        path("M-11 13L-20 23M11 13L20 23", "none", "#fff", 5);
      const art =
        sky("#693352", "#df7a37") +
        repeat(6, (i) =>
          path(
            `M-8 ${36 + i * 35}q48 -28 95 -4t95 0t95 0t95 0V240H-8Z`,
            ["#ffdc96", "#f79047", "#ce5e39", "#9d4444", "#833658", "#342449"][i]!,
          ),
        ) +
        repeat(14, (i) =>
          move(oval(21 + ((i * 83) % 318), 46 + ((i * 113) % 170), 17 + i * 2, 3, "#fff8"), "-12 0;12 0;-12 0", 3 + i * 0.32),
        ) +
        glide(probe, `178 ${35 + before * 24};178 ${35 + depth * 24}`) +
        repeat(6, (i) => oval(325, 39 + i * 28, 8, 8, i < depth ? "#ffe36b" : "#421f45"));
      return board(
        art,
        depth === 6 ? "Sve gušći plin, a čvrstog tla nigdje!" : depth ? "Drži dulje za dublji zaron." : instructions.giant,
        depth === 6 ? [] : [{ label: "Zaroni", hold: true }],
      );
    },
    choose(_i: number, strength: number) {
      before = depth;
      depth = Math.min(6, depth + 1 + Math.round(2 * strength));
    },
  };
}

function rings() {
  const fly =
    path("M-18 -14Q1 -10 20 0Q1 10 -18 14L-12 0Z", "#ffe2a6", "#ed7745", 3) +
    oval(0, 0, 6, 6, "#2dbbc7") +
    path("M-17 0H-31", "none", "#fac33f", 6);
  const gates = [1, 0, 2];
  const course: number[] = [];
  const point = (gate: number, lane: number) => [51 + gate * 89, 44 + lane * 64] as const;
  const lanes = () => [0, 1, 2].filter((lane) => lane !== gates[course.length - 1]);
  return {
    round() {
      if (!course.length) return board(orbitScenes.rings(), instructions.rings, [{ label: "Približi" }]);
      const gate = course.length;
      const art =
        space() +
        repeat(3, (j) => path(`M0 ${44 + 64 * j}H360`, "none", "#adf3ff26", 43)) +
        gates
          .map((lane, i) => {
            const [x, y] = point(i + 1, lane);
            return symbol(i === 1 ? "stones" : "ice", x, y, 56);
          })
          .join("") +
        path("M" + course.map((lane, i) => point(i, lane).join(" ")).join("L"), "none", "#62f0ff", 4) +
        (gate === 1
          ? at(51, 108, fly)
          : glide(
              fly,
              course
                .slice(-2)
                .map((lane, i) => point(gate - 2 + i, lane).join(" "))
                .join(";"),
            ));
      if (gate === 4) return board(art, "Letjelica je prošla između leda i kamenja!");
      return board(
        art,
        "Kojim putem želiš proći?",
        lanes().map((lane) => {
          const [x, y] = point(gate, lane);
          return { x, y, label: ["Gore", "Sredinom", "Dolje"][lane]!, icon: "→" };
        }),
      );
    },
    choose(i: number) {
      course.push(course.length ? lanes()[i]! : 1);
    },
  };
}

function hexagon() {
  const points = [
    [81, 108],
    [131, 32],
    [229, 32],
    [279, 108],
    [229, 184],
    [131, 184],
  ] as const;
  const route: number[] = [];
  function neighbors() {
    if (!route.length) return points.map((_, i) => i);
    const last = route[route.length - 1]!;
    if (route.length === 6) return [route[0]!];
    return [(last + 1) % 6, (last + 5) % 6].filter((i) => !route.includes(i));
  }
  return {
    round() {
      const sides = route.length - 1;
      const art =
        sky("#104265", "#207f9c") +
        path("M" + points.map((p) => p.join(" ")).join("L") + "Z", "#153973", "#63bdcd", 6) +
        move(symbol("wind", 180, 108, 81), "0 180 108;360 180 108", sides === 6 ? 2 : 12, "rotate") +
        route
          .map((target, i) => {
            const [x, y] = points[target]!;
            const dot = oval(x, y, 9, 9, "#fff091");
            if (!i) return dot;
            const [u, v] = points[route[i - 1]!]!;
            const line = `M${u} ${v}L${x} ${y}`;
            return (
              (i === sides ? drawLine(line, "#ffd749", 7) : path(line, "none", "#ffd749", 7)) +
              dot +
              caption((x + u) / 2, (y + v) / 2 + 7, String(i), 21)
            );
          })
          .join("");
      if (sides === 6) {
        const trail = route.map((i) => points[i]!.join(" ")).join(";");
        return board(art + move(at(0, 0, sparkle, 1.3), trail, 4), "Šest stranica! To je šesterokut.");
      }
      return board(
        art,
        route.length ? "Prati rub do sljedećeg vrha." : instructions.hexagon,
        neighbors().map((i) => ({ x: points[i]![0], y: points[i]![1], label: "Vrh " + (i + 1) })),
      );
    },
    choose(i: number) {
      route.push(neighbors()[i]!);
    },
  };
}

function particle(kind: number) {
  return (
    (kind === 0 ? sphere(-8, 0, 11, "#74e3ff") + sphere(8, 0, 11, "#74e3ff") : sphere(0, 0, 15, "#ff9aaa")) +
    caption(0, 5, kind ? "He" : "H₂", 14)
  );
}

function gas() {
  const supply = [0, 0, 1, 0, 0];
  const counts = [0, 0];
  let retry = false;
  return {
    round() {
      const step = counts[0]! + counts[1]!;
      const target = supply[step];
      const jars = repeat(2, (kind) => {
        const x = kind ? 278 : 82;
        return at(
          x,
          0,
          path("M-56 70V180Q-56 200 -35 200H35Q56 200 56 180V70", "#dbfff42e", "#dcfaff", 5) +
            caption(0, 47, kind ? "Helij" : "Vodik", 20) +
            repeat(counts[kind]!, (i) => {
              const endX = i % 2 ? 25 : -25,
                endY = 176 - 38 * Math.floor(i / 2);
              if (!retry && supply[step - 1] === kind && i === counts[kind]! - 1)
                return glide(particle(kind), `${180 - x} 43;0 58;${endX} ${endY}`);
              return at(endX, endY, particle(kind));
            }),
        );
      });
      const art = sky("#563a8a", "#24195d") + jars;
      if (target === undefined) return board(art, "U Saturnu ima više vodika nego helija!");
      return board(
        art + at(180, 43, particle(target), 1.7),
        retry ? "Pogledaj znak i pokušaj ponovno." : instructions.gas,
        [
          { label: "Vodik", x: 82, y: 88, icon: "H₂" },
          { label: "Helij", x: 278, y: 88, icon: "He" },
        ],
        target,
      );
    },
    choose(i: number) {
      retry = i !== supply[counts[0]! + counts[1]!];
      if (!retry) counts[i]!++;
    },
  };
}

function uranus() {
  return sphere(0, 0, 72, "#47cdcf", path("M-54 -34Q0 -17 54 -34M-65 -4Q0 16 65 -4M-58 28Q0 46 58 28", "none", "#a1f5ee", 10));
}

function faint() {
  let angle = 0,
    lit = false;
  return {
    round() {
      const ringColor = lit ? "#affcff" : "#394576";
      const ringHeight = [1, 15, 37][angle]!;
      const arcs = (front: number) =>
        repeat(3, (i) => {
          const radius = 111 + 11 * i;
          return path(
            `M${-radius} 0A${radius} ${ringHeight * (1 + i * 0.15)} 0 0 ${front} ${radius} 0`,
            "none",
            ringColor,
            lit ? 2.5 : 1.75,
          );
        });
      const art =
        space() +
        at(180, 102, `<g transform="rotate(-27)">${arcs(1) + uranus() + arcs(0)}</g>`) +
        (lit ? symbol("light", 316, 40, 55) + path("M290 57L271 69M278 40L257 44", "none", "#ffeb82", 4) : "");
      if (lit && angle === 2) return board(art, "Evo ih! Tanke crte oko Urana su prsteni.");
      const choices = [{ label: "Zakreni" }, { label: lit ? "Ugasi" : "Osvijetli" }];
      return board(art, instructions.faint, choices, angle === 2 ? 1 : 0);
    },
    choose(i: number) {
      if (i === 1) lit = !lit;
      else angle = (angle + 1) % 3;
    },
  };
}

function tilt() {
  let phase = 0,
    years = 0;
  return {
    round() {
      const daylight = phase < 2 || years === 42;
      const axis = path("M0 -87V87", "none", "#fff", 3) + uranus() + oval(0, -72, 9, 9, "#ffda45");
      const globe = phase === 1 ? glide(axis, "0;-98", 0.8, "rotate") : `<g transform="rotate(${phase ? -98 : 0})">${axis}</g>`;
      const art =
        space() +
        symbol("light", daylight ? 42 : 318, 101, 77) +
        at(180, 100, globe + path(`M0 -72A72 72 0 0 ${daylight ? 1 : 0} 0 72Z`, "#130e5199")) +
        caption(180, 206, years ? years + " / 42" : ["", "Dan na polu", "Počinje noć"][phase]!);
      if (years === 42) return board(art + at(109, 95, sparkle, 1.8), "Svjetlo se vratilo nakon 42 godine!");
      return board(
        art,
        phase === 0
          ? instructions.tilt
          : phase === 1
            ? "Premjesti Uran na drugu stranu Sunca."
            : "Ubrzaj vrijeme. Koliko godina traje noć?",
        [{ label: ["Nagni", "Pomakni", "Ubrzaj"][phase]!, hold: phase === 2 }],
      );
    },
    choose(_i: number, strength: number) {
      if (phase < 2) phase++;
      else years = Math.min(42, years + 7 + Math.round(strength * 14));
    },
  };
}

function methane() {
  const rays = [
    { label: "Crvena", color: "#ff5359" },
    { label: "Zelena", color: "#27f482" },
    { label: "Plava", color: "#46acff" },
  ];
  const active = new Set<number>();
  const off = () => rays.map((_, i) => i).filter((i) => !active.has(i));
  return {
    round() {
      const color = active.has(1) ? (active.has(2) ? "#47d9d4" : "#24be87") : active.has(2) ? "#3676db" : "#586287";
      const art =
        space() +
        sphere(263, 108, 81, color) +
        rays
          .map(({ color }, i) => {
            const y = 43 + i * 65;
            const source = oval(46, y, 29, 29, color);
            return (
              source + (active.has(i) ? drawLine(["M46 43L238 82", "M46 108H184L111 21", "M46 173L191 144L141 198"][i]!, color, 7) : "")
            );
          })
          .join("");
      return board(
        art,
        active.size === 3 ? "Metan je upio crvenu svjetlost!" : instructions.methane,
        off().map((i) => ({ x: 46, y: 43 + i * 65, label: rays[i]!.label, icon: "→" })),
      );
    },
    choose(i: number) {
      active.add(off()[i]!);
    },
  };
}

function dark() {
  let stage = 0;
  const storm = oval(0, 0, 45, 24, "#142363") + path("M-31 6Q-2 -28 28 -3Q37 11 -7 12", "none", "#2956a8", 6);
  return {
    round() {
      const stormX = 109;
      const art =
        sky("#194598", "#418bea") +
        repeat(6, (i) => path(`M0 ${42 + i * 34}q91 -20 180 0t180 0`, "none", i % 2 ? "#82d8f780" : "#203eb180", 12)) +
        path("M11 46V19H38M322 19H349V46M11 170V197H38M322 197H349V170", "none", "#d6fcff", 4) +
        caption(180, 32, stage ? "Kasnije" : "Prije") +
        (stage === 0 ? at(stormX, 121, storm) : "") +
        (stage === 2
          ? `<ellipse cx="${stormX}" cy="121" rx="56" ry="32" fill="#14164433" stroke="#ffdf54" stroke-width="4" stroke-dasharray="6 7"/>`
          : "");
      if (!stage) return board(art, instructions.dark, [{ label: "Nova snimka" }]);
      if (stage === 2) return board(art, "Na tom je mjestu prije bila tamna oluja!");
      return board(art, "Gdje je bila oluja?", [
        { x: stormX, y: 121, label: "Lijevo", icon: "?" },
        { x: 251, y: 121, label: "Desno", icon: "?" },
      ]);
    },
    choose(i: number) {
      stage = stage === 1 && i === 1 ? 0 : stage + 1;
    },
  };
}

function wind() {
  let stage = 0;
  let retry = false;
  return {
    round() {
      const running = stage > 0;
      const art =
        sky("#0c245a", "#3167cf") +
        repeat(2, (i) => {
          const x = i ? 201 : 25;
          const stretched = running && i;
          const sail = path(
            stretched ? "M0 0Q35 -14 70 -3T137 -6V41Q104 55 70 42T0 48Z" : "M0 0Q26 26 63 18L53 72Q24 78 0 47Z",
            i ? "#ffcd3f" : "#75f4ef",
          );
          const flag = running ? move(sail, "0;-5;4;0", (i ? 0.46 : 1.55) * (stage === 2 ? 3 : 1), "rotate") : sail;
          return (
            at(x, 51, path("M0 0V129", "none", "#fff", 6) + oval(0, -2, 7, 7, "#ffb74d") + flag) +
            caption(x + 58, 195, i ? "Neptun" : "Zemlja") +
            (running
              ? repeat(3, (j) =>
                  move(
                    oval(0, 0, i ? 22 : 7, 2, "#b3efff"),
                    `${x + 4} ${136 + 11 * j};${x + 122} ${136 + 11 * j}`,
                    (i ? 0.45 : 1.2) * (stage === 2 ? 3 : 1) + j * 0.17,
                  ),
                )
              : "")
          );
        });
      if (stage === 3) return board(art, "Na Neptunu vjetar puše jače!");
      if (stage === 2)
        return board(
          art,
          retry ? "Pogledaj koja se zastavica više rastegnula." : "Gdje puše jači vjetar?",
          [{ label: "Zemlja" }, { label: "Neptun" }],
          1,
        );
      return board(art, stage ? "Uspori snimku da usporediš zastavice." : instructions.wind, [{ label: stage ? "Uspori" : "Pokreni" }]);
    },
    choose(i: number) {
      if (stage === 2 && i === 0) retry = true;
      else stage++;
    },
  };
}

function far() {
  let years = 0,
    previous = 0;
  return {
    round() {
      const track = (r: number) =>
        `<circle cx="126" cy="108" r="${r}" fill="none" stroke="#d3eaff88" stroke-dasharray="4 5" stroke-width="2"/>`;
      const orbit = (art: string, a: number, b: number) => glide(art, `${a} 126 108;${b} 126 108`, 1.5, "rotate");
      const art =
        space() +
        track(47) +
        track(86) +
        symbol("light", 126, 108, 58) +
        (years > 1
          ? `<circle cx="126" cy="108" r="47" fill="none" stroke="#61ddff" stroke-width="15">
          <animate attributeName="opacity" values="0;.48;.48;0" dur="1.5s" fill="freeze"/></circle>`
          : "") +
        orbit(symbol("earth", 173, 108, 32), 0, years === 1 ? -360 : 0) +
        orbit(sphere(212, 108, 17, "#247fe3"), (-previous * 360) / 165, (-years * 360) / 165) +
        caption(294, 54, "Zemlja", 17) +
        caption(294, 87, years + " ×", 26) +
        caption(294, 133, "Neptun", 17) +
        caption(294, 166, (years === 165 ? "1" : "0") + " ×", 26);
      if (years === 165) return board(art, "Jedan Neptunov krug traje oko 165 zemaljskih godina!");
      if (!years) return board(art, instructions.far, [{ label: "Pokreni" }]);
      return board(art, "Ubrzaj vrijeme dok Neptun ne završi svoj krug.", [{ label: "Ubrzaj", hold: true }]);
    },
    choose(_i: number, strength: number) {
      previous = years;
      years = years ? Math.min(165, years + 20 + Math.round(strength * 40)) : 1;
    },
  };
}

export const orbitGames = {
  sunspots,
  loop,
  light,
  spot,
  belts,
  giant,
  rings,
  hexagon,
  gas,
  faint,
  tilt,
  methane,
  dark,
  wind,
  far,
} satisfies Record<keyof typeof orbitScenes, Game>;
