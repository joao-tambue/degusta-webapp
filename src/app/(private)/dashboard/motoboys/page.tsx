"use client";

import { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { SkeletonMotoboysTable } from "@/components/motoboy/components/SkeletonMotoboysTable";
import { useMotoboys } from "@/hooks/useMotoboys";
import { PermissionDenied } from "@/components/permissions/PermissionDenied";
import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";

const NavActions = dynamic(
  () => import("@/components/nav-actions").then((m) => ({ default: m.NavActions })),
  { ssr: false }
);

const MotoboysHeader = dynamic(
  () =>
    import("@/components/motoboy/components/motoboys/motoboys-header").then(
      (m) => ({ default: m.MotoboysHeader })
    ),
  { ssr: false }
);

const MotoboysTable = dynamic(
  () =>
    import("@/components/motoboy/components/motoboys/motoboys-table").then(
      (m) => ({ default: m.MotoboysTable })
    ),
  { loading: () => <SkeletonMotoboysTable />, ssr: false }
);

const AddMotoboyModal = dynamic(
  () =>
    import(
      "@/components/motoboy/components/add-motoboy/add-motoboy-modal"
    ),
  { ssr: false }
);

const EditMotoboyModal = dynamic(
  () =>
    import(
      "@/components/motoboy/components/add-motoboy/edit-motoboy/edit-motoboy-modal"
    ),
  { ssr: false }
);

type Motoboy = {
  id: string;
  name: string;
  phone_number: string;
  license_plate: string;
};

export default function Motoboys() {
  const user = useAuthStore((s) => s.user);
  if (!can(user?.role ?? null, "MOTOBOYS")) {
    return <PermissionDenied feature="Motoboys" />;
  }

  const [title] = useState<string>("Motoboys");
  const {
    motoboys,
    loading,
    error,
    deleteMotoboy,
    refetch,
    sendOrderToMotoboy,
  } = useMotoboys(2);

  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Motoboy | null>(null);

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <SidebarInset className="bg-[#F8F8F8]">
      <header className="flex h-14 shrink-0 items-center gap-2">
        <div className="flex flex-1 items-center gap-2 px-3">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1">
                  {title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="ml-auto px-3">
          <NavActions />
        </div>
      </header>

      <div className="px-6">
        <div className="bg-white rounded-lg border">
          <MotoboysHeader onAdd={() => setShowAdd(true)} />

          {loading ? (
            <SkeletonMotoboysTable />
          ) : (
            <MotoboysTable
              data={motoboys}
              onEdit={setEditing}
              onDelete={deleteMotoboy}
              onSendOrder={sendOrderToMotoboy}
            />
          )}
        </div>
      </div>

      {showAdd && (
        <Suspense fallback={null}>
          <AddMotoboyModal
            onClose={() => setShowAdd(false)}
            onSuccess={refetch}
          />
        </Suspense>
      )}

      {editing && (
        <Suspense fallback={null}>
          <EditMotoboyModal
            motoboy={editing}
            onClose={() => setEditing(null)}
            onSuccess={refetch}
          />
        </Suspense>
      )}
    </SidebarInset>
  );
}
