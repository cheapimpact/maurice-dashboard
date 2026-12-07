import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./Checkbox.module.css";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  supportingText?: ReactNode;
};

export function Checkbox({ label, supportingText, className, ...input }: CheckboxProps) {
  return (
    <label className={cx(s.row, className)}>
      <span className={cx("state-layer", s.target)}>
        <input type="checkbox" className={s.box} {...input} />
      </span>
      {(label || supportingText) && (
        <span className={s.text}>
          {label && <span className={cx("text-body", s.label)}>{label}</span>}
          {supportingText && <span className={cx("text-subheadline", s.supporting)}>{supportingText}</span>}
        </span>
      )}
    </label>
  );
}
