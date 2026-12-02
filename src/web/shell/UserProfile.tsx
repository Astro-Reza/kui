import type { ReactNode } from "react";
import { Text } from "../design-system";
import styles from "./UserProfile.module.css";

interface UserProfileProps {
  readonly name: string;
  readonly role: string;
  readonly action?: ReactNode;
}

export function UserProfile({ name, role, action }: UserProfileProps) {
  return (
    <div className={styles["profile"]} data-shell="user-profile">
      <div className={styles["identity"]}>
        <span className={styles["avatar"]} aria-hidden="true" />
        <div>
          <Text variant="ui-body-medium" tone="secondary">
            {name}
          </Text>
          <Text variant="ui-caption-medium" tone="secondary">
            {role}
          </Text>
        </div>
      </div>
      {action}
    </div>
  );
}
