import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import s from "./TextField.module.css";

type ShellProps = { label: string; supportingText?: string; className?: string; children: ReactNode };

/** Label above a filled field, shared by TextField and SelectField. */
function FieldShell({ label, supportingText, className, children }: ShellProps) {
  return (
    <label className={cx(s.field, className)}>
      <span className={cx("text-footnote", s.label)}>{label}</span>
      {children}
      {supportingText && <span className={cx("text-footnote", s.supporting)}>{supportingText}</span>}
    </label>
  );
}

/** Same label treatment for controls that aren't a single input (segmented control, checklists). */
export function FieldGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={cx(s.field, className)}>
      <span className={cx("text-footnote", s.label)} aria-hidden>
        {label}
      </span>
      {children}
    </div>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  supportingText?: string;
};

export function TextField({ label, supportingText, className, type = "text", ...input }: TextFieldProps) {
  return (
    <FieldShell label={label} supportingText={supportingText} className={className}>
      <input {...input} type={type} className={cx("text-body", s.control)} />
    </FieldShell>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; supportingText?: string };

/** Multi-line TextField that grows with its content. */
export function TextArea({ label, supportingText, className, rows = 3, ...textarea }: TextAreaProps) {
  return (
    <FieldShell label={label} supportingText={supportingText} className={className}>
      <textarea {...textarea} rows={rows} className={cx("text-body", s.control, s.multiline)} />
    </FieldShell>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: readonly string[];
  supportingText?: string;
};

export function SelectField({ label, options, supportingText, className, ...select }: SelectFieldProps) {
  return (
    <FieldShell label={label} supportingText={supportingText} className={className}>
      <select {...select} className={cx("text-body", s.control, s.select)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
