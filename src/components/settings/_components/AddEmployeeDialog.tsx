"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Loader2 } from "lucide-react";

import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";

import {
  addEmployeeSchema,
  AddEmployeeFormData,
} from "@/schemas/employee.schema";
import { useAdmins } from "@/hooks/use-admins";
import { useRoles } from "@/hooks/useRoles";

export function AddEmployeeDialog() {
  const [open, setOpen] = useState(false);
  const { register: registerAdmin, isRegistering } = useAdmins();
  const { roles, isLoading: rolesLoading } = useRoles();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<AddEmployeeFormData>({
    resolver: zodResolver(addEmployeeSchema),
    defaultValues: { role_id: undefined },
  });

  const onSubmit = async (data: AddEmployeeFormData) => {
    try {
      await registerAdmin(data);
      reset();
      setOpen(false);
    } catch {
      // erro já tratado no hook com toast
    }
  };

  const handleClose = (nextOpen: boolean) => {
    if (!isRegistering) {
      setOpen(nextOpen);
      if (!nextOpen) reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-[#FF8901] hover:bg-[#e67700]">
          <Plus className="w-4 h-4" />
          Adicionar Funcionário
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar Novo Funcionário</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nome */}
          <div className="space-y-2">
            <Label>Nome Completo *</Label>
            <Input placeholder="Ex: João Silva" {...register("name")} />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label>Email *</Label>
            <Input
              type="email"
              placeholder="joao@degusta.ao"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Telefone */}
          <div className="space-y-2">
            <Label>Nº Telefone *</Label>
            <Input placeholder="923456789" {...register("phone")} />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          {/* Cargo */}
          <div className="space-y-2">
            <Label>Cargo</Label>
            <Input placeholder="Ex: Gestor de Marketing" {...register("cargo")} />
            {errors.cargo && (
              <p className="text-sm text-red-500">{errors.cargo.message}</p>
            )}
          </div>

          {/* Senha */}
          <div className="space-y-2">
            <Label>Senha *</Label>
            <Input type="password" placeholder="********" {...register("password")} />
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          {/* Perfil */}
          <div className="space-y-2">
            <Label>Perfil</Label>
            <Controller
              name="role_id"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value != null ? String(field.value) : undefined}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={rolesLoading ? "A carregar..." : "Selecionar perfil"} />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={String(role.id)}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.role_id && (
              <p className="text-sm text-red-500">{errors.role_id.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              disabled={isRegistering}
              className="flex-1 bg-[#FF8901] hover:bg-[#e67700]"
            >
              {isRegistering ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  A adicionar...
                </>
              ) : (
                "Adicionar"
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isRegistering}
              className="flex-1"
              onClick={() => handleClose(false)}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}