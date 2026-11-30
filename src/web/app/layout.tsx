import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "../design-system/tokens/tokens.css";
import "../design-system/global.css";
import styles from "./layout.module.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata = {
  title: "KUI Volunteer Tracker",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className={styles["body"]}>{children}</body>
    </html>
  );
}
