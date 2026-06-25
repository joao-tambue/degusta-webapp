"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { messagingService } from "@/services/messaging.service";
import { notify } from "@/lib/notification";
import { Send, Loader2 } from "lucide-react";

type BulkSmsDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function BulkSmsDialog({ open, onClose }: BulkSmsDialogProps) {
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<"todos" | "active" | "inactive">("todos");
  const [days, setDays] = useState(30);
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!message.trim()) {
      notify.error("A mensagem não pode estar vazia.");
      return;
    }

    setSending(true);
    try {
      await messagingService.sendBulk({
        message: message.trim(),
        target,
        days,
      });
      notify.success("Mensagem enviada com sucesso!");
      setMessage("");
      onClose();
    } catch {
      notify.error("Erro ao enviar mensagem.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar SMS em massa</DialogTitle>
          <DialogDescription>
            Envie uma mensagem SMS para os clientes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="target">Destinatários</Label>
            <Select value={target} onValueChange={(v: "todos" | "active" | "inactive") => setTarget(v)}>
              <SelectTrigger id="target">
                <SelectValue placeholder="Selecionar alvo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os clientes</SelectItem>
                <SelectItem value="active">Mais ativos</SelectItem>
                <SelectItem value="inactive">Menos ativos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {target !== "todos" && (
            <div className="space-y-2">
              <Label htmlFor="days">Dias sem pedido</Label>
              <Input
                id="days"
                type="number"
                min={1}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="message">Mensagem</Label>
            <Textarea
              id="message"
              placeholder="Digite a mensagem..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={sending}>
            Cancelar
          </Button>
          <Button
            onClick={handleSend}
            disabled={sending || !message.trim()}
            className="bg-[#FF8901] hover:bg-[#e67b00] gap-2"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {sending ? "A enviar..." : "Enviar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
