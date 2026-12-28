export const names = ["Lisica", "Panda", "Mačka", "Medić"];
export const fur = ["#ff842f", "#fffaf0", "#ffd052", "#b8764a"];
export function head(i: number) {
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
