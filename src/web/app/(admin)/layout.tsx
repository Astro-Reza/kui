import type { ReactNode } from "react";
import { AdminFrame } from "../../features/admin-home";
import { MockDevPanel, OpenTabsPanel } from "../../features/open-tabs";

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { readonly children: ReactNode }) {
  return (
    <AdminFrame
      dock={
        <>
          <OpenTabsPanel />
          <MockDevPanel />
        </>
      }
    >
      {children}
    </AdminFrame>
  );
}
