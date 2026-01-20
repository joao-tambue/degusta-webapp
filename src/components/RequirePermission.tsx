import When from "@/components/When";
import { can } from "@/utils/permissions/can";
import { permissions } from "@/utils/permissions/rbac";
import { useAuthStore } from "@/store/useAuthStore";

export function RequirePermission({ perm, children }: { perm: keyof typeof permissions; children: React.ReactNode }) {
  const { user } = useAuthStore();

  return (
    <When expr={can(user?.role, permissions[perm])}>
      {children}
      <When.Else>
        <div className="p-10 text-red-500 font-bold">
          Acesso negado.
        </div>
      </When.Else>
    </When>
  );
}