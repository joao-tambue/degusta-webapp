"use client";

import { useState } from "react";
import { Mail, Briefcase, Calendar, Trash2, Loader2, Download } from "lucide-react";

import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Skeleton } from "../ui/skeleton";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

import { AddEmployeeDialog } from "./_components/AddEmployeeDialog";
import { useAdmins } from "@/hooks/use-admins";
import { exportService } from "@/services/export.service";

function EmployeeCardSkeleton() {
  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-1 flex-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-3 w-40" />
      </div>
      <Skeleton className="h-6 w-20 rounded-full" />
    </Card>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function EmployeeManagement() {
  const { admins, isLoading, isError, remove, isRemoving, removingId } =
    useAdmins();

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    remove(id);
    setPendingDeleteId(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-44 rounded-md" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <EmployeeCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="p-12 text-center">
        <p className="text-red-500">
          Erro ao carregar funcionários. Tente novamente.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600 text-sm">
          Total:{" "}
          <span className="font-medium text-black">{admins.length}</span>{" "}
          funcionários
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={exportService.users}
            className="flex items-center gap-2 border border-gray-200 text-gray-700 rounded px-3 py-2 text-xs sm:text-sm hover:bg-gray-50"
          >
            <Download size={14} /> Exportar CSV
          </button>
          <AddEmployeeDialog />
        </div>
      </div>

      {/* Grid */}
      {admins.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {admins.map((admin) => {
            const isDeletingThis = isRemoving && removingId === admin.id;

            return (
              <Card
                key={admin.id}
                className={`p-6 transition-opacity ${isDeletingThis ? "opacity-50 pointer-events-none" : ""}`}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {getInitials(admin.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {admin.name}
                        </h4>
                        <Badge
                          variant={
                            admin.role?.name === "SUPERADMIN"
                              ? "default"
                              : "secondary"
                          }
                          className="text-xs mt-0.5"
                        >
                          {admin.role?.name ?? "—"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span className="truncate">{admin.email}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <Briefcase className="w-4 h-4 shrink-0" />
                      <span>{admin.cargo ?? "Sem cargo"}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>
                        Desde{" "}
                        {new Date(admin.data_joined).toLocaleDateString(
                          "pt-PT",
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <Badge
                      variant="outline"
                      className={
                        admin.is_active
                          ? "border-green-500 text-green-600"
                          : "border-red-400 text-red-500"
                      }
                    >
                      {admin.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end pt-2 border-t">
                    <AlertDialog
                      open={pendingDeleteId === admin.id}
                      onOpenChange={(open) =>
                        setPendingDeleteId(open ? admin.id : null)
                      }
                    >
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isDeletingThis}
                        >
                          {isDeletingThis ? (
                            <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                          ) : (
                            <Trash2 className="w-4 h-4 text-red-500" />
                          )}
                        </Button>
                      </AlertDialogTrigger>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Remover Funcionário
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tens a certeza que queres remover{" "}
                            <span className="font-semibold text-black">
                              {admin.name}
                            </span>
                            ? Esta acção não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter>
                          <AlertDialogCancel
                            onClick={() => setPendingDeleteId(null)}
                          >
                            Cancelar
                          </AlertDialogCancel>
                          <Button
                            variant="destructive"
                            onClick={() => handleDelete(admin.id)}
                            disabled={isRemoving}
                          >
                            {isRemoving ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                A remover...
                              </>
                            ) : (
                              "Sim, remover"
                            )}
                          </Button>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-gray-500">
            Nenhum funcionário cadastrado. Clique em{" "}
            <span className="text-black font-semibold">
              Adicionar Funcionário
            </span>{" "}
            para começar.
          </p>
        </Card>
      )}
    </div>
  );
}