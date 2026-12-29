import { MathUtils, Vector3 } from "three";

export const worlds = [
  {
    name: "Mjesec",
    center: new Vector3(16, 34, -116),
    radius: 7,
    orbit: false,
    sky: "#101635",
    color: "#b3c9e6",
    highlight: "#fffbe5",
    shadow: "#647da7",
    stops: [
      { item: "crater", name: "Krater", fact: "Kad kamen iz svemira udari u Mjesec, ostane rupa. To je krater!" },
      { item: "foot", name: "Trag", fact: "Na Mjesecu nema vjetra koji bi otpuhao tragove astronauta." },
      { item: "earth", name: "Zemlja", fact: "S Mjeseca se vidi naša Zemlja. Mjesec putuje oko nje!" },
      { item: "mare", name: "Tamno more", fact: "U Mjesečevim morima nema vode. To su tamne ravnice od davno ohlađene lave." },
      { item: "lander", name: "Modul", fact: "Astronauti su se vratili kući, a donji dio njihove letjelice ostao je na Mjesecu." },
    ],
  },
  {
    name: "Mars",
    center: new Vector3(0, 0, -148),
    radius: 13,
    orbit: false,
    sky: "#de6954",
    color: "#ff8457",
    highlight: "#ffd584",
    shadow: "#aa354a",
    stops: [
      { item: "stones", name: "Kamenje", fact: "Mars je crven zbog hrđe u prašini i kamenju." },
      { item: "mountain", name: "Vulkan", fact: "Na Marsu je vulkan Olimp. Viši je od svih planina na Zemlji!" },
      { item: "ice", name: "Led", fact: "I na Marsu ima vode. Na njegovim polovima ima leda!" },
      {
        item: "canyon",
        name: "Kanjon",
        fact: "Na Marsu se proteže golem sustav kanjona. Zove se Valles Marineris i dug je gotovo četiri tisuće kilometara!",
      },
      { item: "dunes", name: "Dine", fact: "Vjetar na Marsu nosi zrnca pijeska. Od njih nastaju pješčani brežuljci koje zovemo dine." },
    ],
  },
  {
    name: "Zemlja",
    center: new Vector3(45, 4, -86),
    radius: 16,
    orbit: false,
    sky: "#43c0dc",
    color: "#35cce8",
    highlight: "#bbfff4",
    shadow: "#1660b6",
    stops: [
      { item: "water", name: "More", fact: "Zemlja iz svemira izgleda plavo jer je većina njezine površine pod vodom." },
      { item: "tree", name: "Stablo", fact: "Stabla nam daju kisik koji dišemo." },
      { item: "cloud", name: "Oblak", fact: "U oblaku se skrivaju sitne kapljice vode ili kristalići leda." },
      { item: "peaks", name: "Planine", fact: "Visoko u planinama hladnije je nego u dolini. Zato na vrhovima može biti snijega i ljeti." },
      {
        item: "flowers",
        name: "Cvijeće",
        fact: "Dok leti od cvijeta do cvijeta, pčela prenosi pelud. Tako pomaže biljkama da stvore sjemenke.",
      },
    ],
  },
  {
    name: "Sunce",
    center: new Vector3(122, 30, -175),
    radius: 34,
    orbit: true,
    sky: "#180e25",
    color: "#ffae25",
    highlight: "#fffba8",
    shadow: "#e84310",
    stops: [
      { item: "sunspots", name: "Pjege", fact: "Sunce je zvijezda. Njegove su pjege tamnije jer su hladnije od okoline." },
      { item: "loop", name: "Luk", fact: "Iznad Sunca užareni plin može oblikovati goleme lukove. Neki su veći od Zemlje!" },
      { item: "light", name: "Svjetlost", fact: "Sunčevoj svjetlosti treba oko osam minuta da stigne do Zemlje." },
    ],
  },
  {
    name: "Merkur",
    center: new Vector3(98, -14, -113),
    radius: 9,
    orbit: false,
    sky: "#262135",
    color: "#bea595",
    highlight: "#fff0d6",
    shadow: "#735348",
    stops: [
      { item: "rays", name: "Zrake", fact: "Vidiš svijetle crte oko kratera? Pri udaru se kamenje razletjelo na sve strane." },
      { item: "cliffs", name: "Litice", fact: "Dok se hladio, Merkur se malo skupio. Tlo se naboralo i nastale su visoke litice." },
      { item: "shade", name: "Sjena", fact: "Merkur je najbliži Suncu. Ipak, na polovima se u vječnoj sjeni kratera može sačuvati led." },
      { item: "caloris", name: "Caloris", fact: "Golem udar izdubio je na Merkuru udubinu Caloris. Okružuje je vijenac planina." },
    ],
  },
  {
    name: "Venera",
    center: new Vector3(46, -14, -220),
    radius: 15,
    orbit: false,
    sky: "#e59848",
    color: "#efad54",
    highlight: "#fff7c0",
    shadow: "#c26226",
    stops: [
      { item: "dome", name: "Kupola", fact: "Na Veneri ima širokih vulkana s ravnim vrhom. Izgledaju poput debelih palačinki!" },
      { item: "acid", name: "Oblaci", fact: "Veneru skrivaju gusti oblaci. U njima lebde kapljice sumporne kiseline." },
      { item: "folds", name: "Nabori", fact: "Na nekim se dijelovima Venere kameni grebeni križaju poput niti u tkanini." },
      {
        item: "heat",
        name: "Vrućina",
        fact: "Gusta atmosfera zadržava toplinu. Venera je najtopliji planet, čak je toplija i od Merkura!",
      },
    ],
  },
  {
    name: "Vesta",
    center: new Vector3(-54, -11, -102),
    radius: 6,
    orbit: false,
    sky: "#201e38",
    color: "#978791",
    highlight: "#ffddbf",
    shadow: "#544055",
    stops: [
      { item: "basin", name: "Krater", fact: "Vesta je asteroid. Na jugu ima krater gotovo jednako širok kao cijela Vesta!" },
      {
        item: "grooves",
        name: "Brazde",
        fact: "Duge brazde oko Veste nalikuju prugama. Vjerojatno su nastale kad je jak udar zatresao asteroid.",
      },
      {
        item: "fragments",
        name: "Krhotine",
        fact: "Pri udaru su se od Veste odlomili komadi stijena. Neki su kao meteoriti pali i na Zemlju!",
      },
      { item: "dawn", name: "Sonda", fact: "Svemirska sonda Dawn snimala je Vestu u pojasu asteroida između Marsa i Jupitera." },
    ],
  },
  {
    name: "Jupiter",
    center: new Vector3(-99, 24, -160),
    radius: 27,
    orbit: true,
    sky: "#20182e",
    color: "#dd956b",
    highlight: "#fff2ce",
    shadow: "#994734",
    stops: [
      { item: "spot", name: "Crvena pjega", fact: "Velika crvena pjega je golema oluja na Jupiteru. Bjesni već stotinama godina!" },
      { item: "belts", name: "Pruge", fact: "Jupiterove svijetle i tamne pruge čine oblaci. Vjetrovi ih nose u različitim smjerovima." },
      { item: "giant", name: "Div", fact: "Jupiter je najveći planet. Ispod oblaka nema čvrstog tla za naš rover." },
    ],
  },
  {
    name: "Saturn",
    center: new Vector3(-92, 23, -329),
    radius: 24,
    orbit: true,
    sky: "#151932",
    color: "#efca83",
    highlight: "#fff9d8",
    shadow: "#ae713f",
    stops: [
      {
        item: "rings",
        name: "Prsteni",
        fact: "Izdaleka izgledaju kao obruči, ali Saturnove prstene čine milijarde komadića leda i kamenja.",
      },
      { item: "hexagon", name: "Šesterokut", fact: "Prebroji stranice! Oko Saturnova sjevernog pola vjetar puše u obliku šesterokuta." },
      { item: "gas", name: "Plin", fact: "Saturn je plinoviti div. U njemu ima najviše vodika i helija." },
    ],
  },
  {
    name: "Uran",
    center: new Vector3(-145, 0, 85),
    radius: 20,
    orbit: true,
    sky: "#102d46",
    color: "#61d8e4",
    highlight: "#dbffff",
    shadow: "#2788a2",
    stops: [
      { item: "faint", name: "Prsteni", fact: "I Uran ima prstene! Većina je tako tamna i uska da ih je teško vidjeti." },
      { item: "tilt", name: "Pol", fact: "Uran se okreće gotovo na boku. Na njegovu polu noć traje oko 42 zemaljske godine!" },
      { item: "methane", name: "Boja", fact: "Plin metan upija crveni dio Sunčeve svjetlosti. Zato nam Uran izgleda plavozeleno." },
    ],
  },
  {
    name: "Neptun",
    center: new Vector3(161, 9, 230),
    radius: 19,
    orbit: true,
    sky: "#111e4d",
    color: "#5098ea",
    highlight: "#c3f6ff",
    shadow: "#2540ab",
    stops: [
      {
        item: "dark",
        name: "Tamna pjega",
        fact: "Na Neptunu nastaju tamne oluje. Jednu je snimila sonda Voyager 2, a poslije je nestala.",
      },
      { item: "wind", name: "Vjetar", fact: "Na Neptunu pušu najbrži vjetrovi među planetima. Mogu biti brži od zvuka na Zemlji!" },
      { item: "far", name: "Daljina", fact: "Neptun je najudaljeniji planet. Za jedan krug oko Sunca treba mu oko 165 zemaljskih godina." },
    ],
  },
] as const;

export type World = (typeof worlds)[number];
export type Item = World["stops"][number]["item"];

export type Stop = World["stops"][number];
export const radius = 48;
export const total = worlds.reduce((sum, world) => sum + world.stops.length, 0);
export const sun = worlds[3];
function solarDistance(world: World) {
  return world.center.distanceToSquared(sun.center);
}
export const destinations = [...worlds].sort((a, b) => solarDistance(a) - solarDistance(b));
export const sites = [
  new Vector3(0, 44, -19),
  new Vector3(-21, 40, -15),
  new Vector3(23, 40, -11),
  new Vector3(-22, 38, 17),
  new Vector3(23, 38, 18),
].map((v) => v.normalize());
export const cruise = 29;
export const drive = 8;
const climbSpeed = 16;
const vertical = new Vector3(0, 1, 0);
export const orbitTilt = Math.PI / 3;
const east = new Vector3(1, 0, 0);
function orbitPoint(latitude: number, longitude: number) {
  return new Vector3()
    .setFromSphericalCoords(1, MathUtils.degToRad(90 - latitude), MathUtils.degToRad(180 - longitude))
    .applyAxisAngle(east, orbitTilt);
}
const equator = orbitPoint(0, 0);
const pole = orbitPoint(90, 0);
const orbitalSites = worlds.map((world) => [
  world.name === "Jupiter" || world.name === "Neptun" ? orbitPoint(-21, 0) : equator,
  world.name === "Saturn" || world.name === "Uran" ? pole : orbitPoint(21, -47),
  orbitPoint(10, 48),
]);

export function locations(world: World) {
  return world.orbit ? orbitalSites[worlds.indexOf(world)]! : sites;
}
const clearance: Partial<Record<Item, number>> = {
  stones: 4.7,
  ice: 4.7,
  tree: 1.9,
  earth: 1.65,
  lander: 3.4,
  peaks: 4.6,
  flowers: 3.4,
  cliffs: 4.6,
  fragments: 4.7,
  heat: 2,
};

export class Expedition {
  world: World | undefined;
  found = new Set<Item>();
  position = new Vector3();
  up = vertical.clone();
  forward = new Vector3(0, 0, -1);
  speed = 0;
  turn = 0;
  target: number | undefined;
  private direction = new Vector3();
  private right = new Vector3();
  private pitch = 0;
  private offset = new Vector3();

  distance(index: number) {
    if (this.world) return radius * this.up.angleTo(locations(this.world)[index]!);
    const planet = worlds[index]!;
    return this.position.distanceTo(planet.center) - planet.radius;
  }

  get near() {
    const choices = this.world?.stops ?? worlds;
    return choices.findIndex((_, index) => this.distance(index) < (this.world ? 6 : 13));
  }

  land() {
    const index = this.near;
    if (this.world || index < 0) return false;
    this.world = worlds[index];
    this.resetMotion();
    return true;
  }

  launch() {
    if (!this.world) return;
    const origin = this.world;
    this.world = undefined;
    this.resetMotion();
    this.position
      .copy(origin.center)
      .normalize()
      .multiplyScalar(-origin.radius - 18)
      .add(origin.center);
    this.forward.copy(this.position).negate().setY(0).normalize();
  }

  private resetMotion() {
    this.target = undefined;
    this.speed = this.turn = this.pitch = 0;
    this.up.copy(vertical);
    this.forward.set(0, 0, -1);
  }

  discover() {
    const stop = this.world?.stops[this.near];
    if (stop) this.found.add(stop.item);
    return stop;
  }

  private avoidLandmarks(world: World, dt: number) {
    for (const [index, stop] of world.stops.entries()) {
      const distance = clearance[stop.item];
      if (!distance) continue;
      const site = sites[index]!;
      if (this.up.distanceToSquared(site) >= (distance / radius) ** 2) continue;
      const outward = this.direction.copy(this.up).projectOnPlane(site).normalize();
      // Slide around the edge when a different destination is on the other side.
      if (this.target !== undefined && this.target !== index) {
        const side = this.right.crossVectors(site, outward).dot(sites[this.target]!) < 0 ? -1 : 1;
        outward.applyAxisAngle(site, (side * dt * drive) / distance);
      } else {
        this.target = undefined;
        this.speed = 0;
      }
      this.up
        .copy(site)
        .multiplyScalar(Math.cos(distance / radius))
        .addScaledVector(outward, Math.sin(distance / radius));
      this.forward.projectOnPlane(this.up).normalize();
    }
  }

  private flightDirection(target: number) {
    const direction = this.direction.subVectors(worlds[target]!.center, this.position);
    let nearest = direction.length();
    direction.normalize();
    let blocker: World | undefined;
    for (const body of worlds) {
      if (body === worlds[target]) continue;
      const offset = this.offset.subVectors(body.center, this.position);
      const ahead = offset.dot(direction);
      if (ahead <= 0 || ahead >= nearest || offset.lengthSq() - ahead * ahead > (body.radius + 10) ** 2) continue;
      nearest = ahead;
      blocker = body;
    }
    if (!blocker) return;
    // Steer along the tangent, even on a head-on approach where there is no preferred side.
    const away = this.offset.subVectors(this.position, blocker.center);
    const distance = away.length();
    away.normalize();
    direction.projectOnPlane(away);
    if (direction.lengthSq() < 1e-8) direction.crossVectors(away, Math.abs(away.y) < 0.99 ? vertical : east);
    const sine = Math.min(1, (blocker.radius + 12) / distance);
    direction.setLength(sine).addScaledVector(away, -Math.sqrt(1 - sine * sine));
  }

  // Only help when the pilot is already lined up horizontally with a reachable planet.
  approachLift() {
    let best = Infinity;
    let lift = 0;
    for (const body of worlds) {
      const offset = this.offset.subVectors(body.center, this.position);
      const ahead = offset.dot(this.forward);
      if (ahead <= 0 || Math.abs(offset.y) > ahead * 0.32 + body.radius) continue;
      const side = Math.abs(offset.x * this.forward.z - offset.z * this.forward.x);
      if (side > body.radius * 0.7 + 4) continue;
      if (ahead <= body.radius + 10) return 0;
      // Prefer a centred planet over one that only grazes the flight path.
      const score = side + ahead * 0.03;
      if (score >= best) continue;
      best = score;
      lift = MathUtils.clamp((offset.y * cruise) / (ahead * climbSpeed), -0.55, 0.55);
    }
    return lift;
  }

  move(dt: number, thrust: number, steer: number, lift: number) {
    const limit = this.world ? drive : cruise;
    const desired = this.direction;
    if (thrust || steer || lift) this.target = undefined;
    if (this.target !== undefined) {
      const remaining = this.distance(this.target) - (this.world ? 4.5 : 10);
      if (remaining <= 0.3) {
        this.target = undefined;
      } else {
        if (this.world) desired.copy(locations(this.world)[this.target]!);
        else this.flightDirection(this.target);
        const rise = desired.y;
        desired.projectOnPlane(this.up).normalize();
        const angle =
          !this.world && Math.abs(rise) > 0.98
            ? 0
            : Math.atan2(this.right.crossVectors(this.forward, this.up).dot(desired), this.forward.dot(desired));
        steer = MathUtils.clamp(angle * 2.7, -1, 1);
        thrust = Math.min(1, (remaining * 3) / limit) * Math.max(0, Math.cos(angle));
        lift = Math.asin(MathUtils.clamp(rise, -1, 1)) / 1.12;
      }
    }

    this.turn = MathUtils.damp(this.turn, steer, 10, dt);
    this.speed = MathUtils.damp(this.speed, thrust * limit, thrust ? 4 : 6, dt);
    this.forward.applyAxisAngle(this.up, -this.turn * dt * (this.world ? 2.45 : 2.1));
    this.right.crossVectors(this.forward, this.up).normalize();
    if (this.world) {
      const angle = (-this.speed * dt) / radius;
      this.up.applyAxisAngle(this.right, angle).normalize();
      this.forward.crossVectors(this.up, this.right).normalize();
      this.avoidLandmarks(this.world, dt);
      return;
    }

    // Manual height is independent of forward speed, even when backing up.
    const guided = this.target !== undefined;
    this.pitch = MathUtils.damp(this.pitch, lift * (guided ? 1.12 : 0.42), 5, dt);
    desired.copy(this.forward);
    if (guided) desired.applyAxisAngle(this.right, this.pitch);
    else this.position.y += lift * dt * climbSpeed;
    this.position.addScaledVector(desired, this.speed * dt);
    this.position.clampLength(0, 425);
    for (const planet of worlds) {
      const offset = desired.subVectors(this.position, planet.center);
      if (offset.length() < planet.radius + 6) this.position.copy(planet.center).addScaledVector(offset.normalize(), planet.radius + 6);
    }
  }

  get elevation() {
    return this.pitch;
  }
}
