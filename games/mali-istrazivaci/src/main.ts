import { icon } from "#shared/ui/icons";
import { setupPlay } from "#shared/ui/play";
import { globe, objects, rocket, rover, star, tick } from "./art";
import { Expedition, worlds, type World } from "./expedition";
import "./space.css";

const main = document.querySelector("main")!;
const map = document.querySelector<HTMLButtonElement>("#map")!;
document.querySelector("header a")!.innerHTML = icon("home");
const { speak, cue, playTone } = setupPlay();
const completed = new Set<World>();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let journey: number;
map.onclick = returnToMap;

function returnToMap() {
  clearTimeout(journey);
  cue("tap");
  speak("Kamo letimo?");
  showMap();
}

function showMap() {
  map.hidden = true;
  main.className = "atlas";
  main.innerHTML = `
    <h1>Mali <em>istraživači</em></h1>
    <div class="orbit">
      ${worlds
        .map(
          (world) => `<button>
        ${globe(world)}
        <span>${world.name} ${completed.has(world) ? tick : icon("play")}</span>
      </button>`,
        )
        .join("")}
    </div>
    <div class="guide">${rocket}<strong>${completed.size === worlds.length ? "Bravo! Kamo dalje?" : "Kamo letimo?"}</strong></div>`;
  const choices = main.querySelectorAll("button");
  worlds.forEach((world, index) => {
    choices[index]!.onclick = () => {
      map.hidden = false;
      cue("tap");
      speak(`${world.name}! Skupi tri zvijezde.`);
      fly(world, new Expedition());
    };
  });
  const next = worlds.findIndex((world) => !completed.has(world));
  choices[next < 0 ? 0 : next]!.focus();
}

function flightPath(world: World) {
  const { lane } = world;
  const points = [
    [10, 60, lane[0] > 50 ? 68 : 32, 84],
    [30, lane[0], 100 - lane[0], 70],
    [50, lane[1], 100 - lane[1], 49],
    [70, lane[2], 100 - lane[2], 33],
    [89, 60, lane[2] > 50 ? 68 : 32, 15],
  ] as const;
  const wide = points.map(([x, y]) => `${x} ${y}`).join(" ");
  const tall = points.map(([, , x, y]) => `${x} ${y}`).join(" ");
  const positions = points.map(([x, y, tx, ty]) => `--x:${x}%;--y:${y}%;--tx:${tx}%;--ty:${ty}%`);
  return { wide, tall, positions };
}

function fly(world: World, trip: Expedition) {
  const { wide, tall, positions } = flightPath(world);
  main.className = "flight";
  main.innerHTML = `
    <h2 aria-live="polite">Skupi zvijezde!</h2>
    <section>
      <svg class="route wide" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${wide}"/></svg>
      <svg class="route tall" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${tall}"/></svg>
      <div class="ship" style="${positions[0]};--launch:${world.lane[0] > 50 ? -56 : 56}deg">${rocket}</div>
      ${[1, 2, 3].map((n) => `<button aria-label="Zvijezda ${n}" class="point" style="${positions[n]}">${star}</button>`).join("")}
      <button class="point planet" style="${positions[4]}" aria-label="Slijetanje • ${world.name}" disabled>${globe(world)}</button>
    </section>`;
  const ship = main.querySelector<HTMLElement>(".ship")!;
  const buttons = main.querySelectorAll("button");
  buttons.forEach((target, index) => {
    target.onclick = () => {
      if (!trip.depart(index)) return;
      const heading = Math.atan2(target.offsetLeft - ship.offsetLeft, ship.offsetTop - target.offsetTop);
      ship.style.cssText = positions[index + 1]!;
      ship.style.rotate = `${heading}rad`;
      if (trip.phase === "landing") ship.classList.add("landing");
      playTone(104, 435, 0.38);
      journey = window.setTimeout(
        () => {
          trip.arrive();
          cue("good");
          if (trip.phase === "driving") {
            explore(world, trip);
            return;
          }
          target.disabled = true;
          target.classList.add("found");
          if (trip.phase === "landing") {
            main.querySelector("h2")!.textContent = "Sleti!";
            speak("Bravo! Sada sleti.");
            buttons[3]!.disabled = false;
          }
          main.querySelector<HTMLButtonElement>("button:enabled")!.focus();
        },
        reducedMotion.matches ? 0 : 550,
      );
    };
  });
  buttons[0]!.focus();
}

function explore(world: World, trip: Expedition) {
  main.className = "surface";
  main.style.setProperty("--sky", world.sky);
  main.style.setProperty("--soil", world.name === "Zemlja" ? "#6ec96c" : world.color);
  main.style.setProperty("--rock", world.name === "Zemlja" ? "#2e976e" : world.shadow);
  main.innerHTML = `
    <h2>${world.name}</h2>
    <p aria-live="polite">Istraži sva tri mjesta!</p>
    <svg class="horizon" viewBox="0 0 1200 400" preserveAspectRatio="none">
      <path fill="var(--rock)" d="M0 0 75 84 155 52 254 143 390 71 480 105 630 18 815 117 925 71 962 91 1110 17 1200 64V400H0Z"/>
      <path fill="var(--soil)" d="M0 76Q240 172 410 129T870 136T1200 82V400H0Z"/>
      <path fill="var(--rock)" opacity=".55" d="M0 293Q351 258 635 302T1200 302V400H0Z"/>
      <path stroke="var(--rock)" stroke-width="16" stroke-linecap="round" opacity=".6" d="M42 157h61m56 25h23m209-9h61m-18 17h45m235-27h80m150 7h30m155-18h40"/>
    </svg>
    <section>${world.stops.map((stop) => `<button aria-label="${stop.name}">${objects[stop.item]}</button>`).join("")}</section>
    <div class="rover">${rover}</div>`;
  speak("Sletjeli smo! Istraži sva tri mjesta!");
  const car = main.querySelector<HTMLElement>(".rover")!;
  const stops = main.querySelectorAll("button");
  stops.forEach((target, index) => {
    target.onclick = () => {
      if (!trip.depart(index)) return;
      const { x, width } = target.getBoundingClientRect();
      const center = x + width / 2;
      car.style.scale = center < car.offsetLeft ? "-1 1" : "1";
      car.style.left = `${(100 * center) / main.clientWidth}%`;
      car.className = "rover rolling";
      playTone(140, 200, 0.55, 0, "triangle");
      journey = window.setTimeout(
        () => {
          trip.arrive();
          car.className = "rover scanning";
          const fact = world.stops[index]!.fact;
          main.querySelector("p")!.textContent = fact;
          target.disabled = true;
          target.insertAdjacentHTML("beforeend", `<span>${tick}</span>`);
          if (trip.phase === "complete") {
            completed.add(world);
            cue("win");
            main.insertAdjacentHTML("beforeend", `<button class="again">Novi let ${icon("next")}</button>`);
            main.querySelector<HTMLButtonElement>(".again")!.onclick = returnToMap;
          } else cue("good");
          speak(fact);
          main.querySelector<HTMLButtonElement>("button:enabled")!.focus();
        },
        reducedMotion.matches ? 0 : 710,
      );
    };
  });
  stops[0]!.focus();
}

showMap();
