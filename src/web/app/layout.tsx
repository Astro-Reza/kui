import type { ReactNode } from "react";
import "../design-system/tokens/tokens.css";
import styles from "./layout.module.css";

export const metadata = {
  title: "KUI Volunteer Tracker",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en">
      <body className={styles["body"]}>{children}</body>
    </html>
  );
}
