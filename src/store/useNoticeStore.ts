import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type NoticeState = {
  noticedAt: Record<string, number>;
  readBy: Record<string, number[]>;
  markRead: (keys: string[], userId: number) => void;
  forget: (keys: string[], userId: number) => void;
  log: (key: string, at: number) => void;
  keepOnly: (prefix: string, keys: string[], at?: number) => void;
};

const KEEP_FOR = 2 * 86_400_000;

export const useNoticeStore = create<NoticeState>()(
  persist(
    (set) => ({
      noticedAt: {},
      readBy: {},

      markRead: (keys, userId) =>
        set(({ readBy }) => {
          const fresh = keys.filter((key) => !readBy[key]?.includes(userId));
          if (fresh.length === 0) return {};
          return {
            readBy: {
              ...readBy,
              ...Object.fromEntries(
                fresh.map((key) => [key, [...(readBy[key] ?? []), userId]]),
              ),
            },
          };
        }),

      forget: (keys, userId) =>
        set(({ readBy }) => {
          const gone = new Set(keys);
          return {
            readBy: Object.fromEntries(
              Object.entries(readBy)
                .map(([key, people]): [string, number[]] => [
                  key,
                  gone.has(key) ? people.filter((id) => id !== userId) : people,
                ])
                .filter(([, people]) => people.length > 0),
            ),
          };
        }),

      log: (key, at) =>
        set(({ noticedAt }) => {
          const kind = key.slice(0, key.indexOf(":") + 1);
          const recent = Object.entries(noticedAt).filter(
            ([other, time]) => !other.startsWith(kind) || at - time < KEEP_FOR,
          );
          return { noticedAt: { ...Object.fromEntries(recent), [key]: at } };
        }),

      keepOnly: (prefix, keys, at) =>
        set(({ noticedAt, readBy }) => {
          const current = new Set(keys);
          const stays = ([key]: [string, unknown]) =>
            !key.startsWith(prefix) || current.has(key);
          const added = at ? keys.filter((key) => !noticedAt[key]) : [];
          if (
            added.length === 0 &&
            Object.entries(noticedAt).every(stays) &&
            Object.entries(readBy).every(stays)
          ) {
            return {};
          }
          return {
            noticedAt: {
              ...Object.fromEntries(Object.entries(noticedAt).filter(stays)),
              ...Object.fromEntries(added.map((key) => [key, at as number])),
            },
            readBy: Object.fromEntries(Object.entries(readBy).filter(stays)),
          };
        }),
    }),
    {
      name: "degusta:avisos",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ noticedAt, readBy }) => ({ noticedAt, readBy }),
    },
  ),
);
