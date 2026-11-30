export const tokens = [
  "--color-bg-canvas",
  "--color-bg-surface",
  "--color-text-primary",
  "--color-text-subtle",
  "--font-family-sans",
  "--font-size-heading-h2",
  "--font-size-ui-body",
  "--font-weight-bold",
  "--font-weight-regular",
  "--line-height-tight",
  "--line-height-ui",
  "--space-grid-4",
  "--space-grid-8",
  "--radius-card",
  "--border-width-default",
] as const;

export type Token = (typeof tokens)[number];
