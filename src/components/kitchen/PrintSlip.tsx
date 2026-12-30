"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Receipt } from "@/components/painel";
import type { KitchenSlip } from "@/utils/kitchen";

type Props = {
  slip: KitchenSlip;
  onPrinted: (slip: KitchenSlip) => void;
  onDone: () => void;
};

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

export function PrintSlip({ slip, onPrinted, onDone }: Props) {
  const paper = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onPrinted, onDone });

  useEffect(() => {
    handlers.current = { onPrinted, onDone };
  });

  useEffect(() => {
    let cancelled = false;
    const finish = () => handlers.current.onDone();
    window.addEventListener("afterprint", finish);

    async function print() {
      const images = [...(paper.current?.querySelectorAll("img") ?? [])];
      await Promise.race([
        Promise.all(
          images.map((image) => image.decode?.().catch(() => undefined)),
        ),
        wait(1500),
      ]);
      if (cancelled) return;
      window.print();
      handlers.current.onPrinted(slip);
    }

    void print();
    return () => {
      cancelled = true;
      window.removeEventListener("afterprint", finish);
    };
  }, [slip]);

  return createPortal(
    <div data-impressao aria-hidden ref={paper}>
      <Receipt data={slip.receipt} />
    </div>,
    document.body,
  );
}
