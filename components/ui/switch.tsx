
import * as React from "react";

export type SwitchSize = "sm" | "default" | "lg";

export interface SwitchProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "size"
  > {
  label?: React.ReactNode;
  description?: string;
  error?: string;
  size?: SwitchSize;
  wrapperClassName?: string;
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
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
    const switchId = id ?? generatedId;

    const descriptionId = `${switchId}-description`;
    const errorId = `${switchId}-error`;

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
          "fui-switch-wrapper",
          `fui-switch-wrapper--${size}`,
          disabled ? "fui-switch-wrapper--disabled" : "",
          error ? "fui-switch-wrapper--error" : "",
          wrapperClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <label
          htmlFor={switchId}
          className="fui-switch-label"
        >
          <span className="fui-switch-control">
            <input
              {...props}
              ref={ref}
              id={switchId}
              type="checkbox"
              role="switch"
              disabled={disabled}
              required={required}
              aria-invalid={error ? true : props["aria-invalid"]}
              aria-describedby={describedBy}
              className={[
                "fui-switch-input",
                className,
              ]
                .filter(Boolean)
                .join(" ")}
            />

            <span
              className="fui-switch-track"
              aria-hidden="true"
            >
              <span className="fui-switch-thumb" />
            </span>
          </span>

          {(label || description) && (
            <span className="fui-switch-content">
              {label && (
                <span className="fui-switch-text">
                  {label}
                  {required && (
                    <span className="fui-switch-required">
                      {" "}*
                    </span>
                  )}
                </span>
              )}

              {description && (
                <span
                  id={descriptionId}
                  className="fui-switch-description"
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
            className="fui-switch-error"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Switch.displayName = "Switch";

export { Switch };
