import { head, fur } from "#shared/ui/animals";
import type { Topping } from "./orders";

export function svg(art: string, viewBox = "0 0 100 100") {
  return `<svg viewBox="${viewBox}" aria-hidden="true">${art}</svg>`;
}

export const star = svg(
  '<path d="M50 6Q55 6 65 33L93 37Q100 40 77 62L79 90Q78 96 50 80Q22 96 21 90L23 62Q0 40 7 37L35 33Q45 6 50 6Z" fill="currentColor" stroke="#953d28" stroke-width="4"/><path d="M37 43L45 42 51 24" fill="none" stroke="#fff9cd" stroke-width="6" stroke-linecap="round"/>',
);

export const bell = svg(`<path fill="#f1ad25" stroke="#783526" stroke-width="5" d="M38 12h24v10H38zM45 24h10v9H45zM13 73c0-59 74-59 74 0Z"/>
<path fill="none" stroke="#fff1a1" stroke-width="8" stroke-linecap="round" d="M29 57Q31 43 47 41"/>
<rect x="7" y="72" width="86" height="15" rx="7" fill="#6a3245"/>`);

export function customer(i: number) {
  return svg(
    `<g stroke="#332239" stroke-width="2.5">
    <path d="M17 103V90Q16 66 50 67T83 90V103" fill="${fur[i]}"/>
    <path fill="#ec4b46" d="M50 85Q16 62 29 99L50 90Q87 112 71 76Z"/>
  </g>${head(i)}
  <g fill="${fur[i]}" stroke="#332239" stroke-width="2"><ellipse cx="22" cy="99" rx="14" ry="9"/><ellipse cx="78" cy="99" rx="14" ry="9"/></g>
  <g fill="#e97372" opacity=".58"><ellipse cx="23" cy="65" rx="7" ry="4"/><ellipse cx="77" cy="65" rx="7" ry="4"/></g>
  `,
    "0 0 100 110",
  );
}

const fruits = {
  jagoda: `<path fill="#de243f" stroke="#971a35" stroke-width="4" d="M50 21C107 10 84 78 54 93Q50 96 45 93C16 78-7 10 50 21Z"/>
    <path fill="#ff5360" d="M51 24Q4 19 36 70Q47 75 58 51Z"/>
    <path d="M33 51v3m17-7v3m17 4v3M44 67v3m12 6v3" stroke="#ffdc78" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 17Q18-2 34 19Q3 31 43 30Q46 51 58 29Q95 37 67 18Q82-1 50 17" fill="#6bb53a" stroke="#2f773d" stroke-width="4"/>`,
  banana: `<circle cx="50" cy="53" r="42" fill="#e99c2d" stroke="#b36123" stroke-width="3"/><circle cx="50" cy="47" r="40" fill="#fff5a4" stroke="#ffcc41" stroke-width="5"/>
    <path fill="#f8d26b" d="M50 42Q75 7 81 49L57 53Q56 90 29 60L41 49Q8 25 43 20Z"/>
    <path stroke="#b86233" stroke-width="6" stroke-linecap="round" d="M50 39v1m8 10v1m-15-1v1"/>`,
  borovnica: `<circle cx="51" cy="51" r="42" fill="#41328e" stroke="#271e63" stroke-width="4"/><circle cx="47" cy="44" r="36" fill="#615adb"/>
    <ellipse cx="37" cy="32" rx="16" ry="10" transform="rotate(-32 37 32)" fill="#b5bdff"/><path fill="#29245d" d="M60 42L66 52 79 53 71 63 72 76 60 69 47 75 49 62 40 51 55 52Z"/>`,
  gljiva: `<path fill="#fff5df" stroke="#753f2a" stroke-width="5" d="M39 45L31 83Q50 96 69 83L61 45Z"/>
    <path d="M8 59C-2-6 102-6 92 59Q73 48 53 54T8 59" fill="#c87c44" stroke="#753f2a" stroke-width="5"/>
    <path stroke="#ffd99d" stroke-width="9" stroke-linecap="round" fill="none" d="M24 39Q27 27 46 25"/>`,
  rajčica: `<circle cx="50" cy="50" r="42" fill="#fd7552" stroke="#be252b" stroke-width="6"/>
    <circle cx="50" cy="50" r="31" fill="#dc272b"/><path stroke="#ff9465" stroke-width="10" d="M49 50V15M49 50L20 70M49 50L82 69"/>
    <path stroke="#ffda79" stroke-width="6" stroke-linecap="round" d="M31 36l4 4m-9 10h6m35-14-4 4m9 10h-6M41 70l2-4m14 4-2-4"/>`,
  maslina: `<circle cx="50" cy="50" r="29" fill="none" stroke="#30213c" stroke-width="23"/>
    <path stroke="#806083" stroke-width="9" stroke-linecap="round" fill="none" d="M21 45Q23 19 52 21"/>`,
};
export function ingredient(item: Topping) {
  return svg(fruits[item]);
}

export function plate(pizza: boolean) {
  const freckles = Array.from({ length: 34 }, (_, i) => {
    const angle = i * 2.4,
      r = Math.sqrt(i) * 18;
    return `<circle cx="${(Math.cos(angle) * r).toFixed(1)}" cy="${(Math.sin(angle) * r).toFixed(1)}" r="${2 + (i % 4)}"/>`;
  }).join("");
  return svg(
    `<defs>
    <radialGradient id="crust"><stop stop-color="#f8b453"/><stop offset=".78" stop-color="#fcbe56"/><stop offset=".93" stop-color="#ffdc86"/><stop offset="1" stop-color="#d77b29"/></radialGradient>
    <radialGradient id="cake"><stop stop-color="#ffd582"/><stop offset=".86" stop-color="#f2a04b"/><stop offset="1" stop-color="#d06a29"/></radialGradient>
  </defs>
  <circle cy="6" r="154" fill="#216378"/>
  <circle r="154" fill="#fffdf3" stroke="#ebfffc" stroke-width="4"/>
  <circle r="145" stroke="#21a7b3" stroke-width="10" fill="#cee7df"/>
  <circle r="145" stroke="#fffae5" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13" fill="none"/>
  <circle r="130" fill="#fff9e6" stroke="#9dd4cb" stroke-width="3"/>
  <circle r="120" cy="7" fill="#96421e"/>
  ${
    pizza
      ? `<circle r="120" fill="url(#crust)"/><circle r="103" fill="#d33c20"/>
  <path fill="#ffdf68" d="M0-94Q44-107 65-68T96-10Q110 33 70 66T19 93Q-21 108-52 78T-91 37Q-108-5-82-47T-36-85Z"/>
  <g fill="#ffc030">${freckles}</g>`
      : `<circle cy="7" r="117" fill="#ffb745"/><circle r="118" fill="url(#crust)" stroke="#ae4d21" stroke-width="3"/>
  <circle r="107" fill="url(#cake)"/><g fill="#bb5622" opacity=".27">${freckles}</g>
  <path d="M-91-69Q-55-120 9-113" fill="none" stroke="#ffe8a6" stroke-linecap="round" stroke-width="5"/>`
  }
  `,
    "-162 -162 324 324",
  );
}

export const shelf = svg(
  `<path d="M5 108H295" stroke="#904c38" stroke-width="12" stroke-linecap="round"/><path d="M6 105H294" stroke="#f9b467" stroke-width="6" stroke-linecap="round"/>
<g fill="#fff6de" stroke="#659c93" stroke-width="3">
<rect x="30" y="39" width="56" height="62" rx="11"/><rect x="98" y="57" width="49" height="44" rx="9"/></g>
<path fill="#ee7c39" d="M30 33H86V45H30ZM98 52H147V63H98Z"/>
<path fill="#a74439" d="M37 63H79V89Q58 98 37 89Z"/><path fill="#eab353" d="M105 72H140V91H105Z"/>
<g fill="#338460"><ellipse cx="222" cy="42" rx="13" ry="34"/><path d="M222 75Q149 80 165 32Q187 18 222 75M222 75Q291 61 272 16Q242 10 222 75"/></g>
<path fill="#82b63b" d="M224 80Q244 30 239 22Q196 27 224 80M218 80Q212 34 177 47Q171 68 218 80"/>
<path fill="#ec6741" d="M184 66H258L249 101H194Z"/><path stroke="#ffb14f" stroke-width="9" d="M182 69H260"/>`,
  "0 0 300 120",
);
