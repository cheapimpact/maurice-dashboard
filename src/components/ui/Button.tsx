import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import { Pressable, type PressableProps } from "./Pressable";
import s from "./Button.module.css";

type ButtonProps = PressableProps & {
  variant?: "filled" | "tonal" | "outlined" | "text" | "elevated";
  icon?: IconName;
};

export function Button({ variant = "filled", icon, className, children, ...rest }: ButtonProps) {
  return (
    <Pressable {...rest} className={cx("state-layer", "text-subheadline-em", s.button, s[variant], icon && s.withIcon, className)}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Pressable>
  );
}

type IconButtonProps = Omit<PressableProps, "children"> & {
  icon: IconName;
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  variant?: "standard" | "filled" | "tonal" | "outlined";
  selected?: boolean;
};

export function IconButton({ icon, label, variant = "standard", selected, className, ...rest }: IconButtonProps) {
  return (
    <Pressable
      {...rest}
      aria-label={label}
      title={label}
      aria-pressed={selected}
      className={cx("state-layer", s.iconButton, s[`icon-${variant}`], className)}
    >
      <Icon name={icon} filled={selected} />
    </Pressable>
  );
}
