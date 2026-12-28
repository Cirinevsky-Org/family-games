function grove(count: number, colour: string, y: number) {
  return Array.from({ length: count }, (_, i) => {
    const x = (1200 * i) / (count - 1);
    const scale = 0.3 + Math.abs(600 - x) / 800 + ((i * 37) % 11) * 0.035;
    return `<path fill="${colour}" transform="translate(${x} ${y + 22 * Math.cos(i)}) scale(${scale})" d="M0 -240 -50 -144 -29 -155 -74 -79 -40 -91 -95 -10 -10 -20 -10 26 10 26 10 -20 97 -4 48 -78 76 -71 30 -154 48 -145Z"/>`;
  }).join("");
}

const oak = `<path fill="#142047" d="M0 671Q63 573 45 329Q32 95 130 0H280Q144 65 130 239Q229 254 299 159L280 218L389 177Q317 246 131 291C110 499 139 526 265 578L154 578L190 630L105 606Z"/>
  <path fill="#26446b" d="M223 0Q91 123 126 391Q104 322 98 225Q74 326 100 450Q55 305 98 144Q142 46 223 0"/>
  <path fill="#0c1937" d="M0 0H356Q363 50 305 53Q300 105 232 84Q186 159 131 113Q108 182 56 153L0 251Z"/>
  <path fill="#184765" d="M91 438Q125 358 83 274Q148 326 91 438M159 199Q162 129 220 121Q226 177 159 199M184 207Q198 167 250 175Q244 216 184 207"/>
  <path fill="#16506a" d="M0 707V472Q63 468 65 555Q130 518 157 605Q166 552 244 567Q227 629 167 634Q245 581 288 635Q350 601 405 720Z"/>
  <path fill="#082441" d="M0 720V557Q65 590 68 670Q105 584 135 659Q220 599 202 692Q244 633 321 700Q351 666 497 720Z"/>
  <path fill="#38aaa2" d="M50 608Q17 506 3 552Q16 597 50 608M64 631Q55 556 116 551Q119 612 64 631M211 661Q180 611 146 604Q129 661 211 661"/>
  <g class="mushroom"><path fill="#ffe4c1" d="M126 668L119 621L144 619L151 664Q144 673 126 668"/>
  <path fill="#ff755f" d="M77 633C88 580 141 556 173 619Q148 639 77 633"/>
  <g fill="#fff5c3"><circle cx="105" cy="610" r="6"/><circle cx="127" cy="597" r="7"/><circle cx="148" cy="611" r="5"/></g></g>`;

const stars = Array.from(
  { length: 60 },
  (_, i) => `<circle cx="${(i * 617) % 1200}" cy="${(i * i * 113) % 310}" r="${1 + (i % 3)}" opacity="${0.4 + 0.2 * (i % 4)}" />`,
).join("");
const lights = Array.from(
  { length: 22 },
  (_, i) => `<i style="left:${(i * 67) % 100}%;top:${23 + ((i * 19) % 72)}%;animation-delay:-${i * 0.6}s"></i>`,
).join("");

export const woods = `<svg viewBox="0 0 1200 720" preserveAspectRatio="none">
  <defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#131848"/><stop offset=".29" stop-color="#4866a2"/><stop offset=".55" stop-color="#60e1d7"/>
    </linearGradient>
    <linearGradient id="meadow" x2="0" y2="1">
      <stop stop-color="#238e91"/><stop offset="1" stop-color="#072244"/>
    </linearGradient>
  </defs>
  <path fill="url(#sky)" d="M0 0H1200V720H0Z"/>
  <g class="valley"><g fill="#fff5c3">${stars}</g>
  <path fill="#4188a7" d="M0 150Q326 146 639 292Q926 151 1200 140V470H0Z"/>
  ${grove(27, "#326585", 373)}
  ${grove(15, "#1b436b", 415)}</g>
  <path fill="url(#meadow)" d="M0 279Q532 420 667 388Q1003 363 1200 272V720H0Z"/>
  <path fill="#82cabd" opacity=".38" d="M630 391Q447 408 617 436T614 505Q216 590 624 720H820Q393 568 704 510Q871 452 649 431T643 391"/>
  <path fill="#114569" d="M0 486Q587 583 321 628Q201 652 573 720H0Z"/>
  <path fill="#0a3355" d="M1200 469Q925 615 798 616Q687 632 893 720H1200Z"/>
  ${oak}<g transform="translate(1200) scale(-1 1)">${oak}</g>
</svg><div class="moon"></div>${lights}`;
