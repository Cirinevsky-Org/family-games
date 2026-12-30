import { glide, type Choice, type Game } from "./activity";
import { rover } from "./art";
import { at, ground, oval, path, repeat, sky, space, sparkle, sphere, symbol } from "./sceneArt";
import { mercury, moon, venus, vesta, type surfaceScenes } from "./surfaceScenes";

function buttons(...labels: string[]): Choice[] {
  return labels.map((label) => ({ label }));
}

function pop(art: string, x: number, y: number, delay = 0) {
  return at(x, y, glide(art, "0;0;1.12;1", delay + 0.6, "scale"));
}

function impact(x: number, y: number, size: number) {
  const stone = path("M-78 -114L-7 6L9 -6Z", "#ff9c4a") + symbol("stones", 0, 0, size * 0.35);
  const debris = repeat(8, (i) => {
    const a = (Math.PI * (i + 0.5)) / 8;
    const dx = Math.cos(a) * size * 0.65;
    return glide(oval(0, 0, 3.8, 3, "#ffe777"), `0 0;0 0;${dx * 0.65} ${-Math.sin(a) * size * 0.75};${dx} 14`, 1.6);
  });
  return at(
    x,
    y,
    `<g><animate attributeName="opacity" values="1;1;0;0" dur="1s" fill="freeze"/>${glide(stone, "-135 -205;-32 -48;0 0;0 0", 0.76)}</g>` +
      glide(symbol("crater", 0, 0, size), "0;0;1.1;1", 1.25, "scale") +
      `<g><animate attributeName="opacity" values="0;0;1;0" dur="1.6s" fill="freeze"/>${debris}</g>`,
  );
}

const crater: Game = () => {
  const sites = [64, 180, 296];
  const small = 58,
    large = 108;
  let firstSize = 0;
  let firstX = 0;
  let secondX = 0;
  return {
    round() {
      const targets = sites.filter((x) => x !== firstX);
      const size = firstX ? (firstSize === small ? large : small) : firstSize;
      let art = moon();
      if (!firstSize) {
        art += symbol("stones", 102, 65, 41) + symbol("stones", 255, 65, 77);
        return { art, prompt: "Odaberi kamen za prvi krater.", choices: buttons("Mali", "Veliki") };
      }
      if (firstX) art += secondX ? symbol("crater", firstX, 156, firstSize) : impact(firstX, 156, firstSize);
      if (secondX) return { art: art + impact(secondX, 156, size), prompt: "Veći kamen ostavio je veći krater!", choices: [], done: true };
      const choices = targets.map((x, i) => ({ x, y: 156, label: "Mjesto " + (i + 1), icon: "◎" }));
      return {
        art: art + symbol("stones", 180, 60, size * 0.67),
        prompt: firstX ? "A gdje će pasti drugi kamen?" : "Kamo će kamen pasti?",
        choices,
      };
    },
    choose(i) {
      if (!firstSize) firstSize = i ? large : small;
      else if (!firstX) firstX = sites[i]!;
      else secondX = sites.filter((x) => x !== firstX)[i]!;
    },
  };
};

function astronaut() {
  return (
    path("M-9 -24V-6H-15M8 -24V-6H15M-13 -34L-25 -25M14 -35L25 -45", "none", "#f4fcff", 10) +
    path("M-17 -41H16V-18H-17Z", "#e8f4ff", "#6b89ad", 3) +
    path("M-10 -25H10", "none", "#ef7548", 5) +
    oval(0, -53, 22, 21, "white") +
    oval(3, -53, 18, 14, "#234370") +
    path("M-7 -55Q-4 -61 6 -61", "none", "#75eafa", 4)
  );
}

const foot: Game = () => {
  const steps = [36, 79, 122, 238, 281, 324];
  const trail = [36];
  let step = 0;
  return {
    round() {
      const x = steps[step]!;
      const done = step === steps.length - 1;
      const prints = repeat(trail.length - 1, (j) => symbol("foot", trail[j]!, 153 + (j % 2) * 22, 29));
      const previous = trail.at(-2) ?? x;
      const jumped = x - previous > 45;
      const arc = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return `${previous + (x - previous) * t} ${162 - 4 * t * (1 - t) * (jumped ? 76 : 8)}`;
      });
      const body = step ? glide(astronaut(), arc.join(";"), jumped ? 1.12 : 0.45) : at(x, 162, astronaut());
      const art = moon() + symbol("stones", 180, 142, 67) + prints + body;
      return {
        art,
        prompt: done ? "Vidiš li prazninu u tragovima?" : step === 2 ? "Preskoči stijenu!" : "Ostavi tragove u prašini.",
        choices: done ? [] : step === 2 ? buttons("Skoči") : step === 0 || step === 3 ? buttons("Korak", "Skok") : buttons("Korak"),
        done,
      };
    },
    choose(i) {
      step += 1 + i;
      trail.push(steps[step]!);
    },
  };
};

const earth: Game = () => {
  let frame = 1;
  let previous = frame;
  let photo = false;
  return {
    round() {
      const x = 86 + 94 * frame;
      const planet = glide(symbol("earth", 0, 0, 117), `${86 + 94 * previous} 80;${x} 80`, 0.4);
      const ridges = path("M0 97L70 133L128 100L259 146L324 88L360 129V216H0Z", "#8396c1");
      const border = photo
        ? path("M0 0H360V216H0ZM12 12V187H348V12Z", "#fff7d9") + oval(180, 201, 10, 10, "#f7b041") + at(180, 201, sparkle, 0.84)
        : path("M20 53V19H55M306 19H341V53M341 163V197H306M55 197H20V163", "none", "#e9fcff", 4);
      const shutter = photo
        ? '<rect width="360" height="216" fill="#19264c"><animate attributeName="opacity" values=".9;0" dur=".35s" fill="freeze"/></rect>'
        : "";
      const art = space() + planet + ridges + ground("#cbdef4", "#98b4da") + border + shutter;
      return {
        art,
        prompt: photo ? "Tvoja razglednica s Mjeseca!" : "Namjesti Zemlju u kadru pa snimi fotografiju.",
        choices: photo ? [] : buttons("←", "Snimi", "→"),
        hint: 1,
        done: photo,
      };
    },
    choose(i) {
      previous = frame;
      photo = i === 1;
      frame = (frame + i + 2) % 3;
    },
  };
};

const mare: Game = () => {
  const stages = ["#fff189", "#ff9c25", "#bd4239", "#674d69", "#363755"];
  let time = 0,
    previous = 0;
  return {
    round() {
      const done = time === 4;
      const fissures = repeat(5, (i) => path(`M${76 + i * 47} 131l-9 13 13 14 -7 13`, "none", stages[Math.max(0, time - 1)]!, 4));
      const art =
        moon() +
        oval(180, 150, 149, 48, "#787990") +
        `<ellipse cx="180" cy="147" rx="141" ry="42"><animate attributeName="fill" values="${stages[previous]};${stages[time]}" dur=".8s" fill="freeze"/></ellipse>` +
        fissures +
        repeat(5, (i) => oval(112 + i * 34, 66, 10, 10, i <= time ? "#ffe086" : "#6475ab"));
      return {
        art,
        prompt: done ? "Lava se ohladila u tamnu ravnicu." : "Ubrzaj vrijeme ili ga vrati unatrag.",
        choices: done ? [] : [{ label: "Naprijed ▶", hold: true }, ...(time ? buttons("◀ Natrag") : [])],
        done,
      };
    },
    choose(i, power) {
      previous = time;
      time = i ? time - 1 : Math.min(time + 1 + Math.round(power), 4);
    },
  };
};

const lander: Game = () => {
  let boarded = false,
    launched = false,
    legs = false;
  return {
    round() {
      const cabin =
        path("M-39 18V-14L-17 -39H17L39 -14V18Z", "#fff2c7", "#966335", 3) +
        oval(0, -11, 19, 17, "#35527b") +
        oval(0, -12, 14, 12, "#3dd3ef");
      const flame = path("M-13 18L0 61L13 18Z", "#ff8a24") + path("M-8 18L0 43L8 18Z", "#fff297");
      const countdown = repeat(
        3,
        (i) =>
          `<text x="74" y="95" font-size="54" text-anchor="middle" fill="#ffdd61" opacity="0"><animate attributeName="opacity" values="1;1;0" begin="${i * 0.6}s" dur=".6s" fill="freeze"/>${3 - i}</text>`,
      );
      const art =
        moon() +
        symbol("lander", 180, 132, 126) +
        symbol("foot", 89, 176, 26) +
        symbol("foot", 114, 188, 23) +
        (launched ? countdown + glide(flame + cabin, "180 72;180 72;180 72;180 72;184 46;206 -68", 3) : at(180, 72, cabin));
      return {
        art,
        prompt: launched
          ? "Donji dio ostao je na Mjesecu."
          : boarded
            ? "Svi su unutra. Pokreni odbrojavanje!"
            : legs
              ? "Noge ostaju na tlu. Gdje je kabina?"
              : "U kojem dijelu putuju astronauti?",
        choices: launched ? [] : boarded ? buttons("Poleti!") : buttons("Gornji", "Donji"),
        done: launched,
      };
    },
    choose(i) {
      if (boarded) launched = true;
      else if (i === 0) boarded = true;
      else legs = true;
    },
  };
};

const rays: Game = () => {
  const sites = [75, 180, 285];
  const x = sites[2]!;
  let found = false;
  return {
    round() {
      const spokes = repeat(14, (i) => {
        const angle = (i * Math.PI) / 7;
        return path(`M0 0L${Math.cos(angle) * 170} ${Math.sin(angle) * 89}`, "none", i % 2 ? "#fff0bb" : "#eedcb7", 4);
      });
      const art =
        sky("#c8946e", "#896365") +
        symbol("crater", 280, 55, 61) +
        symbol("crater", 71, 176, 86) +
        at(x, 106, found ? glide(spokes, "0;0;1", 1.3, "scale") : spokes) +
        (found ? impact(x, 106, 99) : sites.map((pos) => symbol("crater", pos, 106, 65)).join(""));
      const choices = sites.map((x, i) => ({ x, y: 106, label: "Krater " + (i + 1), icon: "?" }));
      return {
        art,
        prompt: found
          ? "Kamenje se rasulo u svim smjerovima."
          : sites.length === 3
            ? "Prati zrake. Gdje je nastao krater?"
            : "Gdje se sastaju sve crte?",
        choices: found ? [] : choices,
        hint: found ? 0 : sites.indexOf(x),
        done: found,
      };
    },
    choose(i) {
      found = sites[i] === x;
      if (!found) sites.splice(i, 1);
    },
  };
};

function thermometer(level: number) {
  return (
    path("M321 38V151", "none", "#fff3d4", 24) +
    oval(321, 155, 21, 21, "#fff3d4") +
    path(`M321 154V${149 - level * 110}`, "none", "#f4422d", 12) +
    oval(321, 155, 14, 14, "#f4422d")
  );
}

const cliffs: Game = () => {
  let level = 0,
    previous = 0;
  const car = at(64, 123, rover.slice(rover.indexOf(">") + 1, -6), 0.48);
  return {
    round() {
      const height = level * 27;
      const up = previous * 27;
      const ledge =
        path("M0 54V0H201V140H-20Z", "#a86552") +
        path("M0 0L35 -31H201V0Z", "#fed799") +
        repeat(5, (i) => path(`M${18 + i * 39} 6l-7 58`, "none", "#80423a", 10));
      const art =
        mercury() +
        path("M0 157H360V216H0Z", "#d89160") +
        car +
        glide(ledge, `${204 - up * 0.5} ${157 - up};${204 - height * 0.5} ${157 - height}`) +
        thermometer(1 - level / 3) +
        path("M53 182H130L117 171M130 182L117 193M272 182H201L214 171M201 182L214 193", "none", "#fff3a2", 6);
      return {
        art,
        prompt: level === 3 ? "Tlo se skupilo. Ispred rovera je litica!" : "Ohladi Merkur i prati tlo ispred rovera.",
        choices: level === 3 ? [] : [{ label: "Ohladi", hold: true }],
        done: level === 3,
      };
    },
    choose(_, power) {
      previous = level;
      level = Math.min(3, level + 1 + Math.round(power));
    },
  };
};

const shade: Game = () => {
  let side = 0;
  let previous = 0;
  let searching = false;
  let beam = -1;
  const spots = [77, 180, 283];
  return {
    round() {
      const done = beam === 1;
      const art =
        mercury() +
        glide(symbol("light", 0, 0, 66), `${46 + previous * 268} 54;${46 + side * 268} 54`, 1.15) +
        oval(180, 157, 166, 45, "#825249") +
        oval(180, 147, 111, 35, "#342947") +
        repeat(
          2,
          (i) =>
            `<g><animate attributeName="opacity" values="${Number(i !== previous)};${Number(i !== side)}" dur="1.15s" fill="freeze"/>${oval(spots[i * 2]!, 150, 54, 30, "#ffcf81")}</g>`,
        ) +
        path("M0 166L29 90L72 143L45 173ZM360 166L331 90L288 143L315 173Z", "#ad7453") +
        (beam < 0 ? "" : path(`M180 11L${spots[beam]! - 38} 143h76Z`, "#ffffbc70")) +
        (done ? pop(symbol("ice", 0, 0, 76) + at(9, -24, sparkle), 180, 142) : "");
      const targets = spots.map((x, i) => ({ x, y: 145, icon: "?", label: "Pogledaj " + (i + 1) }));
      if (!searching) return { art, prompt: "Premjesti Sunce na drugu stranu kratera.", choices: buttons("Pomakni") };
      return {
        art,
        prompt: done ? "Led se skriva u vječnoj sjeni." : "Gdje je uvijek bilo tamno? Osvijetli to mjesto!",
        choices: done ? [] : targets,
        hint: 1,
        done,
      };
    },
    choose(i) {
      previous = side;
      if (!searching) {
        side = 1;
        searching = true;
      } else beam = i;
    },
  };
};

const caloris: Game = () => {
  const signals = [0, 1, 2];
  let last = -1;
  const pos = (i: number) => [180 + Math.cos((i * Math.PI) / 6) * 138, 110 + Math.sin((i * Math.PI) / 6) * 75] as const;
  return {
    round() {
      const done = !signals.length;
      const art =
        sky("#523946", "#ebae77") +
        symbol("crater", 180, 107, 208) +
        repeat(12, (i) => {
          const sector = Math.floor(i / 4);
          const [x, y] = pos(i);
          const mountain = path("M-29 17L-8 -9L-3 -2L8 -21L28 17Z", "#e4a77b") + path("M-3 -2L8 -21L6 5L-9 17H-17Z", "#ffe3ac");
          if (signals.includes(sector)) return oval(x, y, 18, 8, "#3d244e77");
          return sector === last ? pop(mountain, x, y, 0.25) : at(x, y, mountain);
        }) +
        (last < 0
          ? ""
          : glide(
              `<circle r="19" fill="none" stroke="#fff4b1" stroke-width="4"><animate attributeName="opacity" values="1;1;0" dur="1s" fill="freeze"/></circle>`,
              `${pos(last * 4 + 1.5).join(" ")};180 110`,
              1,
            ));
      const choices = signals.map((i) => {
        const [x, y] = pos(i * 4 + 1.5);
        return { x, y, icon: "◉", label: "Signal " + (i + 1) };
      });
      return { art, prompt: done ? "Planine okružuju cijelu udubinu!" : "Pošalji signal da otkriješ planine.", choices, done };
    },
    choose(i) {
      last = signals.splice(i, 1)[0]!;
    },
  };
};

const dome: Game = () => {
  let width = 0,
    flat = 0;
  return {
    round() {
      const done = width === 2 && flat === 1;
      const radius = 46 + width * 32;
      const height = flat ? 55 : 107;
      const profile = (r: number, h: number) => `M${-r - 31} 0Q${-r - 6} -12 ${-r} ${-h}H${r}Q${r + 6} -12 ${r + 31} 0Z`;
      const lava =
        path(profile(radius, height), "#b33a28") +
        path(`M${-radius - 30} 0L${-radius} ${-height}H-25L-49 0Z`, "#f47734") +
        oval(0, -height, radius, 13, "#ffca73") +
        oval(0, -height, radius * 0.7, 6, "#95382b");
      const art =
        venus() +
        at(
          done ? 105 : 180,
          174,
          lava + (done ? "" : `<path d="${profile(110, 55)}" fill="none" stroke="#fffbe2" stroke-width="4" stroke-dasharray="9 7"/>`),
          done ? 0.65 : 1,
        ) +
        (done ? pop(symbol("mountain", 0, 0, 154), 280, 122) : "");
      const choices = width === 2 ? buttons("Niže") : flat ? buttons("Šire") : buttons("Šire", "Niže");
      return {
        art,
        prompt: done ? "Kupola na Veneri i vulkan na Marsu!" : "Raširi i spljošti kupolu do bijelog obrisa.",
        choices: done ? [] : choices,
        done,
      };
    },
    choose(i) {
      if (i || width === 2) flat = 1;
      else width++;
    },
  };
};

const acid: Game = () => {
  const points = [
    [63, 138],
    [180, 103],
    [292, 133],
  ] as const;
  const drone =
    path("M-30 -8H30V10H-30Z", "#e4963e", "#ffdd94", 3) +
    oval(0, 0, 17, 17, "#394466") +
    oval(0, 0, 10, 10, "#6ee7ff") +
    path("M-8 12L-17 32H17L8 12", "none", "#fff", 4);
  let current = -1,
    previous = -1,
    collected = false;
  return {
    round() {
      const cloud = points
        .map(([x, y], i) => symbol("cloud", x, y, 135) + (i === 1 ? repeat(4, (j) => oval(x - 36 + j * 24, y + 24, 6, 8, "#ffdf23")) : ""))
        .join("");
      const location = (index: number) => (index < 0 ? "55 43" : points[index]!.join(" "));
      const art =
        venus() +
        cloud +
        glide(drone, `${location(previous)};${location(current)}`) +
        (collected
          ? pop(
              path("M28 22L67 54", "none", "#28356b", 17) +
                oval(0, 0, 46, 46, "white") +
                oval(0, 0, 40, 40, "#3d6299") +
                repeat(3, (i) => oval(-19 + i * 19, i % 2 ? -14 : 5, 9, 13, "#ffda46")),
              178,
              144,
            )
          : "");
      const choices = points.map(([x, y], i) => ({ label: "Oblak " + (i + 1), x, y, icon: "↓" }));
      if (current === 1)
        return {
          art,
          prompt: collected ? "U spremniku su kapljice sumporne kiseline." : "Otvori spremnik ispod sonde.",
          choices: collected ? [] : buttons("Otvori"),
          done: collected,
        };
      return { art, prompt: "Usmjeri sondu prema žutim kapljicama.", choices, hint: 1 };
    },
    choose(i) {
      previous = current;
      if (current === 1) collected = true;
      else current = i;
    },
  };
};

const folds: Game = () => {
  let first = -1,
    second = -1,
    lit = false;
  const ridges = (direction: number, highlight: string) =>
    repeat(5, (i) => {
      const from = 32 + i * 55;
      const d = `M${from + (direction ? 74 : 0)} 50l${direction ? -74 : 74} 123`;
      return path(d, "none", "#662c38", 18) + path(d, "none", highlight, 9);
    });
  return {
    round() {
      const crossed = second >= 0 && first !== second;
      const art =
        venus() +
        (first === -1 ? path("M63 175L137 52M297 175L223 52", "none", "#fff4a8", 8) : ridges(first, lit ? "#ffd583" : "#e78047")) +
        (crossed ? glide(ridges(second, lit ? "#f18938" : "#ffa66a"), "0 -85;0 0") : "") +
        (lit ? glide(symbol("light", 0, 0, 55), "310 31;42 33", 1.3) : "");
      if (crossed)
        return {
          art,
          prompt: lit ? "Grebeni se križaju poput niti u tkanini!" : "Obasjaj grebene sa strane.",
          choices: lit ? [] : buttons("Osvijetli"),
          done: lit,
        };
      return {
        art,
        prompt: first < 0 ? "Odaberi smjer prvih grebena." : "U kojem će se smjeru grebeni križati?",
        choices: buttons("↖", "↗"),
        hint: first === 0 ? 1 : 0,
      };
    },
    choose(i) {
      if (first === -1) first = i;
      else if (second !== -1 && first !== second) lit = true;
      else second = i;
    },
  };
};

const heat: Game = () => {
  let level = 0;
  return {
    round() {
      const art =
        venus() +
        thermometer(level / 3) +
        repeat(level, (i) => glide(path(`M0 ${87 - i * 22}Q150 ${46 - i * 21} 290 ${87 - i * 22}`, "none", "#ffe78fb5", 18), "0 -36;0 0")) +
        repeat(4, (i) => {
          const x = 21 + i * 83;
          const arrow = path("M-8 9L0 0L8 9", "none", "#fff7b2", 5);
          return i < level
            ? path(`M${x} 153v-43q0 -55 49 0v42`, "none", "#ff532d", 7) +
                glide(`<g transform="rotate(180)">${arrow}</g>`, `${x} 135;${x} 100;${x + 24} 87;${x + 49} 110;${x + 49} 153`, 1.1)
            : path(`M${x} 153V22`, "none", "#fffbb0", 6) + glide(arrow, `${x} 153;${x} 22`, 1);
        });
      const done = level === 3;
      return {
        art,
        prompt: done ? "Više topline ostaje ispod atmosfere!" : "Dodaj slojeve i promatraj termometar.",
        choices: done ? [] : level ? buttons("+ Sloj", "− Sloj") : buttons("+ Sloj"),
        done,
      };
    },
    choose(i) {
      level += i ? -1 : 1;
    },
  };
};

const basin: Game = () => {
  const ends = [108, 252];
  let anchor = -1,
    measured = false,
    compared = false,
    turned = false;
  return {
    round() {
      const tape =
        path("M108 132H252", "none", "#ffdf57", 15) +
        repeat(13, (i) => path(`M${108 + i * 12} 126v${i % 3 ? 6 : 11}`, "none", "#513555", 2));
      const art =
        space() +
        (!turned
          ? vesta()
          : glide(vesta() + symbol("basin", 180, 136, 149), anchor === -1 ? "170 180 105;0 180 105" : "0 180 105;0 180 105", 1, "rotate")) +
        (anchor === -1 ? "" : oval(ends[anchor]!, 132, 9, 9, "#ffdf57")) +
        (measured ? tape : "") +
        (compared ? glide(tape, "0 0;0 -29") + path("M98 89V116M262 89V116", "none", "white", 4) : "");
      if (!turned) return { art, prompt: "Okreni Vestu prema velikom krateru.", choices: buttons("Okreni") };
      if (measured)
        return {
          art,
          prompt: compared ? "Krater je širok gotovo kao cijela Vesta!" : "Usporedi vrpcu sa širinom Veste.",
          choices: compared ? [] : buttons("Usporedi"),
          done: compared,
        };
      return {
        art,
        prompt: anchor === -1 ? "Odaberi rub kratera za početak mjerenja." : "Razvuci vrpcu do drugog ruba.",
        choices: ends.map((x, i) => ({ x, y: 132, label: "Rub " + (i + 1) })).filter((_, i) => i !== anchor),
      };
    },
    choose(i) {
      if (!turned) turned = true;
      else if (anchor === -1) anchor = i;
      else if (!measured) measured = true;
      else compared = true;
    },
  };
};

const grooves: Game = () => {
  let turn = 0;
  let previousMiss = false;
  const heights = [51, 108, 165];
  const order = [1, 0, 2];
  return {
    round() {
      const done = turn === order.length;
      const end = order[turn] ?? 1;
      const y = heights[end]!;
      const curves = repeat(3, (i) => {
        const target = heights[(end + i) % 3]!;
        const groove = `M74 ${77 + i * 31}C152 ${111 + i * 31} 198 ${target + 25} 277 ${target}`;
        return path(groove, "none", "#50374c", 12) + path(groove, "none", i === 0 ? "#ffe491" : "#b17963", 5);
      });
      const art =
        space() +
        sphere(
          174,
          109,
          102,
          "#926959",
          glide(oval(0, 0, 19, 15, "#774744") + oval(61, 16, 12, 10, "#653544"), `-52 -63;${-44 + turn * 19} -63`),
        ) +
        curves +
        glide(symbol("light", 0, 0, 53), "24 87;47 41") +
        (done
          ? glide(at(0, 0, sparkle, 1.8), "74 77;151 105;216 121;277 108", 1.3)
          : previousMiss
            ? path(`M271 ${y}h18`, "none", "white", 6)
            : "") +
        repeat(3, (i) => oval(58 + i * 20, 195, 7, 7, i < turn ? "#ffe667" : "#8c93cc"));
      return {
        art,
        prompt: done ? "Svjetlo je obišlo Vestu duž brazde!" : "Prati žutu brazdu. Gdje se nastavlja?",
        choices: done ? [] : heights.map((y, i) => ({ x: 305, y, label: "Brazda " + (i + 1) })),
        hint: end,
        done,
      };
    },
    choose(i) {
      previousMiss = order[turn] !== i;
      if (!previousMiss) turn++;
    },
  };
};

const fragments: Game = () => {
  let frame = 0,
    previous = 0;
  const positions = ["272 131", "242 91", "194 59", "137 66", "80 99"];
  return {
    round() {
      const done = frame === 4;
      const strip =
        path("M0 184H360V216H0Z", "#100e2d") +
        repeat(5, (i) => path(`M${48 + i * 66} 200h27`, "none", i <= frame ? "#ffd666" : "#696d95", 12));
      const art =
        space() +
        sphere(65, 107, 48, "#986852", oval(-16, -11, 11, 9, "#6b4c53") + oval(24, 12, 7, 9, "#563346")) +
        symbol("earth", 292, 116, 146) +
        strip +
        glide(symbol("stones", 0, 0, 43), frame ? positions.slice(previous, frame + 1).join(";") : "272 131;272 131", 0.7);
      return {
        art,
        prompt: done ? "Stijena se odlomila od Veste!" : "Vrati film sve do mjesta odakle je stigao kamen.",
        choices: done ? [] : [{ label: "◀◀ Vrati", hold: true }],
        done,
      };
    },
    choose(_, power) {
      previous = frame;
      frame = Math.min(4, frame + 1 + Math.round(power));
    },
  };
};

type RockySite = Exclude<keyof typeof surfaceScenes, "dawn" | "stones" | "mountain" | "ice" | "canyon" | "dunes">;
export const rockGames = {
  crater,
  foot,
  earth,
  mare,
  lander,
  rays,
  cliffs,
  shade,
  caloris,
  dome,
  acid,
  folds,
  heat,
  basin,
  grooves,
  fragments,
} satisfies Record<RockySite, Game>;
