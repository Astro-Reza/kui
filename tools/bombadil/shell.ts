import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
import {
  noConsoleErrors,
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
  defaultActions,
} from "@antithesishq/bombadil/browser/defaults";

export { defaultActions as explore };
export { noConsoleErrors, noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections };

const scale = extract((state) =>
  Number.parseFloat(
    state.window.getComputedStyle(state.document.documentElement).getPropertyValue("--scale-canvas"),
  ),
);

const profileGeometry = extract((state) => {
  const profile = state.document.querySelector("[data-shell='user-profile']");
  const sidebar = profile?.closest("aside");
  if (!(profile instanceof state.window.HTMLElement) || !(sidebar instanceof state.window.HTMLElement)) {
    return { present: false, atSidebarBottom: true, insideVisualViewport: true };
  }
  const profileBox = profile.getBoundingClientRect();
  const sidebarBox = sidebar.getBoundingClientRect();
  const canvasScale = Number.parseFloat(
    state.window.getComputedStyle(state.document.documentElement).getPropertyValue("--scale-canvas"),
  );
  return {
    present: true,
    atSidebarBottom: Math.abs(sidebarBox.bottom - profileBox.bottom) <= 2,
    insideVisualViewport: profileBox.bottom * canvasScale <= state.window.innerHeight + 1,
  };
});

export const canvas_scale_is_two_thirds = always(() => Math.abs(scale.current - 0.67) < 0.0001);

export const sidebar_account_stays_pinned = always(() => {
  const geometry = profileGeometry.current;
  return geometry.atSidebarBottom && geometry.insideVisualViewport;
});
