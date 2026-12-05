// ── BUTTON ────────────────────────────────────────────────────────────────────
// The product has exactly three looks for actions: primary (accent, one per
// area), secondary (white with a border) and ghost. Destructive actions are a
// ghost tinted with the danger colour — never a solid black button.

import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router-dom";

import "./ui.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type Common = {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  icon?: ReactNode;
  block?: boolean;
  children?: ReactNode;
};

const classes = ({ variant = "secondary", size = "md", block }: Common) =>
  `ui-btn ui-btn--${variant}${size === "sm" ? " ui-btn--sm" : ""}${block ? " ui-btn--block" : ""}`;

export function Button({
  variant,
  size,
  icon,
  block,
  children,
  type = "button",
  className,
  ...rest
}: Common & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={`${classes({ variant, size, block })}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  block,
  children,
  to,
  className,
  ...rest
}: Common & { to: string } & Omit<ComponentProps<typeof Link>, "to">) {
  return (
    <Link
      to={to}
      className={`${classes({ variant, size, block })}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      {icon}
      {children}
    </Link>
  );
}
