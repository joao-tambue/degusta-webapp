import When from "@/components/When";
import { useAuthStore } from "@/store/useAuthStore";
import { can, permissions, type PermissionKey } from "@/utils/permissions/rbac";

export function RequirePermission({ perm, children }: { perm: PermissionKey; children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);

  return (
    <When expr={can(user?.role ?? null, perm)}>
      {children}
      <When.Else>
        <div className="p-10 text-red-500 font-bold">
          Acesso negado.
        </div>
      </When.Else>
    </When>
  );
}
