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
