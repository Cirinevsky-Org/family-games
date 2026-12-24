const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  next: "M5 12h14m-7-7 7 7-7 7",
  sound: "M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6M19 5q7 7 0 14",
  silent: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  close: "M6 6l12 12M6 18 18 6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  play: "M7 4v16l13-8z",
  pause: "M8 5v14m8-14v14",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  trail: "M11 20 4 3l17 7-7 2-3 8ZM15 14l6 7",
  cup: "M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2q0 6 5 6m11-6h4q0 6-5 6M12 15v5M7 21h10",
  feather: "M4 20 16 8m-9 9Q3 10 12 4q6-3 9-1 0 5-2 8l-5 1 3 1q-5 6-10 4Z",
  bolt: "M14 2 4 14h7l-1 8 10-13h-7Z",
  home: "M3 11 12 3 21 11V21H15V14H9V21H3Z",
};
export function icon(name: keyof typeof icons) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}
export const names = ["Lisica", "Panda", "Mačka", "Medić"];
const fur = ["#ff842f", "#fffaf0", "#ffd052", "#b8764a"];
function head(i: number) {
  const color = fur[i]!;
  const ears =
    i % 2
      ? `<circle cx="23" cy="27" r="15"/><circle cx="77" cy="27" r="15"/>`
      : `<path d="M12 54 11 14Q13 7 40 29H60Q87 7 89 14L88 54Z" fill="${color}"/><path d="M18 42 17 22 32 34M82 42 83 22 68 34" fill="#e0574c"/>`;
  return `<g fill="#28223a">${ears}
  <path d="M8 59C8 7 92 7 92 59C92 99 8 99 8 59" fill="${color}"/>
  ${i === 0 ? '<path d="M9 55Q30 53 50 71Q70 53 91 55C91 100 9 100 9 55" fill="#fff3cd"/>' : i === 1 ? '<ellipse cx="32" cy="54" rx="13" ry="15"/><ellipse cx="68" cy="54" rx="13" ry="15"/>' : '<ellipse cx="50" cy="68" rx="21" ry="14" fill="#ffebbb"/>'}
  <circle cx="33" cy="53" r="6"/><circle cx="67" cy="53" r="6"/><circle cx="35" cy="51" r="2" fill="white"/><circle cx="69" cy="51" r="2" fill="white"/>
  <path d="M43 63Q50 58 57 63Q50 76 43 63"/><path d="M43 71Q50 79 57 71" fill="none" stroke="#28223a" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}
export function face(i: number) {
  return `<svg class="face" viewBox="0 0 100 100" aria-label="${names[i]}"><circle cx="50" cy="50" r="48" fill="${["#ffdb79", "#5bdbdc", "#ff9fbc", "#9da5ff"][i]}" stroke="white" stroke-width="4"/>${head(i)}</svg>`;
}
export function athlete(i: number, winner: boolean) {
  const paws = i === 1 ? "#28223a" : fur[i];
  const jersey = ["#e72755", "#088c92", "#db3882", "#7853d4"][i];
  return `<svg class="athlete" aria-hidden="true" viewBox="-12 5 124 142">
    <g fill="${paws}" stroke="#28223a" stroke-width="3">
      <ellipse cx="32" cy="137" rx="15" ry="8"/><ellipse cx="68" cy="137" rx="15" ry="8"/>
      <path d="${winner ? "M30 90Q17 91 8 73C0 59-14 68-7 81Q9 111 33 110M70 90Q83 91 92 73C100 59 114 68 107 81Q91 111 67 110" : "M32 89Q9 91 8 116C8 128 22 128 24 118L34 105M68 89Q91 91 92 116C92 128 78 128 76 118L66 105"}"/>
      <path d="M25 92Q50 71 75 92L78 129Q50 139 22 129Z" fill="${jersey}"/>
    </g>
    <path d="M34 87L50 111 66 87M24 122Q50 131 76 122" fill="none" stroke="#fff9db" stroke-width="5"/>
    <circle cx="50" cy="113" r="10" fill="${winner ? "#ffcc29" : "#c2eeff"}" stroke="#fff7c0" stroke-width="3"/>
    ${head(i)}</svg>`;
}
const pin = `<path d="M-19 55C-50 8-7-7-10-44C-31-99 31-99 10-44C7-7 50 8 19 55Q0 62-19 55Z" fill="url(#pin)"/><path d="M-10-40Q0-37 10-40L11-32Q0-28-11-32ZM-12-27Q0-24 12-27L15-18Q0-15-15-18Z" fill="#fa3853"/>`;
const lane = `<defs>
<linearGradient id="pin"><stop stop-color="#fbb1c4"/><stop offset=".33" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset=".96" stop-color="#c1bde7"/></linearGradient>
<radialGradient id="ball" cx=".28" cy=".2" r=".83"><stop stop-color="#ad97ff"/><stop offset=".45" stop-color="#6846ed"/><stop offset=".88" stop-color="#351398"/><stop offset="1" stop-color="#291579"/></radialGradient>
</defs>
<g transform="translate(82 126) rotate(-35) scale(.9)">${pin}</g>
<g transform="translate(279 108) rotate(39) scale(1.05)">${pin}</g>
<g transform="translate(173 86) rotate(-11)">${pin}</g>
<g transform="translate(181 177) rotate(15)">
<circle r="82" fill="url(#ball)"/><path d="M-67 22Q-42 85 34 62Q-28 108-67 22" fill="#e067ff" opacity=".58"/>
<path d="M-70-25Q-61-65-9-74Q-5-61-21-57Q-52-43-54-26Q-65-5-70-25" fill="#ded5ff" opacity=".85"/>
<g fill="#160b56" stroke="#947fea" stroke-width="2"><circle cx="17" cy="-47" r="10"/><circle cx="45" cy="-32" r="10"/><circle cx="9" cy="-10" r="13"/></g></g>`;
const glove = `<path d="M-36 81V42L-55-41Q-53-57-40-48L-25-10-34-72Q-28-88-16-75L-6-18-8-86Q2-99 12-83L13-17 20-74Q34-84 39-66L31-6Q56-41 65-19Q69-13 51 9L29 46V81Z" stroke="#144297" stroke-width="5" fill="#ffad20"/>
<path d="M-32 31-45-21-24-25-9 10 11-27 30-27 25 14-7 43Z" fill="#ff6c14"/><path d="M-31-5-6 19 29-19 27-1-5 32Z" fill="#fff7de"/><rect x="-42" y="46" width="79" height="40" rx="8" fill="#20359c"/><rect x="-39" y="54" width="74" height="7" fill="#9decff"/>`;
const goal = `<defs><radialGradient id="football" cx=".28" cy=".25" r=".8"><stop offset=".4" stop-color="white"/><stop offset="1" stop-color="#7baded"/></radialGradient></defs>
<g transform="translate(180 114) rotate(-10)">
<circle r="95" fill="url(#football)"/>
<g fill="#11234b" stroke="#192958" stroke-width="2">
<path d="M-15-40 24-19 17 23-25 28-44-11Z M-89-22-81-42-68-42-75-3-93 7Z M-32-89-2-95 25-90 14-77-22-76Z M62-63Q81-47 89-25L70-16 51-42Z M89 27Q81 54 58 75L45 68 55 38Z M-74 58-73 40-47 52-41 76-54 78Z M-14 92 15 83 30 89Q7 98-14 92"/>
<path d="M-15-40-22-76M24-19 51-42M17 23 55 38M-25 28-47 52M-44-11-75-3M-68-42-32-89M14-77 62-63M70-16 89 27M45 68 15 83M-41 76-14 92M-93 7-73 40" fill="none"/>
</g></g>
<g transform="translate(74 184) rotate(-32) scale(.94)">${glove}</g><g transform="translate(286 184) scale(-.94 .94) rotate(-32)">${glove}</g>`;
const archery = `<g transform="translate(153 147) rotate(-18) scale(.91 1)">
<circle cx="-13" r="117" fill="#783225"/><circle r="117" fill="#b85d2a"/><circle r="110" fill="#fffcd9"/>
<circle r="91" fill="#163062"/><circle r="72" fill="#2abfff"/><circle r="53" fill="#f74044"/><circle r="34" fill="#ffda3e"/><circle r="14" fill="#ff9a1d"/><circle r="5" fill="#902121"/>
<path d="M-110-4A110 110 0 0 1 90-64L-95 55Z" fill="#fff" opacity=".13"/>
</g>
<g transform="translate(153 147) rotate(-32)">
<path d="M0 0 137 23" stroke="#731f28" stroke-width="9" opacity=".36"/>
<path d="M1 0 212 0" stroke="#4c241a" stroke-width="10"/><path d="M6-2H211" stroke="#fdd895" stroke-width="5"/>
<path d="M126-4 152-26H202L176-4Z" fill="#ff313f"/><path d="M126 4 152 26H202L176 4Z" fill="#b8113b"/>
<path d="M145-4 171-26H181L155-4ZM145 4 171 26H181L155 4Z" fill="white"/>
</g>`;
export function poster(i: number) {
  const streaks = Array.from({ length: 11 }, (_, n) => `<path d="M-40 ${20 + n * 31}l${75 + ((n * 53) % 220)} -54 -230 78Z"/>`).join("");
  return `<svg class="poster" viewBox="0 0 360 280" aria-hidden="true">
  <g fill="#fff" opacity=".17">${streaks}<g transform="rotate(180 180 140)">${streaks}</g></g>
  <ellipse cx="180" cy="246" rx="120" ry="14" fill="#120c4b" opacity=".24"/>
  ${[lane, goal, archery][i]}
  <g fill="#fffbe0"><path d="M56 19l5 14 14 5-14 5-5 14-5-14-14-5 14-5ZM293 190l6 15 15 6-15 6-6 15-6-15-15-6 15-6Z"/><circle cx="305" cy="146" r="4"/><circle cx="39" cy="176" r="4"/><circle cx="264" cy="25" r="4"/></g>
  </svg>`;
}
