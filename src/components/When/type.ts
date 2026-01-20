import type { ReactNode } from "react";

export type WhenProps = {
  expr: boolean | (() => boolean);
  children: ReactNode | (() => ReactNode);
};

export type ElseProps = {
  children: ReactNode | (() => ReactNode);
};