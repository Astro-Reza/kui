"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "./cx";
import styles from "./Dialog.module.css";
import { IconButton } from "./IconButton";
import { textStyle } from "./Text";

interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly onClose: () => void;
  readonly width?: "default" | "wide";
  readonly footer?: ReactNode;
  readonly children: ReactNode;
}

export function Dialog({ open, title, onClose, width = "default", footer, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cx(styles["dialog"], styles[width])}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles["header"]}>
        <h2 id={titleId} className={cx(styles["title"], textStyle("heading-h3"))}>
          {title}
        </h2>
        <IconButton icon="line-x" label="Close" onClick={onClose} />
      </div>
      <div className={styles["body"]}>{children}</div>
      {footer !== undefined && <div className={styles["footer"]}>{footer}</div>}
    </dialog>
  );
}
