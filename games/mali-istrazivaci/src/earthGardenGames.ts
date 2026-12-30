import { glide, type Game } from "./activity";
import { at, ground, oval, path, repeat, sky, sparkle, symbol } from "./sceneArt";
import { bee, day, snow } from "./earthScenes";
import { instructions } from "./prompts";

const tree: Game = () => {
  let opened = false,
    sunlight = false,
    released = false;
  const leaf =
    path("M58 157Q50 34 245 51Q237 197 58 157Z", "#94de4c", "#178349", 6) +
    path("M28 178L221 62M98 136L86 98M131 115L119 72M158 99L151 67M97 136L141 146M133 114L171 131M164 95L196 102", "none", "#368645", 6);
  const bubble =
    oval(0, 0, 17, 17, "#c0f9ff") +
    oval(-7, -8, 4, 3, "white") +
    '<text x="0" y="6" text-anchor="middle" fill="#115789" font-size="16">O₂</text>';
  return {
    choose() {
      if (!opened) opened = true;
      else if (!sunlight) sunlight = true;
      else released = true;
    },
    round() {
      const target = opened
        ? sunlight
          ? { label: "Kisik", x: 188, y: 120, icon: "O₂" }
          : { label: "Sunce", x: 288, y: 46, icon: "☀" }
        : { label: "List", x: 151, y: 83, icon: "+" };
      const rays = repeat(3, (i) => path(`M${275 + i * 9} 67L${97 + i * 46} 98`, "none", "#fff890ab", 7));
      return {
        art:
          day() +
          ground("#98db4d", "#48b243") +
          (opened ? glide(leaf, ".55;1", 0.45, "scale") : symbol("tree", 167, 107, 199)) +
          (sunlight ? rays : "") +
          (released
            ? repeat(3, (i) => glide(bubble, `${157 + i * 22} ${136 - i * 15};${215 + i * 48} ${37 + i * 40}`, 0.7 + i * 0.23)) +
              oval(314, 162, 28, 30, "#ffdd9c") +
              path("M300 167Q314 181 327 167M299 156Q305 150 309 156M318 156Q322 150 327 156", "none", "#75364a", 3)
            : ""),
        choices: [target],
        done: released,
        prompt: released
          ? "Udahni! Stablo nam daje kisik."
          : sunlight
            ? "Pusti mjehuriće kisika!"
            : opened
              ? "Pošalji listu malo sunca!"
              : instructions.tree,
      };
    },
  };
};

const cloud: Game = () => {
  const drops = [
    [46, 65],
    [310, 51],
    [263, 148],
    [96, 146],
  ] as const;
  const remaining = [...drops];
  const drop = path("M0 -18Q-22 8 0 15Q22 8 0 -18", "#1b8adc", "#dff7fc", 3);
  let last: (typeof drops)[number] | undefined;
  return {
    choose(index) {
      last = remaining.splice(index, 1)[0];
    },
    round() {
      const done = remaining.length === 0;
      const rain = repeat(7, (i) =>
        glide(at(0, 0, drop, 0.5), `${120 + i * 20} 64;${120 + i * 20} 64;${120 + i * 20} 182`, 0.72 + i * 0.09),
      );
      return {
        art:
          sky("#216ec9", "#8ce4ff") +
          ground("#8eda5d", "#498746") +
          symbol("cloud", 180, 58, 172 - remaining.length * 22) +
          remaining.map(([x, y]) => at(x, y, drop, 1.8)).join("") +
          (last ? glide(drop, `${last[0]} ${last[1]};180 60`, 0.46) : "") +
          (done ? rain : "") +
          at(180, 204, glide(symbol("flowers", 0, -46, 92), done ? ".36;.36;1" : ".36;.36", 1.3, "scale")),
        choices: remaining.map(([x, y], i) => ({ label: "Kap " + (i + 1), x, y, icon: "+" })),
        done,
        prompt: done ? "Kiša je zalila cvijet!" : instructions.cloud,
      };
    },
  };
};

function explorer(warm: boolean) {
  return (
    path("M-12 26V58M12 26V58", "none", "#315396", 14) +
    path("M-24 0Q-43 6 -41 26M24 0Q43 6 41 26", "none", "#fcbd7b", 10) +
    path("M-26 35L-25 -9Q0 -25 25 -9L26 35Z", warm ? "#fa6645" : "#ffe356") +
    oval(0, -29, 27, 27, "#ffd49f") +
    oval(-10, -30, 3, 4, "#352958") +
    oval(10, -30, 3, 4, "#352958") +
    path("M-7 -20Q0 -14 7 -20", "none", "#352958", 3) +
    (warm
      ? path("M-29 -38Q-23 -81 18 -59L31 -38Z", "#eb4659") + oval(-2, -66, 8, 8, "white") + path("M-25 1H24M14 3V20", "none", "#fed057", 10)
      : path("M-30 -44Q0 -69 27 -47L35 -38L-33 -38Z", "#ca6042"))
  );
}

const peaks: Game = () => {
  let stage = 0,
    wrong = false;
  return {
    choose(index) {
      wrong = index !== stage;
      if (!wrong) stage++;
    },
    round() {
      const upper = stage > 0;
      const warm = stage === 2 || (stage === 0 && wrong);
      return {
        art:
          day() +
          (upper ? symbol("peaks", 130, 109, 245) + snow() : ground("#87c843", "#469842") + symbol("tree", 66, 124, 138)) +
          path("M0 85L360 0", "none", "#394b68", 5) +
          (stage === 1
            ? glide(
                path("M0 0V30", "none", "#294571", 5) +
                  path("M-27 30H27V73H-27Z", "#ff7834", "#8d4358", 3) +
                  path("M-21 36H21V53H-21Z", "#b7eaff"),
                "-35 94;99 62",
                1.2,
              )
            : "") +
          at(203, 109, explorer(warm), 1.2) +
          path("M312 70V164", "none", "white", 22) +
          oval(312, 164, 18, 18, "white") +
          path(`M312 ${upper ? 136 : 76}V164`, "none", "#f24d39", 12) +
          oval(312, 164, 13, 13, "#f24d39"),
        choices: [{ label: "Majica" }, { label: "Jakna" }],
        hint: upper ? 1 : 0,
        done: stage === 2,
        prompt:
          stage === 2
            ? "Jakna nas grije i na snijegu!"
            : upper
              ? "Na vrhu je snijeg. Što će nas ugrijati?"
              : "U dolini je vruće. Što ćemo odjenuti?",
      };
    },
  };
};

const flowers: Game = () => {
  const centers = [64, 180, 296];
  let x = 180,
    y = 37,
    fromX = x,
    fromY = y;
  const visited = new Set<number>();
  const remaining = [...centers];
  return {
    choose(index) {
      fromX = x;
      fromY = y;
      x = remaining.splice(index, 1)[0]!;
      y = 96;
      visited.add(x);
    },
    round() {
      const done = remaining.length === 0;
      const pollen = repeat(4, (i) => oval(-14 + i * 7, 16 - (i % 2) * 4, 4, 4, "#ffda37"));
      const seed = oval(0, 0, 4, 7, "#984225");
      return {
        art:
          day() +
          ground("#87cd48", "#4b9d41") +
          centers
            .map(
              (cx) =>
                symbol("flowers", cx, 147, 111) +
                (visited.has(cx) ? at(cx, 131, pollen) + at(cx + 37, 87, sparkle) : "") +
                (done ? at(cx, 136, glide(at(-9, 0, seed) + at(0, -4, seed) + at(9, 0, seed), ".01;.01;1", 1.25, "scale")) : ""),
            )
            .join("") +
          glide(bee() + (visited.size ? pollen : ""), `${fromX} ${fromY};${(fromX + x) / 2} 36;${x} ${y}`),
        choices: remaining.map((cx) => ({ x: cx, y: 137, icon: "+", label: "Cvijet " + (centers.indexOf(cx) + 1) })),
        done,
        prompt: done
          ? "Pelud je stigla! S vremenom nastanu sjemenke."
          : visited.size
            ? "Ponesi pelud do drugog cvijeta!"
            : instructions.flowers,
      };
    },
  };
};

export const gardenGames = { tree, cloud, peaks, flowers };
