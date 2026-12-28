import { moon } from "./friends";

const barn = `<svg class="barn" viewBox="0 0 300 180" stroke="#874638" stroke-width="4" stroke-linejoin="round">
  <path d="M209 159V51A32 32 0 0 1 273 51V159" fill="#eedcb9"/>
  <path d="M204 49Q204-2 241 2T278 49Z" fill="#37646d"/>
  <path d="M205 73H272M205 89H272" stroke="#c19878"/>
  <path d="M30 78 114 12 249 72V162H30Z" fill="#d95238"/>
  <path d="M197 85H249V162H197Z" fill="#ac3d39"/>
  <path d="M47 85v76M61 82v79M166 82v79M180 87v74" stroke="#e86949"/>
  <path d="M13 85 48 32 112 6 216 12 249 38 273 85H184L112 27 35 89Z" fill="#365568"/>
  <path d="M13 85 48 32 112 6 171 32 207 85" fill="#dc5b42" stroke="#fff4d7" stroke-width="10"/>
  <path d="M73 162V90h80v72ZM94 41h36v30H94Z" fill="#682d39" stroke="#fff4d7" stroke-width="6"/>
  <path d="M73 90l80 72m0-72-80 72" stroke="#fff4d7" stroke-width="6"/>
  <path class="light" d="M97 44h30v24H97z" stroke="none"/>
  <path d="M112 44v25M94 56h36" stroke="#fff4d7"/>
</svg>`;

const orchard = `<svg class="orchard" viewBox="0 0 300 175">
  <g id="tree"><path d="M70 157 74 75 84 78 93 157Z" fill="#9d593c"/>
    <path d="M79 127 48 93M80 118 114 78" stroke="#9d593c" stroke-width="10"/>
    <path d="M46 111C-1 116-12 57 31 50 34-2 99-21 117 35 167 29 164 112 118 107Q82 134 46 111" fill="#35855b"/>
    <path d="M17 86Q5 55 38 49C33 14 92-18 109 33Q109 64 72 61Q65 99 17 86" fill="#75af4e"/>
    <circle cx="47" cy="68" r="10" fill="#ff7144"/><circle cx="86" cy="33" r="8" fill="#ff7144"/>
    <circle cx="99" cy="89" r="10" fill="#ff7144"/>
  </g><use href="#tree" transform="translate(125 30) scale(.8)"/>
</svg>`;

const cloud = `<svg viewBox="0 0 215 68"><path fill="#fffef0" d="M20 66Q-20 62 26 44C22 23 48 13 61 24 78-14 145-4 143 36 167 16 195 31 185 50Q232 59 196 66Z"/></svg>`;

export const landscape = `
  <div class="stars"></div>
  <div class="sun"></div><div class="moon">${moon}</div>
  <div class="clouds">${cloud}${cloud}</div>
  <svg class="hills" viewBox="0 0 1200 700" preserveAspectRatio="none">
    <path d="M0 245Q230 138 513 229T1200 130V700H0Z" fill="#78b994"/>
    <path d="M0 215Q212 153 485 259T1200 180V700H0Z" fill="#b0cd69"/>
    <path d="M0 300Q500 172 1200 276V700H0Z" fill="#8bb84b"/>
    <path d="M0 326Q406 261 639 281T1200 264V700H0Z" fill="#edce82"/>
  </svg>
  ${barn}${orchard}
  <svg class="hills" viewBox="0 0 1200 700" preserveAspectRatio="none">
    <defs>
      <pattern id="fence" width="90" height="90" patternUnits="userSpaceOnUse">
        <path d="M0 25H90M0 53H90" stroke="#c58755" stroke-width="14"/><path d="M0 23H90M0 51H90" stroke="#ffe2a5" stroke-width="11"/>
        <path d="M35 90V8L45 1 55 8V90" fill="#fff2cd"/><circle cx="45" cy="24" r="2" fill="#aa865b"/>
      </pattern>
      <linearGradient id="lawn" x2="0" y2="1"><stop stop-color="#c5e165"/><stop offset="1" stop-color="#679c39"/></linearGradient>
      <pattern id="grass" width="163" height="136" patternUnits="userSpaceOnUse">
        <path d="M29 36l-9-13m10 11 3-17m0 20 12-10M113 101l-5-7m7 6 6-14" stroke="#40843b" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>
        <path d="M66 79h18m12-56h12M33 118h10" stroke="#f4f795" stroke-width="7" stroke-linecap="round" opacity=".6"/>
      </pattern>
      <path id="meadow" d="M0 319Q307 295 618 326T1200 312V700H0Z"/>
    </defs>
    <path fill="url(#fence)" d="M0 270h1200v90H0z"/>
    <use href="#meadow" fill="url(#lawn)"/><use href="#meadow" fill="url(#grass)"/>
  </svg>
  <svg class="flowers" viewBox="0 0 300 190">
    <g id="bloom">
      <path d="M44 166Q17 84 45 45M41 144Q-21 80 37 119M37 121Q89 55 43 118" stroke="#41883e" fill="#41883e" stroke-width="8"/>
      <path d="M46 28C28-7-8 26 21 41-9 68 23 90 40 66 64 101 84 62 66 52 106 31 73 7 59 30Q54 0 46 28" fill="#fff5ce"/>
      <circle cx="45" cy="46" r="16" fill="#ffb02c"/>
    </g>
    <use href="#bloom" transform="translate(110 45) scale(.85)"/><use href="#bloom" transform="translate(195 118) scale(.52)"/>
  </svg>
  <svg class="flowers right" viewBox="0 0 300 190"><use href="#bloom"/><use href="#bloom" transform="translate(105 76) scale(.63)"/></svg>
  <div class="shade"></div>`;
