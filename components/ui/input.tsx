
import * as React from "react";

export type InputSize = "sm" | "default" | "lg";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  description?: string;
  error?: string;
  size?: InputSize;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  wrapperClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      description,
      error,
      size = "default",
      leftElement,
      rightElement,
      wrapperClassName = "",
      className = "",
      id,
      disabled = false,
      required = false,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    const descriptionId = `${inputId}-description`;
    const errorId = `${inputId}-error`;

    const describedBy = [
      description ? descriptionId : "",
      error ? errorId : "",
      ariaDescribedBy,
    ]
      .filter(Boolean)
      .join(" ");

    const classes = [
      "fui-input-wrapper",
      `fui-input--${size}`,
      error ? "fui-input--error" : "",
      disabled ? "fui-input--disabled" : "",
      leftElement ? "fui-input--has-left" : "",
      rightElement ? "fui-input--has-right" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={`fui-input-field ${wrapperClassName}`}>
        {label && (
          <label className="fui-input-label" htmlFor={inputId}>
            {label}
            {required && <span className="fui-input-required"> *</span>}
          </label>
        )}

        <div className={classes}>
          {leftElement && (
            <span className="fui-input-element fui-input-element--left">
              {leftElement}
            </span>
          )}

          <input
            {...props}
            ref={ref}
            id={inputId}
            className={`fui-input ${className}`}
            disabled={disabled}
            required={required}
            aria-invalid={error ? true : ariaInvalid}
            aria-describedby={describedBy || undefined}
          />

          {rightElement && (
            <span className="fui-input-element fui-input-element--right">
              {rightElement}
            </span>
          )}
        </div>

        {error ? (
          <p
            className="fui-input-message fui-input-message--error"
            id={errorId}
          >
            {error}
          </p>
        ) : description ? (
          <p className="fui-input-message" id={descriptionId}>
            {description}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
