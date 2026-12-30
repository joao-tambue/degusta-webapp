export function focusFirstError(form: HTMLElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
  );
}

export const missingText = (count: number, article: "o" | "a"): string =>
  `${count === 1 ? "Falta 1 coisa" : `Faltam ${count} coisas`} para ${article} guardares.`;
