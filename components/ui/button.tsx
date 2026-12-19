
import * as React from "react";

export type ButtonVariant =
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

export type ButtonSize = "sm" | "default" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "default",
      size = "default",
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled = false,
      className = "",
      children,
      type = "button",
      "aria-busy": ariaBusy,
      ...props
    },
    ref
  ) => {
    const classes = [
      "fui-button",
      `fui-button--${variant}`,
      `fui-button--${size}`,
      fullWidth ? "fui-button--full" : "",
      loading ? "fui-button--loading" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        {...props}
        ref={ref}
        type={type}
        className={classes}
        disabled={disabled || loading}
        aria-busy={loading || ariaBusy || undefined}
      >
        {loading ? (
          <span className="fui-button__spinner" aria-hidden="true" />
        ) : (
          leftIcon && (
            <span className="fui-button__icon" aria-hidden="true">
              {leftIcon}
            </span>
          )
        )}

        {children != null && (
          <span className="fui-button__content">{children}</span>
        )}

        {!loading && rightIcon && (
          <span className="fui-button__icon" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
