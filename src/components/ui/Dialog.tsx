"use client";

import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./Dialog.module.css";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  headline: string;
  /**
   * With onSubmit the body is a form: Cancel · Title · Save.
   * Without it the sheet edits live (or only shows things): Title · Done.
   */
  onSubmit?: (data: FormData) => void;
  submitLabel?: string;
  children: ReactNode;
};

/** iOS-style sheet on top of the native <dialog> (focus trap, Esc and backdrop come for free). */
export function Dialog({ open, onClose, headline, onSubmit, submitLabel = "Save", children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const isForm = Boolean(onSubmit);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // A form starts in its first field (a live sheet keeps focus on its header, like iOS).
      if (isForm) dialog.querySelector<HTMLElement>("input:not([type=hidden]), textarea, select")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, isForm]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.(new FormData(event.currentTarget));
    event.currentTarget.reset();
    onClose();
  }

  const header = (
    <header className={s.header}>
      {onSubmit ? (
        <button type="button" className={cx("text-body", s.action)} onClick={onClose}>
          Cancel
        </button>
      ) : (
        <span />
      )}
      <h2 className={cx("text-headline", s.title)}>{headline}</h2>
      <button
        type={onSubmit ? "submit" : "button"}
        className={cx("text-headline", s.action, s.confirm)}
        onClick={onSubmit ? undefined : onClose}
      >
        {onSubmit ? submitLabel : "Done"}
      </button>
    </header>
  );

  return (
    <dialog ref={ref} className={s.dialog} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {onSubmit ? (
        <form className={s.sheet} onSubmit={handleSubmit}>
          {header}
          <div className={s.body}>{children}</div>
        </form>
      ) : (
        <div className={s.sheet}>
          {header}
          <div className={s.body}>{children}</div>
        </div>
      )}
    </dialog>
  );
}
