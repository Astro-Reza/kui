import { cx } from "./cx";
import styles from "./InlineAlert.module.css";
import { textStyle } from "./Text";

interface InlineAlertProps {
  readonly tone: "danger" | "info";
  readonly title: string;
  readonly body?: string | undefined;
}

export function InlineAlert({ tone, title, body }: InlineAlertProps) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx(styles["alert"], styles[tone])}>
      <span className={styles["bar"]} aria-hidden="true" />
      <div className={styles["text"]}>
        <p className={cx(styles["title"], textStyle("ui-body-medium"))}>{title}</p>
        {body !== undefined && <p className={cx(styles["body"], textStyle("ui-body"))}>{body}</p>}
      </div>
    </div>
  );
}
