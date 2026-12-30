"use client";

import type { ComponentProps, ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";
import { PanelButton } from "./panel-button";
import { RowAction } from "./row-action";
import { ToneCircle } from "./tone-circle";
import type { Tone } from "./tones";

type FrameProps = {
  open: boolean;
  onClose: () => void;
  className?: string;
  described?: boolean;
  children: ReactNode;
};

function Frame({
  open,
  onClose,
  className,
  described = true,
  children,
}: FrameProps) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-veu
          className="fixed inset-0 z-50 bg-fundo-veu transition-colors has-[~[data-veu][data-state=open]]:bg-transparent data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
        />
        <DialogPrimitive.Content
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const content = event.currentTarget as HTMLElement;
            const first = content.querySelector<HTMLElement>("[data-foco]");
            (first ?? content).focus();
          }}
          className={cn(
            "fixed z-50 flex flex-col bg-fundo-ecra text-texto-principal outline-none duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in motion-reduce:animate-none",
            className,
          )}
          {...(described ? {} : { "aria-describedby": undefined })}
        >
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

type HeaderProps = {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  headerAction?: ReactNode;
};

function WindowHeader({ title, subtitle, leading, headerAction }: HeaderProps) {
  return (
    <div
      className={cn("flex shrink-0 items-center", leading ? "gap-4" : "gap-2")}
    >
      {leading}
      <div className={cn("flex min-w-0 flex-1 flex-col", !leading && "gap-1")}>
        <DialogPrimitive.Title className="estilo-titulo-1 break-words">
          {title}
        </DialogPrimitive.Title>
        {subtitle && (
          <DialogPrimitive.Description className="estilo-corpo break-words text-texto-secundario">
            {subtitle}
          </DialogPrimitive.Description>
        )}
      </div>
      {headerAction}
      <DialogPrimitive.Close asChild>
        <RowAction icon="fechar" label="Fechar" />
      </DialogPrimitive.Close>
    </div>
  );
}

export function WindowActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 gap-3 *:min-w-0 *:flex-1 *:basis-0",
        className,
      )}
      {...props}
    />
  );
}

type FormActionsProps = {
  form: string;
  submit: ReactNode;
  busy?: boolean;
  cancelDisabled?: boolean;
  onCancel: () => void;
  onRemove?: () => void;
  icon?: IconName;
};

export function FormActions({
  form,
  submit,
  busy = false,
  cancelDisabled = busy,
  onCancel,
  onRemove,
  icon,
}: FormActionsProps) {
  return (
    <>
      {onRemove && (
        <PanelButton
          variant="outline"
          icon="apagar"
          className="lg:hidden"
          onClick={onRemove}
          disabled={busy}
        >
          Remover
        </PanelButton>
      )}
      <PanelButton
        variant="outline"
        className={cn(onRemove && "max-lg:hidden")}
        onClick={onCancel}
        disabled={cancelDisabled}
      >
        Cancelar
      </PanelButton>
      <PanelButton type="submit" form={form} icon={icon} disabled={busy}>
        {submit}
      </PanelButton>
    </>
  );
}

type WindowProps = HeaderProps & {
  open: boolean;
  onClose: () => void;
  actions: ReactNode;
  children: ReactNode;
};

const sheet =
  "inset-x-0 bottom-0 max-h-[calc(100svh-24px)] rounded-t-36 px-5 pt-6 pb-8 data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[calc(100svh-48px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-36 sm:p-6 sm:data-[state=closed]:slide-out-to-bottom-4 sm:data-[state=closed]:fade-out-0 sm:data-[state=open]:slide-in-from-bottom-4 sm:data-[state=open]:fade-in-0";

export function PanelWindow({
  open,
  onClose,
  actions,
  children,
  ...header
}: WindowProps) {
  return (
    <Frame
      open={open}
      onClose={onClose}
      described={Boolean(header.subtitle)}
      className={cn(sheet, "gap-5 sm:w-[480px]")}
    >
      <WindowHeader {...header} />
      <div className="-mx-5 -my-1 min-h-0 overflow-y-auto px-5 py-1 sm:-mx-6 sm:px-6">
        {children}
      </div>
      <WindowActions>{actions}</WindowActions>
    </Frame>
  );
}

export function PanelDrawer({
  open,
  onClose,
  actions,
  children,
  dense = false,
  compact = false,
  ...header
}: Omit<WindowProps, "actions"> & {
  actions?: ReactNode;
  dense?: boolean;
  compact?: boolean;
}) {
  return (
    <Frame
      open={open}
      onClose={onClose}
      described={Boolean(header.subtitle)}
      className="inset-0 gap-6 px-5 pt-2 pb-8 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right lg:inset-y-4 lg:right-4 lg:left-auto lg:w-[480px] lg:rounded-36 lg:p-6"
    >
      <div
        className={cn(
          "-m-1 flex min-h-0 flex-1 flex-col overflow-y-auto p-1",
          dense ? "gap-4" : "gap-5",
          compact && "lg:flex-initial",
        )}
      >
        <WindowHeader {...header} />
        {children}
      </div>
      {actions && <WindowActions>{actions}</WindowActions>}
    </Frame>
  );
}

type ConfirmProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon: IconName;
  tone?: Tone;
  title: string;
  text: ReactNode;
  cancel: ReactNode;
  confirm: ReactNode;
  confirmVariant?: ComponentProps<typeof PanelButton>["variant"];
  busy?: boolean;
};

export function ConfirmWindow({
  open,
  onClose,
  onConfirm,
  icon,
  tone,
  title,
  text,
  cancel,
  confirm,
  confirmVariant,
  busy = false,
}: ConfirmProps) {
  return (
    <Frame
      open={open}
      onClose={onClose}
      className={cn(sheet, "gap-4 overflow-y-auto sm:w-[440px]")}
    >
      <ToneCircle size={64} tone={tone}>
        <Icon name={icon} size={28} />
      </ToneCircle>
      <div className="flex flex-col gap-2">
        <DialogPrimitive.Title className="estilo-titulo-1 break-words">
          {title}
        </DialogPrimitive.Title>
        <DialogPrimitive.Description className="estilo-corpo text-texto-secundario">
          {text}
        </DialogPrimitive.Description>
      </div>
      <WindowActions className="pt-2">
        <PanelButton variant="outline" onClick={onClose} disabled={busy}>
          {cancel}
        </PanelButton>
        <PanelButton
          variant={confirmVariant}
          onClick={onConfirm}
          disabled={busy}
        >
          {confirm}
        </PanelButton>
      </WindowActions>
    </Frame>
  );
}
