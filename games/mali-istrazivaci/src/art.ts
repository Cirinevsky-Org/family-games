import type { Item, World } from "./expedition";
import atlasUrl from "../assets/atlas.webp?inline";

function picture(shapes: string, width = 100, height = width) {
  return `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}">${shapes}</svg>`;
}

const face = `
  <g fill="#13204a">
    <ellipse cx="76" cy="106" rx="6" ry="10"/><ellipse cx="124" cy="106" rx="6" ry="10"/>
    <path d="M92 115q8 11 16 0" fill="none" stroke="#13204a" stroke-width="5" stroke-linecap="round"/>
  </g>
  <g fill="white"><circle cx="74" cy="102" r="2.6"/><circle cx="122" cy="102" r="2.6"/></g>
  <g fill="#fc5975" opacity=".68"><ellipse cx="61" cy="119" rx="11" ry="6"/><ellipse cx="139" cy="119" rx="11" ry="6"/></g>`;

const features = {
  Sunce: '<g fill="#ff8517"><circle cx="65" cy="61" r="13"/><circle cx="47" cy="76" r="7"/><circle cx="133" cy="148" r="16"/></g>',
  Merkur:
    '<g fill="#7b6964" stroke="#f8debf" stroke-width="4"><circle cx="60" cy="62" r="23"/><circle cx="140" cy="150" r="18"/><circle cx="136" cy="46" r="10"/></g>',
  Venera: '<path d="M5 110Q90 75 110 42T200 5M14 155Q105 126 222 45" fill="none" stroke="#ffefb3" stroke-width="17"/>',
  Vesta: '<path d="M10 80 46 21 86 37 53 89zM98 163 147 130 174 143 163 182z" fill="#624e52"/>',
  Jupiter:
    '<path d="M0 49Q100 71 200 49M0 128Q100 149 200 128M0 169H200" fill="none" stroke="#b65631" stroke-width="18"/><ellipse cx="145" cy="141" rx="26" ry="15" fill="#e74928" stroke="#ffebce" stroke-width="5"/>',
  Saturn: '<path d="M0 49Q100 71 200 49M0 128Q100 149 200 128" fill="none" stroke="#ffecb3" stroke-width="17"/>',
  Uran: '<path d="M54 0Q82 100 54 200M150 0Q178 100 150 200" fill="none" stroke="#aff9ff" stroke-width="10"/>',
  Neptun:
    '<ellipse cx="136" cy="60" rx="35" ry="13" fill="#2b57b0"/><path d="M0 129Q100 173 200 127" fill="none" stroke="#9cdfff" stroke-width="8"/>',
  Mjesec: `
    <g fill="#7188ae" stroke="#e6f4ff" stroke-width="3">
      <ellipse cx="53" cy="55" rx="22" ry="16" transform="rotate(-40 53 55)"/>
      <circle cx="149" cy="69" r="15"/><circle cx="125" cy="51" r="6"/>
      <ellipse cx="121" cy="159" rx="25" ry="15" transform="rotate(-22 121 159)"/>
      <circle cx="64" cy="144" r="9"/><circle cx="30" cy="92" r="8"/>
    </g>
    <path fill="#94abd0" d="M38 66q10-24 31-23Q64 68 38 66M135 152q-8 17-34 14 12-15 34-14"/>
    <path fill="#8da7ce" d="M78 80a6 6 0 1 1-12 0 6 6 0 1 1 12 0M169 130a6 6 0 1 1-12 0 6 6 0 1 1 12 0"/>`,
  Mars: `
    <g fill="#c94c3e">
      <path d="M0 79h42q16 0 12-14T67 50h33a9 9 0 0 0 0-18H0zM205 140h-46q-11 0-11 8t-9 9h-29a8 8 0 0 0 0 16h90z"/>
      <path d="M133 54h54v32h-25a8 8 0 0 1 0-16h-29a8 8 0 0 1 0-16M23 130h27a8 8 0 0 1 0 16H23z"/>
      <circle cx="88" cy="68" r="6"/><circle cx="84" cy="151" r="7"/>
    </g>
    <path fill="#fff0cb" d="M46 7h120v16h-36q-9 0-9 6t-9 6H89a6 6 0 0 1 0-12H46z"/>
    <g fill="#ffb057"><rect x="7" y="87" width="46" height="9" rx="5"/><rect x="115" y="133" width="32" height="8" rx="4"/></g>`,
  Zemlja: `
    <path fill="#93e569" d="M56-10h59l-1 35-27 4-5 15-24 7-6 28-14 3-11-16-22-5zm66 19 70 35 17 61-34-4-10-21-19-3-7-17-25-3-5-21 17-12zM12 114l22-8 11 16 29 9 9 15-15 10-10 26-51-26zm143 14 23 3 19 36-79 32-5-32 19-4 6-16z"/>
    <path fill="#fffef0" d="M125 95h51a6 6 0 0 0 0-12h-15a11 11 0 0 0-21 0h-15a6 6 0 0 0 0 12M4 78h39a6 6 0 0 0 0-12h-8a11 11 0 0 0-21 0H4zm64 74h42a5 5 0 0 0 0-10H98a8 8 0 0 0-15 0H68a5 5 0 0 0 0 10"/>`,
};

export function globe(world: World) {
  return picture(globeArt(world, world.name), 200);
}

export function globeArt(world: World, id: string) {
  return `
    <defs>
      <clipPath id="disc${id}"><circle cx="100" cy="100" r="92"/></clipPath>
      <radialGradient id="light${id}" cx="34%" cy="28%" r="74%">
        <stop stop-color="${world.highlight}"/><stop offset=".64" stop-color="${world.color}"/><stop offset="1" stop-color="${world.shadow}"/>
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="95" fill="url(#light${id})" stroke="${world.highlight}" stroke-width="4"/>
    <g clip-path="url(#disc${id})">
      ${features[world.name]}
      <path fill="#321261" opacity=".27" d="M15 135Q159 219 169 28l47 100-85 100-91-27z"/>
      <path fill="none" stroke="white" opacity=".74" stroke-width="7" stroke-linecap="round" d="M31 64q14-26 40-35m15-4 7-1"/>
    </g>
    ${face}
    ${world.name === "Saturn" ? '<path d="M21 89C-48 150 171 105 183 49" stroke="#ffe8af" stroke-width="12" fill="none" transform="translate(0 43)"/>' : ""}`;
}

export const rocket = picture(
  `
  <path fill="#ff8956" d="M78 148Q100 163 100 205Q65 182 78 148" transform="translate(-10 -2)"/>
  <path fill="#ff9952" d="M66 144q-19 38-1 61l7-21q10 33 18 42 13-27 11-43l14 19q8-30-2-58z"/>
  <path fill="#fff688" d="M79 149q-7 32 10 54 16-32 13-54"/>
  <path fill="#f35140" stroke="#a82c49" stroke-width="3" d="M53 88 Q10 107 22 161 L61 136 H119 L158 161Q170 107 127 88Z"/>
  <path fill="#fff9df" d="M90 5Q25 51 59 141H121Q155 51 90 5"/>
  <path fill="#b9dbe8" d="M90 5q45 62 12 136h19Q155 51 90 5"/>
  <path fill="#ff6441" d="M90 5Q69 19 58 45H122Q111 19 90 5"/>
  <path fill="#405285" d="M60 138H120L127 156H53Z"/>
  <path fill="#fda146" d="M54 124H126L122 139H58Z"/>
  <circle cx="90" cy="85" r="31" fill="#354274"/><circle cx="90" cy="85" r="26" fill="#72e1e9"/>
  <circle cx="90" cy="87" r="22" fill="#167299"/>
  <path fill="#ffdc99" d="M71 99 72 71l12 6q6-2 12 0l12-6 1 27q-19 21-38 1"/>
  <g transform="translate(49 51) scale(.41 .36)">${face}</g>
  <path stroke="white" stroke-width="5" fill="none" stroke-linecap="round" d="M69 79q5-14 21-16M74 32l10-12"/>`,
  180,
  230,
);

export const rover = picture(
  `
  <path fill="#ff9e38" d="M5 38h88L80 60H20z"/>
  <path fill="none" stroke="#1b2956" stroke-width="5" d="M58 37V22M27 37 17 12M13 57H87"/>
  <circle cx="17" cy="12" r="5" fill="#ff6049"/>
  <rect x="38" y="2" width="48" height="30" rx="12" fill="#fff9e2"/>
  <rect x="48" y="6" width="36" height="22" rx="8" fill="#192655"/>
  <path stroke="#59fffe" stroke-width="5" stroke-linecap="round" d="M59 14v5M74 14v5"/>
  <path stroke="#fff9e2" stroke-width="7" stroke-linecap="round" d="M9 38h82"/>
  ${[20, 50, 80].map((x) => `<circle cx="${x}" cy="60" r="14" fill="#23345b"/><circle cx="${x}" cy="60" r="6" fill="#a1bdeb"/>`).join("")}`,
  100,
  76,
);

export const star = picture(`
  <path d="M50 6 64 34 95 39 73 61 78 92 50 77 22 92 27 61 5 39 36 34Z" fill="#ffca33" stroke="#fff598" stroke-width="7" stroke-linejoin="round"/>
  <path fill="#ffe971" d="M50 12V55L12 42 38 38Z"/>`);
export const tick = picture(
  '<path d="m18 54 21 20 44-50" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
);

const objects = {
  crater: picture(
    '<ellipse cx="50" cy="55" rx="46" ry="30" fill="#92a8d7"/><ellipse cx="50" cy="49" rx="43" ry="26" fill="#d2e0fa"/><ellipse cx="50" cy="47" rx="34" ry="18" fill="#4a5185"/><path fill="#7189bd" d="M21 57q30-20 58 0-29 17-58 0"/>',
  ),
  foot: picture(
    '<g transform="rotate(22 50 50)"><rect x="27" y="8" width="46" height="84" rx="19" fill="#465687"/><path d="M36 21h28M35 32h30M35 43h30M35 54h30M35 69h30M37 80h26" fill="none" stroke="#cfdefd" stroke-width="5"/></g>',
  ),
  earth: picture(
    '<circle cx="50" cy="50" r="39" fill="#28b7ee"/><path fill="#98de59" d="M14 39 23 23 47 12 59 18 55 31 39 30 36 45 21 50ZM36 53l26 8-20 24-9-19ZM73 21l15 24-7 13-19-15z"/>',
  ),
  stones: picture(
    '<path fill="#b94d39" d="M5 79 15 46 37 42 51 20 82 32 98 68 72 86z"/><path fill="#ff9c5d" d="M5 79 15 46 37 42 33 67ZM37 42 51 20 82 32 67 48z"/><path fill="#783349" d="M66 48 82 32 98 68 72 86ZM33 67 37 42 48 75z"/>',
  ),
  mountain: picture(
    '<path fill="#b94331" d="M2 81Q24 62 39 22h22Q70 58 98 81z"/><path fill="#ff8657" d="M2 81Q24 62 39 22h9L32 81z"/><path fill="#5b2b4d" d="M61 22Q70 58 98 81H70z"/><ellipse cx="50" cy="22" rx="12" ry="5" fill="#632137"/>',
  ),
  ice: picture(
    '<path fill="#59deff" d="M3 75 29 24 48 38 66 8 97 71 68 89Z"/><path fill="#288ae4" d="M29 24 26 61 3 75zM66 8 63 77 97 71z"/><path fill="#bfffff" d="M3 75 26 61 63 77 97 71 68 89ZM66 8 45 56 48 38z"/>',
  ),
  water: picture(
    '<path fill="#189de5" d="M5 73Q20 11 79 30Q54 41 74 59L90 74Q42 91 5 73"/><path d="M8 69Q24 8 83 29Q54 41 79 58M17 79Q37 66 50 78T86 74" fill="none" stroke="#84e8ff" stroke-width="9" stroke-linecap="round"/>',
  ),
  tree: picture(
    '<path stroke="#794231" stroke-width="14" d="M50 49v44"/><circle fill="#118953" cx="50" cy="42" r="37"/><circle fill="#77c82c" cx="42" cy="36" r="29"/><circle fill="#bcea3c" cx="32" cy="25" r="13"/>',
  ),
  cloud: picture(
    '<g fill="#86cafa"><circle cx="27" cy="55" r="22"/><circle cx="50" cy="44" r="29"/><circle cx="73" cy="55" r="22"/><rect x="26" y="59" width="49" height="18"/></g><path fill="#e1fbff" d="M6 57q15-24 31-13 9-27 33-21-42-31-54 15z"/>',
  ),
  lander: picture(
    '<path d="M37 50 14 92m49-42 23 42M5 92h21m48 0h21" stroke="#fff" stroke-width="7"/><path fill="#ffb632" d="M20 31 40 14h20l20 17v33H20z"/><path fill="#d97818" d="M45 31h30v27H45z"/>',
  ),
  peaks: picture(
    '<path fill="#689ac5" d="M1 88 34 29 47 49 67 11 99 88Z"/><path fill="#fff" d="M51 42 67 11 82 48 69 40 61 48ZM22 51 34 29 43 45 34 41Z"/>',
  ),
  flowers: picture(
    '<path d="M50 46v51" stroke="#79c841" stroke-width="10"/><path fill="#94e85a" d="M50 87Q10 92 11 68Q42 63 50 87M50 91Q61 63 92 69Q78 96 50 91"/><path fill="#ff6081" d="M50 16C73-12 103 31 76 41C98 67 61 82 50 62C23 86 5 54 24 41C-3 15 34-1 50 16"/><circle fill="#ffda40" cx="50" cy="38" r="15"/>',
  ),
  heat: picture(
    '<path d="M50 20V73" stroke="white" stroke-width="28" stroke-linecap="round"/><circle cx="50" cy="74" r="23" fill="white"/><path d="M50 29V72" stroke="#ff421c" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="74" r="16" fill="#ff421c"/>',
  ),
  rings: picture(
    '<circle cx="50" cy="50" r="32" fill="#ffd689"/><path d="M18 45C-44 112 139 33 77 25" stroke="#fff1d2" fill="none" stroke-width="8"/>',
  ),
  hexagon: picture('<path d="M6 50 28 12H72L94 50 72 88H28Z" fill="#4597aa" stroke="#fff0b5" stroke-width="8"/>'),
  light: picture(
    '<circle cx="50" cy="50" r="31" fill="#ffbd2b"/><circle cx="50" cy="50" r="41" fill="none" stroke="#ffef80" stroke-dasharray="9 12.5" stroke-width="12"/>',
  ),
  loop: picture(
    '<path d="M10 80C0-14 100-14 90 80" fill="none" stroke="#ff8126" stroke-width="14"/><path d="M25 80C25 8 75 8 75 80" fill="none" stroke="#ffe05e" stroke-width="8"/>',
  ),
  spot: picture(
    '<ellipse cx="50" cy="50" rx="45" ry="28" fill="#ff7040" stroke="#ffce91" stroke-width="8"/><ellipse cx="50" cy="50" rx="30" ry="14" fill="#b7391e"/>',
  ),
  sunspots: picture(
    '<circle cx="50" cy="50" r="42" fill="#ffb222"/><g fill="#803219"><circle cx="38" cy="40" r="11"/><circle cx="68" cy="60" r="8"/><circle cx="47" cy="68" r="5"/></g>',
  ),
  wind: picture(
    '<path d="M8 37H55C91 37 63-4 49 16M5 54H76C107 54 85 29 82 34M19 70H56C87 70 66 99 57 88" stroke="#bbfaff" fill="none" stroke-width="9" stroke-linecap="round"/>',
  ),
  dunes: picture('<path d="M2 80Q17 10 54 43T98 52V88H2" fill="#ffbe67"/><path d="M1 71Q38 86 62 52T99 44V89H1" fill="#d06c2b"/>'),
};

const illustrations: Record<Item, string> = {
  ...objects,
  europe: objects.earth,
  africa: objects.dunes,
  asia: objects.peaks,
  australia: objects.dunes,
  northAmerica: objects.tree,
  southAmerica: objects.flowers,
  antarctica: objects.ice,
  atlantic: objects.water,
  pacific: objects.water,
  indian: objects.water,
  arctic: objects.ice,
  southern: objects.water,
  mare: objects.crater,
  canyon: objects.mountain,
  rays: objects.crater,
  cliffs: objects.peaks,
  shade: objects.ice,
  caloris: objects.crater,
  dome: objects.mountain,
  acid: objects.cloud,
  folds: objects.dunes,
  basin: objects.crater,
  grooves: objects.dunes,
  fragments: objects.stones,
  dawn: rocket,
  belts: objects.wind,
  giant: objects.earth,
  gas: objects.cloud,
  faint: objects.rings,
  tilt: objects.ice,
  methane: objects.cloud,
  dark: objects.spot.replace("#ff7040", "#3070bb").replace("#b7391e", "#16298d"),
  far: star,
};

export function atlasPin(latitude: number, longitude: number) {
  return picture(
    `
    <image href="${atlasUrl}" x="0" y="12" width="360" height="180" />
    <circle cx="${180 + longitude}" cy="${102 - latitude}" r="22" fill="#ffdf32" stroke="#351f56" stroke-width="9"/>
    <circle cx="${180 + longitude}" cy="${102 - latitude}" r="9" fill="#fff"/>`,
    360,
    204,
  );
}

export function illustration(item: Item) {
  return illustrations[item];
}
