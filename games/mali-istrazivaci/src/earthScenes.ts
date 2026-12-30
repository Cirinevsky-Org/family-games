import earthUrl from "../assets/earth.webp";
import { at, ground, move, oval, path, repeat, reveal, sky, sparkle, symbol, trace } from "./sceneArt";

export function day() {
  return (
    sky("#258be3", "#9ffafa") +
    oval(286, 45, 24, 24, "#ffdf67") +
    move(symbol("cloud", 62, 42, 76) + symbol("cloud", 210, 33, 45), "-26 0;27 0;-26 0", 9)
  );
}

function waves() {
  return repeat(3, (i) =>
    move(
      path(
        `M-112 ${133 + i * 31}q28 -20 56 0t56 0t56 0t56 0t56 0t56 0t56 0t56 0t56 0t56 0V230H-112Z`,
        ["#13c8dc", "#108ede", "#2054af"][i]!,
        "#cafbff",
        5,
      ),
      i % 2 ? "-106 0;6 0" : "6 0;-106 0",
      3 + i * 0.5,
    ),
  );
}

export function map(longitude: number, latitude: number, scale: number) {
  return `<image href="${earthUrl}" width="${360 * scale}" height="${180 * scale}" x="${180 - (180 + longitude) * scale}" y="${108 - (90 - latitude) * scale}"/>`;
}

export function pin(x: number, y: number) {
  return at(x, y, move(oval(0, 0, 10, 10, "#fff9"), "1;2.2;1", 2, "scale") + oval(0, 0, 10, 10, "#142b57") + oval(0, 0, 6, 6, "#ffdf42"));
}

export function bee() {
  return (
    move(oval(-8, -12, 9, 13, "#fff9") + oval(8, -12, 9, 14, "#fff9"), "1 1;1 .65;1 1", 0.32, "scale") +
    oval(0, 0, 19, 13, "#ffce32") +
    path("M-8 -10V10M2 -10V10", "none", "#442f47", 6) +
    oval(12, -2, 2.4, 3, "#150f37") +
    oval(-4, 12, 4, 4, "#ffe141")
  );
}

export function snow() {
  return repeat(15, (i) => move(oval((i * 71) % 360, 0, 3, 3, "white"), "0 -5;16 215", 1.3 + i * 0.26));
}

const trees = () => repeat(6, (i) => symbol("tree", 27 + i * 61, 96 + (i % 2) * 37, 93));

export function kangaroo() {
  return (
    path(
      "M-17 1Q-41 19 -88 22Q-42 31 -14 15L-6 28H28Q25 19 8 19L6 3L22 -19L34 -10L39 -14L23 -32L32 -44Q57 -41 53 -55L33 -62Q23 -90 15 -85L20 -60Q-8 -35 -17 1Z",
      "#bb552c",
    ) +
    oval(-6, 0, 20, 19, "#ee9040") +
    oval(32, -55, 3, 3, "#301c33") +
    oval(51, -52, 4, 4, "#482536")
  );
}

export function bear() {
  return (
    oval(-12, 0, 67, 37, "#fffef2") +
    repeat(4, (i) => move(oval(-60 + i * 26, 23, 11, 26, i % 2 ? "#fffef2" : "#c7eafa"), i % 2 ? "-6 0;6 0;-6 0" : "6 0;-6 0;6 0", 1.2)) +
    oval(39, -34, 11, 11, "#e4f7ff") +
    oval(49, -15, 28, 25, "white") +
    oval(70, -7, 19, 12, "#fffef2") +
    oval(56, -18, 3, 3, "#132944") +
    oval(83, -10, 7, 5, "#132944")
  );
}

export const earthScenes = {
  europe: () =>
    map(13, 44, 13) + trace("M103 89L145 90L161 135L224 166L214 182L202 169L180 192L169 180L177 167L133 135Z", "#fff977", 5) + pin(213, 86),
  africa: () =>
    day() + symbol("dunes", 94, 123, 238) + symbol("dunes", 259, 134, 228) + move(symbol("wind", 0, 0, 79), "-44 96;195 66;411 105", 5),
  asia: () => map(94, 38, 2) + trace("M62 105Q137 30 277 87M77 128L174 163L244 138", "#ffef75", 7) + pin(188, 90),
  northAmerica: () => day() + ground("#c6f4ff", "#76cffa") + move(bear(), "58 116;183 116;300 116;445 116", 8),
  southAmerica: () =>
    sky("#5cc99c", "#128260") +
    trees() +
    trace("M-12 94C101 28 56 202 175 133S224 103 374 51", "#67dafd", 29) +
    repeat(4, (i) => symbol("tree", 40 + i * 94, 176 + (i % 2) * 23, 86)),
  australia: () => day() + ground("#ffca66", "#d47938") + move(kangaroo(), "-57 139;39 87;105 139;187 87;267 139;357 87;459 139", 4),
  antarctica: () =>
    day() +
    ground("#d2f3ff", "#98d8ec") +
    symbol("ice", 67, 133, 90) +
    symbol("ice", 311, 128, 116) +
    path("M175 168V29", "none", "#234671", 7) +
    move(path("M178 30Q212 46 258 26V80Q219 94 178 79Z", "#ff4d59") + at(208, 58, sparkle, 1.3), "1;.79 1;1", 2, "scale") +
    snow(),
  atlantic: () =>
    map(-37, 39, 2.1) +
    trace("M276 85Q189 22 85 109", "#fff581", 5) +
    pin(276, 85) +
    pin(85, 109) +
    move(
      path("M-27 0L-16 -6L-2 -7L12 -26L20 -26L13 -6L26 -4L30 -12H34V12H30L26 4L13 6L20 26L12 26L-2 7L-16 6Z", "white", "#244279"),
      "276 85;229 61;183 59;137 74;85 109;85 109",
      5,
    ),
  pacific: () =>
    day() +
    move(
      oval(0, 0, 64, 33, "#245999") +
        path("M-49 3Q-69 -20 -84 -17Q-79 14 -62 12Q-85 25 -78 32Q-55 27 -49 3", "#245999") +
        oval(32, -5, 4, 4, "white") +
        path("M32 9Q48 17 58 2", "none", "#b0ecff", 4) +
        reveal(path("M12 -29Q10 -74 -26 -54M12 -29Q25 -78 46 -54", "none", "#ddffff", 6), 0.25, 0.68),
      "34 169;178 100;310 161",
    ) +
    waves(),
  indian: () =>
    map(78, -9, 2.1) +
    pin(93, 103) +
    pin(292, 143) +
    move(
      path("M-26 0H26L15 15H-18Z", "#fc5546") + path("M0 -36V-3H-25Z", "white") + path("M4 -24V-3H22Z", "#ffdf43"),
      "105 125;183 164;264 149",
      8,
    ),
  arctic: () =>
    sky("#39cfed", "#123e90") +
    move(symbol("ice", 99, 36, 140) + symbol("ice", 238, 32, 175), "-7 2;7 -5;-7 2") +
    move(
      oval(0, 0, 27, 15, "#ffbb34") + path("M-14 0L-40 -16V16Z", "#ff8133") + oval(14, -3, 3, 3, "#132851"),
      "-32 155;180 125;401 171",
      6,
    ) +
    repeat(5, (i) => move(oval(76 + i * 50, 0, 5, 5, "#dffaffaa"), "0 224;8 70", 2 + i * 0.45)),
  southern: () =>
    day() +
    symbol("ice", 180, 97, 163) +
    move(symbol("ice", 64, 146, 78) + symbol("ice", 304, 139, 92), "0 6;-7 -8;0 6") +
    waves() +
    snow(),
  water: () => day() + move(symbol("earth", 180, 107, 208), "0 180 107;32 180 107;0 180 107", 8, "rotate") + waves(),
  tree: () =>
    day() +
    ground("#94df50", "#49ad4a") +
    at(180, 192, move(symbol("tree", 0, -83, 177), ".18;1;1;1;.18", 7, "scale")) +
    repeat(3, (i) =>
      reveal(move(`<text fill="white" font-size="24">O₂</text>`, `${105 + i * 58} 113;${61 + i * 106} 22`), 0.35 + i * 0.09),
    ),
  cloud: () =>
    sky("#208ddf", "#90f3fa") +
    move(symbol("cloud", 180, 89, 231), "-13 0;13 -6;-13 0", 6) +
    repeat(7, (i) =>
      move(
        path("M0 -13Q-18 10 0 11Q18 10 0 -13", "#2387da", "#dffbff", 3),
        `${92 + i * 29} 99;${94 + i * 29} 129;${92 + i * 29} 99`,
        2 + i * 0.4,
      ),
    ),
  peaks: () => day() + symbol("peaks", 175, 107, 232) + snow() + move(symbol("cloud", 270, 145, 121), "63 0;-254 0;63 0", 12),
  flowers: () =>
    day() +
    ground("#98db4d", "#48b243") +
    repeat(3, (i) => symbol("flowers", 66 + i * 114, 141, 108)) +
    move(bee(), "66 85;66 85;120 44;180 85;180 85;232 45;294 85;294 85", 5) +
    repeat(3, (i) => reveal(at(82 + i * 114, 94, sparkle, 1.25), 0.11 + i * 0.32)),
};
