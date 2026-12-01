import type { ReactNode } from "react";
import { AdminFrame } from "../../features/admin-home";

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { readonly children: ReactNode }) {
  return <AdminFrame>{children}</AdminFrame>;
}
