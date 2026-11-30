import Image from "next/image";
import type { ReactNode } from "react";
import { Avatar, Icon, Menu, Text, type Division } from "../design-system";
import styles from "./AppHeader.module.css";
import logo from "./logo.png";

export interface Account {
  readonly name: string;
  readonly role: string;
  readonly username: string;
  readonly division?: Division | undefined;
}

interface AppHeaderProps {
  readonly title: string;
  readonly date: string;
  readonly account: Account;
  readonly accountMenu: ReactNode;
}

const menuId = "account-menu";

export function AppHeader({ title, date, account, accountMenu }: AppHeaderProps) {
  return (
    <header className={styles["header"]}>
      <div className={styles["brand"]}>
        <Image src={logo} alt="Universitas Negeri Jakarta" className={styles["logo"]} priority />
        <Text as="p" variant="body-large" tone="on-topbar">
          {title}
        </Text>
      </div>
      <div className={styles["meta"]}>
        <Text as="p" variant="body-small" tone="on-topbar">
          {date}
        </Text>
        <button type="button" popoverTarget={menuId} aria-label="Account" className={styles["account"]}>
          <Icon name="account" size="account" tone="on-topbar" />
        </button>
        <Menu
          id={menuId}
          label="Account"
          header={
            <div className={styles["identity"]}>
              <Avatar name={account.name} division={account.division} />
              <div>
                <Text variant="ui-body-medium" tone="primary">
                  {account.name}
                </Text>
                <Text variant="ui-caption-medium" tone="muted">
                  {`${account.role} · ${account.username}`}
                </Text>
              </div>
            </div>
          }
        >
          {accountMenu}
        </Menu>
      </div>
    </header>
  );
}
