/** Follow the on-screen layout, with directions relative to the game when its stage is turned clockwise. */
export function navigateFocus(root: HTMLElement, dx: number, dy: number, rotated = false): void {
  const active = document.activeElement;
  const from = active && root.contains(active) ? active.getBoundingClientRect() : undefined;
  let best: HTMLElement | undefined;
  let cost = Infinity;
  for (const node of root.querySelectorAll<HTMLElement>('button, a[href], [role="application"][tabindex]')) {
    if (node === active || node.matches(':disabled, [aria-disabled="true"]') || node.closest("[inert]") || !node.getClientRects().length)
      continue;
    if (!from) {
      node.focus();
      return;
    }
    const box = node.getBoundingClientRect();
    let x = box.x + box.width / 2 - from.x - from.width / 2;
    let y = box.y + box.height / 2 - from.y - from.height / 2;
    if (rotated) [x, y] = [y, -x];
    const ahead = dx * x + dy * y;
    if (ahead < 4) continue;
    const score = ahead + 2.7 * Math.abs(x * dy - y * dx);
    if (score < cost) {
      best = node;
      cost = score;
    }
  }
  best?.focus();
}
