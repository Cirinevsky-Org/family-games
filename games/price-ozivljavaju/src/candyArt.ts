const heart = ["#f2223c", "M0 37 C-85 -20 -21 -52 0 -24 C21 -52 85 -20 0 37Z"] as const;
const star = ["#ffbf04", "M0 -43 L12 -14 L42 -13 L19 7 L25 36 L0 21 L-25 36 L-19 7 L-42 -13 L-12 -14 Z"] as const;
const diamond = ["#1285f3", "M0 -42 L33 0 L0 42 L-33 0 Z"] as const;

export const candyArt = [heart, star, diamond] as const;
export const keyArt = [heart, diamond, star] as const;
