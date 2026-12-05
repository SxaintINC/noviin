// ── INPUT ─────────────────────────────────────────────────────────────────────
// 40px control with a 13px/500 label above it and a 6px gap. `Select` and
// `Textarea` share the same shell so every form lines up.

import type { ComponentProps, ReactNode } from "react";

import "./ui.css";

function Shell({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label?: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <label className="ui-field" htmlFor={htmlFor}>
      {label ? <span className="ui-field__label">{label}</span> : null}
      {children}
      {error ? (
        <span className="ui-field__error">{error}</span>
      ) : hint ? (
        <span className="ui-field__hint">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input({
  label,
  hint,
  error,
  className,
  ...rest
}: { label?: string; hint?: string; error?: string } & ComponentProps<"input">) {
  return (
    <Shell label={label} hint={hint} error={error} htmlFor={rest.id}>
      <input className={`ui-input${className ? ` ${className}` : ""}`} {...rest} />
    </Shell>
  );
}

export function Select({
  label,
  hint,
  error,
  children,
  className,
  ...rest
}: { label?: string; hint?: string; error?: string } & ComponentProps<"select">) {
  return (
    <Shell label={label} hint={hint} error={error} htmlFor={rest.id}>
      <select className={`ui-select${className ? ` ${className}` : ""}`} {...rest}>
        {children}
      </select>
    </Shell>
  );
}

export function Textarea({
  label,
  hint,
  error,
  className,
  ...rest
}: { label?: string; hint?: string; error?: string } & ComponentProps<"textarea">) {
  return (
    <Shell label={label} hint={hint} error={error} htmlFor={rest.id}>
      <textarea className={`ui-textarea${className ? ` ${className}` : ""}`} {...rest} />
    </Shell>
  );
}
