import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type AlertState = {
  sound: boolean;
  notices: boolean;
  asked: boolean;
  set: (change: Partial<Pick<AlertState, "sound" | "notices" | "asked">>) => void;
};

export const useAlertStore = create<AlertState>()(
  persist(
    (set) => ({
      sound: true,
      notices: false,
      asked: false,
      set: (change) => set(change),
    }),
    {
      name: "degusta:alertas",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ sound, notices, asked }) => ({ sound, notices, asked }),
    },
  ),
);
