
import * as React from "react";

export type CheckboxSize = "sm" | "default" | "lg";

export interface CheckboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "size"
  > {
  label?: React.ReactNode;
  description?: string;
  error?: string;
  size?: CheckboxSize;
  wrapperClassName?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      error,
      size = "default",
      wrapperClassName,
      className,
      id,
      disabled,
      required,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;
    const descriptionId = `${checkboxId}-description`;
    const errorId = `${checkboxId}-error`;

    const describedBy = [
      ariaDescribedBy,
      description ? descriptionId : undefined,
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <div
        className={[
          "fui-checkbox-wrapper",
          `fui-checkbox-wrapper--${size}`,
          disabled ? "fui-checkbox-wrapper--disabled" : "",
          error ? "fui-checkbox-wrapper--error" : "",
          wrapperClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <label
          htmlFor={checkboxId}
          className="fui-checkbox-label"
        >
          <span className="fui-checkbox-control">
            <input
              {...props}
              ref={ref}
              id={checkboxId}
              type="checkbox"
              disabled={disabled}
              required={required}
              aria-invalid={error ? true : props["aria-invalid"]}
              aria-describedby={describedBy}
              className={[
                "fui-checkbox-input",
                className,
              ]
                .filter(Boolean)
                .join(" ")}
            />

            <span
              className="fui-checkbox-indicator"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="fui-checkbox-check"
              >
                <path
                  d="m3.5 8 3 3 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </span>

          {(label || description) && (
            <span className="fui-checkbox-content">
              {label && (
                <span className="fui-checkbox-text">
                  {label}
                  {required && (
                    <span className="fui-checkbox-required">
                      {" "}*
                    </span>
                  )}
                </span>
              )}

              {description && (
                <span
                  id={descriptionId}
                  className="fui-checkbox-description"
                >
                  {description}
                </span>
              )}
            </span>
          )}
        </label>

        {error && (
          <p
            id={errorId}
            className="fui-checkbox-error"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
