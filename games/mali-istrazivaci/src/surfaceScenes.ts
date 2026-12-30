import { animate, at, ground, move, oval, path, repeat, reveal, sky, space, sparkle, sphere, symbol, trace } from "./sceneArt";

export function moon() {
  return space() + ground("#c1d0ef", "#889cd1");
}
function mars() {
  return sky("#853664", "#ffc46b") + oval(298, 52, 22, 22, "#ffe7a2") + ground("#f5965c", "#ca4f3c");
}
export function venus() {
  return sky("#ab4562", "#ffd35b") + ground("#ed9346", "#a54437");
}
export function mercury() {
  return space() + ground("#e1b695", "#a17977");
}

function impact(rays: boolean) {
  const comet = path("M-128 -144L9 -10L-7 12Z", "#ffae50") + path("M-56 -64L4 -11L-6 7Z", "#fff698") + symbol("stones", 0, 0, 40);
  const debris = repeat(12, (i) => {
    const angle = (Math.PI * (i + 0.5)) / 12;
    const dx = Math.round(Math.cos(angle) * 158);
    const dy = Math.round(-Math.sin(angle) * 122);
    return move(
      oval(0, 0, 5, 4, i % 2 ? "#fff6bf" : "#ffc352"),
      `180 145;180 145;${180 + dx * 0.6} ${145 + dy};${180 + dx} 163`,
      5,
      "translate",
      "0;.26;.42;1",
    );
  });
  const marks = rays
    ? repeat(14, (i) => {
        const angle = (2 * Math.PI * i) / 14;
        return trace(`M180 145l${158 * Math.cos(angle)} ${63 * Math.sin(angle)}`, "#fff4c4", 5, 0.27);
      })
    : "";
  return (
    move(comet, "36 -30;180 145;390 387;390 387", 5, "translate", "0;.26;.29;1") +
    marks +
    reveal(symbol("crater", 180, 143, 156), 0.24) +
    reveal(at(180, 145, sparkle, 5), 0.23, 0.31) +
    reveal(debris, 0.25, 0.6)
  );
}

function ridges(crossed: boolean) {
  return repeat(5, (i) => {
    const x = 26 + i * 59;
    return (
      trace(`M${x} 199l64 -135`, "#713435", 14, i * 0.06) +
      trace(`M${x - 4} 194l64 -135`, "#ffa559", 6, i * 0.06) +
      (crossed ? trace(`M${x} 66l64 126`, "#ffdf89", 9, 0.24 + i * 0.04) : "")
    );
  });
}

function pyramid(dome: boolean) {
  const peak = dome ? "M-168 0Q-134 -11 -109 -58H109Q137 -8 168 0Z" : "M-168 0Q-65 -32 -23 -129H23Q68 -28 168 0Z";
  const height = dome ? 58 : 129;
  const radius = dome ? 109 : 23;
  return at(
    180,
    173,
    move(
      path(peak, "#9f323a") +
        path(`M-168 0Q${dome ? -134 : -65} ${dome ? -11 : -32} ${-radius} ${-height}H0L-56 0Z`, "#f86539") +
        oval(0, -height, radius, 10, "#ffc25c") +
        oval(0, -height, radius * 0.7, 6, "#742439"),
      "1 .14;1 1;1 1;1 .14",
      5,
      "scale",
      "0;.52;.92;1",
    ),
  );
}

export function vesta() {
  return sphere(
    180,
    105,
    82,
    "#bea699",
    oval(-28, -28, 20, 16, "#956f67") + oval(36, -9, 12, 16, "#80656b") + oval(-44, 15, 10, 9, "#987473"),
  );
}

export const surfaceScenes = {
  crater: () => moon() + impact(false),
  foot: () => moon() + repeat(5, (i) => reveal(at(68 + i * 56, 137 + (i % 2) * 34, symbol("foot", 0, 0, 53), 1), 0.05 + 0.14 * i)),
  earth: () =>
    space() + move(symbol("earth", 180, 110, 171), "0 68;0 -30;0 -30;0 68", 7, "translate", "0;.55;.85;1") + ground("#bfceec", "#889cd1"),
  mare: () =>
    moon() +
    `<ellipse cx="180" cy="147" rx="120" ry="38">${animate("fill", "#ffb433;#fa632b;#595683;#474774;#ffb433", 6)}</ellipse>` +
    repeat(4, (i) => reveal(oval(112 + i * 46, 140 + 13 * (i % 2), 25, 6, "#383968"), 0.43 + i * 0.07)),
  lander: () =>
    moon() +
    symbol("lander", 180, 135, 105) +
    move(
      oval(0, 25, 11, 26, "#ffaf3c") +
        oval(0, 18, 6, 19, "#fff692") +
        path("M-31 16V-14L-14 -30H14L31 -14V16Z", "#fffbeb") +
        oval(0, -7, 14, 14, "#50648d") +
        oval(0, -7, 10, 10, "#72efee"),
      "180 77;180 77;220 -60;220 -60",
      5,
      "translate",
      "0;.25;.7;1",
    ),
  stones: () =>
    mars() +
    symbol("stones", 181, 127, 162) +
    repeat(4, (i) => move(symbol("stones", 0, 0, 25 + i * 4), `-120 ${103 + i * 26};440 ${84 + i * 26}`, 2 + i * 0.65)),
  mountain: () => mars() + pyramid(false) + reveal(trace("M40 172V43h36", "#fff798", 4, 0.3), 0.25),
  ice: () =>
    mars() +
    repeat(3, (i) => at(88 + i * 89, 177, move(symbol("ice", 0, -46, i === 1 ? 133 : 91), "1 .14;1 1;1 1;1 .14", 4 + i * 0.35, "scale"))) +
    reveal(at(200, 63, sparkle, 1.8) + at(70, 102, sparkle), 0.42),
  canyon: () =>
    mars() +
    path("M0 94H360V216H0Z", "#ffaf63") +
    at(
      180,
      0,
      move(
        path("M-31 94H21L-10 118L50 144L-55 216H-154L-24 148L-62 123Z", "#733041") +
          path("M21 94L-10 118L50 144L-55 216H-9L86 142L16 116L42 94Z", "#d15a3b"),
        ".05 1;1 1;1 1;.05 1",
        6,
        "scale",
      ),
    ),
  dunes: () =>
    mars() +
    move(symbol("dunes", 92, 121, 199) + symbol("dunes", 270, 108, 257), "-18 0;22 0;-18 0", 7) +
    repeat(8, (i) => move(oval(0, 0, 8, 2, "#ffdd8a"), `-40 ${110 + i * 8};171 ${49 + i * 9};390 ${106 + i * 7}`, 1.5 + i * 0.15)),
  rays: () => mercury() + impact(true),
  cliffs: () =>
    mercury() +
    move(path("M-42 130L42 106L140 149V222H-42Z", "#ad7255"), "-30 0;27 0;27 0;-30 0") +
    at(
      154,
      158,
      move(
        path("M0 0V-97L206 -71V58H0Z", "#8b534c") +
          path("M0 -97L65 -125L228 -80L206 -71Z", "#ffdc97") +
          path("M22 -72L24 0M63 -48L69 0M100 -50L103 -12", "none", "#bd7b56", 11),
        "1 .12;1 1;1 1;1 .12",
        5,
        "scale",
      ),
    ),
  shade: () =>
    mercury() +
    move(symbol("light", 0, 0, 72), "15 66;84 22;15 66") +
    oval(188, 155, 124, 44, "#332746") +
    symbol("ice", 194, 135, 91) +
    path("M0 172L88 60L165 168Z", "#92635e") +
    path("M0 172L88 60L60 148Z", "#e8b285") +
    reveal(at(192, 111, sparkle), 0.25),
  caloris: () =>
    mercury() +
    symbol("crater", 180, 146, 198) +
    repeat(7, (i) => reveal(symbol("peaks", 50 + i * 44, 127 - 54 * Math.sin((i * Math.PI) / 6), 66), i * 0.09)),
  dome: () => venus() + pyramid(true),
  acid: () =>
    venus() +
    repeat(3, (i) => move(symbol("acid", 77 + i * 105, 86 + (i % 2) * 21, 160), "-12 0;18 -10;-12 0", 4 + i * 0.56)) +
    repeat(8, (i) => move(oval(51 + i * 37, 110 + (i % 3) * 13, 5, 7, "#ffeb60"), "0 -15;4 13;0 -15", 1.3 + i * 0.2)),
  folds: () => venus() + ridges(true),
  heat: () =>
    venus() +
    repeat(3, (i) => move(symbol("cloud", 68 + i * 105, 38, 124), "0 0;20 2;0 0", 6)) +
    repeat(4, (i) => trace(`M${38 + i * 83} 180q-35 -144 38 -83l12 74`, "#ffdd76", 6, i * 0.09)) +
    path("M180 63V164", "none", "white", 32) +
    oval(180, 165, 30, 30, "white") +
    oval(180, 165, 21, 21, "#ef3325") +
    `<path stroke="#ef3325" stroke-width="15" d="M180 163V64" pathLength="100" stroke-dasharray="100 102">${animate("stroke-dashoffset", "95;0;0;95")}</path>`,
  basin: () => space() + vesta() + reveal(symbol("basin", 180, 156, 151), 0.19) + trace("M101 146Q180 222 259 146", "#fff39a", 4, 0.31),
  grooves: () =>
    space() +
    move(vesta(), "0 0;-4 0;4 0;0 0;0 0", 5, "translate", "0;.07;.1;.14;1") +
    repeat(4, (i) => trace(`M101 ${83 + i * 16}q68 27 157 -3`, "#775062", 6, 0.1 + i * 0.11)),
  fragments: () =>
    space() + vesta() + repeat(5, (i) => reveal(move(symbol("stones", 0, 0, 22 + i * 3), `180 100;${340 - i * 7} ${15 + i * 44}`), 0.13)),
  dawn: () =>
    space() +
    vesta() +
    move(
      path("M-68 -11H68V11H-68Z", "#3463aa", "#acefff", 3) +
        path("M-52 -10V10M-36 -10V10M52 -10V10M36 -10V10", "none", "#9fdaff") +
        oval(0, 0, 20, 18, "#ffc047") +
        oval(0, 0, 13, 13, "white") +
        oval(0, 1, 7, 7, "#204778") +
        reveal(at(0, 0, sparkle, 2.4), 0.46, 0.55),
      "-70 38;161 84;443 170",
      6,
    ),
};
