import type { Animal, Food } from "./day";

function drawing(content: string, size = 100) {
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true" stroke="#573644" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
}

export const food: Record<Food, string> = {
  hay: drawing(`<g transform="rotate(-12 50 50)">
    <rect x="10" y="24" width="79" height="55" rx="14" fill="#ffb237"/>
    <rect x="11" y="24" width="77" height="40" rx="13" fill="#ffe475" stroke="none"/>
    <path d="M22 33h14m14 4h26M16 51h34m21 0h8M30 56h17M23 70h12m27-2h10" stroke="#dc821e"/>
    <path d="M28 22h8v59h-8zM63 22h8v59h-8z" fill="#72b96f" stroke-width="2"/>
    <path d="M24 24l-4-10m23 9 10-9m23 12 7-5M20 78l-7 6m39-5-6 8" stroke="#a97028"/>
  </g>`),
  carrot: drawing(`<path d="M60 35C39 4 71-2 68 23 84-10 103 20 78 28 103 31 88 51 66 40Z" fill="#63b73c"/>
    <path d="M11 83Q31 5 64 34T19 92Q8 96 11 83" fill="#ff8616"/>
    <path d="M43 40q9-8 16-2" stroke="#ffc341" stroke-width="7" fill="none"/>
    <path d="m27 54 11 8m16 0 7 5M21 74l4 4" stroke="#be5421"/>`),
  corn: drawing(`<g transform="rotate(32 50 50)">
    <rect x="28" y="7" width="44" height="79" rx="22" fill="#ffcf32"/>
    <path d="M31 25h38M28 37h43M28 49h43M28 61h43M45 10q-8 20-2 60M55 10q8 20 2 60" fill="none" stroke="#eb881d" stroke-width="2.5"/>
    <path d="M48 91C33 90 14 62 19 39Q68 57 55 91Z" fill="#81c13f"/>
    <path d="M46 92Q40 52 84 39Q80 82 55 92Z" fill="#429d55"/>
  </g>`),
};

const features = {
  cow: `
    <path d="M57 68Q30 28 11 51Q6 84 57 78M143 68Q170 28 189 51Q194 84 143 78" fill="#523b3a"/>
    <path d="M23 58q15-9 24 11-22 8-24-11M177 58q-15-9-24 11 22 8 24-11" fill="#f69789" stroke="none"/>
    <path d="M80 44Q51 2 48 32Q46 56 60 59M120 44Q149 2 152 32Q154 56 140 59" fill="#ffd58d"/>
    <path d="M36 97Q36 32 100 32T164 97Q166 152 100 152T36 97Z" fill="#fffbec"/>
    <path d="M43 68Q59 30 110 34Q107 54 83 56T43 68M148 54Q165 72 162 106Q124 120 115 92T148 54" fill="#523b3a" stroke="none"/>
    <path d="M107 33q-18-22-35-9l13 3q-18 5-11 16 15-8 29 1" fill="#523b3a"/>
    <ellipse cx="100" cy="122" rx="51" ry="28" fill="#ffafa3"/>
    <path d="M81 113l1 5m37-5-1 5" stroke="#9e4f4a" stroke-width="7"/>
    <path d="M91 130q9 10 18 0" fill="none"/>`,
  rabbit: `
    <path d="M56 79C5-9 68-22 89 69M144 79C195-9 132-22 111 69" fill="#eaa877"/>
    <path d="M66 70Q39 23 53 20T81 68M134 70Q161 23 147 20T119 68" fill="#fa8a86" stroke="none"/>
    <path d="M41 110C41 29 159 29 159 110C180 158 20 158 41 110" fill="#efb884"/>
    <path d="M62 125Q62 104 100 107T138 125Q133 148 100 146T62 125" fill="#fff5da" stroke="none"/>
    <path d="M100 121q-8 12-15 2m15-2q8 12 15 2" fill="none"/>
    <path d="M93 111Q100 107 107 111L100 118Z" fill="#df6765"/>
    <path d="M57 111l-25-3m23 12-23 4m111-13 25-3m-23 12 23 4" stroke-width="2"/>`,
  hen: `
    <path d="M72 54C36 33 51 9 77 30 78-7 114 4 106 26 142-5 159 35 127 54Z" fill="#ed5040"/>
    <path d="M34 108Q44 35 100 40T166 108C186 175 14 175 34 108" fill="#fff6d8"/>
    <path d="M100 106Q68 143 97 143T100 106" fill="#e74a35"/>
    <path d="M79 108Q100 84 121 108L100 123Z" fill="#ffaf27"/>
    <path d="M84 108h31" stroke="#cc6916"/>`,
};

function eye(x: number, y: number, asleep: boolean) {
  return asleep
    ? `<path d="M${x - 10} ${y}q10 10 20 0" stroke="#301f30" fill="none" stroke-width="5"/>`
    : `<g stroke="none"><ellipse cx="${x}" cy="${y}" rx="10" ry="13" fill="#312430"/><circle cx="${x - 3}" cy="${y - 5}" r="3.7" fill="white"/></g>`;
}

export function friend(animal: Animal, asleep: boolean) {
  const fur = { cow: "#fff8e5", rabbit: "#eaa877", hen: "#fff4d5" }[animal];
  const y = { cow: 81, rabbit: 94, hen: 86 }[animal];
  const feet = animal === "hen" ? "#ffb431" : animal === "cow" ? "#4c4146" : "#ffdfb4";
  return drawing(
    `
    <ellipse cx="100" cy="181" rx="83" ry="12" fill="#123723" opacity=".25" stroke="none"/>
    <ellipse cx="100" cy="141" rx="55" ry="42" fill="${fur}"/>
    <ellipse cx="100" cy="146" rx="32" ry="32" fill="#fff" opacity=".7" stroke="none"/>
    <ellipse cx="70" cy="172" rx="20" ry="13" fill="${feet}"/>
    <ellipse cx="130" cy="172" rx="20" ry="13" fill="${feet}"/>
    <g class="head">
      ${features[animal]}
      ${eye(71, y, asleep)}${eye(129, y, asleep)}
      <g fill="#fa7b74" opacity=".68" stroke="none"><ellipse cx="52" cy="${y + 15}" rx="10" ry="6"/><ellipse cx="148" cy="${y + 15}" rx="10" ry="6"/></g>
    </g>
    ${
      asleep
        ? `<path fill="#617bc5" d="M24 137Q100 148 176 137L183 183Q100 193 17 183Z"/>
     <path fill="none" stroke="#96d7fc" stroke-width="6" d="M43 145v39m36-37v38m36-38v38m36-40v38M24 165h152"/>
     <path fill="#c2e9ff" d="M20 133Q100 150 180 133V150Q100 167 20 150Z"/>`
        : ""
    }`,
    200,
  );
}

export const heart = drawing(
  '<path fill="#ff6d6f" stroke="white" stroke-width="6" d="M50 88Q-13 38 14 16Q32 0 50 23 68 0 86 16 113 38 50 88"/>',
);
export const moon = drawing(
  '<path fill="#ffdd6b" d="M47 6A44 44 0 1 0 94 61Q33 78 47 6"/><path fill="#ffdd6b" d="M73 5Q74 22 90 25 74 28 73 43 70 28 54 25 70 22 73 5"/>',
);
export const egg = drawing(`<path d="M18 61C18 40 33 5 50 5S82 40 82 61A32 32 0 0 1 18 61" fill="#ffd195"/>
  <path d="M21 61C21 40 33 7 50 7Q63 7 70 45T28 80Q21 74 21 61" fill="#fff5da" stroke="none"/>
  <path d="M44 21q-7 5-10 15" stroke="#fff" fill="none" stroke-width="7"/>`);
export const straw = drawing(`<path d="M5 60Q50 78 95 60Q89 95 50 95T5 60" fill="#e99432"/>
  <path d="M10 72l28 12m-7-8 27 13m-10-13 19 10m-1-8 24-10" fill="none" stroke="#ffdb6c" stroke-width="5"/>
  <path d="M5 60l8 3-6-14 18 17m70-6-8 3 6-14-18 17" fill="#e99432"/>`);
