import { levels } from "./route";
import "./album.css";

const eyes = `
  <g fill="#23213b" stroke="none">
    <ellipse cx="38" cy="48" rx="4" ry="5.5"/><ellipse cx="62" cy="48" rx="4" ry="5.5"/>
    <circle fill="white" cx="37" cy="46" r="1.6"/><circle fill="white" cx="61" cy="46" r="1.6"/>
  </g>`;

const stickers = [
  {
    name: "Parna lokomotiva",
    color: "#5fd1ee",
    art: `
      <path fill="white" stroke="none" d="M66 31q-9-3-7-8-7 0-8-4-10 4-9-5 5-6 11 0 7-4 9 4 9 2 4 13"/>
      <path fill="#283f59" d="M62 50v-9l-5-7v-5h18v5l-5 7v9"/>
      <path fill="#ef4130" d="M23 34h25v12h23a9 9 0 0 1 9 9v12H23z"/>
      <path fill="#ffcf35" d="M18 34l5-8h24l6 8zM23 57h25v5H23z"/>
      <rect x="29" y="39" width="13" height="13" rx="3" fill="#cef5ff"/>
      <path fill="#237ccd" d="M48 46h24v20H48z"/>
      <path stroke="#fcdc51" d="M54 48v16m11-16v16"/>
      <path fill="#ffc731" d="M18 65h62l4 6H18z"/>
      <g fill="#263859">
        <circle cx="34" cy="70" r="12"/><circle cx="56" cy="72" r="9"/><circle cx="74" cy="72" r="8"/>
      </g>
      <path stroke="#fff1bc" stroke-width="4" d="M34 70l22 2h18"/>
      <circle cx="34" cy="70" r="5" fill="#fc4539" stroke="#fff1bc"/>`,
  },
  {
    name: "Skretnica",
    color: "#9dda66",
    art: `
      <path fill="#875129" d="M44 21q6-8 12 0v59H44z"/>
      <path stroke="#ffcc72" d="M48 24v52"/>
      <path fill="#f34134" d="M24 26h43v-6l18 15-18 15v-6H24z"/>
      <path fill="#0072a9" d="M76 53H33v-6L15 62l18 15v-6h43z"/>
      <path stroke="#fffbe7" fill="none" stroke-width="5" d="M35 35h34m-6-5 7 5-7 5m1 22H30m6-5-7 5 7 5"/>
      <path fill="#358049" d="M33 81q0-9 10-3 8-7 12 0 8-8 12 2-17 10-34 1z"/>`,
  },
  {
    name: "Bundeva",
    color: "#ffda63",
    art: `
      <path fill="#5a9839" d="M46 41q5-13-5-19l7-5q7 6 6 13 6-14 21-8-4 14-21 10v10z"/>
      <path fill="#ff8124" d="M50 34C17 17 7 72 35 76q15 9 30 0c28-4 18-59-15-42Z"/>
      <ellipse cx="50" cy="56" rx="18" ry="25" fill="#ffa724" stroke="#c9500d"/>
      <path stroke="#ffdf81" stroke-width="4" fill="none" d="M26 48q2-6 7-8m10 0 4-3"/>
      ${eyes}
      <path fill="#7e302c" d="M41 59q9 3 18 0-8 18-18 0z"/>
      <path stroke="#ed4f28" stroke-width="5" d="M29 56h5m32 0h5"/>`,
  },
  {
    name: "Snjegović",
    color: "#768be5",
    art: `
      <path fill="#c7edff" d="M29 76q1-20 21-19t21 19q-21 16-42 0"/>
      <path fill="#f13748" d="M59 60l13 11-7 7-13-16"/>
      <circle cx="50" cy="46" r="22" fill="#fffeef"/>
      <path fill="#f13748" d="M28 37c-1-18 14-24 28-20l15 5-8 7 7 11Z"/>
      <path stroke="#ffcb4c" stroke-width="4" d="M39 24l-2 7m10-8-2 8m10-7-2 8"/>
      <path fill="#fffdf3" d="M27 33q22-6 46 3v8q-21-6-46-3z"/>
      <circle cx="71" cy="22" r="7" fill="#fffdf3"/>
      ${eyes}
      <path fill="#ff9326" stroke="#b44124" d="M49 51l10 4-10 2q-4-3 0-6Z"/>
      <path stroke="#ff968a" stroke-width="4" d="M35 55h3m24 0h3"/>
      <path fill="#ea364a" d="M31 59q19 9 38 0v9q-19 9-38 0Z"/>
      <path stroke="#ffcc39" stroke-width="4" d="M39 64v5m8-4v5m8-5v5"/>
      <circle cx="50" cy="78" r="2"/>`,
  },
  {
    name: "Kravica",
    color: "#97dcad",
    art: `
      <path fill="#ffe59e" d="M38 31Q25 33 29 18q-12 13 1 21m32-8q13 2 9-13 12 13-1 21"/>
      <path fill="#48303e" d="M30 37Q8 23 14 42q6 10 16 3m40-8q22-14 16 5-6 10-16 3"/>
      <path stroke="#ffa397" stroke-width="5" d="M21 39l5 2m53-2-5 2"/>
      <ellipse fill="#fffae8" cx="50" cy="48" rx="25" ry="26"/>
      <path fill="#392f3d" stroke="none" d="M27 41q8-15 17-5 9 18-11 20-8-2-6-15m15-18q15-9 23 5-3 4-10 2-12 6-13-7"/>
      <g fill="white" stroke="none"><circle cx="38" cy="48" r="7"/><circle cx="62" cy="48" r="7"/></g>
      ${eyes}
      <ellipse fill="#ffb5a7" cx="50" cy="65" rx="21" ry="14"/>
      <path stroke="#913d47" stroke-width="6" d="M40 63v1m20-1v1"/>
      <path stroke="#913d47" fill="none" d="M46 71q4 4 8 0"/>`,
  },
  {
    name: "Božićna jelka",
    color: "#4052a0",
    art: `
      <path fill="#aa5a3b" d="M44 69h12v13H44z"/>
      <path fill="#1e9d74" d="M50 23 28 46h8L23 61h10L18 73q32 8 64 0L67 61h10L64 46h8z"/>
      <path fill="none" stroke="#ffdb59" stroke-width="3" d="M34 41q9 7 28-3m-29 17q19 11 35-3M29 67q21 10 42-1"/>
      <path fill="#ffce2d" d="M50 10l4 9 10 2-8 7 2 9-8-5-8 5 2-9-8-7 10-2z"/>
      <g fill="#fb4146" stroke="#fff2b1" stroke-width="2">
        <circle cx="43" cy="45" r="4"/><circle cx="57" cy="58" r="4"/>
        <circle cx="37" cy="70" r="4"/><circle cx="68" cy="69" r="4"/>
      </g>`,
  },
];

export function sticker(level: number): string {
  const { name, color, art } = stickers[level]!;
  return `<svg class="sticker" role="img" aria-label="Naljepnica · ${name}" viewBox="0 0 100 100">
    <circle fill="#fff" cx="50" cy="50" r="49"/>
    <circle fill="${color}" stroke="#ffbd2e" stroke-width="4" cx="50" cy="50" r="42"/>
    <path d="M15 34Q33 0 69 14" stroke="#fff1ae" stroke-width="2" fill="none"/>
    <path fill="#fff" d="M21 48l2 5 4 1-4 1-2 5-1-5-5-1 5-1zm55-22 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
    <g stroke="#31253c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art}</g>
  </svg>`;
}

export function prize(level: number): string {
  return `<div class="prize">
    <svg aria-hidden="true" viewBox="0 0 320 100">
      <path fill="#ffe766" d="M44 12l5 15 13 4-13 4-5 15-5-15-13-4 13-4zM266 52l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/>
      <path stroke="#ff826b" stroke-width="7" d="M19 54l-9 10m64-56 7 13m222 20 9-9M235 74l9 15"/>
      <path stroke="#63e8df" stroke-width="7" d="M73 73l11-12m157-38 14-9M41 85l7-6m248-9 8 10"/>
      <circle cx="279" cy="33" r="6" fill="#ffbe11"/><circle cx="97" cy="45" r="5" fill="white"/>
    </svg>
    ${sticker(level)}
  </div>`;
}

export function album(completed: number): string {
  const earned = levels.filter((_, i) => completed & (1 << i)).length;
  const slots = levels.map((name, i) => {
    const collected = completed & (1 << i);
    return `<li class="${collected ? "collected" : "missing"}">
      <div class="stamp">${sticker(i)}</div>
      <span>${i + 1}. ${name}</span>
      ${collected ? "" : '<span class="sr">Naljepnica još nije osvojena</span>'}
    </li>`;
  });
  return `<h1 class="sign">Moje naljepnice <span>${earned} / ${levels.length}</span></h1>
    <ol class="album">${slots.join("")}</ol>`;
}
