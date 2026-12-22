import { Suspense } from "react";

import Dashboard, { DashboardLoading } from "@/components/admin/Dashboard";

// The open section is in the address (?section=logs), which is only known in the browser.
export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Dashboard />
    </Suspense>
  );
}
