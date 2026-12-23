"use client";

import { useId, type ReactNode } from "react";

import { Button } from "./Button";
import { Modal } from "./Modal";

type Props = {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  /** `sell` (color de acción) o `primary`. */
  tone?: "sell" | "primary";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Confirmación de una acción importante: título, explicación y dos botones. */
export function ConfirmDialog({ open, title, children, confirmLabel, tone = "primary", busy = false, onConfirm, onCancel }: Props) {
  const titleId = useId();
  return (
    <Modal open={open} onClose={() => !busy && onCancel()} labelledBy={titleId}>
      <h2 id={titleId} className="text-h3">
        {title}
      </h2>
      <div className="mt-2 text-ink-soft">{children}</div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant={tone} disabled={busy} onClick={onConfirm}>
          {busy ? "Un momento…" : confirmLabel}
        </Button>
        <Button variant="ghost" disabled={busy} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </Modal>
  );
}
