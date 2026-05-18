"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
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
  addEmployeeSchema,
  AddEmployeeFormData,
} from "@/schemas/employee.schema";
import { useAdmins } from "@/hooks/use-admins";

// ─── Component ────────────────────────────────────────────────────────────────

export function AddEmployeeDialog() {
  const [open, setOpen] = useState(false);
  const { register: registerAdmin, isRegistering } = useAdmins();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddEmployeeFormData>({
    resolver: zodResolver(addEmployeeSchema),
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

          {/* Senha */}
          <div className="space-y-2">
            <Label>Senha *</Label>
            <Input type="password" placeholder="********" {...register("password")} />
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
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