import { animate, at, move, oval, path, repeat, reveal, sky, space, sparkle, sphere, symbol, trace } from "./sceneArt";

export function sun() {
  return (
    sky("#490f46", "#e44120", true) +
    oval(180, 309, 212, 212, "#ff8822") +
    oval(180, 335, 220, 220, "#ffbf21") +
    repeat(7, (i) => move(oval(26 + i * 53, 170 + (i % 2) * 34, 18, 8, "#ffef714d"), "-16 0;17 3;-16 0", 2 + i * 0.55))
  );
}

function storm(dark: boolean) {
  const bg = dark ? "#2460b9" : "#c56046";
  const cloud = dark ? "#63c6fb" : "#ffc485";
  const whirl = dark ? "#152776" : "#cf301d";
  return (
    sky(bg, cloud) +
    repeat(5, (i) =>
      move(
        path(`M-180 ${11 + i * 47}q70 29 139 0t139 0t139 0t139 0t139 0`, "none", i % 2 ? bg : cloud, 24),
        i % 2 ? "-110 0;85 0" : "85 0;-110 0",
        6,
      ),
    ) +
    at(
      180,
      107,
      `<g>${dark ? animate("opacity", "0;1;1;1;0", 6) : ""}
    ${oval(0, 0, 124, 69, cloud)}${oval(0, 0, 113, 60, whirl)}
    <g transform="scale(1 .52)">${move(
      path("M-99 0C-97 -109 90 -125 95 -4S-67 104 -67 10S51 -59 47 -1S-17 42 -17 0", "none", dark ? "#488de2" : "#ff8b49", 14) +
        oval(-53, -49, 10, 10, "#fff2bb"),
      "0;360",
      3,
      "rotate",
    )}</g></g>`,
    )
  );
}

function ringed(faint: boolean) {
  const ring = faint ? "#7691af" : "#fff3c6";
  const arc = (front: boolean) =>
    repeat(faint ? 2 : 3, (i) => {
      const r = 109 + i * 18;
      return path(`M${-r} 0A${r} ${r * 0.26} 0 0 ${Number(!front)} ${r} 0`, "none", ring, faint ? 2 : 11);
    });
  const orbit = repeat(9, (i) =>
    move(
      oval(0, 0, 4 + (i % 3), 4, i % 2 ? "#acebff" : "white"),
      `${-139 + i * 25} ${13 + (i % 2) * 9};${-45 + i * 22} ${31 - (i % 3) * 8};${-139 + i * 25} ${13 + (i % 2) * 9}`,
      5,
    ),
  );
  return (
    space() +
    at(
      180,
      108,
      move(
        arc(false) +
          sphere(
            0,
            0,
            68,
            faint ? "#61dbe4" : "#e6a453",
            path("M-65 -13Q0 -30 65 -13M-51 -41Q0 -56 51 -41", "none", faint ? "#94f0f9" : "#ffd58b", 9),
          ) +
          arc(true) +
          (faint ? reveal(arc(true), 0.26, 0.55) : orbit),
        faint ? "-26;-39;-26" : "-15;-24;-15",
        7,
        "rotate",
      ),
    )
  );
}

function gas(color: string) {
  return repeat(16, (i) =>
    move(
      oval(44 + (i % 6) * 53, 51 + Math.floor(i / 6) * 54, 12, 12, color),
      `0 0;${i % 2 ? 17 : -19} ${i % 3 ? 22 : -18};0 0`,
      1.5 + i * 0.23,
    ),
  );
}

function hexagon() {
  const points = [
    [-79, 0],
    [-40, -69],
    [40, -69],
    [79, 0],
    [40, 69],
    [-40, 69],
  ];
  const sides = repeat(6, (i) => {
    const [x, y] = points[i]!;
    const [u, v] = points[(i + 1) % 6]!;
    return reveal(
      path(`M${x} ${y}L${u} ${v}`, "none", "#fff3a7", 8) +
        oval(x!, y!, 7, 7, "#ffad41") +
        `<text x="${(x! + u!) * 0.7}" y="${(y! + v!) * 0.69 + 7}" font-size="21" fill="white" text-anchor="middle">${i + 1}</text>`,
      0.03 + i * 0.14,
    );
  });
  return (
    sky("#17396a", "#168b9c") +
    at(
      180,
      108,
      path("M-79 0L-40 -69H40L79 0L40 69H-40Z", "#1c537c", "#61c2cc", 10) + sides + move(symbol("wind", 0, 0, 79), "0;360", 5, "rotate"),
    )
  );
}

export const orbitScenes = {
  sunspots: () =>
    sun() +
    move(symbol("sunspots", 180, 108, 203), "0 180 108;45 180 108;0 180 108", 8, "rotate") +
    reveal(oval(151, 75, 8, 7, "#873410") + oval(142, 83, 4, 4, "#873410"), 0.23),
  loop: () =>
    sun() +
    repeat(3, (i) =>
      trace(`M${53 + 24 * i} 166 C40 ${-33 + i * 31} 320 ${-33 + i * 31} ${307 - i * 24} 166`, i % 2 ? "#fff297" : "#ff8728", 14, 0.08 * i),
    ) +
    symbol("earth", 180, 129, 48),
  light: () =>
    space() +
    symbol("light", 63, 107, 124) +
    symbol("earth", 303, 108, 93) +
    repeat(3, (i) => trace(`M109 ${84 + i * 22}H268`, "#ffef83", 6, 0.08 + i * 0.1)) +
    move(at(0, 0, sparkle, 1.8), "106 106;274 106;274 106", 5, "translate", "0;.6;1") +
    reveal(`<text x="180" y="185" text-anchor="middle" fill="#ffef83" font-size="25">8 min</text>`, 0.51),
  spot: () => storm(false),
  dark: () => storm(true),
  belts: () =>
    sky("#ffe1a0", "#f79462") +
    repeat(5, (i) =>
      move(
        path(`M-200 ${i * 47 + 11}l700 0`, "none", i % 2 ? "#ac4e31" : "#fdf2d4", 24) +
          repeat(5, (j) =>
            at(
              j * 112 - 45,
              i * 47 + 11,
              path(i % 2 ? "M-16 0H16M3 -8L16 0L3 8" : "M16 0H-16M-3 -8L-16 0L-3 8", "none", i % 2 ? "#ffdb98" : "#c37943", 5),
            ),
          ),
        i % 2 ? "-112 0;0 0" : "0 0;-112 0",
        2 + i * 0.25,
      ),
    ),
  giant: () =>
    space() +
    symbol("earth", 53, 110, 24) +
    at(
      218,
      108,
      move(
        sphere(
          0,
          0,
          98,
          "#ffc58c",
          path("M-92 -18Q0 3 92 -18M-85 36Q0 55 85 36M-70 -55Q0 -40 70 -55", "none", "#c77141", 19) + symbol("spot", 37, 33, 59),
        ),
        ".15;1;1;1;.15",
        7,
        "scale",
      ),
    ),
  rings: () => ringed(false),
  faint: () => ringed(true),
  hexagon,
  gas: () => sky("#8f4c51", "#f19748") + gas("#ffe291") + move(symbol("gas", 164, 85, 186), "0 17;34 -10;0 17", 6),
  tilt: () =>
    space() +
    at(
      180,
      108,
      move(
        path("M0 -155V155", "none", "#b6fffa", 4) +
          sphere(0, 0, 83, "#43cada", path("M-69 -38Q0 -18 69 -38M-77 -4Q0 19 77 -4M-62 40Q0 58 62 40", "none", "#97f3ed", 10)) +
          oval(0, -84, 10, 10, "#ffd04d"),
        "0;98;98;0",
        7,
        "rotate",
        "0;.45;.9;1",
      ),
    ),
  methane: () =>
    space() +
    sphere(250, 108, 81, "#41d5da") +
    symbol("light", 50, 107, 83) +
    trace("M82 100L198 85", "#ff664c", 7) +
    trace("M82 107L188 107L107 41", "#48fb9e", 7, 0.16) +
    trace("M82 114L191 125L102 182", "#53bcff", 7, 0.23),
  wind: () =>
    sky("#0d215f", "#3773e3") +
    repeat(10, (i) => move(oval(0, 14 + i * 21, 60, 4, i % 2 ? "#7edaf9" : "#3156b1"), "-75 0;435 0", 0.78 + i * 0.16)) +
    move(symbol("wind", 180, 106, 168), "-25 0;19 0;-25 0", 3),
  far: () =>
    space() +
    oval(180, 108, 84, 84, "#ffffff15") +
    `<circle cx="180" cy="108" r="84" fill="none" stroke="#92b9f1" stroke-dasharray="4 7" stroke-width="2"/>` +
    symbol("light", 180, 108, 88) +
    move(sphere(264, 108, 21, "#328af1"), "0 180 108;360 180 108", 9, "rotate"),
};
