"use client";

import dynamic from "next/dynamic";
import { CustomersSkeleton } from "@/components/customers/CustomersSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const CustomersScreen = dynamic(
  () =>
    import("@/components/customers/CustomersScreen").then((m) => ({
      default: m.CustomersScreen,
    })),
  { loading: () => <CustomersSkeleton />, ssr: false },
);

export default function CustomersPage() {
  return (
    <PanelPage>
      <CustomersScreen />
    </PanelPage>
  );
}
