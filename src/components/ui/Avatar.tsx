import Image from "next/image";
import { cx } from "@/lib/cx";
import s from "./Avatar.module.css";

type AvatarProps = {
  size?: 28 | 32 | 36 | 44 | 56;
  /** Leave empty when the name is already written next to the avatar. */
  alt?: string;
  className?: string;
};

/** Maurice, the secretary. One avatar used everywhere he "speaks". */
export function MauriceAvatar({ size = 36, alt = "", className }: AvatarProps) {
  return (
    <Image
      src="/maurice-avatar.webp"
      alt={alt}
      width={size}
      height={size}
      className={cx(s.avatar, className)}
      priority={size >= 44}
    />
  );
}
