"use client";

import { useState } from "react";
import { panelToast } from "@/lib/panel-toast";
import { errorDetail } from "@/utils/http";

type Options = {
  done?: string;
  failed: string;
  handle?: (error: unknown) => boolean;
};

export function useTask() {
  const [busy, setBusy] = useState(false);

  async function run(
    action: () => Promise<unknown>,
    { done, failed, handle }: Options,
  ): Promise<boolean> {
    setBusy(true);
    try {
      await action();
      if (done) panelToast.success(done);
      return true;
    } catch (error) {
      if (!handle?.(error)) {
        panelToast.error(failed, errorDetail(error, "Tenta outra vez."));
      }
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, run };
}
