import type { ReactNode } from "react";
import styles from "./ScrollFade.module.css";

interface ScrollFadeProps {
  readonly label: string;
  readonly children: ReactNode;
}

export function ScrollFade({ label, children }: ScrollFadeProps) {
  return (
    <div className={styles["frame"]}>
      <div className={styles["scroll"]} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <span className={styles["fade"]} aria-hidden="true" />
    </div>
  );
}
