import type { Animal } from "./hunt";

function mirrored(half: string) {
  return half + '<g transform="translate(120) scale(-1 1)">' + half + "</g>";
}

function eyes(radius = 10) {
  return mirrored(`<circle cx="40" cy="58" r="${radius}" fill="#241933"/>
    <circle cx="37" cy="54" r="3" fill="white"/>
    <ellipse cx="30" cy="73" rx="7" ry="3.5" fill="#ff9079"/>`);
}

const nose = `<path fill="none" stroke="#351939" stroke-width="2.6" stroke-linecap="round" d="M60 79Q55 86 50 80M60 79Q65 86 70 80"/>
  <path d="M53 74C52 69 68 69 67 74Q60 85 53 74" fill="#351939"/>`;

function canine(fur: string, ear: string, tail: string) {
  return `${tail}
    <ellipse cx="60" cy="90" rx="33" ry="28" fill="${fur}"/>
    <ellipse cx="60" cy="100" rx="18" ry="17" fill="#fff5c8"/>
    ${mirrored(`<path d="M13 54Q3 -6 21 5L53 30" fill="${fur}"/>
      <path d="M20 43Q13 7 22 17L39 35" fill="${ear}"/>`)}
    <path d="M7 64C22 0 98 0 113 64L103 62 114 73Q60 119 6 73L17 62Z" fill="${fur}"/>
    <path d="M9 65Q29 53 60 75Q91 53 111 65L103 62 114 73Q60 119 6 73L17 62Z" fill="#fff3cd"/>
    ${eyes(8)}${nose}
  `;
}

const drawings: Record<Animal, string> = {
  owl: `<path d="M13 45Q6 24 13 10L37 22Q60 13 83 22L107 10Q114 24 107 45C133 132 -13 132 13 45" fill="#a96c5a"/>
    <ellipse cx="60" cy="81" rx="34" ry="31" fill="#ffdc8a"/>
    ${mirrored(`<path d="M23 70Q32 92 11 105Q0 68 23 58" fill="#743d4e"/>
      <ellipse cx="33" cy="56" rx="27" ry="28" fill="#fff7cd"/>
      <circle cx="35" cy="56" r="19" fill="#ffad2e"/>
      <circle cx="35" cy="56" r="14" fill="#31223b"/><circle cx="30" cy="51" r="5" fill="#fff"/>
      <path d="M39 28 18 22 27 16" fill="#ffb751"/>
      <path d="m40 89 6 4 6-4" stroke="#db8651" fill="none" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="41" cy="110" rx="11" ry="6" fill="#ff9726"/>`)}
    <path fill="#ff9026" d="M50 68 60 59 70 68 60 81Z"/>`,
  fox: canine(
    "#ff7b32",
    "#a83b48",
    `<path fill="#f46224" d="M67 111Q96 100 97 82L116 58Q130 125 67 111"/><path d="M96 84Q95 66 116 49L118 84 106 79 105 85" fill="#fff5d5"/>`,
  ),
  wolf: canine("#90afcc", "#425587", ""),
  frog: `<ellipse cx="60" cy="92" rx="47" ry="23" fill="#40aa72"/>
    <ellipse cx="60" cy="95" rx="31" ry="20" fill="#e1ff98"/>
    <ellipse cx="60" cy="64" rx="56" ry="29" fill="#85df57"/>
    ${mirrored(`<circle cx="35" cy="39" r="24" fill="#85df57"/>
      <circle cx="35" cy="39" r="18" fill="#fffde1"/>
      <circle cx="35" cy="40" r="11" fill="#1e3342"/>
      <circle cx="31" cy="36" r="4" fill="white"/>
      <ellipse cx="20" cy="65" rx="8" ry="5" fill="#ff9f91"/>
      <circle cx="54" cy="61" r="2" fill="#35844f"/>
      <ellipse cx="36" cy="109" rx="13" ry="6" fill="#85df57"/>`)}
    <path d="M31 68Q60 74 89 68Q60 110 31 68" fill="#903957"/>
    <path d="M45 79Q60 73 75 79Q60 94 45 79" fill="#ff8f86"/>`,
  mouse: `<ellipse cx="60" cy="88" rx="31" ry="29" fill="#a68cce"/>
    ${mirrored(`<circle cx="25" cy="30" r="24" fill="#c6a9ec"/>
      <circle cx="25" cy="30" r="16" fill="#ff94b2"/>`)}
    <ellipse cx="60" cy="60" rx="44" ry="39" fill="#c6a9ec"/>
    <ellipse cx="60" cy="79" rx="20" ry="15" fill="#fff2e4"/>
    ${eyes(8)}${nose}
    ${mirrored(`<path d="M32 73 4 65M32 77 5 80" fill="none" stroke="#623c82" stroke-width="2.7" stroke-linecap="round"/>
      <ellipse cx="37" cy="103" rx="9" ry="7" fill="#ffb1b8"/>`)}`,
  bird: `<path d="M51 31Q25 -2 48 7L61 21Q73 -9 83 10L68 29" fill="#36c8ff"/>
    <ellipse cx="60" cy="67" rx="45" ry="47" fill="#3ecaff"/>
    <ellipse cx="60" cy="86" rx="31" ry="26" fill="#bafcff"/>
    ${mirrored(`<path fill="#2293e3" d="M23 68Q34 95 4 96Q2 72 23 68"/>
      <path fill="#ff8439" d="M46 107Q28 104 32 115L54 114Z"/>`)}
    ${eyes(9)}
    <path fill="#ed6a23" d="M47 70 73 70Q60 97 47 70"/>
    <path fill="#ffe146" d="M43 72Q60 50 77 72Z"/>`,
};

export function portrait(animal: Animal) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${drawings[animal]}</svg>`;
}

export const bush = `<svg class="bush" viewBox="0 0 200 88" aria-hidden="true">
  <ellipse cx="100" cy="76" rx="94" ry="11" fill="#030f3e" opacity=".54"/>
  <path fill="#174769" stroke="#39c9af" stroke-width="2" d="M11 68Q-3 43 23 39Q27 3 62 28Q76 -1 103 20Q138 -7 149 29Q184 13 180 47Q211 61 178 74Q98 90 11 68Z"/>
  <g fill="#21898a"><path d="M1 22Q40 26 44 66Q6 61 1 22M51 67Q34 35 62 23Q79 43 51 67M172 70Q163 39 195 31Q204 64 172 70M122 56Q126 20 154 21Q154 56 122 56"/></g>
  <path fill="#176575" d="M7 63Q41 44 66 77Q46 41 85 45Q85 17 111 33Q139 19 146 55Q183 41 186 70Q149 89 51 80Q14 78 7 63"/>
  <path d="M73 73Q50 56 27 64M96 75Q86 55 96 39M117 68Q134 42 160 42" stroke="#48bb99" fill="none" stroke-width="4" stroke-linecap="round"/>
  <g fill="#ff7a8c"><circle cx="55" cy="48" r="6"/><circle cx="67" cy="43" r="5"/><circle cx="143" cy="64" r="6"/><circle cx="155" cy="59" r="5"/></g>
  <path fill="#ffe4a8" d="M53 43l2 3-4 2-1-3M142 60l3 2-4 2-1-2"/>
</svg>`;
