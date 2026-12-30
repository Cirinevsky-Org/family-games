import type { Choice, Round } from "./activity";

export function interaction(root: HTMLElement, choose: (index: number, strength: number) => void) {
  const targets = root.querySelector<HTMLElement>("#targets")!;
  const actions = root.querySelector<HTMLElement>("#actions")!;
  const duration = 1500;
  let hold: { button: HTMLButtonElement; start: number; pointer?: number } | undefined;

  function cancel() {
    if (!hold) return;
    hold.button.classList.remove("charging");
    hold = undefined;
  }

  function release(pointer?: number) {
    if (!hold || hold.pointer !== pointer) return;
    const { button, start } = hold;
    cancel();
    choose(Number(button.value), Math.min(1, (performance.now() - start) / duration));
  }

  function charge(pointer?: number) {
    const button = document.activeElement;
    if (!(button instanceof HTMLButtonElement) || !root.contains(button) || !button.classList.contains("hold")) return false;
    if (!hold) {
      button.classList.add("charging");
      hold = { button, start: performance.now(), pointer };
    }
    return true;
  }
  window.addEventListener("blur", cancel);

  function add(choice: Choice, index: number) {
    const button = document.createElement("button");
    button.value = String(index);
    button.setAttribute("aria-label", choice.label);
    if (choice.x !== undefined && choice.y !== undefined) {
      button.textContent = choice.icon ?? "+";
      button.style.left = choice.x / 3.6 + "%";
      button.style.top = choice.y / 2.16 + "%";
      targets.append(button);
      targets.hidden = false;
    } else {
      button.textContent = choice.label;
      actions.append(button);
      actions.hidden = false;
    }
    let strength = 1;
    if (choice.hold) {
      button.classList.add("hold");
      button.onpointerdown = (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        button.focus();
        button.setPointerCapture(e.pointerId);
        charge(e.pointerId);
      };
      // Touch browsers can retarget the click to a new button if pointerup replaces the old one.
      button.onpointerup = (e) => {
        if (hold?.pointer !== e.pointerId) return;
        strength = Math.min(1, (performance.now() - hold.start) / duration);
        cancel();
      };
      button.onpointercancel = cancel;
    }
    button.onclick = () => {
      if (button.isConnected && !hold) choose(index, strength);
    };
    return button;
  }
  function clear() {
    cancel();
    actions.hidden = targets.hidden = true;
    actions.replaceChildren();
    targets.replaceChildren();
  }
  function show(round: Round) {
    clear();
    const buttons = round.choices.map(add);
    buttons[round.hint ?? 0]?.classList.add("hint");
    buttons[0]?.focus();
  }
  function resume() {
    root.querySelector<HTMLButtonElement>("#targets button, #actions button")?.focus();
  }
  return { cancel, charge, release, clear, show, resume };
}
