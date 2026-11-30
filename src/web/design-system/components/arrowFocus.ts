import type { KeyboardEvent } from "react";

const forward = new Set(["ArrowRight", "ArrowDown"]);
const backward = new Set(["ArrowLeft", "ArrowUp"]);

export const moveFocusWithArrows = (event: KeyboardEvent<HTMLElement>, selector: string): void => {
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>(selector)].filter(
    (item) => !item.hasAttribute("disabled"),
  );
  if (items.length === 0) return;
  const current = items.findIndex((item) => item === document.activeElement);
  let next: number | null = null;
  if (forward.has(event.key)) next = current === -1 ? 0 : (current + 1) % items.length;
  if (backward.has(event.key)) next = current <= 0 ? items.length - 1 : current - 1;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = items.length - 1;
  if (next === null) return;
  event.preventDefault();
  items[next]?.focus();
};
