"use client";

import { MenuItem } from "../../design-system";
import { signOut } from "./actions";

export function AccountSignOut() {
  return (
    <form action={signOut}>
      <MenuItem type="submit">Sign out</MenuItem>
    </form>
  );
}
