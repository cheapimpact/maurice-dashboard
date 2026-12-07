import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./Switch.module.css";

type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  supportingText?: ReactNode;
};

/** iOS toggle: a checkbox with role="switch", label on the left. */
export function Switch({ label, supportingText, className, ...input }: SwitchProps) {
  return (
    <label className={cx(s.row, className)}>
      <span className={s.text}>
        <span className="text-body">{label}</span>
        {supportingText && <span className={cx("text-footnote", s.supporting)}>{supportingText}</span>}
      </span>
      <input type="checkbox" role="switch" className={s.switch} {...input} />
    </label>
  );
}
