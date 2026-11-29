import type { KeyboardEvent } from "react";

/**
 * WAI-ARIA タブリストの矢印キー操作。
 * 左右で移動、Home/End で最初/最後へ。移動先タブへフォーカスを移す。
 */
export function handleTabKeyDown<T extends string>(
  event: KeyboardEvent,
  values: readonly T[],
  active: T,
  setActive: (value: T) => void,
  idPrefix = "tab-"
) {
  const current = values.indexOf(active);
  let next = current;
  switch (event.key) {
    case "ArrowRight":
      next = (current + 1) % values.length;
      break;
    case "ArrowLeft":
      next = (current - 1 + values.length) % values.length;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = values.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  setActive(values[next]);
  document.getElementById(`${idPrefix}${values[next]}`)?.focus();
}