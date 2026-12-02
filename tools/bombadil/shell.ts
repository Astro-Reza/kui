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
  state.window.getComputedStyle(state.document.documentElement).getPropertyValue("--scale-canvas").trim(),
);

const profileGeometry = extract((state) => {
  const profile = state.document.querySelector("[data-shell='user-profile']");
  const sidebar = profile?.closest("aside");
  if (!(profile instanceof state.window.HTMLElement) || !(sidebar instanceof state.window.HTMLElement)) {
    return { present: false, insideViewport: false, atSidebarBottom: false };
  }
  const profileBox = profile.getBoundingClientRect();
  const sidebarBox = sidebar.getBoundingClientRect();
  return {
    present: true,
    insideViewport: profileBox.bottom <= state.window.innerHeight + 1 && profileBox.top >= 0,
    atSidebarBottom: Math.abs(sidebarBox.bottom - profileBox.bottom) <= 2,
  };
});

export const canvas_scale_is_two_thirds = always(() => scale.current === "0.67");

export const sidebar_account_stays_pinned = always(() => {
  const geometry = profileGeometry.current;
  return geometry.present && geometry.insideViewport && geometry.atSidebarBottom;
});
